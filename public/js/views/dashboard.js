import { h, card, stat, pageTitle, link, today } from '../lib/ui.js';
import { wordOfDay } from '../data/vocab.js';
import { streak, daysUntil } from '../lib/store.js';
import { weakTopics, dueMistakes } from '../lib/analytics.js';

const TIPS = [
  'Read one editorial today and write down five new words with example sentences.',
  'Do 20 OIR questions in 10 minutes. Speed with accuracy wins screening.',
  'Write 15 WAT sentences today. Positive, practical, no "should".',
  'Revise one GK topic: Indian polity articles 12–35 (Fundamental Rights).',
  'Speak for 3 minutes on a lecturette topic in front of a mirror and time yourself.',
  'Log your run today. Consistency beats intensity.',
  'Re-read your PIQ answers. Could you talk for two minutes on each hobby you listed?',
  'Solve 10 time-speed-distance questions without a calculator.',
  'Review your mistake notebook. Mistakes you review stop repeating.',
  'Learn the rank equivalents of all three services by heart.',
];

export default function dashboard({ store }) {
  const s = store.get();
  const name = s.profile.name ? `, ${s.profile.name}` : '';
  const d = daysUntil(s.profile.examDate);
  const quizDays = s.attempts.map((a) => new Date(a.date).toISOString());
  const fitDays = s.fitness.logs.map((l) => l.date);
  const allActive = [...quizDays, ...fitDays, ...s.ssb.wat.map((w) => w.date), ...s.ssb.srt.map((w) => w.date), ...s.ssb.tat.map((w) => w.date)];
  const totalQ = s.attempts.reduce((n, a) => n + a.total, 0);
  const totalCorrect = s.attempts.reduce((n, a) => n + a.correct, 0);
  const totalAttempted = s.attempts.reduce((n, a) => n + a.correct + a.wrong, 0);
  const due = dueMistakes(s.mistakes).length;
  const weak = weakTopics(s.attempts, 4);
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const firstRun = !s.profile.name && !s.attempts.length && !s.fitness.logs.length;

  return h('div', {},
    pageTitle(`Jai Hind${name}`, 'Your daily mission: study, practise, train.'),
    firstRun ? card(
      h('h2', {}, 'Welcome. Start in two steps'),
      h('ol', {},
        h('li', {}, link('Set your target exam and exam date', '#/settings'), ' so the countdown and plan make sense.'),
        h('li', {}, link('Take a 10-question diagnostic', '#/practice/run?subject=Elementary%20Mathematics&count=10'), ' to see where you stand.'),
      ),
      h('p', { class: 'muted small' }, 'Everything stays on your phone. No account is needed.'),
    ) : null,
    card(
      h('div', { class: 'stats' },
        stat('Days to exam', d == null ? '—' : d < 0 ? 'Passed' : String(d), d != null && d < 0 ? 'Set your next date in Settings' : s.profile.examDate ? s.profile.examDate : 'Set in Settings'),
        stat('Active-day streak', String(streak(allActive)), 'days in a row'),
        stat('Questions solved', String(totalQ)),
        stat('Accuracy', totalAttempted ? `${Math.round((totalCorrect / totalAttempted) * 100)}%` : '—', 'of attempted'),
        stat('Due for review', String(due), 'mistakes'),
        stat('Workouts logged', String(s.fitness.logs.length)),
      ),
    ),
    backupNudge(s),
    plannerCard(s),
    wordCard(),
    card(h('h2', {}, 'Tip of the day'), h('p', {}, tip)),
    h('div', { class: 'grid' },
      tile('#/planner', 'Study planner', 'Your week-by-week plan to the exam and today\'s adaptive tasks.'),
      tile('#/practice', 'Practice & mock series', '500+ question bank, unlimited maths/reasoning, 40 fixed full-length mocks.'),
      tile('#/papers', 'Official UPSC papers', 'Every CDS paper 2017–2026 from UPSC, with an exam-style answer sheet.'),
      tile('#/cutoffs', 'Cut-offs & where you stand', 'Official CDS cut-offs 2018–2025 against your scores.'),
      tile('#/current', 'Current affairs', 'Monthly defence & national packs with sources and quizzes.'),
      tile('#/ssb', 'SSB & AFSB', '5-day procedure, OLQs, OIR, PPDT, TAT, WAT, SRT, SD, GTO, interview.'),
      tile('#/fitness', 'Fitness tracker', 'Log runs and reps, track standards, 12-week plan.'),
      tile('#/fitness/run', 'GPS run tracker', 'Time your 1.6 / 2.4 km with GPS; weekly distance targets.'),
      tile('#/ssb/speak', 'Speak-aloud practice', 'Answer interview questions out loud; get pace and filler-word feedback.'),
      tile('#/practice/review', `Mistake notebook${due ? ` (${due} due)` : ''}`, 'Spaced repetition of the questions you got wrong.'),
      tile('#/coach', 'AI coach', 'Feedback on your WAT, SRT, TAT stories and interview answers.'),
    ),
    weak.length ? card(
      h('h2', {}, 'Weak areas to fix'),
      h('ul', {}, weak.map((w) => h('li', {}, `${w.subject} · ${w.topic}: ${Math.round(w.acc * 100)}% over ${w.n} attempts `,
        link('Practise', `#/practice/run?subject=${encodeURIComponent(w.subject)}&topic=${encodeURIComponent(w.topic)}&count=10`)))),
    ) : null,
  );
}

