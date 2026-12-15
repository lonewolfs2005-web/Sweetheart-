# Production Deployment

The app is a single Node.js process that serves the PWA and the API. Any container platform works. A persistent volume is needed only if cloud backup is enabled.

## 1. Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8080` | Listen port |
| `DATA_DIR` | `./data` | Sync blob directory (mount a persistent volume here) |
| `PUBLIC_DIR` | `./public` | Static files |
| `TRUST_PROXY` | `false` | Set `true` behind a load balancer so rate limits use `X-Forwarded-For` |
| `HSTS` | `false` | Set `true` when served only over HTTPS |
| `RETENTION_DAYS` | `365` | Delete sync blobs not updated for this many days |
| `ANTHROPIC_API_KEY` | (unset) | Enables the AI coach. Store it as a platform **secret**, never in the image |
| `COACH_MODEL` | `claude-opus-5-5` | Model for the AI coach |
| `COACH_ENABLED` | (auto) | Set `false` to force the coach off |
| `METRICS_TOKEN` | (unset) | Enables `/api/metrics` with bearer auth |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |

## 2. Run locally

```bash
npm install            # optional: installs the AI SDK only
npm start              # http://localhost:8080
npm test               # unit + API tests
npm run test:e2e       # browser smoke test (needs Playwright + Chromium)
```

## 3. Docker

```bash
docker build -t commissionprep .
docker run -p 8080:8080 -v cp-data:/data \
  -e TRUST_PROXY=true -e HSTS=true \
  -e ANTHROPIC_API_KEY=… commissionprep
```

The image runs as the non-root `node` user and has a built-in `HEALTHCHECK` on `/api/health`.

## 4. Recommended hosting (low cost, India region)

### Option A: Google Cloud Run (Mumbai, `asia-south1`)
```bash
gcloud run deploy commissionprep --source . --region asia-south1 \
  --allow-unauthenticated --min-instances 0 --max-instances 1 \
  --set-env-vars TRUST_PROXY=true,HSTS=true \
  --set-secrets ANTHROPIC_API_KEY=anthropic-key:latest
```
Cloud Run's filesystem is ephemeral. For cloud backup, mount a Cloud Storage volume at `/data` (`--add-volume`/`--add-volume-mount`) and keep `--max-instances 1` until the Postgres migration (`DATABASE_SCHEMA.md` §3).

### Option B: Fly.io / Render / Railway
Deploy the Dockerfile and attach a 1 GB volume at `/data`. Set the secrets in the dashboard. A single small instance (256–512 MB RAM) handles thousands of daily users, because the PWA is cached on devices and most traffic never reaches the server.

### Option C: Static only (no backend)
Upload `public/` to any static host (GitHub Pages, Netlify, Cloudflare Pages). Everything works except cloud backup and AI feedback; the app detects this and shows offline feedback.

## 5. Release checklist

1. `npm test` and `npm run test:e2e` are green (CI runs both).
2. Bump `VERSION` in `public/sw.js` **and** `server/app.js`, and `version` in `package.json`. Without the SW bump, users keep the old cached app.
3. Update the privacy policy's effective date if data flows changed.
4. Deploy, then check `GET /api/health` and load the app on a real phone.
5. Watch error telemetry and 5xx rates for 30 minutes (`MONITORING.md`).
6. Rollback: redeploy the previous image tag. Client data is local and unaffected.

## 6. Domain & HTTPS

Point a domain (for example `commissionprep.in`) at the platform and enable managed TLS. Service workers and installability **require HTTPS**. Then set `HSTS=true`.
