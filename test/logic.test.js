import { test } from 'node:test';
import assert from 'node:assert/strict';
import { score, buildMock, buildPractice, weakTopics, recordMistake, reviewResult, dueMistakes, MOCKS } from '../public/js/lib/quiz.js';
import { watFeedback, srtFeedback, storyFeedback, sdFeedback, detectOLQs } from '../public/js/lib/feedback.js';
import { createStore, normalize, defaultState, streak, daysUntil, STORAGE_KEY } from '../public/js/lib/store.js';
import { meetsStandard, bmi, bmiBand } from '../public/js/data/fitness.js';

const Q = (a, topic = 'T') => ({ id: Math.random().toString(), subject: 'S', topic, q: 'x', options: ['a', 'b', 'c', 'd'], a });

test('scoring: practice / AFCAT / CDS', () => {
  const qs = [Q(0), Q(1), Q(2), Q(3)];
  const ans = [0, 1, 0, null]; // 2 correct, 1 wrong, 1 skipped
  const p = score(qs, ans, 'practice');
  assert.deepEqual([p.correct, p.wrong, p.skipped, p.score, p.max, p.accuracy], [2, 1, 1, 2, 4, 67]);
  const a = score(qs, ans, 'afcat');
  assert.equal(a.score, 5); // 2×3 − 1
  assert.equal(a.max, 12);
  const c = score(qs, ans, 'cds', 100); // 25 marks per q: (2 − 1/3) × 25
  assert.equal(c.score, 41.67);
  assert.equal(c.max, 100);
});

test('mocks have the blueprint sizes', () => {
  for (const id of Object.keys(MOCKS)) {
    const m = buildMock(id, 123);
    const expected = MOCKS[id].parts.reduce((n, p) => n + p.count, 0);
    assert.equal(m.questions.length, expected, id);
  }
  assert.equal(buildMock('afcat', 1).questions.length, 100);
  assert.equal(buildMock('cds-maths', 1).questions.length, 100);
});

test('practice never repeats a static question in one set', () => {
  const qs = buildPractice({ subject: 'General Knowledge', count: 50, seed: 9, weakTopics: ['Defence'] });
  assert.equal(new Set(qs.map((q) => q.id)).size, qs.length);
});

test('weak topics detection', () => {
  const at = [{ byTopic: { 'Maths · Trig': { correct: 1, wrong: 4 }, 'Maths · Ratio': { correct: 5, wrong: 0 } } }];
  const w = weakTopics(at);
  assert.equal(w.length, 1);
  assert.equal(w[0].topic, 'Trig');
});

test('spaced repetition lifecycle', () => {
  const q = Q(2);
  let nb = recordMistake({}, q, 0);
  assert.equal(dueMistakes(nb, 0).length, 1);
  nb = reviewResult(nb, q.id, true, 0);
  assert.equal(nb[q.id].box, 1);
  assert.equal(dueMistakes(nb, 0).length, 0, 'not due until tomorrow');
  assert.equal(dueMistakes(nb, 86400000).length, 1);
  nb = reviewResult(nb, q.id, false, 0);
  assert.equal(nb[q.id].box, 0);
  for (let i = 0; i < 6; i++) nb = reviewResult(nb, q.id, true, 0);
  assert.equal(nb[q.id], undefined, 'mastered and removed');
});

test('WAT feedback flags preachy and negative sentences', () => {
  assert.ok(watFeedback('Fear', 'One should never fear anything').notes.some((n) => /advice/.test(n)));
  assert.ok(watFeedback('Enemy', 'I hate the enemy and want revenge').notes.some((n) => /Negative/.test(n)));
  assert.equal(watFeedback('Fear', 'Proper training helps a soldier overcome fear').score, 3);
  assert.equal(watFeedback('Fear', '').score, 0);
});

test('SRT and story feedback reward action + outcome', () => {
  const good = srtFeedback('accident', 'Took the injured to hospital, informed police and his family, reached exam late but completed it');
  assert.equal(good.score, 3);
  assert.ok(srtFeedback('x', 'Ignored it').score < 2);
  const story = 'Ravi, a 22 year old engineer, saw the village bridge damaged after floods. He organised the villagers, divided them into teams, collected bamboo and ropes, and with the help of the panchayat built a temporary bridge. He informed the district authorities, who sent engineers. Within a week the children could reach school safely and the bridge was repaired.';
  const fb = storyFeedback(story);
  assert.ok(fb.score >= 3, JSON.stringify(fb));
  assert.ok(fb.olqs.includes('Organising Ability'));
  assert.ok(detectOLQs('He immediately rushed in').includes('Speed of Decision'));
  assert.ok(sdFeedback({}).notes[0].startsWith('Missing sections'));
});

test('store: normalize tolerates junk and keeps known data', () => {
  assert.deepEqual(normalize(null), defaultState());
  const n = normalize({ attempts: 'nope', profile: { name: 'A' }, evil: 1, fitness: { logs: [{ x: 1 }] } });
  assert.deepEqual(n.attempts, []);
  assert.equal(n.profile.name, 'A');
  assert.equal(n.profile.service, 'army');
  assert.equal(n.evil, undefined);
  assert.equal(n.fitness.logs.length, 1);
});

test('store: persists through a Storage-like object', () => {
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  const s = createStore(storage);
  s.update((d) => { d.profile.name = 'Arjun'; });
  assert.equal(JSON.parse(mem.get(STORAGE_KEY)).profile.name, 'Arjun');
  const s2 = createStore(storage);
  assert.equal(s2.get().profile.name, 'Arjun');
  storage.setItem(STORAGE_KEY, '{corrupt');
  assert.equal(createStore(storage).get().profile.name, '', 'corrupt storage falls back to defaults');
});

test('streak and countdown', () => {
  const now = new Date('2026-12-15T10:00:00Z');
  assert.equal(streak(['2026-12-15', '2026-12-14', '2026-12-13', '2026-12-10'], now), 3);
  assert.equal(streak(['2026-12-14', '2026-12-13'], now), 2, 'today not logged yet still counts');
  assert.equal(streak([], now), 0);
  assert.equal(daysUntil('', now), null);
  assert.equal(daysUntil('bad', now), null);
});

test('fitness helpers', () => {
  assert.ok(meetsStandard('run24', 14, 15));
  assert.ok(!meetsStandard('run24', 16, 15));
  assert.ok(meetsStandard('pushups', 20, 13));
  assert.equal(bmi(70, 175), 22.9);
  assert.equal(bmiBand(22.9), 'Normal');
  assert.equal(bmi(null, 175), null);
});
