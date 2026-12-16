import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readdir, readFile, utimes } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server/app.js';

const here = path.dirname(fileURLToPath(import.meta.url));
let base, dataDir, app, coachCalls = [];

const fakeCoach = { async feedback(input) { coachCalls.push(input); if (input.content.includes('BOOM')) throw new Error('upstream'); return { feedback: 'Good start.' }; } };

before(async () => {
  dataDir = await mkdtemp(path.join(tmpdir(), 'cp-test-'));
  app = await createApp({ publicDir: path.join(here, '..', 'public'), dataDir, coach: fakeCoach });
  await new Promise((r) => app.server.listen(0, r));
  base = `http://127.0.0.1:${app.server.address().port}`;
});
after(async () => { app.server.close(); await rm(dataDir, { recursive: true, force: true }); });

const ID = '3f2b8c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f';
const KEY = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);
const j = (method, url, body, key) => fetch(base + url, { method, headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) }, body: body ? JSON.stringify(body) : undefined });

test('static: index, security headers, cache headers', async () => {
  const r = await fetch(base + '/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
  assert.equal(r.headers.get('cache-control'), 'no-cache');
  const js = await fetch(base + '/js/app.js');
  assert.match(js.headers.get('content-type'), /javascript/);
  const etag = js.headers.get('etag');
  const again = await fetch(base + '/js/app.js', { headers: { 'If-None-Match': etag } });
  assert.equal(again.status, 304);
});

test('static: text assets are gzip-compressed and decode intact', async () => {
  const r = await fetch(base + '/js/app.js', { headers: { 'Accept-Encoding': 'gzip' } });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-encoding'), 'gzip');
  assert.match(r.headers.get('vary'), /Accept-Encoding/);
  const body = await r.text(); // fetch decodes gzip transparently
  assert.match(body, /export function applyTheme/);
  const png = await fetch(base + '/icons/icon-192.png', { headers: { 'Accept-Encoding': 'gzip' } });
  assert.equal(png.headers.get('content-encoding'), null);
});

test('static: path traversal is blocked', async () => {
  for (const p of ['/../package.json', '/%2e%2e/package.json', '/..%2fserver/app.js', '/%00']) {
    const r = await fetch(base + p);
    assert.ok([400, 403, 404].includes(r.status), `${p} → ${r.status}`);
    const t = await r.text();
    assert.ok(!t.includes('"name": "commissionprep"'), `${p} leaked file`);
  }
});

test('health & meta', async () => {
  const h = await (await fetch(base + '/api/health')).json();
  assert.equal(h.status, 'ok');
  const m = await (await fetch(base + '/api/meta')).json();
  assert.equal(m.aiEnabled, true);
});

test('sync: create, read, auth, overwrite, delete', async () => {
  assert.equal((await j('PUT', `/api/sync/${ID}`, { state: { profile: { name: 'A' } } })).status, 401, 'no key');
  assert.equal((await j('PUT', `/api/sync/not-a-uuid`, { state: {} }, KEY)).status, 400);
  assert.equal((await j('PUT', `/api/sync/${ID}`, { state: [] }, KEY)).status, 400);
  const created = await j('PUT', `/api/sync/${ID}`, { state: { profile: { name: 'A' }, settings: { sync: { key: 'leak' } } } }, KEY);
  assert.equal(created.status, 201);
  assert.equal((await j('PUT', `/api/sync/${ID}`, { state: { x: 1 } }, OTHER)).status, 401, 'other key cannot overwrite');
  assert.equal((await j('GET', `/api/sync/${ID}`, null, OTHER)).status, 401);
  const got = await (await j('GET', `/api/sync/${ID}`, null, KEY)).json();
  assert.equal(got.state.profile.name, 'A');
  assert.equal(got.state.settings.sync.key, '', 'secrets are stripped');
  const raw = await readFile(path.join(dataDir, `${ID}.json`), 'utf8');
  assert.ok(!raw.includes(KEY), 'raw key never stored');
  assert.equal((await j('PUT', `/api/sync/${ID}`, { state: { profile: { name: 'B' } } }, KEY)).status, 200);
  assert.equal((await j('DELETE', `/api/sync/${ID}`, null, OTHER)).status, 401);
  assert.equal((await j('DELETE', `/api/sync/${ID}`, null, KEY)).status, 204);
  assert.equal((await j('GET', `/api/sync/${ID}`, null, KEY)).status, 404);
});

test('sync: body limits and content type', async () => {
  const big = { state: { blob: 'x'.repeat(1_100_000) } };
  const r = await j('PUT', `/api/sync/${ID}`, big, KEY);
  assert.equal(r.status, 413);
  const bad = await fetch(`${base}/api/sync/${ID}`, { method: 'PUT', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'text/plain' }, body: '{}' });
  assert.equal(bad.status, 415);
  const badJson = await fetch(`${base}/api/sync/${ID}`, { method: 'PUT', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: '{nope' });
  assert.equal(badJson.status, 400);
});

test('coach: validation, success, upstream failure, rate limit', async () => {
  assert.equal((await j('POST', '/api/coach', { kind: 'nope', content: 'hello there' })).status, 400);
  assert.equal((await j('POST', '/api/coach', { kind: 'wat', content: 'hi' })).status, 400);
  const ok = await j('POST', '/api/coach', { kind: 'interview', prompt: 'Why the Army?', content: 'Because I want to serve.' });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).feedback, 'Good start.');
  assert.equal(coachCalls.at(-1).prompt, 'Why the Army?');
  const fail = await j('POST', '/api/coach', { kind: 'srt', content: 'BOOM went the test' });
  assert.equal(fail.status, 502);
  let limited = false;
  for (let i = 0; i < 12; i++) { const r = await j('POST', '/api/coach', { kind: 'srt', content: 'took action and solved it' }); if (r.status === 429) { limited = true; break; } }
  assert.ok(limited, 'coach is rate limited per IP');
});

test('coach disabled → 503', async () => {
  const d = await mkdtemp(path.join(tmpdir(), 'cp-test2-'));
  const a2 = await createApp({ publicDir: path.join(here, '..', 'public'), dataDir: d, coach: null });
  await new Promise((r) => a2.server.listen(0, r));
  const u = `http://127.0.0.1:${a2.server.address().port}`;
  const r = await fetch(u + '/api/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"kind":"wat","content":"hello world"}' });
  assert.equal(r.status, 503);
  assert.equal((await (await fetch(u + '/api/meta')).json()).aiEnabled, false);
  a2.server.close();
  await rm(d, { recursive: true, force: true });
});

test('telemetry accepts error reports; metrics hidden without token', async () => {
  assert.equal((await j('POST', '/api/telemetry/error', { message: 'x', stack: 'y', route: '/' })).status, 202);
  assert.equal((await fetch(base + '/api/metrics')).status, 404);
});

test('retention purge removes stale blobs', async () => {
  const id = '11111111-2222-4333-8444-555555555555';
  await j('PUT', `/api/sync/${id}`, { state: { a: 1 } }, KEY);
  const f = path.join(dataDir, `${id}.json`);
  const old = new Date(Date.now() - 400 * 86400000);
  await utimes(f, old, old);
  const removed = await app.storage.purge(365 * 86400000);
  assert.ok(removed >= 1);
  assert.ok(!(await readdir(dataDir)).includes(`${id}.json`));
});
