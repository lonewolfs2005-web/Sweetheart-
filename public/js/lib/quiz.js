// Quiz engine: question bank access, mock-test assembly, scoring and the
// spaced-repetition "mistake notebook". Pure functions — no DOM — so they are
// unit-tested in Node.
import english from '../data/questions-english.js';
import { GK, MILITARY } from '../data/questions-gk.js';
import { generate, rng } from './generators.js';
import { generateFigures } from './figures.js';

export const STATIC_BANK = [...english, ...GK, ...MILITARY];
export const SUBJECTS = ['English', 'General Knowledge', 'Military Aptitude', 'Elementary Mathematics', 'Reasoning', 'Non-verbal Reasoning'];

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
export function buildPractice({ subject, topic = null, count = 10, seed = Date.now(), weakTopics = [] }) {
  const r = rng(seed);
  if (subject === 'Non-verbal Reasoning') return generateFigures(count, seed, topic || null);
  if (subject === 'Elementary Mathematics' || subject === 'Reasoning') {
    return generate(subject, count, seed, topic || null);
  }
  let pool = STATIC_BANK.filter((q) => q.subject === subject && (!topic || q.topic === topic));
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

// Full-length mock blueprints. CDS English/GK sizes are capped by the size of
// the original static bank; the UI says so.
export const MOCKS = {
  'cds-maths': { exam: 'cds', title: 'CDS Elementary Maths — full mock', minutes: 120, marksPerPaper: 100, parts: [{ subject: 'Elementary Mathematics', count: 100 }] },
  'cds-english': { exam: 'cds', title: 'CDS English — sectional mock', minutes: 60, marksPerPaper: 100, parts: [{ subject: 'English', count: 50 }] },
  'cds-gk': { exam: 'cds', title: 'CDS General Knowledge — sectional mock', minutes: 60, marksPerPaper: 100, parts: [{ subject: 'General Knowledge', count: 60 }] },
  afcat: { exam: 'afcat', title: 'AFCAT — full mock (100 questions)', minutes: 120, parts: [
    { subject: 'General Knowledge', count: 20 }, { subject: 'Military Aptitude', count: 10 },
    { subject: 'English', count: 30 }, { subject: 'Elementary Mathematics', count: 15, label: 'Numerical Ability' },
    { subject: 'Reasoning', count: 13 }, { subject: 'Non-verbal Reasoning', count: 12, label: 'Spatial ability' },
  ] },
  'oir-drill': { exam: 'practice', title: 'OIR drill (verbal + non-verbal)', minutes: 10, parts: [{ subject: 'Reasoning', count: 12 }, { subject: 'Non-verbal Reasoning', count: 8 }] },
};

export function buildMock(id, seed = Date.now()) {
  const bp = MOCKS[id];
  if (!bp) throw new Error(`Unknown mock ${id}`);
  const qs = [];
  bp.parts.forEach((p, i) => {
    qs.push(...buildPractice({ subject: p.subject, count: p.count, seed: seed + i * 7919 }));
  });
  return { id, ...bp, questions: qs };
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
export function weakTopics(attempts, limit = 5) {
  const agg = {};
  for (const at of attempts) {
    for (const [k, v] of Object.entries(at.byTopic || {})) {
      const a = (agg[k] ||= { correct: 0, wrong: 0 });
      a.correct += v.correct; a.wrong += v.wrong;
    }
  }
  return Object.entries(agg)
    .map(([k, v]) => ({ key: k, topic: k.split(' · ')[1], subject: k.split(' · ')[0], n: v.correct + v.wrong, acc: v.correct / Math.max(1, v.correct + v.wrong) }))
    .filter((x) => x.n >= 3 && x.acc < 0.6)
    .sort((a, b) => a.acc - b.acc)
    .slice(0, limit);
}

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

export function dueMistakes(notebook, now = Date.now()) {
  return Object.values(notebook).filter((e) => e.due <= now).map((e) => e.q);
}

function snapshot(q) {
  const { id, subject, topic, q: text, options, a, explanation, figure, optionFigs } = q;
  return { id, subject, topic, q: text, options, a, explanation, ...(figure !== undefined ? { figure } : {}), ...(optionFigs ? { optionFigs } : {}) };
}
