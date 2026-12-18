# Testing Report

**Build:** 1.3.0 · **Date:** 18 Dec 2026 · **Environment:** Node 22.23, Chromium (Playwright), Linux

## Summary

| Suite | Command | Result |
|---|---|---|
| Unit, content & API tests | `npm test` | **57 / 57 passed** |
| End-to-end browser smoke test (mobile 390×844 + desktop) | `npm run test:e2e` | **26 / 26 steps passed, 0 JavaScript errors** |

| Lighthouse 12 (mobile, local server) | `npx lighthouse http://127.0.0.1:8080/` | **Performance 100 · Accessibility 100 · Best practices 100 · SEO 100** (v1.3: FCP 1.0 s, LCP 1.6 s, TBT 10 ms, 102 KiB) |

Both suites run in CI on every push (`.github/workflows/ci.yml`), along with a Docker build.

## 00. v1.3 app review: flaws found and fixed

A reviewer-style pass on v1.2.1 tested every screen on a 320 px phone and in dark mode, ran an axe-core WCAG 2 AA scan and Lighthouse, inspected the APK, and probed edge cases. Results after the fixes:

| Check | v1.2.1 | v1.3.0 |
|---|---|---|
| axe-core WCAG 2 A/AA violations (26 screens × 2 modes) | 5 rules, incl. dark-mode button contrast 2.3:1 on ~15 screens | **0** |
| Screens scrolling sideways at 320 px | 4 | **0** |
| Lighthouse performance / LCP / Home download | 96 / 2.6 s / 182 KiB | **100 / 1.6 s / 102 KiB** (screens load on demand) |
| APK | debuggable, public signing key | release build; key rotation ready (`APP_STORE.md` → Signing) |

| Flaw | Fix | Test |
|---|---|---|
| Answer sheet read UPSC's 4-series key table as series A for everyone | Parser picks the chosen series' column; live preview of what was read | `v12.test.js` table test; e2e switches to series C and checks the score |
| A short numbered key ("1-a, 2-b, 3-e") fell back to reading letters and shifted answers | Numbered form is used whenever numbers are present | `v12.test.js` |
| Saving failed silently when storage was full | Toast with what to do | manual (storage quota) |
| "Export backup" did nothing in the Android app | Filesystem + Share plugins → Android share sheet | needs a device (see below) |
| Cloud backup offered in the APK with no server | Explains it and points to file backup; Home reminds every 14 days | e2e |
| Planner showed "−17 days" for a past date; 0 hours still planned 75 min | Past date flagged; study tasks scale to the hours set | `v13.test.js` |
| GPS stopped when the screen locked | Background-geolocation foreground service with notification | needs a device |
| Exact-alarm permission (Play-restricted) | Removed; reminders inexact | manifest |
| 80% of questions labelled Medium (Easy practice repeated quickly) | Real levels for the original 161: now 95 / 295 / 118 (+69 new) | `v13.test.js` |
| Military Aptitude 25 questions | +69 (94) | `v13.test.js` |
| Wrong answer: "longest river flowing entirely within India" marked Ganga | Question reworded ("longest river in India"); explanation names the Godavari | review |
| 3 vocabulary words tested twice | Replaced | `v13.test.js` |
| Current affairs: 19 items, no official sources | 23 items, 18 quiz questions, 6+ with All India Radio/PIB/army.mil sources; each link labelled by type | `v13.test.js` |

**Not verified here:** the APK was never run on a phone or emulator in this environment. Background GPS, the share-sheet export, reminders and microphone need a real-device check.

## 0. v1.2 features (`test/v12.test.js`, 15 tests)

- Official papers: 20 CDS sittings, 60 distinct https links on upsc.gov.in. The links were spot-checked and return `200 application/pdf`.
- Cut-offs: every value is within its maximum. AFA is the highest written cut-off in every sitting, and final ≥ written.
- Answer-key parser (numbered or plain letters, dropped questions) and OMR scoring (−⅓) are checked against hand-computed values.
- "Where you stand" projects missing papers and enforces the 20% per-paper minimum.
- Question bank: ≥ 500 questions, unique ids, distinct options, levels 1–3. **Answer positions are balanced** (no letter above 30%).
- Every current-affairs item has an https source. The mock series is stable per mock number and full length.
- Composed PPDT/TAT pictures: 180 distinct layouts, every person inside the frame, ids round-trip. Vocabulary: unique words, complete entries, a stable word of the day.
- Planner phases, GPS (haversine, rejects noisy fixes, km splits, +10% target), speech analysis (fillers, wpm, structure), 360° SD comparison, scene primitives.

### Competitor comparison (v1.2.1)

