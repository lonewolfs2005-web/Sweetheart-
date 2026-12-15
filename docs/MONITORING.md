# Monitoring System

## 1. Signals the app already emits

| Signal | Source | Where to see it |
|---|---|---|
| Liveness/readiness | `GET /api/health` (+ Docker `HEALTHCHECK`) | Platform health checks, uptime monitor |
| Request log (method, masked path, status, latency) | `server/log.js`, JSON lines on stdout | Platform logs (Cloud Logging, Fly logs, …) |
| Server errors | `level:"error"` log lines (`unhandled`, `coach failed`, `purge failed`) | Log-based alert |
| Client crashes | `POST /api/telemetry/error` → `level:"warn","msg":"client error"` | Log-based alert / dashboard |
| Counters | `GET /api/metrics` (Prometheus text, bearer `METRICS_TOKEN`) | Prometheus / Grafana Cloud free tier |
| AI cost & failures | `cp_coach_calls_total`, `cp_coach_failures_total`; Anthropic Console usage page | Grafana + Anthropic Console spend alerts |

## 2. Set up in 15 minutes (free tiers)

1. **Uptime:** add an HTTP monitor (UptimeRobot, Better Stack or Google Cloud uptime checks) on `https://<domain>/api/health` every 1 minute, alerting by email/SMS.
2. **Logs → alerts:** create log-based alerts:
   - `level="error"` count > 5 in 5 min → page
   - `msg="client error"` count > 20 in 15 min → email (a release probably broke a screen)
   - `s>=500` (request log) rate > 2% over 10 min → page
3. **Metrics:** set `METRICS_TOKEN`, point Grafana Cloud Agent or Prometheus at `/api/metrics` with the bearer token, and import panels for request rate, status mix, coach calls and RSS memory.
4. **AI spend:** in the Anthropic Console, set a monthly spend limit and an email alert at 50% and 80%.

## 3. SLOs (MVP)

| SLO | Target |
|---|---|
| API availability (`/api/*` non-5xx) | 99.5% monthly |
| p95 latency (excluding `/api/coach`) | < 300 ms |
| AI coach success rate | > 97% |
| Client crash-free sessions | > 99% (proxy: client-error reports ÷ daily active devices) |

The app is offline-first, so a server outage does not stop studying. Only backup and AI feedback degrade, and the client shows offline feedback automatically.

## 4. Runbook

| Alert | First checks | Fix |
|---|---|---|
| Health check failing | Platform status; recent deploy? | Roll back to the previous image |
| 5xx spike | `level:error` logs, with stack in `unhandled` entries | Hotfix or roll back |
| Coach failures | Log `status` field: 401 = bad key, 429 = provider rate limit, 5xx = provider outage | Rotate the key, or raise the tier; the client falls back automatically |
| Client error spike after release | `route` and `message` fields | Fix, bump SW `VERSION`, redeploy |
| Disk usage high | `cp_sync_blobs`, volume metrics | Lower `RETENTION_DAYS`, grow the volume, or start the Postgres migration |
