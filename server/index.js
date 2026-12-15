// Entry point. Configuration via environment variables — see docs/DEPLOYMENT.md.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp, VERSION } from './app.js';
import { log } from './log.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8080);
const { server } = await createApp({
  publicDir: process.env.PUBLIC_DIR || path.join(here, '..', 'public'),
  dataDir: process.env.DATA_DIR || path.join(here, '..', 'data'),
  trustProxy: process.env.TRUST_PROXY === 'true',
  hsts: process.env.HSTS === 'true',
  retentionDays: Number(process.env.RETENTION_DAYS || 365),
});

server.listen(port, () => log('info', 'listening', { port, version: VERSION, coach: !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) }));

const shutdown = (sig) => {
  log('info', 'shutting down', { sig });
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
process.on('unhandledRejection', (e) => log('error', 'unhandledRejection', { err: String(e?.message || e) }));
