# API Documentation

Base URL: same origin as the app (for example `https://commissionprep.example`). All endpoints return JSON unless noted. Every response carries the security headers listed in `SECURITY_AUDIT.md`. JSON responses are `Cache-Control: no-store`.

**Errors** have the shape `{ "error": "message", "code"?: "machine_code" }`.

| Status | Meaning |
|---|---|
| 400 | Validation failed (bad ID, bad body, invalid JSON) |
| 401 | Missing or wrong sync key |
| 404 | Not found |
| 405 | Method not allowed |
| 413 | Body larger than 1 MB |
| 415 | `Content-Type` is not `application/json` |
| 429 | Rate limited; see the `Retry-After` header (seconds) |
| 502 | Upstream AI provider failed (`code: "ai_error"`) |
| 503 | AI coach not enabled (`code: "ai_unavailable"`) |

**Rate limits (per client IP):** general API, 60-request burst refilling at 1 request/s. AI coach, 10 per hour. Error telemetry, 10-report burst. With `TRUST_PROXY=true`, the client IP is taken from the first `X-Forwarded-For` entry.

---

## Health & metadata

### `GET /api/health`
Liveness/readiness probe. It is not rate limited.
```json
{ "status": "ok", "version": "1.0.0", "uptimeSec": 5231 }
```

### `GET /api/meta`
Feature flags for the client.
```json
{ "version": "1.0.0", "aiEnabled": true }
```

### `GET /api/metrics`
Prometheus text format. Requires `Authorization: Bearer $METRICS_TOKEN`; without a configured token it returns 404.
```
cp_uptime_seconds 5231
cp_requests_total 18234
cp_responses_total{status="200"} 17900
cp_api_errors_total 0
cp_client_errors_total 3
cp_coach_calls_total 120
cp_coach_failures_total 1
cp_sync_blobs 842
cp_memory_rss_bytes 61235200
```

---

## Cloud backup (sync)

Anonymous backup. The client generates:
- `id`: a UUID (the record name)
- `key`: 64 lowercase hex characters (256 bits of randomness), sent as `Authorization: Bearer <key>`

The server stores only `sha256(key)` and compares hashes in constant time. The first `PUT` to a new ID claims it with that key.

### `PUT /api/sync/{id}`
Create or overwrite the backup.

Request:
```http
PUT /api/sync/3f2b8c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f
Authorization: Bearer 9c1f…(64 hex)
Content-Type: application/json

{ "state": { "version": 1, "profile": { … }, "attempts": [ … ] } }
```
Responses: `201 {"ok":true,"updatedAt":…}` (created), `200` (updated), `400`, `401` (ID claimed by another key), `413`, `415`.

Any `state.settings.sync.key` field is blanked before storage.

### `GET /api/sync/{id}`
```json
{ "state": { … }, "updatedAt": 1765843200000 }
```
Responses: `200`, `401`, `404`.

### `DELETE /api/sync/{id}`
Deletes the backup permanently. Responses: `204`, `401`, `404`.

---

## AI coach

### `POST /api/coach`
Returns feedback on one practice response. The text is forwarded to the Anthropic Claude API and is **not stored or logged**.

Request:
```json
{
  "kind": "interview | tat | wat | srt | sd | lecturette",
  "prompt": "Why do you want to join the Air Force?",   // optional, ≤ 500 chars
  "content": "Candidate's response…"                    // 5–6000 chars
}
```
Response `200`:
```json
{ "feedback": "What works: … Improvements: … Improved version: …" }
```
If the model declines the request, the response is still `200`, with `"refused": true` and a neutral message.

Errors: `400` (unknown kind or bad length), `429` (10/hour exceeded), `502` (provider error), `503` (feature disabled).

Model: `claude-opus-5-5` by default (override with `COACH_MODEL`). Server-side refusal fallbacks are enabled (`fallbacks: "default"`), with effort `medium`.

---

## Client telemetry

### `POST /api/telemetry/error`
Anonymous client crash report. Fields are truncated server-side.
```json
{ "message": "TypeError: …", "stack": "first 4 lines", "route": "#/practice/run", "v": "1" }
```
Response: `202 {"ok":true}`.

---

## Static files

`GET /*` serves `public/`. HTML and `sw.js` are `Cache-Control: no-cache`; other assets are `public, max-age=3600` with weak ETags (`304` on `If-None-Match`). Path traversal attempts return `403` or `404`.
