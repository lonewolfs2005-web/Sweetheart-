# CommissionPrep: CDS · AFCAT · SSB/AFSB · Fitness

An offline-first app (installable PWA plus an optional Node backend) for Indian defence officer aspirants. It covers the written exam, the Services/Air Force Selection Board, and physical preparation.

| Section | What's inside |
|---|---|
| **Exams** | CDS & AFCAT patterns, eligibility, marking, syllabus tracker, strategy, official links |
| **Official CDS papers** | Direct links to all 60 official UPSC question papers (English, GK, Maths) from 20 sittings, 2017-I to 2026-II, plus an **answer sheet** for each paper: timed OMR bubbles that you score by pasting UPSC's official key |
| **Cut-offs & where you stand** | Official UPSC written and final cut-offs for IMA/INA/AFA/OTA across 14 sittings (2018–2025), trend charts, and a calculator that compares your mock scores with them |
| **Current affairs** | Monthly packs (Sep–Dec 2026) with a source link for every item, plus a quiz for each month |
| **Study planner** | A daily plan built from your exam date, hours, weak subjects and mistakes due for review, with phases and optional daily reminders |
| **Previous papers** | 10-year archive (2017–2026) of CDS I/II and AFCAT 1/2: official sources, your own copy links, score log |
| **Practice** | 570+ hand-written questions with Easy/Medium/Hard levels and topic practice with explanations; a **10-mock series** for each CDS paper and AFCAT at full length; unlimited generated maths, verbal reasoning and **non-verbal (figure) reasoning** questions; full CDS Maths and AFCAT mocks with real marking and timer; analytics; spaced-repetition mistake notebook |
| **SSB & AFSB** | 194 original drawn pictures for PPDT/TAT (hazy for PPDT), **speak-aloud practice** for narration, lecturette and interview with a delivery analysis, a **360° SD builder** that compares what parents, teachers and friends say, 5-day procedure, 15 OLQs + self-rating, AFSB & CPSS, timed OIR / PPDT / TAT / WAT / SRT / SD tools, GTO guide with lecturette & GD timers, interview question bank with saved answers, documents/packing/medical checklists |
| **Fitness** | **GPS run tracker** (keeps tracking with the screen off; 1.6 / 2.4 km test modes, splits, pace, weekly +10% target), workout logging, Army/Navy/Air Force standards (minimum vs target), progress charts, BMI, 12-week plan |
| **AI coach** | Offline rule-based feedback; Claude-powered OLQ feedback when the server has an API key |

## Quick start

```bash
npm install     # optional: only installs the AI SDK
npm start       # → http://localhost:8080
npm test        # 57 unit/content/API tests
npm run test:e2e   # browser smoke test (Playwright + Chromium)
```

To enable the AI coach, set `ANTHROPIC_API_KEY` on the server. See `docs/DEPLOYMENT.md`.

## Launch checklist

| Item | Status | Document |
|---|---|---|
| System architecture | ✅ | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Database schema | ✅ | [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) |
| Frontend | ✅ | `public/` |
| Backend | ✅ | `server/` |
| API documentation | ✅ | [docs/API.md](docs/API.md) |
| Testing report | ✅ (57/57 unit, 26/26 e2e, 0 axe violations, Lighthouse 100/100/100/100) | [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md) |
| Security audit | ✅ | [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) |
| Production deployment | ✅ ready (Dockerfile + CI); **needs your hosting account & domain** | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Privacy policy | ✅ | [public/privacy.html](public/privacy.html), [docs/PRIVACY_POLICY.md](docs/PRIVACY_POLICY.md) |
| App store publication | 📋 steps ready; **needs your Play Console account** | [docs/APP_STORE.md](docs/APP_STORE.md) |
| Monitoring system | ✅ built in; alerts need your monitoring account | [docs/MONITORING.md](docs/MONITORING.md) |
| Maintenance plan | ✅ | [docs/MAINTENANCE.md](docs/MAINTENANCE.md) |
| Content fact-check log | ✅ (with open items) | [docs/CONTENT_VERIFICATION.md](docs/CONTENT_VERIFICATION.md) |
| Product / MVP validation plan | ✅ | [docs/PRODUCT.md](docs/PRODUCT.md) |

## Important notes on content

- **Previous papers are not bundled.** UPSC publishes official CDS papers on its website, and the archive links to them. Official AFCAT papers are not released. The app never presents invented questions as real past papers.
- **Official questions are linked, not copied.** UPSC's copyright notice allows reproduction only "after taking proper permission", so the app opens the official PDF and gives you an answer sheet to attempt it on. Cut-off marks are facts from UPSC's published notices and are included with their sources.
- The practice bank (570+ hand-written questions plus 33 generators) is **original** material written in exam style.
- Eligibility, standards and procedures change: the app tells users to verify with the official notification.
- Not affiliated with UPSC, the MoD, or the Indian Army, Navy or Air Force.

`sweetheart-drift.zip` is an unrelated earlier upload and was left untouched.
