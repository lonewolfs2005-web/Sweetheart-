# Maintenance Plan

Launching is not finishing. Defence-exam content goes stale every cycle, and a stale fact (age limit, pattern, board location) can mislead a candidate.

## 1. Calendar (aligned to the exam cycle)

| When | Task | Owner |
|---|---|---|
| **Every release** | Run `npm test` + e2e; bump the SW `VERSION`; check the privacy policy | Dev |
| **Weekly** | Review client-error and 5xx dashboards; triage user feedback; check AI spend | Dev |
| **Monthly** | Update the Node base image; `npm update` (optional SDK only); review the rate-limit and abuse logs | Dev |
| **Each CDS notification** (~Dec & ~May) | Verify `data/exams.js`: eligibility, ages, pattern, marking, academies, gender eligibility | Content |
| **Each AFCAT notification** (~Jun & ~Dec) | Verify the AFCAT section, branches, EKT, the age rules | Content |
| **After each exam** | Add the new paper entry to the archive (`buildPaperArchive` range) once UPSC publishes it; add 20+ new original questions on topics that appeared | Content |
| **Quarterly** | Review fitness standards against the official recruitment sites; review SSB procedure notes (for example, changes to GTO tasks or CPSS); refresh the interview "service knowledge" bank | Content |
| **Yearly** | Full security re-audit (`SECURITY_AUDIT.md`); dependency review; privacy policy review; Play Store policy re-check (data safety form) | Dev |

## 2. Content quality process

1. Each new question needs: a source (book/official document) noted in the PR, an explanation, and a second reviewer.
2. The content test (`test/content.test.js`) blocks malformed items.
3. When user reports or (later) `question_stat` show < 15% or > 98% correct, flag the item for review: it may be wrong or trivial.
4. Time-sensitive facts (current chiefs, recent operations) must **not** go into the static bank. Use the "verify/keep current" pattern in the interview section instead.

## 3. Support

- In-app: Settings → Privacy links to the policy; add a "Report a problem" email link at launch.
- Respond within 72 hours to content-error reports, and fix confirmed wrong answers within 7 days.

## 4. Roadmap: build, measure, learn

**Phase 0, MVP (this release).** Ship to 20–50 real aspirants (NCC cadets, coaching-centre batches, Telegram/Reddit aspirant groups). Measure weekly:
- D7 retention (target > 25%)
- the share of users who complete a mock (target > 40%)
- whether SSB tools are used, which tool, and how often
- top three complaints

**Phase 1 (after validation).** Depends on the data above, but likely candidates are:
- figure-based non-verbal reasoning (images) for OIR/AFCAT;
- TAT/PPDT with real hazy images (commissioned art, not copied);
- a current-affairs module (weekly, curated, with expiry dates on each item);
- push reminders (study and workout streaks);
- a Hindi interface.

**Phase 2.** Optional accounts (still no ads); mentor review of TAT/SD by recommended officers or psychologists; peer GD rooms; Postgres migration.

**Kill/pivot criteria.** If D7 retention is under 10% after two iterations, interview users to find out which job the app is not doing, and narrow the product (for example, an SSB-only app) rather than adding features.
