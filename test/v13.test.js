// v1.3 fixes found in the app review: planner edge cases, content balance,
// analytics split, current-affairs sourcing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan } from '../public/js/lib/planner.js';
import { STATIC_BANK } from '../public/js/lib/quiz.js';
import { weakTopics, dueMistakes } from '../public/js/lib/analytics.js';
import { PACKS } from '../public/js/data/current-affairs.js';

const base = { hours: 3, days: 6, target: 'cds', weakSubjects: [], weakTopics: [], due: 0, today: new Date(2026, 11, 18) };

test('planner: a past exam date is flagged, not shown as negative days', () => {
  const p = buildPlan({ ...base, examDate: '2026-12-01' });
  assert.equal(p.passed, true);
  assert.equal(p.daysLeft, null);
  assert.equal(p.totalWeeks, 12);
  const today = buildPlan({ ...base, examDate: '2026-12-18' });
  assert.equal(today.passed, false);
  assert.equal(today.daysLeft, 0);
});

test('planner: study tasks fit inside the hours set (fitness and full mocks are extra)', () => {
  for (const hours of [0, 0.5, 1, 3, 8]) {
    const p = buildPlan({ ...base, examDate: '2027-04-12', hours, due: 40, weakTopics: [{ subject: 'English', topic: 'Synonyms' }, { subject: 'General Knowledge', topic: 'History' }] });
    const study = p.tasks.filter((t) => t.kind !== 'fitness' && t.kind !== 'mock').reduce((a, t) => a + t.minutes, 0);
    assert.ok(study <= p.minutesPerDay + 10, `${hours} h: ${study} min of study for ${p.minutesPerDay} min/day`);
    assert.ok(p.tasks.every((t) => t.minutes > 0));
  }
});

test('question bank: real difficulty spread and a larger Military Aptitude set', () => {
  const by = (k) => STATIC_BANK.reduce((o, q) => ({ ...o, [q[k]]: (o[q[k]] || 0) + 1 }), {});
  const lv = by('level');
  assert.ok(lv[1] >= 80, `easy ${lv[1]}`);
  assert.ok(lv[3] >= 100, `hard ${lv[3]}`);
  assert.ok(lv[2] / STATIC_BANK.length < 0.65, 'medium should not dominate');
  assert.ok(by('subject')['Military Aptitude'] >= 90);
  // No vocabulary word is tested twice with the same stem.
  const seen = new Set();
  for (const q of STATIC_BANK) {
    const key = q.q.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (/[A-Z]{4,}/.test(q.q)) assert.ok(!seen.has(key), `repeated: ${q.q}`);
    seen.add(key);
  }
});

test('analytics module works without loading the question bank', () => {
  const attempts = [{ byTopic: { 'English · Synonyms': { correct: 1, wrong: 4 } } }];
  assert.equal(weakTopics(attempts)[0].topic, 'Synonyms');
  assert.equal(dueMistakes({ a: { due: 0, q: { id: 'x' } }, b: { due: Date.now() + 1e9, q: { id: 'y' } } }).length, 1);
});

test('current affairs: at least 20 items, most with a quiz question, several official sources', () => {
  const items = PACKS.flatMap((p) => p.items);
  assert.ok(items.length >= 20);
  assert.ok(items.filter((i) => i.q).length >= 15);
  assert.ok(items.filter((i) => /(gov\.in|\.mil)\//.test(`${i.source} ${i.also || ''}/`)).length >= 6);
  for (const i of items) if (i.also) assert.match(i.also, /^https:\/\//);
});
