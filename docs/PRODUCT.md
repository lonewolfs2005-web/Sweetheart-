# Product Brief: Problem, Users, MVP

## Problem

Officer aspirants (CDS and AFCAT, then the SSB/AFSB) typically juggle:
- PDFs of past papers scattered across Telegram groups,
- separate coaching material for written exams and the SSB,
- no structured way to practise psych tests under real timing,
- fitness preparation with no tracking against service standards.

Many attempt the SSB several times. Repeat-attempt candidates most often struggle with psych tests (WAT/SRT/TAT) and with consistency between their PIQ, SD and interview answers. These are areas where timed practice plus feedback helps.

## Target users

1. **Primary:** 19–25-year-old graduates/final-year students preparing for CDS or AFCAT, often self-studying on a mid-range Android phone with unreliable data.
2. **Secondary:** recommended-but-not-selected or screened-out SSB candidates preparing for a re-attempt.
3. **Tertiary:** NCC cadets and coaching-centre batches (distribution channel).

## Value proposition

> One offline app for the whole path to a commission: written exam → SSB/AFSB → fitness.

## MVP features (built)

See `ARCHITECTURE.md` §1. Deliberately **out** of the MVP: accounts, payments, video lessons, current affairs (goes stale fast), image-based reasoning, chat/community.

## Validation plan (before expanding)

| Hypothesis | Test | Success signal |
|---|---|---|
| Aspirants want written-exam and SSB prep in one app | 30–50 testers from NCC and aspirant groups | > 40% use both the exam and SSB sections in week 1 |
| Timed psych-test practice is the most valuable SSB feature | Count sessions per tool | WAT/SRT/TAT sessions ≥ 3 per active user per week |
| Offline matters | Ask in the exit survey | > 50% say they used it without data |
| AI feedback is worth its cost | Coach calls and a thumbs-up/down prompt (Phase 1) | ≥ 60% find it useful |
| Fitness tracking adds retention | D7 retention of fitness loggers vs non-loggers | Loggers retain better |

## Content honesty rules

- Never fabricate "previous year questions". The bank is original practice material, clearly labelled. Official papers are linked at their source.
- Every changeable rule carries "verify with the official notification".
- No claims of guaranteed selection; no official insignia.
