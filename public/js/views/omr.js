// Attempt an OFFICIAL UPSC paper on an in-app answer sheet: open the official
// PDF, mark answers here under exam timing, then score against the official
// answer key (typed or pasted from UPSC's key PDF). Work is saved as you go.
import { h, card, pageTitle, btn, link, ext, toast, fmtTime, kids } from '../lib/ui.js';
import { CDS_OFFICIAL, CDS_PAPERS, UPSC_ANSWER_KEYS, parseKey, scoreOmr, whereYouStand } from '../data/official.js';
import { standTable } from './cutoffs.js';

export default function omr({ store, params, onLeave }) {
  const paper = CDS_OFFICIAL[params.id];
  const spec = CDS_PAPERS[params.p];
  if (!paper || !spec) return card(h('h1', {}, 'Paper not found'), link('Back to papers', '#/papers', 'btn'));
  const draftId = `${params.id}:${params.p}`;
  const N = spec.questions;
  const saved = store.get().omr.drafts[draftId] || {};
  const answers = Array.isArray(saved.answers) && saved.answers.length === N ? saved.answers.slice() : new Array(N).fill(null);
  const flags = new Set(saved.flags || []);
  let elapsed = saved.elapsed || 0;
  let running = false, tick = null;

  let keyArea = null; const keyText = () => (keyArea ? keyArea.value.slice(0, 4000) : saved.key || '');
  const persist = () => store.update((s) => { s.omr.drafts[draftId] = { ...(s.omr.drafts[draftId] || {}), answers, flags: [...flags], elapsed, series: seriesSel.value, key: keyText(), updated: Date.now() }; });
  const timerEl = h('span', { class: 'timer' }, fmtTime(spec.minutes * 60 - elapsed));
  const startBtn = btn(elapsed ? 'Resume timer' : 'Start timer', () => toggle(), 'primary small');
  function toggle() {
    running = !running;
    startBtn.textContent = running ? 'Pause' : 'Resume timer';
    if (running) {
      tick = setInterval(() => {
        elapsed++;
        const left = spec.minutes * 60 - elapsed;
        timerEl.textContent = left > 0 ? fmtTime(left) : `+${fmtTime(-left)} over`;
        timerEl.classList.toggle('over', left <= 0);
        if (left === 0) toast("Time's up. In the exam you would stop here; finish only for practice.", 'bad');
        if (elapsed % 15 === 0) persist();
      }, 1000);
    } else { clearInterval(tick); persist(); }
  }
  onLeave(() => { clearInterval(tick); persist(); });

  const seriesSel = h('select', { 'aria-label': 'Booklet series' }, ['A', 'B', 'C', 'D'].map((x) => h('option', { selected: saved.series === x }, x)));
  const counts = h('p', { class: 'small muted' });
  const updateCounts = () => { const a = answers.filter((x) => x != null).length; counts.textContent = `${a} answered · ${N - a} blank · ${flags.size} flagged`; };

  const grid = h('div', { class: 'omr', role: 'group', 'aria-label': 'Answer sheet' });
  function row(i) {
    const r = h('div', { class: `omr-row ${flags.has(i) ? 'flagged' : ''}` },
      h('span', { class: 'omr-n' }, String(i + 1)),
      ...[0, 1, 2, 3].map((k) => h('button', { type: 'button', class: `bubble ${answers[i] === k ? 'on' : ''}`, 'aria-label': `Question ${i + 1} option ${'abcd'[k]}`, 'aria-pressed': String(answers[i] === k), onClick: () => {
        answers[i] = answers[i] === k ? null : k; r.replaceWith(row(i)); updateCounts();
        if (!running && elapsed === 0 && answers.some((x) => x != null)) toast('Tip: start the timer to practise under exam conditions.');
        persist();
      } }, 'abcd'[k])),
      h('button', { type: 'button', class: 'flag', 'aria-label': `Flag question ${i + 1}`, 'aria-pressed': String(flags.has(i)), onClick: () => { if (flags.has(i)) flags.delete(i); else flags.add(i); r.replaceWith(row(i)); updateCounts(); persist(); } }, flags.has(i) ? '★' : '☆'),
    );
    return r;
  }
  grid.replaceChildren(...kids(...answers.map((_, i) => row(i))));
  updateCounts();

  const keyPreview = h('p', { class: 'small muted', 'aria-live': 'polite' });
  const showPreview = () => {
    if (!keyArea.value.trim()) { keyPreview.textContent = 'Paste UPSC\'s whole key table (all four series are fine: the app picks your series) or type answers like "1-b 2-d" or "BDAC…".'; return; }
    const k = parseKey(keyArea.value, N, seriesSel.value);
    const got = k.filter((x) => x != null).length;
    const how = k.format === 'table' ? `UPSC table, series ${seriesSel.value} column` : k.format === 'numbered' ? 'numbered answers' : 'letters in order';
    const first = k.slice(0, 10).map((x, i) => `${i + 1}${x == null ? '?' : x === 'X' ? '✕' : 'abcd'[x]}`).join(' ');
    keyPreview.textContent = `Read ${got} of ${N} answers (${how}). First ten: ${first}. Check these against the PDF before scoring.`;
  };
  keyArea = h('textarea', { rows: 4, placeholder: 'Paste the official key here', 'aria-label': 'Official answer key', onInput: showPreview }, saved.key || '');
  seriesSel.addEventListener('change', () => { showPreview(); persist(); });
  showPreview();
  const resultEl = h('div', {});
  function scoreIt() {
    const key = parseKey(keyArea.value, N, seriesSel.value);
    const keyed = key.filter((k) => k != null).length;
    if (keyed < N * 0.5) { toast(`Only ${keyed} of ${N} answers found in the key. Check the format.`, 'bad'); return; }
    const res = scoreOmr(answers, key, spec.marks);
    store.update((s) => {
      s.omr.drafts[draftId] = { ...(s.omr.drafts[draftId] || {}), answers, flags: [...flags], elapsed, series: seriesSel.value, key: keyArea.value.slice(0, 4000) };
      s.omr.results.push({ id: draftId, paper: params.p, sitting: paper.sitting, date: Date.now(), ...res, elapsed });
      const rec = (s.papers[params.id] ||= { attempts: [] });
      rec.attempts = [...(rec.attempts || []), { date: Date.now(), paper: spec.label, score: res.score, max: res.max, note: `Answer sheet, series ${seriesSel.value}, ${res.correct}✓ ${res.wrong}✗ ${res.skipped} blank` }];
    });
    const mine = { english: null, gk: null, maths: null };
    mine[params.p] = res.score;
    resultEl.replaceChildren(...kids(card(
      h('h2', {}, `Score: ${res.score} / ${res.max}`),
      h('p', {}, `${res.correct} correct · ${res.wrong} wrong (−${Math.round((res.wrong / 3) * (spec.marks / N) * 100) / 100} marks) · ${res.skipped} blank${res.dropped ? ` · ${res.dropped} dropped` : ''}${res.unkeyed ? ` · ${res.unkeyed} not in key` : ''} · time ${fmtTime(elapsed)}`),
      res.score < 20 ? h('p', { class: 'notice bad' }, 'Below the 20% minimum UPSC requires in each paper.') : null,
      h('h3', {}, 'Where you stand (this paper projected across the others)'),
      standTable(whereYouStand(mine)),
      h('p', { class: 'small muted' }, 'Wrong answers to review: ', answers.map((a, i) => (a != null && key[i] !== 'X' && key[i] != null && a !== key[i] ? i + 1 : null)).filter(Boolean).join(', ') || 'none'),
    )));
    toast('Scored and logged in the papers archive');
  }

  const hasDraft = answers.some((x) => x != null);
  return h('div', {},
    pageTitle(`CDS ${paper.sitting.replace('-', ' ')} · ${spec.label}`, `Official paper · ${N} questions · ${spec.marks} marks · ${spec.minutes} min · wrong answer −⅓ of the question's marks`),
    card(
      h('ol', { class: 'small' },
        h('li', {}, 'Open the official question paper (large scanned PDF: use Wi-Fi). Note your booklet series (A, B, C or D).'),
        h('li', {}, 'Start the timer and mark answers below. Your sheet saves automatically.'),
        h('li', {}, 'Open UPSC\'s official answer key for this exam, copy the answers for your series, and score.')),
      h('div', { class: 'row' }, ext('Question paper (official PDF)', paper[params.p]), ext('UPSC answer keys', UPSC_ANSWER_KEYS)),
    ),
    h('div', { class: 'quiz-top sticky-bar' }, timerEl, startBtn, h('label', { class: 'inline small' }, 'Series ', seriesSel)),
    counts,
    grid,
    card(
      h('h2', {}, 'Score against the official key'),
      keyArea,
      keyPreview,
      h('div', { class: 'row', style: { marginTop: '.5rem' } }, btn('Score my sheet', scoreIt, 'primary'),
        btn('Clear sheet', () => {
          if (!confirm('Clear all marked answers for this paper?')) return;
          answers.fill(null); flags.clear(); elapsed = 0; persist(); grid.replaceChildren(...kids(...answers.map((_, i) => row(i)))); updateCounts(); timerEl.textContent = fmtTime(spec.minutes * 60);
        }, 'small')),
      hasDraft ? h('p', { class: 'small muted' }, 'You have a saved sheet for this paper; it has been restored.') : null,
    ),
    resultEl,
    h('p', {}, link('← All papers', '#/papers?exam=cds')),
  );
}
