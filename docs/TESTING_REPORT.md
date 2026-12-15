# Testing Report

**Build:** 1.0.0 · **Date:** 15 Dec 2026 · **Environment:** Node 22.23, Chromium (Playwright), Linux

## Summary

| Suite | Command | Result |
|---|---|---|
| Unit, content & API tests | `npm test` | **30 / 30 passed** |
| End-to-end browser smoke test (mobile 390×844 + desktop) | `npm run test:e2e` | **17 / 17 steps passed, 0 JavaScript errors** |

Both suites run in CI on every push (`.github/workflows/ci.yml`), along with a Docker build.

## 1. Content integrity (`test/content.test.js`)

- All 161 hand-written questions (English 56, GK 80, Military Aptitude 25) have 4 distinct options, a valid answer index, a topic, an explanation and a unique ID.
- All 33 maths and reasoning generators were run on 300 seeds each (~9,900 generated questions). Every one is well-formed with 4 distinct options.
- **Answer correctness is recomputed independently** for simple interest, HCF/LCM and clock angles (600 cases).
- Generation is deterministic per seed, and the topic filter works.
- The paper archive has exactly 40 entries (10 years × 4 papers), all with https sources.
- SSB content: ≥ 100 unique WAT words, ≥ 60 SRT situations, exactly 15 OLQs, 6 procedure stages, ≥ 30 interview questions.
- The fitness plan has 12 weeks × 7 days, and every standard references a known exercise.

## 2. Logic (`test/logic.test.js`)

- Scoring: practice (+1/0), AFCAT (+3/−1) and CDS (−⅓, scaled to 100 marks) are verified with hand-computed values.
- Every mock blueprint produces the declared number of questions (AFCAT = 100, CDS Maths = 100).
- No duplicate questions appear within a practice set.
- Weak-topic detection.
- Spaced repetition: full Leitner lifecycle (wrong → due → promoted → reset → mastered and removed).
- Offline feedback: preachy and negative WAT responses are flagged; SRT/TAT responses are rewarded for action plus outcome; OLQ detection.
- Store: `normalize()` survives junk, wrong types and unknown keys; persistence round-trips; **corrupt storage falls back to defaults**.
- Streak and countdown edge cases; BMI and standard thresholds.

## 3. Server & security (`test/server.test.js`)

- Static serving, security headers (CSP, nosniff, frame-deny), cache headers, ETag → 304.
- Path traversal (`..`, `%2e%2e`, `%2f`, null byte) is blocked.
- Sync: create/read/update/delete; a **different key cannot read, overwrite or delete**; secrets are stripped; the raw key is never written to disk.
- Limits: > 1 MB → 413, wrong content type → 415, bad JSON → 400.
- AI coach: input validation, success path, upstream failure → 502, per-IP rate limit → 429, disabled → 503.
- Telemetry accepted; metrics hidden without a token; retention purge deletes stale blobs.
- PWA: the service worker precaches every JS/CSS file and lists no missing files; the manifest is valid and its icons exist; every client JS file parses.

## 4. End-to-end (`test/e2e/smoke.mjs`)

Runs the real server and drives Chromium in a phone viewport:

1. The dashboard renders
2. The profile saves (name, exam date, service), and the greeting updates
3. CDS detail opens, and ticking a syllabus topic updates progress
4. The papers archive shows 40 papers, and logging a score shows "Best 72/100"
5. A 5-question English quiz in instant-feedback mode completes, and the result is shown
6. The AFCAT mock builds 100 questions, and the result is out of /300
7. The mistake notebook is populated
8. The SSB hub, procedure, OLQ and AFSB pages load
9. WAT: start, 2 responses, end, review
10. SRT: start, end, review
11. PPDT: 30 s observe phase, then write, then review
12. SD, GTO, interview and document checklists load
13. AI coach: offline check, then AI feedback (stubbed provider)
14. Fitness: log two runs, then the chart and plan render
15. **Offline:** after the service worker installs, the app reloads with the network disabled
16. Cloud backup is enabled and the data is stored on the server
17. The desktop layout renders

## 5. Defects found during testing (all fixed)

| # | Defect | Fix |
|---|---|---|
| D1 | A syntax error in `fitness.js` (an extra parenthesis) prevented the app from loading at all; unit tests did not import view files | Fixed, and a new test now syntax-checks every client file |
| D2 | Answering before reading a request body (415/401) desynchronised keep-alive connections, so the next request hung | The server now sends `Connection: close` and drains the request when it answers early |
| D3 | The quiz screen had no `<h1>` (accessibility and test locator) | A heading was added |
| D4 | Toasts stacked on top of each other | A new toast now replaces the previous one |

## 6. Not yet tested / known gaps

- **Real users.** No usability testing with aspirants has happened yet. This is the next step (see `MAINTENANCE.md` → Roadmap).
- Real devices (low-end Android, iOS Safari) and a Lighthouse audit: to run on the deployed HTTPS URL.
- The live Anthropic API was not called in tests (no key in CI). The integration uses the official SDK; the first production call should be watched.
- Load testing: not done. Expected load is light because of the offline-first design.
- Factual review of content by a second person (ex-servicemen or teachers) is recommended before a public launch.
