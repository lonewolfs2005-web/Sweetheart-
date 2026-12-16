import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIGURES, generateFigures, fingerprint, figureTopics } from '../public/js/lib/figures.js';
import { rng } from '../public/js/lib/generators.js';
import { buildMock } from '../public/js/lib/quiz.js';

test('every figure generator: 4 visually distinct options, valid answer', () => {
  for (const [name, gen] of Object.entries(FIGURES)) {
    for (let seed = 1; seed <= 300; seed++) {
      const q = gen(rng(seed));
      assert.equal(q.optionFigs.length, 4, name);
      assert.equal(new Set(q.optionFigs.map(fingerprint)).size, 4, `${name}#${seed}: options look identical`);
      assert.ok(q.a >= 0 && q.a < 4);
      assert.ok(q.explanation && q.topic);
    }
  }
});

test('mirror answer is the left–right flip; water answer is the top–bottom flip', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const m = FIGURES.mirror(rng(seed));
    const base = m.figure.frames[0];
    assert.equal(fingerprint(m.optionFigs[m.a]), fingerprint({ ...base, fx: 1 }));
    const w = FIGURES.water(rng(seed));
    assert.equal(fingerprint(w.optionFigs[w.a]), fingerprint({ ...w.figure.frames[0], fy: 1 }));
  }
});

test('rotation series answer continues the rotation step', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const q = FIGURES.rotationSeries(rng(seed));
    const f = q.figure.frames;
    const step = f[1].rot - f[0].rot;
    assert.equal(fingerprint(q.optionFigs[q.a]), fingerprint({ ...f[3], rot: f[3].rot + step }));
  }
});

test('odd-one-out answer is the only one not equal to a rotation of the others', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const q = FIGURES.oddOneOut(rng(seed));
    const rotSet = (fig) => new Set([0, 45, 90, 135, 180, 225, 270, 315].map((d) => fingerprint({ ...fig, fx: 0, rot: d })));
    const same = q.optionFigs.filter((_, k) => k !== q.a);
    const ref = rotSet(same[0]);
    for (const s of same) assert.ok(ref.has(fingerprint(s)));
    assert.ok(!ref.has(fingerprint(q.optionFigs[q.a])));
  }
});

test('generateFigures + mocks include non-verbal items', () => {
  const qs = generateFigures(30, 5);
  assert.equal(qs.length, 30);
  assert.ok(figureTopics().length >= 5);
  const m = buildMock('afcat', 2);
  assert.equal(m.questions.length, 100);
  assert.equal(m.questions.filter((q) => q.subject === 'Non-verbal Reasoning').length, 12);
});
