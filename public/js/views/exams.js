import { h, card, pageTitle, list, ext, link, details } from '../lib/ui.js';
import { EXAMS, OFFICIAL_LINKS } from '../data/exams.js';

function index() {
  return h('div', {},
    pageTitle('Exams', 'CDS (UPSC) and AFCAT (IAF): pattern, eligibility, syllabus tracker and strategy.'),
    h('div', { class: 'grid' },
      Object.values(EXAMS).map((e) => h('a', { class: 'tile', href: `#/exams/${e.id}` }, h('h3', {}, e.name), h('p', { class: 'muted small' }, e.fullName), h('p', { class: 'small' }, e.conductedBy))),
      h('a', { class: 'tile', href: '#/papers' }, h('h3', {}, 'Previous year papers'), h('p', { class: 'muted small' }, 'All 60 official CDS papers 2017–2026 (UPSC PDFs) with an answer sheet, plus the AFCAT archive.')),
      h('a', { class: 'tile', href: '#/cutoffs' }, h('h3', {}, 'Cut-offs & where you stand'), h('p', { class: 'muted small' }, 'Official CDS cut-offs 2018–2025 for IMA, INA, AFA and OTA, compared with your scores.')),
      h('a', { class: 'tile', href: '#/current' }, h('h3', {}, 'Current affairs'), h('p', { class: 'muted small' }, 'Monthly defence and national packs with sources and quizzes.')),
      h('a', { class: 'tile', href: '#/planner' }, h('h3', {}, 'Study planner'), h('p', { class: 'muted small' }, 'A dated plan to your exam that adapts to your weak topics.')),
    ),
    card(
      h('h2', {}, 'Official sources'),
      h('p', { class: 'small muted' }, 'Notifications, dates and eligibility change every cycle. Always confirm with the official notification before applying.'),
      list([
        ext('UPSC (CDS notifications, papers, results)', OFFICIAL_LINKS.upscHome),
        ext('UPSC online application', OFFICIAL_LINKS.upscApply),
        ext('AFCAT portal', OFFICIAL_LINKS.afcatPortal),
        ext('Indian Air Force careers', OFFICIAL_LINKS.iafCareers),
        ext('Join Indian Army', OFFICIAL_LINKS.armyJoin),
        ext('Join Indian Navy', OFFICIAL_LINKS.navyJoin),
      ]),
    ),
  );
}

function detail({ store, args }) {
  const e = EXAMS[args[0]];
  const s = store.get();
  const key = (subj, topic) => `${e.id}|${subj}|${topic}`;
  const counts = () => {
    const all = Object.entries(e.syllabus).flatMap(([subj, ts]) => ts.map((t) => key(subj, t)));
    const done = all.filter((k) => store.get().syllabus[k] === 'done').length;
    return { done, all: all.length };
  };
  const progress = h('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Syllabus completion' }, h('span'));
  const progressText = h('span', { class: 'small muted' });
  const refresh = () => {
    const c = counts();
    progress.firstChild.style.width = `${(c.done / c.all) * 100}%`;
    progress.setAttribute('aria-valuenow', String(Math.round((c.done / c.all) * 100)));
    progressText.textContent = `${c.done} of ${c.all} topics marked done`;
  };

  const syllabus = Object.entries(e.syllabus).map(([subj, topics]) =>
    details(`${subj} (${topics.length} topics)`,
      h('ul', { class: 'checklist' }, topics.map((t) => {
        const id = `t-${key(subj, t)}`.replace(/[^a-z0-9-]/gi, '-');
        return h('li', {}, h('label', { class: 'inline', for: id },
          h('input', { type: 'checkbox', id, checked: s.syllabus[key(subj, t)] === 'done', onChange: (ev) => {
            store.update((st) => { if (ev.target.checked) st.syllabus[key(subj, t)] = 'done'; else delete st.syllabus[key(subj, t)]; });
            refresh();
          } }), t));
      })),
      practiceLinkFor(subj),
    ));
  const node = h('div', {},
    h('p', {}, link('← Exams', '#/exams')),
    pageTitle(`${e.name}: ${e.fullName}`, `${e.conductedBy}. ${e.frequency}`),
    card(h('h2', {}, 'Exam pattern'),
      h('div', { class: 'scroll-x' }, h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Paper'), h('th', { class: 'num' }, 'Questions'), h('th', { class: 'num' }, 'Marks'), h('th', { class: 'num' }, 'Time'), h('th', {}, 'Applies to'))),
        h('tbody', {}, e.pattern.map((p) => h('tr', {}, h('td', {}, p.paper), h('td', { class: 'num' }, p.questions), h('td', { class: 'num' }, p.marks), h('td', { class: 'num' }, `${p.minutes} min`), h('td', {}, p.for)))))),
      h('p', {}, h('strong', {}, 'Marking: '), e.marking),
      h('p', {}, h('strong', {}, 'Totals: '), e.totals),
    ),
    card(h('h2', {}, 'Entries & eligibility (typical)'),
      h('div', { class: 'scroll-x' }, h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Entry'), h('th', {}, 'Education'), h('th', {}, 'Age'))),
        h('tbody', {}, e.academies.map((a) => h('tr', {}, h('td', {}, h('strong', {}, a.code), h('br'), h('span', { class: 'small muted' }, a.name)), h('td', {}, a.education), h('td', {}, a.age)))))),
      h('p', { class: 'notice' }, 'Age limits, gender eligibility per academy, marital status and education rules are defined afresh in every notification. Check the current one before applying.'),
    ),
    card(h('div', { class: 'spread' }, h('h2', {}, 'Syllabus tracker'), progressText), progress, ...syllabus),
    card(h('h2', {}, 'Strategy'), list(e.strategy)),
    card(h('h2', {}, 'Practise now'), h('div', { class: 'row' },
      e.id === 'cds'
        ? [link('CDS Maths full mock (100 Q, 2 h)', '#/practice/run?mock=cds-maths', 'btn primary'), link('CDS English sectional', '#/practice/run?mock=cds-english', 'btn'), link('CDS GK sectional', '#/practice/run?mock=cds-gk', 'btn')]
        : [link('AFCAT full mock (100 Q, 2 h, +3/−1)', '#/practice/run?mock=afcat', 'btn primary')],
      link('Previous papers', '#/papers', 'btn'),
    )),
  );
  refresh();
  return node;
}

function practiceLinkFor(subject) {
  const map = { English: 'English', 'General Knowledge': 'General Knowledge', 'Elementary Mathematics': 'Elementary Mathematics', 'Numerical Ability': 'Elementary Mathematics', 'Verbal Ability in English': 'English', 'General Awareness': 'General Knowledge', 'Reasoning & Military Aptitude': 'Reasoning' };
  const s = map[subject];
  return s ? h('p', {}, link(`Practise ${s} →`, `#/practice/run?subject=${encodeURIComponent(s)}&count=15`)) : null;
}

export default { index, detail };
