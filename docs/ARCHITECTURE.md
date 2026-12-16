# System Architecture

## 1. Product scope (MVP)

CommissionPrep is a single app for Indian defence officer aspirants preparing for:

| Area | What the MVP delivers |
|---|---|
| **CDS / AFCAT written exams** | Exam patterns, eligibility, a syllabus tracker, strategy, topic-wise practice, full-length mocks with the real marking schemes, analytics, and a spaced-repetition mistake notebook |
| **Previous papers (10 years)** | Archive index for CDS I/II and AFCAT 1/2, 2017–2026. Each entry links to the official source, can hold a link to the user's own copy, and tracks the user's scores |
| **SSB / AFSB** | 5-day procedure, the 15 OLQs (with self-rating), AFSB/CPSS differences, a timed OIR drill, PPDT, TAT, WAT and SRT runners, a Self Description writer, GTO guidance with lecturette/GD timers, an interview question bank with saved answers, and document, packing and medical checklists |
| **Fitness** | Workout logging, service-specific standards (minimum vs target), progress charts, BMI, and a 12-week periodised plan |
| **AI coach** | Feedback on WAT, SRT, TAT, SD, lecturette and interview responses. Rule-based checks run offline; Claude-based feedback runs when the server has an API key |

The product principle: **build the MVP, test with real aspirants, then expand** (see `MAINTENANCE.md` → Roadmap).

## 2. High-level design

```
┌──────────────────────── Phone / browser ─────────────────────────┐
│  PWA (vanilla ES modules, no framework, no build step)            │
│  ├─ views/        screens (hash router)                           │
│  ├─ lib/          quiz engine, generators, feedback, store, sync  │
│  ├─ data/         exam, SSB, fitness and question content         │
│  ├─ localStorage  ← single source of truth (offline-first)        │
│  └─ sw.js         precaches everything → works with no network    │
└───────────────┬─────────────────────────────────────────────────┘
                │ HTTPS (optional features only)
┌───────────────▼──────────────── Node.js server (zero deps) ───────┐
│  server/app.js   static hosting + JSON API + security headers     │
│  ├─ /api/sync/:id      anonymous encrypted-in-transit backup      │
│  ├─ /api/coach         → Anthropic Claude API (optional)          │
│  ├─ /api/telemetry/error   client crash reports (no PII)          │
│  ├─ /api/health, /api/meta, /api/metrics                          │
│  ├─ storage.js   one JSON file per sync ID (atomic writes)        │
│  ├─ ratelimit.js token bucket per IP                              │
│  └─ log.js       structured JSON logs                             │
└───────────────────────────────────────────────────────────────────┘
```

### Why these choices

| Decision | Reason |
|---|---|
| **PWA instead of native apps** | One codebase for Android, iOS and desktop. Installable from the browser and publishable to the Play Store as a Trusted Web Activity (see `APP_STORE.md`). Most aspirants use mid-range Android phones with patchy data, so offline matters more than native APIs. |
| **No framework, no build step** | Smallest possible attack surface and dependency churn. The whole app is about 190 KB of JavaScript, uncompressed, and any developer can read and change it. |
| **Local-first data** | Works in hostels and trains with no network. No account means nothing to breach and no sign-up friction. |
| **Procedural maths/reasoning** | Unlimited questions with answers computed (not typed by hand), so they are always correct. Tests verify thousands of generated items. |
| **Original question bank, not scraped papers** | Avoids copyright and accuracy problems. Official papers are linked at source (UPSC), and users log their own attempts. |
| **Server optional** | The app is fully usable from static hosting. The server adds backup and AI. |
| **Zero runtime dependencies on the server** | Only Node built-ins. The Anthropic SDK is an *optional* dependency, loaded only when an API key is configured. |

## 3. Client modules

| Module | Responsibility |
|---|---|
| `js/app.js` | Route table, render loop, theme, error reporting, service-worker registration |
| `js/lib/store.js` | State schema, `normalize()` (defensive merge for old or corrupted data), persistence, streak/countdown helpers |
| `js/lib/quiz.js` | Question bank, practice/mock builders, marking schemes (CDS −⅓, AFCAT +3/−1), weak-topic analytics, Leitner spaced repetition |
| `js/lib/generators.js` | Seeded RNG and 30+ maths and reasoning question generators |
| `js/lib/figures.js` | Non-verbal reasoning: figures stored as data (shapes, rotation, mirror) and rendered to SVG with `createElementNS` from whitelisted fields only. Six generators: rotation series, count series, mirror image, water image, odd one out, analogy. Options always have distinct fingerprints. |
| `js/lib/feedback.js` | Offline rule-based feedback for WAT/SRT/TAT/SD with OLQ signal detection |
| `js/lib/sync.js` | Optional cloud backup (random ID + 256-bit key generated on device) |
| `js/lib/ui.js` | DOM helper (text-only, so there is no XSS), timers, accessible SVG chart |
| `js/data/official.js` | Official CDS paper URLs, cut-offs, academy maxima; `whereYouStand`, `parseKey`, `scoreOmr` |
| `js/lib/planner.js` | Builds the week-by-week plan and today's tasks from exam date, hours, weak subjects and due mistakes |
| `js/lib/native.js` | One wrapper over Capacitor plugins (speech, GPS, keep-awake, notifications) with web fallbacks |
| `js/lib/gps.js` | Haversine distance, noisy-fix rejection, splits, pace, weekly target |
| `js/lib/scenes.js` | Original PPDT/TAT pictures drawn as SVG from whitelisted primitives, with a haze filter |
| `js/lib/speech-analysis.js` | Offline analysis of a spoken transcript (pace, fillers, hedges, structure, OLQ cues) |
| `js/lib/sd360.js` | 360° self-description: questionnaire text and blind-spot comparison |
| `js/views/*` | One file per section |

## 4. Server

See `API.md` for endpoints. Key properties:

- Static files are served with path-traversal protection, ETags, and `no-cache` for HTML and the service worker.
- Strict CSP (`script-src 'self'`) and other security headers (see `SECURITY_AUDIT.md`).
- Request body limit: 1 MB. JSON-only. Answering early closes keep-alive connections safely.
- Per-IP rate limits: 60-request burst at 1 request/s for the API; 10 AI-coach calls per hour.
- Retention job deletes sync blobs untouched for 365 days (the privacy policy promise).
- Graceful shutdown on SIGTERM.

## 5. Scaling path

| Stage | Users | Change |
|---|---|---|
| MVP | < 5k | Single container plus a persistent volume (current) |
| Growth | 5k–100k | Swap `storage.js` for Postgres (schema in `DATABASE_SCHEMA.md`) and move the rate limiter to Redis. Run 2+ instances behind a load balancer. Put a CDN in front for static files. |
| Scale | 100k+ | Move static files to object storage plus CDN, and run the API on a serverless or container platform. Run AI coach calls through a queue with per-user quotas. Content becomes a CMS-backed JSON feed with versioning. |

## 6. Content pipeline

Content lives in `public/js/data/*.js` as plain data. To add questions, append them to the bank. `test/content.test.js` validates the shape, uniqueness and answer index of every item. Facts that change (ages, standards, board locations) carry a "verify with the official notification" note in the UI. They are reviewed every exam cycle (see `MAINTENANCE.md`).