Compared against Target SSB, SSB Buddy, PW and SSBCrack store listings. Gaps found and closed:

| Gap | Change |
|---|---|
| Others advertise hundreds of PPDT/TAT pictures; we had 14 | A scene composer (9 settings × 10 casts × mirror) adds 180 original pictures. Review text is generated from the same data, so it always matches the sketch. The first render had people overlapping furniture in room scenes; fixed after visual review. |
| Daily vocabulary / newspaper words (Target SSB) | A word-of-the-day card on Home: 90 exam words with meaning, synonym, antonym and an original example |

Not copied: peer voting and all-India rank need a server with accounts and moderation. They stay on the roadmap (`docs/PRODUCT.md`).

### Defects found and fixed during v1.2 testing

| Defect | Fix |
|---|---|
| The new hand-written questions had a heavy answer-position bias (B correct in 57% of them), so guessing "B" would have scored well | `balanceOptions()` deterministically shuffles options per question id. Positional sets ("No improvement", "All of these") are left alone. Positions are now 118/139/123/128. |
| Four English items had arguably two correct answers (en-291, 304, 362, 364) | Rewritten |
| GK facts: "third-highest peak", OTA location, Ghadar HQ | Corrected; an unverifiable athlete ranking was removed |
| Browser speech recognition could hang if the engine never started | 5 s start timeout with a clear error; the typed-transcript fallback always works |
| E2E expectation for OMR scoring was wrong (0.67 instead of 0.33) | Test fixed (1 right, 2 wrong × ⅓ = 0.33) |

## 1. Content integrity (`test/content.test.js`)

- All 161 hand-written questions (English 56, GK 80, Military Aptitude 25) have 4 distinct options, a valid answer index, a topic, an explanation and a unique ID.
- All 33 maths and reasoning generators were run on 300 seeds each (~9,900 generated questions). Every one is well-formed with 4 distinct options.
- **Answer correctness is recomputed independently** for simple interest, HCF/LCM and clock angles (600 cases).
- Generation is deterministic per seed, and the topic filter works.
- The paper archive has exactly 40 entries (10 years × 4 papers), all with https sources.
- SSB content: ≥ 100 unique WAT words, ≥ 60 SRT situations, exactly 15 OLQs, 6 procedure stages, ≥ 30 interview questions.
- The fitness plan has 12 weeks × 7 days, and every standard references a known exercise.

### Non-verbal reasoning (`test/figures.test.js`)

- All 6 figure generators run on 300 seeds each: every question has 4 options with **visually distinct** figures (fingerprint check) and a valid answer.
- Answer correctness is recomputed independently for mirror/water images, rotation series and odd-one-out.
- The AFCAT mock contains exactly 12 non-verbal questions (total still 100).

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
- Static text assets are gzip-compressed (and decode intact); images are not.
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
18. **Non-verbal:** a figure quiz renders 4 SVG options labelled A–D, with no stray `null`/`undefined` text

## 5. Defects found during testing (all fixed)

| # | Defect | Fix |
|---|---|---|
| D1 | A syntax error in `fitness.js` (an extra parenthesis) prevented the app from loading at all; unit tests did not import view files | Fixed, and a new test now syntax-checks every client file |
| D2 | Answering before reading a request body (415/401) desynchronised keep-alive connections, so the next request hung | The server now sends `Connection: close` and drains the request when it answers early |
| D3 | The quiz screen had no `<h1>` (accessibility and test locator) | A heading was added |
| D4 | Toasts stacked on top of each other | A new toast now replaces the previous one |
| D5 | The word "null" appeared under quiz options: native `replaceChildren()` turns `null` into text (also affected the results and SSB screens) | A `kids()` helper filters empty children before every `replaceChildren()` call; e2e step 18 guards against regressions |
| D6 | Figure options were labelled redundantly ("A. Option A") | Figure options show only the letter |
| D7 | Lighthouse: no text compression (130 KiB of possible savings) | The server gzips text assets; Performance went from 96 to 99 |

## 6. Not yet tested / known gaps

- **Real users.** No usability testing with aspirants has happened yet. This is the next step (see `MAINTENANCE.md` → Roadmap).
- Real devices (low-end Android, iOS Safari): to test on the deployed HTTPS URL. Re-run Lighthouse there too, because the local run had no HTTPS or CDN.
- The live Anthropic API was not called in tests (no key in CI). The integration uses the official SDK; the first production call should be watched.
- Load testing: not done. Expected load is light because of the offline-first design.
- Content facts were checked against public sources. Open items are in `CONTENT_VERIFICATION.md`.
- Factual review of content by a second person (ex-servicemen or teachers) is recommended before a public launch.
