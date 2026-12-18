// Tests for v1.2 features: official papers & cut-offs, answer-sheet scoring,
// expanded bank, current affairs, mock series, planner, GPS, speech analysis,
// 360° SD and picture scenes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CDS_OFFICIAL, CDS_CUTOFFS, CUTOFF_DOCS, CDS_PAPERS, ACADEMIES, parseKey, scoreOmr, whereYouStand, recentCutoff } from '../public/js/data/official.js';
import { STATIC_BANK, buildMock, buildPractice, SERIES, SERIES_SIZE } from '../public/js/lib/quiz.js';
import { PACKS, currentAffairsQuestions } from '../public/js/data/current-affairs.js';
import { buildPlan, phaseFor } from '../public/js/lib/planner.js';
import { haversine, addFix, newTrack, weeklyTarget, paceSecPerKm, fmtPace } from '../public/js/lib/gps.js';
import { analyseSpeech } from '../public/js/lib/speech-analysis.js';
import { compare360, questionnaireText, SD_TRAITS } from '../public/js/lib/sd360.js';
import { SCENES, PRIMITIVES, composeScene, getScene, GENERATED_COUNT, SCENE_TOTAL } from '../public/js/lib/scenes.js';

test('official CDS papers: all 20 sittings 2017–2026 with 3 official https UPSC PDFs', () => {
  const ids = Object.keys(CDS_OFFICIAL);
  assert.equal(ids.length, 20);
  for (let y = 2017; y <= 2026; y++) for (const n of ['I', 'II']) {
    const p = CDS_OFFICIAL[`cds-${y}-${n}`];
    assert.ok(p, `missing ${y}-${n}`);
    for (const k of Object.keys(CDS_PAPERS)) assert.match(p[k], /^https:\/\/www\.upsc\.gov\.in\/uploads\/.+\.pdf$/, `${y}-${n} ${k}`);
  }
  const urls = ids.flatMap((id) => Object.keys(CDS_PAPERS).map((k) => CDS_OFFICIAL[id][k]));
  assert.equal(new Set(urls).size, urls.length, 'every paper URL is distinct');
});

test('official cut-offs are complete and plausible', () => {
  assert.ok(CDS_CUTOFFS.length >= 14);
  for (const r of CDS_CUTOFFS) {
    assert.ok(CUTOFF_DOCS[r.sitting]?.startsWith('https://www.upsc.gov.in/'), `source for ${r.sitting}`);
    for (const [k, a] of Object.entries(ACADEMIES)) {
      const [w, f] = r[k];
      assert.ok(w > 0.2 * a.max && w < a.max, `${r.sitting} ${k} written ${w}`);
      assert.ok(f > w && f < a.max * 2, `${r.sitting} ${k} final ${f}`);
    }
  }
  // Air Force Academy has the highest written cut-off in every sitting.
  for (const r of CDS_CUTOFFS) assert.ok(r.AFA[0] >= r.IMA[0] && r.AFA[0] >= r.INA[0], r.sitting);
  assert.ok(recentCutoff('IMA') > 100 && recentCutoff('IMA') < 160);
});

test('answer key parser: numbered, plain letters, dropped questions', () => {
  assert.deepEqual([...parseKey('1-b 2-D 3) a 4. c', 4)], [1, 3, 0, 2]);
  assert.deepEqual([...parseKey('BDAC', 4)], [1, 3, 0, 2]);
  assert.deepEqual([...parseKey('b d x c', 4)], [1, 3, 'X', 2]);
  assert.deepEqual([...parseKey('1-a 3-c 2-*', 3)], [0, 'X', 2]);
  const k = parseKey('', 5);
  assert.equal(k.filter((x) => x != null).length, 0);
});

test('answer key parser: UPSC four-series table uses the chosen series column', () => {
  const table = '1 C B A D\n2 A D C B\n3 (b) (a) (d) (c)\n4 C B A D';
  const as = (k) => [...k];
  assert.deepEqual(as(parseKey(table, 4, 'A')), [2, 0, 1, 2]);
  assert.deepEqual(as(parseKey(table, 4, 'B')), [1, 3, 0, 1]);
  assert.deepEqual(as(parseKey(table, 4, 'D')), [3, 1, 2, 3]);
  assert.equal(parseKey(table, 4, 'C').format, 'table');
  // A short numbered key must not fall back to reading letters out of order.
  assert.deepEqual(as(parseKey('1-a, 2-b, 3-e', 3)), [0, 1, null]);
  assert.deepEqual(as(parseKey('Q1 B Q2 (c) Q3. d', 3)), [1, 2, 3]);
  // Letters inside words are not answers.
  assert.deepEqual(as(parseKey('1 Ab 2 c', 2)), [null, 2]);
});

