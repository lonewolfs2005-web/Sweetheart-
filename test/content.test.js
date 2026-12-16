// Content integrity: every question is well-formed, every generator produces
// valid questions with a single, correct, distinct answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import english from '../public/js/data/questions-english.js';
import { GK, MILITARY } from '../public/js/data/questions-gk.js';
import { MATHS, REASONING, rng, generate, topicsFor } from '../public/js/lib/generators.js';
import { EXAMS, buildPaperArchive } from '../public/js/data/exams.js';
import { WAT_WORDS, SRT_SITUATIONS, OLQS, SSB_PROCEDURE, INTERVIEW_QUESTIONS, PICTURE_PROMPTS } from '../public/js/data/ssb.js';
import { PLAN, STANDARDS, EXERCISES } from '../public/js/data/fitness.js';

const BANK = [...english, ...GK, ...MILITARY];

function checkQuestion(q, where) {
  assert.ok(q.q && typeof q.q === 'string', `${where}: text`);
  assert.equal(q.options.length, 4, `${where}: 4 options`);
  assert.equal(new Set(q.options.map(String)).size, 4, `${where}: options distinct → ${q.options.join(' | ')}`);
  assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, `${where}: answer index`);
  assert.ok(q.topic, `${where}: topic`);
}

test('static bank: well-formed, unique ids', () => {
  const ids = new Set();
  for (const q of BANK) {
    checkQuestion(q, q.id);
    assert.ok(q.explanation, `${q.id}: explanation`);
    assert.ok(!ids.has(q.id), `duplicate id ${q.id}`);
    ids.add(q.id);
  }
  assert.ok(english.length >= 50, 'english bank size');
  assert.ok(GK.length >= 75, 'gk bank size');
  assert.ok(MILITARY.length >= 25, 'military bank size');
});

test('every generator yields valid questions over many seeds', () => {
  for (const [name, gen] of Object.entries({ ...MATHS, ...REASONING })) {
    for (let seed = 1; seed <= 300; seed++) {
      const q = gen(rng(seed));
      checkQuestion(q, `${name}#${seed}`);
      assert.ok(q.explanation, `${name}: explanation`);
    }
  }
});

test('generated maths answers are actually correct (spot checks)', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const r = rng(seed);
    const q = MATHS.simpleInterest(r);
    const [, P, R, T] = q.q.match(/₹(\d+) at (\d+)% per annum for (\d+)/).map(Number).map((x, i) => (i ? x : x));
    assert.equal(Number(q.options[q.a]), (P * R * T) / 100);
  }
  for (let seed = 1; seed <= 200; seed++) {
    const q = MATHS.hcfLcm(rng(seed));
    const [, kind, a, b] = q.q.match(/(HCF|LCM) of (\d+) and (\d+)/);
    const g = (x, y) => (y ? g(y, x % y) : x);
    const expect = kind === 'HCF' ? g(+a, +b) : (+a * +b) / g(+a, +b);
    assert.equal(Number(q.options[q.a]), expect);
  }
  for (let seed = 1; seed <= 200; seed++) {
    const q = REASONING.clock(rng(seed));
    const [, hh, mm] = q.q.match(/at (\d+):(\d+)/).map(Number);
    let ang = Math.abs(30 * hh - 5.5 * mm); if (ang > 180) ang = 360 - ang;
    assert.equal(parseFloat(q.options[q.a]), Math.round(ang * 100) / 100);
  }
});

test('generate() is deterministic for a seed and respects topic filter', () => {
  const a = generate('Elementary Mathematics', 20, 42);
  const b = generate('Elementary Mathematics', 20, 42);
  assert.deepEqual(a, b);
  const topic = topicsFor('Reasoning')[0];
  const f = generate('Reasoning', 10, 7, topic);
  assert.equal(f.length, 10);
  assert.ok(f.every((q) => q.topic === topic));
});

test('exam data & 10-year archive', () => {
  assert.equal(EXAMS.cds.pattern.length, 3);
  assert.equal(EXAMS.afcat.pattern[0].marks, 300);
  const arc = buildPaperArchive();
  assert.equal(arc.length, 10 * 4, '10 years × (CDS I, II, AFCAT 1, 2)');
  assert.ok(arc.every((p) => p.source.startsWith('https://')));
});

test('SSB content sizes', () => {
  assert.ok(WAT_WORDS.length >= 100);
  assert.equal(new Set(WAT_WORDS).size, WAT_WORDS.length, 'WAT words unique');
  assert.ok(SRT_SITUATIONS.length >= 60);
  assert.equal(OLQS.flatMap((f) => f.items).length, 15, '15 OLQs');
  assert.equal(SSB_PROCEDURE.length, 6);
  assert.ok(Object.values(INTERVIEW_QUESTIONS).flat().length >= 30);
  assert.ok(PICTURE_PROMPTS.length >= 11);
});

test('fitness plan & standards reference known exercises', () => {
  assert.equal(PLAN.length, 12);
  assert.ok(PLAN.every((w) => w.days.length === 7));
  for (const s of Object.values(STANDARDS)) for (const it of s.items) assert.ok(EXERCISES[it.ex], it.ex);
});
