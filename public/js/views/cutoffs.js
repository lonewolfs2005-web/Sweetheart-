// Official CDS cut-offs (UPSC) and a "where do I stand" calculator.
import { h, card, pageTitle, ext, link, lineChart, kids } from '../lib/ui.js';
import { CDS_CUTOFFS, CUTOFF_DOCS, CDS_CUTOFF_SOURCE, ACADEMIES, whereYouStand, recentCutoff } from '../data/official.js';

export function standTable(rows) {
  if (!rows.length) return h('p', { class: 'muted' }, 'Enter at least one paper score.');
  return h('div', { class: 'stand' }, rows.map((r) => {
    const pct = Math.max(0, Math.min(100, (r.total / r.max) * 100));
    const cutPct = (r.cutoff / r.max) * 100;
    return h('div', { class: 'stand-row' },
      h('div', { class: 'spread' }, h('strong', {}, r.label),
        h('span', { class: `pill ${r.gap >= 0 && r.minOk ? 'good' : 'bad'}` }, r.gap >= 0 ? `${r.gap} above` : `${-r.gap} short`)),
      h('div', { class: 'bar', role: 'img', 'aria-label': `${r.total} of ${r.max}; recent cut-off ${r.cutoff}` },
        h('span', { class: 'fill', style: { width: `${pct}%` } }), h('span', { class: 'cut', style: { left: `${cutPct}%` } })),
      h('p', { class: 'small muted' }, `${r.projected ? 'Projected ' : ''}${r.total}/${r.max} vs average written cut-off ${r.cutoff} (last 4 sittings)${r.minOk ? '' : ' · below 20% in a paper'}`),
    );
  }));
}

// Latest scores per CDS paper from official answer-sheet attempts and full mocks.
export function latestPaperScores(state) {
  const out = { english: null, gk: null, maths: null };
  for (const r of state.omr.results) out[r.paper] = r.score;
  const map = { 'cds-english': 'english', 'cds-gk': 'gk', 'cds-maths': 'maths' };
  for (const a of state.attempts) {
    const k = map[(a.mockId || '').replace(/-\d+$/, '')];
    if (k && a.max === 100) out[k] = a.score;
  }
  return out;
}

export default function cutoffs({ store }) {
  const latest = latestPaperScores(store.get());
  const inputs = {};
  const out = h('div', {});
  const field = (id, label) => {
    inputs[id] = h('input', { id: `co-${id}`, type: 'number', min: -40, max: 100, step: '0.01', inputmode: 'decimal', value: latest[id] ?? '', placeholder: 'out of 100' });
    inputs[id].addEventListener('input', draw);
    return h('div', {}, h('label', { for: `co-${id}` }, label), inputs[id]);
  };
  function draw() {
    const v = (id) => (inputs[id].value === '' ? null : Number(inputs[id].value));
    out.replaceChildren(...kids(standTable(whereYouStand({ english: v('english'), gk: v('gk'), maths: v('maths') }))));
  }
  const form = h('div', { class: 'grid-3' }, field('english', 'English'), field('gk', 'General Knowledge'), field('maths', 'Elementary Maths'));
  draw();

  const series = (ac) => CDS_CUTOFFS.map((r) => ({ x: r.sitting, y: r[ac][0] }));
  return h('div', {},
    pageTitle('CDS cut-offs & where you stand', 'Official UPSC cut-off marks, 2018–2025, and how your scores compare.'),
    card(h('h2', {}, 'Your scores'), form,
      h('p', { class: 'small muted' }, 'Pre-filled from your latest official-paper answer sheets and full mocks. A missing paper is projected at the average of the others.'),
      out),
    card(h('h2', {}, 'Written cut-off trend (last qualified candidate)'),
      ['IMA', 'AFA', 'OTAM'].map((ac) => h('div', {}, h('h3', {}, `${ACADEMIES[ac].label}: out of ${ACADEMIES[ac].max} · recent avg ${recentCutoff(ac)}`), lineChart(series(ac), { label: ACADEMIES[ac].label, unit: 'marks' })))),
    card(h('h2', {}, 'All official cut-offs'),
      h('p', { class: 'small muted' }, 'Written: marks of the last candidate called for SSB. Final: aggregate (written + SSB) of the last recommended candidate. Minimum 20% in every paper.'),
      h('div', { class: 'scroll-x' }, h('table', { class: 'table small' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Sitting'), Object.values(ACADEMIES).map((a) => h('th', { class: 'num' }, a.label)), h('th', {}, 'Source'))),
        h('tbody', {}, CDS_CUTOFFS.slice().reverse().map((r) => h('tr', {}, h('td', {}, r.sitting),
          Object.keys(ACADEMIES).map((k) => h('td', { class: 'num' }, `${r[k][0]} / ${r[k][1]}`)),
          h('td', {}, ext('UPSC PDF', CUTOFF_DOCS[r.sitting]))))))),
      h('p', { class: 'small' }, ext('UPSC archived cut-off marks', CDS_CUTOFF_SOURCE), ' · CDS I 2024 and CDS I 2025 cut-offs are scanned images on the UPSC site and are not included.'),
      h('p', { class: 'small muted' }, 'AFCAT: the IAF does not publish cut-offs in the same way. Check the result notice for your batch on the AFCAT portal.'),
    ),
    h('p', {}, link('← Exams', '#/exams')),
  );
}