// The plan needs the question bank's topic list, so it loads just after Home appears.
function plannerCard(s) {
  const slot = h('div', {}, card(h('h2', {}, "Today's plan"), h('p', { class: 'muted small' }, 'Loading…')));
  import('../lib/planner.js').then(({ buildPlan }) => slot.replaceChildren(plannerCardBody(s, buildPlan))).catch(() => slot.replaceChildren());
  return slot;
}

function plannerCardBody(s, buildPlan) {
  const plan = buildPlan({ examDate: s.profile.examDate, hours: s.planner.hours, days: s.planner.days, target: s.profile.target, weakSubjects: s.planner.weak, weakTopics: weakTopics(s.attempts, 3), due: dueMistakes(s.mistakes).length });
  const d = today();
  const done = plan.tasks.filter((_, i) => s.planner.done[`${d}:${i}`]).length;
  return card(h('div', { class: 'spread' }, h('h2', {}, `Today's plan · ${done}/${plan.tasks.length}`), link('Open planner', '#/planner', 'btn small')),
    h('ul', { class: 'tasks compact' }, plan.tasks.slice(0, 4).map((t, i) => h('li', { class: s.planner.done[`${d}:${i}`] ? 'done' : '' }, h('a', { href: t.href }, t.label), h('span', { class: 'pill' }, `${t.minutes} min`)))));
}

// Data lives only on this phone, so remind people to keep a backup file.
function backupNudge(s) {
  const used = s.attempts.length + s.fitness.logs.length + s.ssb.wat.length + s.omr.results.length;
  const age = Date.now() - (s.settings.lastBackup || 0);
  if (used < 5 || age < 14 * 86400000) return null;
  return h('p', { class: 'notice' }, s.settings.lastBackup ? 'Your last backup is over two weeks old. ' : 'Your progress is only on this phone. ',
    link('Export a backup', '#/settings'), ' so a lost or reset phone does not wipe it.');
}

function wordCard() {
  const w = wordOfDay(today());
  return card(
    h('p', { class: 'small muted' }, 'Word of the day'),
    h('h2', {}, w.word, ' ', h('span', { class: 'small muted' }, `(${w.pos})`)),
    h('p', {}, w.meaning),
    h('p', { class: 'small' }, h('strong', {}, 'Synonym: '), w.syn, w.ant && w.ant !== '—' ? ' · ' : '', w.ant && w.ant !== '—' ? h('strong', {}, 'Antonym: ') : null, w.ant && w.ant !== '—' ? w.ant : null),
    h('p', { class: 'small muted' }, `“${w.example}”`));
}

function tile(href, title, body) {
  return h('a', { class: 'tile', href }, h('h3', {}, title), h('p', { class: 'muted small' }, body));
}
