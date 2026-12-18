// Quiz engine: question bank access, mock-test assembly, scoring and the
// spaced-repetition "mistake notebook". Pure functions — no DOM — so they are
// unit-tested in Node.
import english from '../data/questions-english.js';
import english2 from '../data/questions-english-2.js';
import { GK, MILITARY } from '../data/questions-gk.js';
import gk2 from '../data/questions-gk-2.js';
import military2 from '../data/questions-military-2.js';
import { currentAffairsQuestions } from '../data/current-affairs.js';
import { generate, rng } from './generators.js';
import { generateFigures } from './figures.js';
import { weakTopics, dueMistakes } from './analytics.js';

export { weakTopics, dueMistakes };

// Difficulty of the original 161 questions (v1.0 had none, so all showed as
// Medium). Judged by how commonly the fact or rule is known and how close the
// distractors are; anything not listed is Medium.
const ORIGINAL_EASY = 'en-2 en-4 en-5 en-8 en-9 en-12 en-13 en-14 en-15 en-17 en-19 en-21 en-23 en-24 en-26 en-27 en-29 en-30 en-38 en-40 en-45 en-47 en-49 gk-3 gk-4 gk-10 gk-11 gk-13 gk-18 gk-25 gk-26 gk-36 gk-37 gk-38 gk-39 gk-40 gk-42 gk-44 gk-45 gk-46 gk-47 gk-49 gk-50 gk-51 gk-53 gk-54 gk-55 gk-56 gk-57 gk-58 gk-59 gk-62 gk-64 gk-67 gk-68 gk-72 gk-78 gk-79 gk-80 ma-11 ma-15 ma-18 ma-20 ma-21';
const ORIGINAL_HARD = 'en-1 en-3 en-7 en-25 en-28 en-33 en-35 en-37 en-41 en-42 en-44 en-46 en-48 en-50 en-54 en-56 gk-8 gk-9 gk-12 gk-14 gk-21 gk-22 gk-27 gk-28 gk-29 gk-32 gk-33 gk-43 gk-60 gk-61 gk-65 gk-66 gk-70 gk-71 gk-76 gk-77 ma-4 ma-5 ma-8 ma-9 ma-10 ma-14 ma-19 ma-22 ma-25';
const ORIGINAL_LEVEL = Object.fromEntries([...ORIGINAL_EASY.split(' ').map((id) => [id, 1]), ...ORIGINAL_HARD.split(' ').map((id) => [id, 3])]);

const hashStr = (str) => [...str].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);

// Option order is shuffled once per question (deterministically, by id) so
// the correct answer is spread evenly over A–D. Questions whose options are
// positional (error spotting A/B/C/D, "No improvement", "None of these") keep
// their order.
const POSITIONAL = /^(no improvement|no error|none of (the above|these)|all of (the above|these)|both|neither)/i;
export function balanceOptions(q) {
  if (q.options.join('|') === 'A|B|C|D' || q.options.some((o) => POSITIONAL.test(o))) return q;
  const r = rng(hashStr(q.id));
  const perm = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  return { ...q, options: perm.map((i) => q.options[i]), a: perm.indexOf(q.a) };
}

// Questions without an explicit level are treated as medium (2).
export const STATIC_BANK = [...english, ...english2, ...GK, ...gk2, ...MILITARY, ...military2, ...currentAffairsQuestions()]
  .map((q) => balanceOptions(q.level ? q : { ...q, level: ORIGINAL_LEVEL[q.id] || 2 }));
export const SUBJECTS = ['English', 'General Knowledge', 'Current Affairs', 'Military Aptitude', 'Elementary Mathematics', 'Reasoning', 'Non-verbal Reasoning'];
export const LEVELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

export const MARKING = {
  cds: { correct: 1, wrong: -1 / 3, label: '+1, −⅓ (scaled to paper marks)' },
  afcat: { correct: 3, wrong: -1, label: '+3, −1' },
  practice: { correct: 1, wrong: 0, label: 'No negative marking' },
};

