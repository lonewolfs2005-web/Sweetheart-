// Structured JSON logs (one line per event) — easy to ship to any log
// platform (Cloud Logging, Loki, Datadog, …). Never log request bodies.
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const min = LEVELS[process.env.LOG_LEVEL || 'info'] ?? 20;

export function log(level, msg, fields = {}) {
  if ((LEVELS[level] ?? 20) < min) return;
  const line = JSON.stringify({ t: new Date().toISOString(), level, msg, ...fields });
  (level === 'error' || level === 'warn' ? process.stderr : process.stdout).write(line + '\n');
}
