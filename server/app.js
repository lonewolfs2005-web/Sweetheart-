// HTTP application: static PWA hosting + JSON API. Zero runtime dependencies.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { createGzip } from 'node:zlib';
import { createStorage, ID_RE } from './storage.js';
import { createLimiter } from './ratelimit.js';
import { createCoach } from './coach.js';
import { log } from './log.js';

export const VERSION = '1.3.0';
const MAX_BODY = 1_000_000; // 1 MB sync payload cap
const KEY_RE = /^[0-9a-f]{64}$/;
const COACH_KINDS = new Set(['interview', 'tat', 'wat', 'srt', 'sd', 'lecturette']);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
};

const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(self), geolocation=(self), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
};

export async function createApp({ publicDir, dataDir, coach: coachOverride, trustProxy = false, hsts = false, retentionDays = 365 } = {}) {
  const storage = createStorage(dataDir);
  const coach = coachOverride === undefined ? await createCoach() : coachOverride;
  const apiLimit = createLimiter({ capacity: 60, refillPerSec: 1 });           // 60 burst, 1/s
  const coachLimit = createLimiter({ capacity: 10, refillPerSec: 10 / 3600 });  // 10 per hour per IP
  const errLimit = createLimiter({ capacity: 10, refillPerSec: 0.05 });
  const metrics = { started: Date.now(), requests: 0, byStatus: {}, apiErrors: 0, clientErrors: 0, coachCalls: 0, coachFailures: 0 };
  const root = path.resolve(publicDir);

  const purge = async () => {
    try { const n = await storage.purge(retentionDays * 86400000); if (n) log('info', 'retention purge', { removed: n }); }
    catch (e) { log('error', 'purge failed', { err: e.message }); }
  };
  const purgeTimer = setInterval(purge, 24 * 3600_000); purgeTimer.unref();
  purge();

  function ipOf(req) {
    if (trustProxy) {
      const xf = req.headers['x-forwarded-for'];
      if (xf) return String(xf).split(',')[0].trim();
    }
    return req.socket.remoteAddress || 'unknown';
  }

  function send(res, status, body, headers = {}) {
    // If we answer before consuming the request body, close the connection so
    // the unread bytes are not misparsed as the next keep-alive request.
    if (res.req && !res.req.complete) { headers = { ...headers, Connection: 'close' }; res.req.resume(); }
    const isJson = typeof body === 'object' && body !== null && !Buffer.isBuffer(body);
    res.writeHead(status, { ...SECURITY_HEADERS, ...(hsts ? { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' } : {}), ...(isJson ? { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } : {}), ...headers });
    res.end(isJson ? JSON.stringify(body) : body);
  }

  async function readJson(req) {
    const ct = String(req.headers['content-type'] || '');
    if (!ct.includes('application/json')) throw Object.assign(new Error('Content-Type must be application/json'), { status: 415 });
    let size = 0;
    const chunks = [];
    for await (const c of req) {
      size += c.length;
      if (size > MAX_BODY) throw Object.assign(new Error('Payload too large'), { status: 413 });
      chunks.push(c);
    }
    try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
    catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
  }

  const bearer = (req) => {
    const m = String(req.headers.authorization || '').match(/^Bearer\s+([0-9a-f]{64})$/i);
    return m ? m[1].toLowerCase() : null;
  };

  async function api(req, res, url) {
    const ip = ipOf(req);
    const p = url.pathname;

    if (p === '/api/health' && req.method === 'GET') {
      return send(res, 200, { status: 'ok', version: VERSION, uptimeSec: Math.round((Date.now() - metrics.started) / 1000) });
    }
    if (p === '/api/meta' && req.method === 'GET') {
      return send(res, 200, { version: VERSION, aiEnabled: !!coach });
    }

    const gate = apiLimit(`api:${ip}`);
    if (!gate.ok) return send(res, 429, { error: 'Too many requests', code: 'rate_limited' }, { 'Retry-After': String(gate.retryAfter) });

    const syncMatch = p.match(/^\/api\/sync\/([^/]+)$/);
    if (syncMatch) {
      const id = decodeURIComponent(syncMatch[1]);
      if (!ID_RE.test(id)) return send(res, 400, { error: 'Invalid sync id' });
      const key = bearer(req);
      if (!key || !KEY_RE.test(key)) return send(res, 401, { error: 'Missing or invalid key' });
      if (req.method === 'GET') {
        const r = await storage.get(id, key);
        if (r.status !== 200) return send(res, r.status === 404 ? 404 : 401, { error: r.status === 404 ? 'Not found' : 'Unauthorized' });
        return send(res, 200, { state: r.state, updatedAt: r.updatedAt });
      }
      if (req.method === 'PUT') {
        const body = await readJson(req);
        if (!body || typeof body.state !== 'object' || Array.isArray(body.state) || body.state === null) return send(res, 400, { error: 'Body must be {"state": {...}}' });
        if (body.state.settings?.sync) body.state.settings.sync.key = ''; // never persist secrets
        const r = await storage.put(id, key, body.state);
        if (r.status === 401) return send(res, 401, { error: 'Unauthorized' });
        return send(res, r.status, { ok: true, updatedAt: r.updatedAt });
      }
      if (req.method === 'DELETE') {
        const r = await storage.remove(id, key);
        if (r.status === 204) { res.writeHead(204, SECURITY_HEADERS); return res.end(); }
        return send(res, r.status, { error: r.status === 404 ? 'Not found' : 'Unauthorized' });
      }
      return send(res, 405, { error: 'Method not allowed' }, { Allow: 'GET, PUT, DELETE' });
    }

    if (p === '/api/coach' && req.method === 'POST') {
      if (!coach) return send(res, 503, { error: 'AI coach is not enabled on this server', code: 'ai_unavailable' });
      const g = coachLimit(`coach:${ip}`);
      if (!g.ok) return send(res, 429, { error: 'AI coach limit reached', code: 'rate_limited' }, { 'Retry-After': String(g.retryAfter) });
      const body = await readJson(req);
      const kind = String(body.kind || '');
      const content = typeof body.content === 'string' ? body.content.trim() : '';
      const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 500) : '';
      if (!COACH_KINDS.has(kind)) return send(res, 400, { error: 'Unknown kind' });
      if (content.length < 5 || content.length > 6000) return send(res, 400, { error: 'Content must be 5–6000 characters' });
      metrics.coachCalls++;
      try {
        const out = await coach.feedback({ kind, prompt, content });
        return send(res, 200, out);
      } catch (e) {
        metrics.coachFailures++;
        log('error', 'coach failed', { status: e.status, type: e.constructor?.name }); // no user content
        return send(res, 502, { error: 'AI coach failed', code: 'ai_error' });
      }
    }

    if (p === '/api/telemetry/error' && req.method === 'POST') {
      const g = errLimit(`err:${ip}`);
      if (!g.ok) return send(res, 429, { error: 'Too many reports' });
      const b = await readJson(req);
      metrics.clientErrors++;
      log('warn', 'client error', { message: String(b.message || '').slice(0, 300), stack: String(b.stack || '').slice(0, 800), route: String(b.route || '').slice(0, 60), v: String(b.v || '').slice(0, 10) });
      return send(res, 202, { ok: true });
    }

    if (p === '/api/metrics' && req.method === 'GET') {
      const token = process.env.METRICS_TOKEN;
      if (!token || req.headers.authorization !== `Bearer ${token}`) return send(res, 404, { error: 'Not found' });
      const lines = [
        `# TYPE cp_uptime_seconds gauge`, `cp_uptime_seconds ${Math.round((Date.now() - metrics.started) / 1000)}`,
        `# TYPE cp_requests_total counter`, `cp_requests_total ${metrics.requests}`,
        ...Object.entries(metrics.byStatus).map(([s, n]) => `cp_responses_total{status="${s}"} ${n}`),
        `cp_api_errors_total ${metrics.apiErrors}`, `cp_client_errors_total ${metrics.clientErrors}`,
        `cp_coach_calls_total ${metrics.coachCalls}`, `cp_coach_failures_total ${metrics.coachFailures}`,
        `cp_sync_blobs ${await storage.count()}`,
        `cp_memory_rss_bytes ${process.memoryUsage().rss}`,
      ];
      return send(res, 200, lines.join('\n') + '\n', { 'Content-Type': 'text/plain; version=0.0.4' });
    }

    return send(res, 404, { error: 'Not found' });
  }

  async function serveStatic(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
    let rel;
    try { rel = decodeURIComponent(url.pathname); } catch { return send(res, 400, 'Bad request'); }
    if (rel.includes('\0')) return send(res, 400, 'Bad request');
    if (rel === '/' || rel === '') rel = '/index.html';
    const full = path.resolve(root, '.' + rel);
    if (!full.startsWith(root + path.sep)) return send(res, 403, 'Forbidden');
    let st;
    try { st = await stat(full); } catch { st = null; }
    if (!st || !st.isFile()) {
      // SPA uses hash routing, so unknown paths are real 404s.
      const html = await readFile(path.join(root, 'index.html')).catch(() => 'Not found');
      return send(res, 404, html, { 'Content-Type': MIME['.html'] });
    }
    const ext = path.extname(full).toLowerCase();
    const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': st.size,
      ETag: etag,
      // HTML and the service worker must revalidate; other assets are versioned by the SW cache.
      'Cache-Control': ext === '.html' || rel === '/sw.js' ? 'no-cache' : 'public, max-age=3600',
    };
    // Compress text assets when the client accepts gzip (Lighthouse: uses-text-compression).
    const gzip = /^(text\/|application\/(javascript|json|manifest\+json)|image\/svg)/.test(headers['Content-Type']) && st.size > 1024 && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    if (gzip) { delete headers['Content-Length']; headers['Content-Encoding'] = 'gzip'; }
    headers.Vary = 'Accept-Encoding';
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, { ...SECURITY_HEADERS, ETag: etag, Vary: 'Accept-Encoding' }); return res.end(); }
    res.writeHead(200, { ...SECURITY_HEADERS, ...(hsts ? { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' } : {}), ...headers });
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(full);
    (gzip ? stream.pipe(createGzip()) : stream).pipe(res);
  }

  const server = http.createServer(async (req, res) => {
    const t0 = Date.now();
    metrics.requests++;
    res.on('finish', () => {
      metrics.byStatus[res.statusCode] = (metrics.byStatus[res.statusCode] || 0) + 1;
      if (req.url.startsWith('/api/')) log('info', 'req', { m: req.method, p: req.url.split('?')[0].replace(/\/api\/sync\/[^/]+/, '/api/sync/:id'), s: res.statusCode, ms: Date.now() - t0 });
    });
    let url;
    try { url = new URL(req.url, 'http://localhost'); } catch { return send(res, 400, { error: 'Bad request' }); }
    try {
      if (url.pathname.startsWith('/api/')) await api(req, res, url);
      else await serveStatic(req, res, url);
    } catch (e) {
      const status = e.status || 500;
      if (status >= 500) { metrics.apiErrors++; log('error', 'unhandled', { err: e.message, stack: e.stack?.split('\n').slice(0, 3).join(' | ') }); }
      if (!res.headersSent) send(res, status, { error: status >= 500 ? 'Internal error' : e.message });
      else res.destroy();
    }
  });
  server.requestTimeout = 90_000;
  server.headersTimeout = 20_000;
  server.on('close', () => clearInterval(purgeTimer));
  return { server, storage, metrics };
}
