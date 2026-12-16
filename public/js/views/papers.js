import { h, card, pageTitle, ext, btn, toast, fmtDate, link, kids } from '../lib/ui.js';
import { buildPaperArchive, OFFICIAL_LINKS } from '../data/exams.js';
import { CDS_OFFICIAL, CDS_PAPERS } from '../data/official.js';

export default function papers({ store, params }) {
  const filter = params.exam || 'all';
  const archive = buildPaperArchive().filter((p) => filter === 'all' || p.exam === filter);
  const s = store.get();
  const solved = Object.values(s.papers).filter((p) => p.attempts?.length).length;

  const listEl = h('div', {});
  const draw = () => {
    const st = store.get();
    listEl.replaceChildren(...kids(...groupByYear(archive).map(([year, items]) => card(
      h('h2', {}, String(year)),
      items.map((p) => paperRow(p, st.papers[p.id] || {}, store, draw)),
    ))));
  };
  draw();

  return h('div', {},
    pageTitle('Previous year papers: last 10 years', `CDS I & II and AFCAT 1 & 2, 2017–2026. ${solved} paper(s) solved and logged.`),
    card(
      h('h2', {}, 'How this archive works'),
      h('p', {}, 'Every CDS paper below opens the official UPSC PDF directly. Tap "Answer sheet" to attempt it under exam timing on an in-app OMR sheet, then score it against UPSC\'s official answer key with real −⅓ marking. Scores are logged here and feed the cut-off comparison.'),
      h('p', { class: 'notice' }, 'Questions are not copied into the app: UPSC\'s copyright policy requires permission to reproduce its material, so the app links to the originals. Official AFCAT papers are not released by the IAF; versions in circulation are memory-based reconstructions, so use them for practice and treat their keys with caution.'),
      h('p', {}, link('CDS cut-offs & where you stand →', '#/cutoffs', 'btn small')),
      h('div', { class: 'row' },
        ext('UPSC previous question papers', OFFICIAL_LINKS.upscPapers),
        ext('AFCAT portal (sample tests)', OFFICIAL_LINKS.afcatPortal),
      ),
      h('div', { class: 'row', style: { marginTop: '.75rem' } },
        ['all', 'cds', 'afcat'].map((f) => link(f === 'all' ? 'All' : f.toUpperCase(), `#/papers?exam=${f}`, `btn small ${filter === f ? 'primary' : ''}`)),
      ),
    ),
    listEl,
  );
}

function groupByYear(list) {
  const m = new Map();
  for (const p of list) { if (!m.has(p.year)) m.set(p.year, []); m.get(p.year).push(p); }
  return [...m.entries()];
}

function paperRow(p, mine, store, redraw) {
  const best = (mine.attempts || []).reduce((b, a) => (b == null || a.score / a.max > b.score / b.max ? a : b), null);
  const form = h('form', { class: 'row', hidden: true, onSubmit: (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const score = Number(fd.get('score')), max = Number(fd.get('max'));
    if (!Number.isFinite(score) || !Number.isFinite(max) || max <= 0 || score > max) { toast('Enter a valid score and maximum.', 'bad'); return; }
    store.update((s) => {
      const rec = (s.papers[p.id] ||= { attempts: [] });
      rec.attempts = [...(rec.attempts || []), { date: Date.now(), paper: String(fd.get('paper')), score, max, note: String(fd.get('note') || '').slice(0, 300) }];
    });
    toast('Score saved');
    redraw();
  } },
    h('select', { name: 'paper', 'aria-label': 'Paper' }, p.papers.map((x) => h('option', {}, x))),
    h('input', { name: 'score', type: 'number', step: '0.01', placeholder: 'Score', 'aria-label': 'Score', style: { width: '7rem' }, required: true }),
    h('input', { name: 'max', type: 'number', value: p.exam === 'afcat' ? 300 : 100, 'aria-label': 'Maximum marks', style: { width: '6rem' }, required: true }),
    h('input', { name: 'note', placeholder: 'Note (e.g. weak in trigonometry)', 'aria-label': 'Note', style: { flex: '1', minWidth: '12rem' } }),
    h('button', { class: 'btn primary small', type: 'submit' }, 'Save'),
  );
  const linkInput = () => {
    const url = prompt('Paste a link to your copy of this paper (https://…):', mine.link || '');
    if (url == null) return;
    if (url && !/^https:\/\//i.test(url)) { toast('Only https:// links are allowed.', 'bad'); return; }
    store.update((s) => { (s.papers[p.id] ||= { attempts: [] }).link = url; });
    redraw();
  };
  return h('div', { class: 'acc', style: { padding: '.6rem .9rem' } },
    h('div', { class: 'spread' },
      h('div', {}, h('strong', {}, p.title), ' ',
        best ? h('span', { class: 'pill good' }, `Best ${best.score}/${best.max}`) : h('span', { class: 'pill' }, 'Not attempted')),
      h('div', { class: 'row' },
        CDS_OFFICIAL[p.id] ? null : ext('Official source', p.source),
        mine.link ? ext('My copy', mine.link) : null,
        btn(mine.link ? 'Edit link' : 'Add my copy', linkInput, 'small'),
        btn('Log score', () => { form.hidden = !form.hidden; }, 'small'),
      ),
    ),
    CDS_OFFICIAL[p.id]
      ? h('div', { class: 'paper-links' }, Object.entries(CDS_PAPERS).map(([k, spec]) => h('div', { class: 'row small' },
        h('span', { class: 'paper-name' }, spec.label), ext('Official PDF', CDS_OFFICIAL[p.id][k]), link('Answer sheet', `#/papers/omr?id=${p.id}&p=${k}`, 'btn small'))),
      h('p', { class: 'small muted' }, `PDF sizes: ${CDS_OFFICIAL[p.id].sizes}`))
      : h('p', { class: 'small muted' }, p.papers.join(' · ')),
    form,
    (mine.attempts || []).length ? h('ul', { class: 'small' }, mine.attempts.map((a) => h('li', {}, `${fmtDate(a.date)}: ${a.paper}: ${a.score}/${a.max}${a.note ? ` (${a.note})` : ''}`))) : null,
  );
}