test('answer sheet scoring uses CDS marking (−1/3 of question marks)', () => {
  // 120-question English paper: each question = 100/120 marks.
  const key = new Array(120).fill(0);
  const ans = new Array(120).fill(null);
  for (let i = 0; i < 90; i++) ans[i] = 0;   // 90 correct
  for (let i = 90; i < 105; i++) ans[i] = 1; // 15 wrong
  const r = scoreOmr(ans, key, 100);
  assert.equal(r.correct, 90); assert.equal(r.wrong, 15); assert.equal(r.skipped, 15);
  assert.equal(r.score, Math.round((90 - 5) * (100 / 120) * 100) / 100); // 70.83
  const dropped = key.slice(); dropped[0] = 'X';
  assert.equal(scoreOmr(ans, dropped, 100).dropped, 1);
});

test('where you stand projects missing papers and compares with cut-offs', () => {
  const r = whereYouStand({ english: 50, gk: 40, maths: null });
  const ima = r.find((x) => x.id === 'IMA');
  assert.equal(ima.total, 135); assert.ok(ima.projected);
  const ota = r.find((x) => x.id === 'OTAM');
  assert.equal(ota.total, 90); assert.equal(ota.projected, false);
  assert.equal(whereYouStand({ english: 10, gk: 60, maths: 60 }).find((x) => x.id === 'IMA').minOk, false);
  assert.deepEqual(whereYouStand({}), []);
});

test('expanded bank: 500+ questions, unique ids, valid options, levels 1–3', () => {
  assert.ok(STATIC_BANK.length >= 500, `bank size ${STATIC_BANK.length}`);
  const ids = new Set();
  for (const q of STATIC_BANK) {
    assert.ok(!ids.has(q.id), `duplicate id ${q.id}`); ids.add(q.id);
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options).size, 4, `distinct options ${q.id}`);
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, q.id);
    assert.ok([1, 2, 3].includes(q.level), `level ${q.id}`);
    assert.ok(q.explanation && q.topic, q.id);
  }
  // Answers are not all in one position.
  const pos = [0, 0, 0, 0]; STATIC_BANK.forEach((q) => pos[q.a]++);
  assert.ok(Math.min(...pos) > STATIC_BANK.length * 0.08, `answer positions ${pos}`);
  assert.ok(buildPractice({ subject: 'English', level: 3, count: 10 }).every((q) => q.level === 3));
});

