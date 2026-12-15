import { h, card, stat, pageTitle, link } from '../lib/ui.js';
import { streak, daysUntil } from '../lib/store.js';
import { weakTopics, dueMistakes } from '../lib/quiz.js';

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
        stat('Days to exam', d == null ? '—' : d < 0 ? 'Done' : String(d), s.profile.examDate ? s.profile.examDate : 'Set in Settings'),
        stat('Active-day streak', String(streak(allActive)), 'days in a row'),
        stat('Questions solved', String(totalQ)),
        stat('Accuracy', totalAttempted ? `${Math.round((totalCorrect / totalAttempted) * 100)}%` : '—', 'of attempted'),
        stat('Due for review', String(due), 'mistakes'),
        stat('Workouts logged', String(s.fitness.logs.length)),
      ),
    ),
    card(h('h2', {}, "Today's task"), h('p', {}, tip)),
    h('div', { class: 'grid' },
      tile('#/practice', 'Practice & mocks', 'Topic-wise practice, full-length CDS/AFCAT mocks with real marking.'),
      tile('#/papers', 'Previous papers (10 yrs)', 'Year-wise archive, official sources, and your scores.'),
      tile('#/ssb', 'SSB & AFSB', '5-day procedure, OLQs, OIR, PPDT, TAT, WAT, SRT, SD, GTO, interview.'),
      tile('#/fitness', 'Fitness tracker', 'Log runs and reps, track standards, 12-week plan.'),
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

function tile(href, title, body) {
  return h('a', { class: 'tile', href }, h('h3', {}, title), h('p', { class: 'muted small' }, body));
}