function shuffleWith(r, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function staticTopics(subject) {
  return [...new Set(STATIC_BANK.filter((q) => q.subject === subject).map((q) => q.topic))];
}

// Build a practice set. Static subjects sample from the bank; maths and
// reasoning are generated fresh. Weak topics (from history) are weighted up.
export function buildPractice({ subject, topic = null, count = 10, seed = Date.now(), weakTopics = [], level = null }) {
  const r = rng(seed);
  if (subject === 'Non-verbal Reasoning') return generateFigures(count, seed, topic || null);
  if (subject === 'Elementary Mathematics' || subject === 'Reasoning') {
    return generate(subject, count, seed, topic || null);
  }
  let pool = STATIC_BANK.filter((q) => q.subject === subject && (!topic || q.topic === topic) && (!level || q.level === Number(level)));
  if (weakTopics.length && !topic) {
    const weak = pool.filter((q) => weakTopics.includes(q.topic));
    pool = [...weak, ...pool]; // duplicates raise the odds; de-duplicated below
  }
  const picked = [];
  const seen = new Set();
  for (const q of shuffleWith(r, pool)) {
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    picked.push(q);
    if (picked.length >= count) break;
  }
  return picked;
}

// Mock blueprints. The numbered series (e.g. "cds-english-3") are full-length
// papers with a fixed seed, so "Mock 3" is the same paper every time and can be
// re-attempted and compared. Questions can repeat across mocks in the same
// series because the English/GK bank is finite.
export const MOCKS = {
  'cds-maths': { exam: 'cds', title: 'CDS Elementary Maths — full mock', minutes: 120, marksPerPaper: 100, parts: [{ subject: 'Elementary Mathematics', count: 100 }] },
  'cds-english': { exam: 'cds', title: 'CDS English — full mock', minutes: 120, marksPerPaper: 100, parts: [{ subject: 'English', count: 120 }] },
  'cds-gk': { exam: 'cds', title: 'CDS General Knowledge — full mock', minutes: 120, marksPerPaper: 100, parts: [{ subject: 'General Knowledge', count: 108 }, { subject: 'Current Affairs', count: 12 }] },
  afcat: { exam: 'afcat', title: 'AFCAT — full mock (100 questions)', minutes: 120, parts: [
    { subject: 'General Knowledge', count: 20 }, { subject: 'Military Aptitude', count: 10 },
    { subject: 'English', count: 30 }, { subject: 'Elementary Mathematics', count: 15, label: 'Numerical Ability' },
    { subject: 'Reasoning', count: 13 }, { subject: 'Non-verbal Reasoning', count: 12, label: 'Spatial ability' },
  ] },
  'oir-drill': { exam: 'practice', title: 'OIR drill (verbal + non-verbal)', minutes: 10, parts: [{ subject: 'Reasoning', count: 12 }, { subject: 'Non-verbal Reasoning', count: 8 }] },
};

export const SERIES = ['cds-english', 'cds-gk', 'cds-maths', 'afcat'];
export const SERIES_SIZE = 10;
const seedOf = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export function buildMock(id, seed = Date.now()) {
  const m = /^(.+)-(\d+)$/.exec(id);
  let bp = MOCKS[id];
  let title;
  if (!bp && m && SERIES.includes(m[1]) && Number(m[2]) >= 1 && Number(m[2]) <= SERIES_SIZE) {
    bp = MOCKS[m[1]];
    seed = seedOf(m[1]) * 100 + Number(m[2]);
    title = `${bp.title.replace(/ — full mock.*$/, '').replace(/ — .*$/, '')} — Mock ${m[2]} of ${SERIES_SIZE}`;
  }
  if (!bp) throw new Error(`Unknown mock ${id}`);
  const qs = [];
  bp.parts.forEach((p, i) => {
    qs.push(...buildPractice({ subject: p.subject, count: p.count, seed: seed + i * 7919 }));
  });
  return { id, ...bp, ...(title ? { title } : {}), questions: qs };
}

// answers: array of chosen option index or null (skipped), aligned with questions.
export function score(questions, answers, scheme = 'practice', marksPerPaper = null) {
  const m = MARKING[scheme] || MARKING.practice;
  let correct = 0, wrong = 0, skipped = 0;
  const byTopic = {};
  questions.forEach((q, i) => {
    const ch = answers[i];
    const t = (byTopic[`${q.subject} · ${q.topic}`] ||= { correct: 0, wrong: 0, skipped: 0 });
    if (ch == null) { skipped++; t.skipped++; }
    else if (ch === q.a) { correct++; t.correct++; }
    else { wrong++; t.wrong++; }
  });
  let raw = correct * m.correct + wrong * m.wrong;
  let max = questions.length * m.correct;
  if (scheme === 'cds' && marksPerPaper) {
    // CDS papers are 100 marks regardless of question count; scale.
    const per = marksPerPaper / questions.length;
    raw = (correct - wrong / 3) * per;
    max = marksPerPaper;
  }
  const attempted = correct + wrong;
  return {
    total: questions.length, correct, wrong, skipped,
    score: Math.round(raw * 100) / 100, max,
    accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
    byTopic,
  };
}

// Topics where accuracy < 60% over at least 3 attempts, worst first.

// ---------------- Spaced repetition (Leitner boxes) ----------------
const DAY = 86400000;
const BOX_INTERVALS = [0, 1, 3, 7, 16, 35]; // days

export function recordMistake(notebook, q, now = Date.now()) {
  const nb = { ...notebook };
  const prev = nb[q.id];
  nb[q.id] = { q: snapshot(q), box: 0, wrong: (prev?.wrong || 0) + 1, due: now, added: prev?.added || now };
  return nb;
}

export function reviewResult(notebook, id, wasCorrect, now = Date.now()) {
  const nb = { ...notebook };
  const e = nb[id];
  if (!e) return nb;
  if (wasCorrect) {
    const box = e.box + 1;
    if (box >= BOX_INTERVALS.length) { delete nb[id]; return nb; } // mastered
    nb[id] = { ...e, box, due: now + BOX_INTERVALS[box] * DAY };
  } else {
    nb[id] = { ...e, box: 0, wrong: e.wrong + 1, due: now };
  }
  return nb;
}


function snapshot(q) {
  const { id, subject, topic, q: text, options, a, explanation, figure, optionFigs } = q;
  return { id, subject, topic, q: text, options, a, explanation, ...(figure !== undefined ? { figure } : {}), ...(optionFigs ? { optionFigs } : {}) };
}
