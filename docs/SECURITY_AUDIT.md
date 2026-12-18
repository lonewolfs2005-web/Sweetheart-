# Security Audit

**Scope:** the PWA client (`public/`), the Node server (`server/`) and the data flows to Anthropic.
**Date:** 15 Dec 2026 · **Version:** 1.0.0 · **Method:** manual review against the OWASP ASVS L1 and OWASP Top 10 (2021), plus automated tests (`test/server.test.js`).

## 1. Threat model

| Asset | Threat | Impact |
|---|---|---|
| User progress & practice answers | Theft or tampering via another user's sync ID | Privacy loss (answers can be personal) |
| Server | Path traversal, DoS, resource exhaustion | Data leak, downtime |
| AI coach | Abuse as a free LLM proxy, prompt injection, cost blow-up | Cost, reputational harm |
| Client | XSS through user-entered text or imported backups | Account-less, but could exfiltrate local data |

No passwords, emails, phone numbers or payment data are collected, which removes the largest classes of risk.

## 2. Findings and controls

| # | Area | Control in place | Status |
|---|---|---|---|
| S1 | **XSS** | All rendering uses `textContent` through `h()`; there is no `innerHTML` with dynamic data anywhere in `public/js`. Strict CSP: `script-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`. | ✅ |
| S2 | **Imported backups** | `normalize()` whitelists keys, drops unknown fields and checks types; 5 MB file limit; the user confirms before replacing data. | ✅ |
| S3 | **User-supplied links** (paper copies) | Only `https://` URLs are accepted; links open with `rel="noopener noreferrer"`. | ✅ |
| S4 | **Sync authentication** | 256-bit random key (Web Crypto). The server stores `sha256(key)` only and compares with `timingSafeEqual`. The ID must be a UUID and the key must be 64 hex chars. The first writer claims the ID. | ✅ |
| S5 | **Secret leakage** | The sync key is stripped from uploaded state (client and server) and from file exports. The key is never logged; sync IDs are masked in request logs (`/api/sync/:id`). | ✅ |
| S6 | **Path traversal** | `path.resolve` plus a prefix check against the public root; null bytes are rejected; tested with `..`, `%2e%2e` and `%2f` variants. | ✅ |
| S7 | **DoS / resource limits** | 1 MB body cap with streaming check; header timeout 20 s; request timeout 90 s; per-IP token-bucket rate limits; early responses close the connection. | ✅ |
| S8 | **AI coach abuse** | Feature is server-side only (the key never reaches the client); 10 calls/hour/IP; input 5–6000 chars; fixed task-specific system prompt; output plain text rendered via `textContent`; refusals handled. | ✅ |
| S9 | **Prompt injection** | User text is wrapped in delimiters as "Candidate's response". The model has no tools and no data access, so injection can at worst produce odd feedback, which is rendered as text. | ✅ (accepted residual risk) |
| S10 | **Logging & privacy** | Structured logs contain method, masked path, status and latency, never bodies. AI coach errors log only the status and error type. | ✅ |
| S11 | **Security headers** | CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy` (camera/mic/geo/payment off), `Cross-Origin-Opener-Policy: same-origin`, HSTS when `HSTS=true`. | ✅ |
| S12 | **Dependencies** | Zero runtime dependencies on the server; the optional `@anthropic-ai/sdk` is loaded only when a key is configured. No third-party scripts, fonts or analytics on the client. | ✅ |
| S13 | **Data at rest** | Sync files are mode `0600` and written atomically. Disk encryption is provided by the hosting volume (see `DEPLOYMENT.md`). | ✅ (platform-dependent) |
| S14 | **Transport** | HTTPS is terminated at the platform load balancer; set `HSTS=true` in production. Service workers require HTTPS. | ✅ |
| S15 | **Metrics endpoint** | Hidden (404) unless `METRICS_TOKEN` is set and presented. | ✅ |
| S16 | **CSRF** | No cookies or ambient credentials; all state-changing calls need a bearer key or are harmless (telemetry, coach). | ✅ N/A |
| S17 | **Inline styles** | CSP allows `style-src 'unsafe-inline'` because the UI sets `element.style` (CSSOM, not markup). This does not enable script execution. | ⚠️ Low, accepted |
| S18 | **Sync key on device** | The key is kept in localStorage, so anyone with the unlocked phone can read it. This is documented in the UI ("keep them private"). | ⚠️ Low, accepted |
| S20 | **Android signing key** | ≤ v1.2.1 APKs were debuggable and signed with a key that is public in the repo. v1.3: release (non-debuggable) build; signing-key rotation to a private key held in GitHub secrets (`docs/APP_STORE.md` → Signing). | ✅ once the secrets are added; ⚠️ Android 7–8 keep trusting the old key |
| S21 | **Saving fails silently** | A full phone made `localStorage` writes fail with only a console warning. v1.3 shows a toast asking the user to free space and export a backup. | ✅ |
| S19 | **Rate limiter is in-memory** | Limits reset on restart and are not shared across instances. Move to Redis before horizontal scaling (`ARCHITECTURE.md` §5). | ⚠️ Medium at scale; fine for a single instance |

## 3. Verification

Automated (`npm test`):
- path traversal variants are blocked;
- a different key can neither read, overwrite nor delete a sync record;
- the raw key never appears in stored files;
- body > 1 MB → 413; wrong content type → 415; invalid JSON → 400;
- the coach validates input, maps upstream failure to 502, and is rate limited;
- security headers are present.

Manual:
- `grep -rn "innerHTML" public/js` → no matches.
- Reviewed every `fetch`/`api.*` call: all targets are same-origin `/api/*`.

## 4. Recommendations before scale

1. Put the app behind a CDN/WAF (Cloudflare or Cloud Armor) for L7 DDoS protection.
2. Move rate limiting to Redis when running more than one instance.
3. Add `npm audit` (only matters for the optional SDK) and Dependabot to CI.
4. Re-run this audit for every feature that adds a new data flow, such as accounts or payments.
