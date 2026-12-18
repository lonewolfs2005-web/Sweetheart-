# Content Verification Log

Exam rules change every year. This log records which facts in the app were checked, against what, and which are still uncertain. **Before each exam cycle, re-check every row against the latest official notification** (UPSC for CDS; the IAF careers portal for AFCAT). These are the only authoritative sources. The sources below are secondary (coaching and news sites) and were used for cross-checking only.

Last checked: 18 Dec 2026.

**Corrected in v1.3:** gk-13 marked the Ganga as the "longest river flowing entirely within India". The Ganga flows on into Bangladesh, so that answer is the Godavari. The question now asks for the longest river in India (Ganga), and the explanation names the Godavari. gk-15 now notes India's claim to K2.

## Confirmed (several independent sources agree)

| Fact in the app | Where it lives | Sources |
|---|---|---|
| CDS: negative marking of ⅓ of the question's marks | `data/exams.js`, `lib/quiz.js` | [PW](https://www.pw.live/defence/exams/cds-eligibility), [Careers360](https://competition.careers360.com/articles/cds-eligibility-criteria) |
| AFCAT: 100 questions, 300 marks, 2 hours, +3 / −1 | `data/exams.js`, `lib/quiz.js` | [Careers360](https://competition.careers360.com/articles/afcat-exam-pattern), [Shiksha](https://www.shiksha.com/exams/afcat) |
| AFCAT ages: Flying 20–24, Ground Duty 20–26 | `data/exams.js` | [Shiksha](https://www.shiksha.com/exams/afcat) |
| Army PFT: 2.4 km in 15 min, 13 push-ups, 25 sit-ups, 6 chin-ups, 3–4 m rope | `data/fitness.js` | [Testbook](https://testbook.com/amp/defence/ssb-medical-test) and coaching guides |
| 5 AFSBs: Dehradun, Mysuru, Gandhinagar, Varanasi, Guwahati (moved from Kanchrapara in 2021) | `data/ssb.js` | [PW](https://pw.live/defence/exams/list-of-ssb-centers-in-india), [Doon Defence Dreamers](https://doondefencedreamers.com/ssb-centers-in-india-complete-guide/) |
| MiG-21 retired on 26 Sep 2025 at Chandigarh (current-affairs question) | `data/questions-gk.js` | [News On AIR](https://www.newsonair.gov.in/indian-air-force-bids-farewell-to-legendary-mig-21-after-six-decades-of-service) |

## Official data added in v1.2 (primary sources)

| Data | Where it lives | Source |
|---|---|---|
| CDS question papers 2017-I to 2026-II (60 PDFs) | `data/official.js` | UPSC previous question papers pages, e.g. https://upsc.gov.in/examinations/previous-question-papers |
| CDS cut-off marks, 14 sittings, written and final per academy | `data/official.js` (each row links its UPSC PDF) | UPSC "Cut-off Marks" notices, https://upsc.gov.in/examinations/cutoff-marks |
| Answer keys | Linked, not copied | https://upsc.gov.in/examinations/answer-key |
| Current affairs Sep–Dec 2026 | `data/current-affairs.js`, every item has its own news or PIB link | See the file |

**Why the questions are linked, not copied.** UPSC's copyright policy says its material "may be reproduced free of charge after taking proper permission". We have no such permission, so the app opens the official PDF (15–45 MB scans) and provides an answer sheet and key-based scoring. To bundle the questions, write to UPSC for permission first.

**Not available:** AFCAT papers and cut-offs are not officially published, and the IAF careers site could not be reached. The app does not invent AFCAT cut-offs.

## Uncertain: the app now says so in its text

| Item | What the app says now | Why |
|---|---|---|
| EKT (Engineering Knowledge Test) with AFCAT | "Sources disagree on whether EKT is still held; check the current notification" | Secondary sources conflict for recent cycles |
| CPSS is a once-in-a-lifetime test | "Widely described as once-in-a-lifetime… confirm the current rule" | No primary source found |
| IAF fitness: 1.6 km in 10 min, 10 push-ups, 3 chin-ups | Labelled "commonly cited guidance". The sit-ups figure is marked unconfirmed | [Testbook](https://testbook.com/amp/afcat/physical-standard-test) gives running, push-ups and chin-ups only |
| Flying-branch candidates' choice of AFSB | Notes that only certain boards may be available | Depends on the notification |
| Chief of the Air Staff (Dec 2026) | "Check the official IAF site" | News sources conflict |
| Current-affairs items dated "scheduled" (e.g. INS Amini on 18 Dec) | Marked as scheduled | The event had not happened when written |
| CDS ages and women's eligibility per academy | Shown as an indicative range; the user is pointed to the UPSC notice | Changed in recent years; sources conflict |

## Not fact-checkable by design

- **Previous-year papers:** the app does **not** reproduce question papers. It links to the official UPSC archive and the IAF portal, and holds original practice questions written in the same style. This avoids copyright issues and invented "PYQs".
- **Generated questions (maths, reasoning, figures):** the answers are computed, not typed. Correctness is verified by tests (`test/content.test.js`, `test/figures.test.js`).
- **SSB advice (OLQs, TAT/WAT/SRT tips):** this is widely published guidance, not official rules. The app presents it as guidance.

## Before public launch

1. A second person (an ex-serviceman, an SSB-recommended candidate, or a coaching teacher) reviews `data/ssb.js`, `data/questions-gk.js` and `data/fitness.js`.
2. Replace every "uncertain" row with the wording from the latest official notification.
3. Add the date of that check here.