test('current affairs: every item has a date and an https source; questions valid', () => {
  for (const p of PACKS) for (const it of p.items) {
    assert.match(it.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(it.source, /^https:\/\//);
  }
  const qs = currentAffairsQuestions();
  assert.ok(qs.length >= 10);
  for (const q of qs) assert.match(q.explanation, /Source: https:\/\//);
});

test('mock series: fixed, full-length and reproducible', () => {
  for (const base of SERIES) for (let n = 1; n <= SERIES_SIZE; n += 3) {
    const a = buildMock(`${base}-${n}`), b = buildMock(`${base}-${n}`);
    assert.deepEqual(a.questions.map((q) => q.id), b.questions.map((q) => q.id), `${base}-${n} stable`);
    assert.ok(a.title.includes(`Mock ${n}`));
    assert.equal(a.questions.length, base === 'cds-english' || base === 'cds-gk' ? 120 : 100, `${base}-${n} length`);
    assert.equal(new Set(a.questions.map((q) => q.id)).size, a.questions.length, `${base}-${n} no repeats`);
  }
  assert.notDeepEqual(buildMock('cds-english-1').questions.map((q) => q.id), buildMock('cds-english-2').questions.map((q) => q.id));
  assert.throws(() => buildMock('cds-english-99'));
});

test('planner: phases, dated weeks, adaptive tasks', () => {
  assert.equal(phaseFor(0, 20), 'foundation');
  assert.equal(phaseFor(12, 20), 'practice');
  assert.equal(phaseFor(19, 20), 'revision');
  const today = new Date(2026, 11, 16);
  const p = buildPlan({ examDate: '2027-04-11', today, hours: 4, days: 6, target: 'cds', weakSubjects: ['Elementary Mathematics'], weakTopics: [{ subject: 'English', topic: 'Antonyms' }], due: 7 });
  assert.equal(p.daysLeft, 116);
  assert.equal(p.weeks.length, 17);
  assert.equal(p.weeks.at(-1).phase, 'revision');
  assert.equal(p.tasks[0].kind, 'review');
  assert.ok(p.tasks.some((t) => t.kind === 'weak' && t.label.includes('Antonyms')));
  assert.ok(p.tasks.every((t) => t.href.startsWith('#/')));
  const w = p.weeks[0].split;
  assert.ok(w['Elementary Mathematics'] > w.English, 'weak subject gets more time');
  const noDate = buildPlan({ today });
  assert.equal(noDate.daysLeft, null); assert.equal(noDate.weeks.length, 12);
});

test('GPS: haversine, noise rejection, splits, weekly target', () => {
  const d = haversine({ lat: 28.6139, lon: 77.2090 }, { lat: 28.6229, lon: 77.2090 }); // 0.009° north ≈ 1000.8 m
  assert.ok(Math.abs(d - 1000.8) < 2, String(d));
  let t = newTrack();
  const start = { lat: 28.6, lon: 77.2, acc: 5, t: 0, elapsed: 0 };
  t = addFix(t, start);
  // 1.1 km north at ~4 m/s in 10 steps
  for (let i = 1; i <= 10; i++) t = addFix(t, { lat: 28.6 + i * 0.00099, lon: 77.2, acc: 5, t: i * 27500, elapsed: i * 27.5 });
  assert.ok(t.meters > 1080 && t.meters < 1120, String(t.meters));
  assert.equal(t.splits.length, 1);
  const before = t.meters;
  t = addFix(t, { lat: 28.7, lon: 77.2, acc: 5, t: 280000 }); // teleport: rejected
  t = addFix(t, { lat: 28.61, lon: 77.2, acc: 80, t: 281000 }); // poor accuracy: rejected
  assert.equal(t.meters, before); assert.equal(t.rejected, 2);
  assert.equal(fmtPace(paceSecPerKm(2400, 660)), '4:35 /km');
  const wk = weeklyTarget([{ date: '2026-12-15', km: 3 }, { date: '2026-12-07', km: 10 }], new Date('2026-12-16T12:00:00'));
  assert.equal(wk.thisWeek, 3); assert.equal(wk.target, 11);
});

test('speech analysis: pace, fillers, hedges, structure', () => {
  const t = 'Um so basically when I was in college I organised a blood donation camp. Um I think it went well. As a result we collected 120 units and I learnt to plan.';
  const a = analyseSpeech(t, 20, 'interview');
  assert.equal(a.words, t.split(/\s+/).length);
  assert.equal(a.wpm, Math.round(a.words / (20 / 60)));
  assert.ok(a.fillerTotal >= 3, String(a.fillerTotal));
  assert.ok(a.hedges.some(([w]) => w === 'i think'));
  assert.ok(a.structure.every((p) => p.ok), JSON.stringify(a.structure));
  assert.ok(a.score < 100 && a.score >= 0);
  assert.ok(analyseSpeech('', 5).notes[0].includes('Very little'));
});

test('360 SD: blind spots and hidden strengths', () => {
  const r = (role, v) => ({ role, ratings: Object.fromEntries(SD_TRAITS.map((t) => [t.id, v[t.id] ?? 3])) });
  const c = compare360([r('self', { lead: 5, calm: 2 }), r('parent', { lead: 3, calm: 4 }), r('friend', { lead: 3, calm: 4 })]);
  assert.equal(c.rows.find((x) => x.id === 'lead').flag, 'blind spot');
  assert.equal(c.rows.find((x) => x.id === 'calm').flag, 'hidden strength');
  assert.ok(c.notes.some((n) => n.includes('Blind spots')));
  assert.match(questionnaireText('Ravi'), /This is Ravi/);
});

test('picture scenes use only known primitives and have unique ids', () => {
  assert.ok(SCENES.length >= 12);
  assert.equal(new Set(SCENES.map((s) => s.id)).size, SCENES.length);
  for (const s of SCENES) {
    assert.ok(s.alt.length > 20);
    for (const [name] of s.parts) assert.ok(PRIMITIVES.includes(name), `${s.id}: ${name}`);
  }
});

test('composed scenes: 180 distinct, in-frame, look-up round-trips', () => {
  assert.equal(GENERATED_COUNT, 180);
  assert.equal(SCENE_TOTAL(), SCENES.length + 180);
  const keys = new Set();
  for (let n = 0; n < GENERATED_COUNT; n++) {
    const s = composeScene(n);
    keys.add(JSON.stringify([s.parts, s.flip]));
    assert.match(s.alt, /^[A-Z].+\.$/);
    for (const [name, ...a] of s.parts) {
      assert.ok(PRIMITIVES.includes(name));
      if (name === 'person') assert.ok(a[0] >= 10 && a[0] <= 390 && a[1] <= 260, `${s.id} person off-frame`);
    }
    assert.deepEqual(getScene(s.id), s);
  }
  assert.equal(keys.size, 180);
  assert.equal(getScene('river').id, 'river');
  assert.equal(getScene('nope'), null);
});

test('vocabulary: unique words, complete entries, word of the day is stable and cycles', async () => {
  const { VOCAB, wordOfDay } = await import('../public/js/data/vocab.js');
  assert.ok(VOCAB.length >= 80);
  assert.equal(new Set(VOCAB.map((w) => w.word)).size, VOCAB.length);
  for (const w of VOCAB) for (const k of ['word', 'pos', 'meaning', 'syn', 'ant', 'example']) assert.ok(w[k], `${w.word}.${k}`);
  assert.equal(wordOfDay('2026-12-16'), wordOfDay('2026-12-16'));
  assert.notEqual(wordOfDay('2026-12-16').word, wordOfDay('2026-12-17').word);
});
