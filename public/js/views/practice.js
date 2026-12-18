import { h, card, pageTitle, btn, link, toast, countdown, fmtTime, fmtDate, details, kids } from '../lib/ui.js';
import { SUBJECTS, LEVELS, SERIES, SERIES_SIZE, MOCKS, MARKING, buildPractice, buildMock, score, staticTopics, weakTopics, recordMistake, reviewResult, dueMistakes } from '../lib/quiz.js';
import { topicsFor } from '../lib/generators.js';
import { figureTopics, renderFigure, renderStem } from '../lib/figures.js';
import { uid } from '../lib/store.js';
import { whereYouStand } from '../data/official.js';
import { standTable } from './cutoffs.js';

const topicsOf = (subject) => (subject === 'Non-verbal Reasoning' ? figureTopics() : subject === 'Elementary Mathematics' || subject === 'Reasoning' ? topicsFor(subject) : staticTopics(subject));
const optFig = (q, k) => (Array.isArray(q.optionFigs) && q.optionFigs[k] ? renderFigure(q.optionFigs[k], { size: 64, label: `option ${'ABCD'[k]}` }) : null);

function index({ store }) {
  const s = store.get();
  const subjSel = h('select', { id: 'subj' }, SUBJECTS.map((x) => h('option', {}, x)));
  const topicSel = h('select', { id: 'topic' });
  const fillTopics = () => topicSel.replaceChildren(...kids(h('option', { value: '' }, 'All topics (weak topics weighted up)'), ...topicsOf(subjSel.value).map((t) => h('option', {}, t))));
  subjSel.addEventListener('change', fillTopics);
  fillTopics();
  const countSel = h('select', { id: 'count' }, [10, 15, 25, 50].map((n) => h('option', { value: n }, `${n} questions`)));
  const levelSel = h('select', { id: 'level' }, h('option', { value: '' }, 'Any difficulty'), Object.entries(LEVELS).map(([v, l]) => h('option', { value: v }, l)));
  const timed = h('input', { type: 'checkbox', id: 'timed' });
  const due = dueMistakes(s.mistakes).length;

  return h('div', {},
    pageTitle('Practice', 'Topic-wise practice with instant explanations, or full mocks with real marking and a timer.'),
    card(
      h('h2', {}, 'Topic practice'),
      h('div', { class: 'grid-2' },
        h('div', {}, h('label', { for: 'subj' }, 'Subject'), subjSel),
        h('div', {}, h('label', { for: 'topic' }, 'Topic'), topicSel),
        h('div', {}, h('label', { for: 'count' }, 'Length'), countSel),
        h('div', {}, h('label', { for: 'level' }, 'Difficulty (English, GK)'), levelSel),
        h('div', {}, h('label', {}, 'Mode'), h('label', { class: 'inline', for: 'timed' }, timed, 'Timed (45 s per question, answers shown at the end)')),
      ),
      h('p', { class: 'small muted' }, 'Maths, reasoning and non-verbal (figure) questions are generated fresh every time, so the supply is unlimited. English, GK and military aptitude come from an original question bank.'),
      h('div', { class: 'row', style: { marginTop: '.75rem' } }, btn('Start', () => {
        const q = new URLSearchParams({ subject: subjSel.value, count: countSel.value });
        if (topicSel.value) q.set('topic', topicSel.value);
        if (levelSel.value) q.set('level', levelSel.value);
        if (timed.checked) q.set('timed', '1');
        location.hash = `#/practice/run?${q}`;
      }, 'primary')),
    ),
    mockSeries(s),
    card(
      h('h2', {}, 'Quick mocks & drills'),
      h('div', { class: 'grid' }, Object.entries(MOCKS).map(([id, m]) =>
        h('a', { class: 'tile', href: `#/practice/run?mock=${id}` }, h('h3', {}, m.title),
          h('p', { class: 'small muted' }, `${m.parts.reduce((n, p) => n + p.count, 0)} questions · ${m.minutes} min · ${MARKING[m.exam].label}`)))),
      h('p', { class: 'small muted' }, 'Each start builds a fresh paper. For the real thing, attempt the official UPSC papers on the answer sheet (Exams → Previous papers).'),
    ),
    h('div', { class: 'grid' },
      h('a', { class: 'tile', href: '#/practice/review' }, h('h3', {}, `Mistake notebook${due ? ` (${due} due)` : ''}`), h('p', { class: 'small muted' }, 'Questions you got wrong come back after 1, 3, 7, 16 and 35 days until you master them.')),
      h('a', { class: 'tile', href: '#/practice/history' }, h('h3', {}, 'History & analysis'), h('p', { class: 'small muted' }, `${s.attempts.length} attempts. See weak topics and trends.`)),
    ),
  );
}

// Numbered, fixed mock papers with best score per mock.
function mockSeries(s) {
  const best = {};
  for (const a of s.attempts) if (a.mockId) best[a.mockId] = Math.max(best[a.mockId] ?? -Infinity, a.score);
  const names = { 'cds-english': 'CDS English (120 Q, 2 h)', 'cds-gk': 'CDS GK (120 Q, 2 h)', 'cds-maths': 'CDS Maths (100 Q, 2 h)', afcat: 'AFCAT (100 Q, 2 h, /300)' };
  return card(
    h('h2', {}, 'Full-length mock series'),
    h('p', { class: 'small muted' }, `${SERIES_SIZE} fixed papers per exam with real marking. Mock 3 is always the same paper, so you can re-attempt it and see improvement. Your scores feed "where you stand" against official cut-offs.`),
    SERIES.map((base) => h('div', { class: 'series' }, h('h3', {}, names[base]),
      h('div', { class: 'series-row' }, Array.from({ length: SERIES_SIZE }, (_, k) => {
        const id = `${base}-${k + 1}`;
        const b = best[id];
        return h('a', { class: `series-cell ${b != null ? 'done' : ''}`, href: `#/practice/run?mock=${id}`, 'aria-label': `Mock ${k + 1}${b != null ? `, best ${b}` : ''}` },
          h('span', {}, String(k + 1)), b != null ? h('small', {}, String(Math.round(b))) : null);
      })))),
    h('p', {}, link('Compare with official cut-offs →', '#/cutoffs', 'btn small')),
  );
}

// ---------------------------------------------------------------- runner
function run({ store, params, onLeave }) {
  let session;
  if (params.mock) {
    const m = buildMock(params.mock);
    session = { title: m.title, questions: m.questions, scheme: m.exam, seconds: m.minutes * 60, instant: false, marksPerPaper: m.marksPerPaper, mode: 'mock', mockId: params.mock };
  } else if (params.review) {
    const qs = dueMistakes(store.get().mistakes).slice(0, 25);
    session = { title: 'Mistake review', questions: qs, scheme: 'practice', seconds: 0, instant: true, mode: 'review' };
  } else {
    const subject = params.subject || 'English';
    const count = Math.min(100, Math.max(1, Number(params.count) || 10));
    const weak = weakTopics(store.get().attempts, 5).filter((w) => w.subject === subject).map((w) => w.topic);
    const qs = buildPractice({ subject, topic: params.topic || null, count, weakTopics: weak, level: params.level || null });
    const timed = params.timed === '1';
    session = { title: `${subject}${params.topic ? ` · ${params.topic}` : ''}`, questions: qs, scheme: 'practice', seconds: timed ? qs.length * 45 : 0, instant: !timed, mode: timed ? 'timed' : 'practice' };
  }
  if (!session.questions.length) {
    return card(h('h1', {}, 'Nothing to practise here'), h('p', {}, params.review ? 'No mistakes are due for review. Great work.' : 'No questions for this selection.'), link('Back to practice', '#/practice', 'btn'));
  }

  const N = session.questions.length;
  const answers = new Array(N).fill(null);
  let i = 0;
  let finished = false;
  const timerEl = h('span', { class: 'timer', 'aria-live': 'off' }, session.seconds ? fmtTime(session.seconds) : 'Untimed');
  const counter = h('span', { class: 'muted small' });
  const body = h('div', {});
  const palette = h('div', { class: 'palette', 'aria-label': 'Question palette' });
  const startedAt = Date.now();
  const timer = session.seconds ? countdown(timerEl, session.seconds, () => { if (!finished) { toast("Time's up. Submitting."); submit(); } }) : null;
  onLeave(() => timer?.stop());

  const confirmLeave = (e) => { if (!finished && answers.some((a) => a != null)) { e.preventDefault(); e.returnValue = ''; } };
  window.addEventListener('beforeunload', confirmLeave);
  onLeave(() => { timer?.stop(); window.removeEventListener('beforeunload', confirmLeave); });

  function drawPalette() {
    palette.replaceChildren(...kids(...session.questions.map((_, k) => h('button', {
      type: 'button', class: `${answers[k] != null ? 'answered' : ''} ${k === i ? 'current' : ''}`, 'aria-label': `Question ${k + 1}${answers[k] != null ? ', answered' : ''}`,
      onClick: () => { i = k; draw(); },
    }, String(k + 1)))));
  }

  function draw() {
    const q = session.questions[i];
    counter.textContent = `Question ${i + 1} of ${N} · ${q.subject} · ${q.topic}`;
    const answered = answers[i] != null;
    const reveal = session.instant && answered;
    const opts = h('div', { class: 'opts', role: 'group', 'aria-label': 'Options' }, q.options.map((o, k) => {
      let cls = 'opt';
      if (reveal) { if (k === q.a) cls += ' correct'; else if (k === answers[i]) cls += ' wrong'; }
      else if (answers[i] === k) cls += ' chosen';
      return h('button', { type: 'button', class: cls, disabled: reveal, onClick: () => {
        answers[i] = answers[i] === k && !session.instant ? null : k; // tap again to clear in mock mode
        draw();
      } }, q.optionFigs ? 'ABCD'[k] : `${'ABCD'[k]}. ${o}`, optFig(q, k));
    }));
    body.replaceChildren(...kids(
      h('p', { class: 'q-text' }, q.q),
      renderStem(q.figure, h),
      opts,
      reveal ? h('div', { class: 'explain' }, h('strong', {}, answers[i] === q.a ? 'Correct. ' : 'Not quite. '), q.explanation || '') : null,
      h('div', { class: 'spread', style: { marginTop: '1rem' } },
        btn('← Previous', () => { if (i > 0) { i--; draw(); } }, 'small'),
        session.instant ? null : btn('Clear', () => { answers[i] = null; draw(); }, 'small'),
        i < N - 1 ? btn('Next →', () => { i++; draw(); }, 'primary small') : btn('Submit', () => submit(), 'primary small'),
      ),
    ));
    drawPalette();
  }

  function submit() {
    if (finished) return;
    const unanswered = answers.filter((a) => a == null).length;
    if (unanswered && session.mode !== 'review' && timer && (timer.elapsed() < session.seconds - 1) && !confirm(`${unanswered} question(s) unanswered. Submit anyway?`)) return;
    finished = true;
    timer?.stop();
    const res = score(session.questions, answers, session.scheme, session.marksPerPaper);
    const duration = Math.round((Date.now() - startedAt) / 1000);
    store.update((s) => {
      if (session.mode === 'review') {
        session.questions.forEach((q, k) => { if (answers[k] != null) s.mistakes = reviewResult(s.mistakes, q.id, answers[k] === q.a); });
      } else {
        s.attempts.push({ id: uid(), date: Date.now(), mode: session.mode, title: session.title, scheme: session.scheme, mockId: session.mockId || null, ...res, durationSec: duration });
        session.questions.forEach((q, k) => { if (answers[k] != null && answers[k] !== q.a) s.mistakes = recordMistake(s.mistakes, q); });
      }
    });
    window.removeEventListener('beforeunload', confirmLeave);
    showResults(res, duration);
  }

  function showResults(res, duration) {
    const topics = Object.entries(res.byTopic).sort((a, b) => (a[1].correct / Math.max(1, a[1].correct + a[1].wrong)) - (b[1].correct / Math.max(1, b[1].correct + b[1].wrong)));
    root.replaceChildren(...kids(
      pageTitle('Result', session.title),
      card(h('div', { class: 'stats' },
        h('div', { class: 'stat' }, h('div', { class: 'stat-value' }, `${res.score}/${Math.round(res.max * 100) / 100}`), h('div', { class: 'stat-label' }, `Score (${MARKING[session.scheme].label})`)),
        h('div', { class: 'stat' }, h('div', { class: 'stat-value' }, `${res.accuracy}%`), h('div', { class: 'stat-label' }, 'Accuracy (of attempted)')),
        h('div', { class: 'stat' }, h('div', { class: 'stat-value' }, `${res.correct}/${res.wrong}/${res.skipped}`), h('div', { class: 'stat-label' }, 'Correct / wrong / skipped')),
        h('div', { class: 'stat' }, h('div', { class: 'stat-value' }, fmtTime(duration)), h('div', { class: 'stat-label' }, 'Time taken')),
      ),
      res.wrong && session.scheme !== 'practice' ? h('p', { class: 'notice' }, `Negative marking cost you ${session.scheme === 'afcat' ? res.wrong : Math.round((res.wrong / 3) * (session.marksPerPaper ? session.marksPerPaper / N : 1) * 100) / 100} marks. Skip questions where you cannot eliminate two options.`) : null),
      cdsStand(session, res),
      card(h('h2', {}, 'Topic breakdown'), h('div', { class: 'scroll-x' }, h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Topic'), h('th', { class: 'num' }, 'Correct'), h('th', { class: 'num' }, 'Wrong'), h('th', { class: 'num' }, 'Skipped'))),
        h('tbody', {}, topics.map(([t, v]) => h('tr', {}, h('td', {}, t), h('td', { class: 'num' }, v.correct), h('td', { class: 'num' }, v.wrong), h('td', { class: 'num' }, v.skipped))))))),
      card(h('h2', {}, 'Review answers'), session.questions.map((q, k) => details(
        `${k + 1}. ${answers[k] == null ? '— skipped' : answers[k] === q.a ? '✓' : '✗'} ${q.q.slice(0, 90)}${q.q.length > 90 ? '…' : ''}`,
        h('p', {}, q.q),
        renderStem(q.figure, h),
        h('p', {}, h('strong', {}, 'Correct: '), q.options[q.a], optFig(q, q.a)),
        answers[k] != null && answers[k] !== q.a ? h('p', {}, h('strong', {}, 'Yours: '), q.options[answers[k]], optFig(q, answers[k])) : null,
        h('p', { class: 'muted' }, q.explanation || ''),
      ))),
      h('div', { class: 'row' }, link('Practise again', '#/practice', 'btn primary'), link('Mistake notebook', '#/practice/review', 'btn'), link('Home', '#/', 'btn')),
    ));
    window.scrollTo(0, 0);
  }

  const root = h('div', {},
    h('div', { class: 'quiz-top' }, h('h1', { class: 'quiz-title' }, session.title), timerEl),
    counter,
    card(body),
    session.instant ? null : details('Question palette', palette),
    session.instant ? null : h('div', { class: 'row' }, btn('Submit test', () => submit(), 'primary')),
  );
  if (session.instant) root.append(h('div', { class: 'row' }, btn('Finish & save', () => submit(), 'primary')));
  draw();
  return root;
}

// For CDS paper mocks: compare this paper (projected across the others) with
// the official cut-offs.
function cdsStand(session, res) {
  const key = { 'cds-english': 'english', 'cds-gk': 'gk', 'cds-maths': 'maths' }[(session.mockId || '').replace(/-\d+$/, '')];
  if (!key || session.scheme !== 'cds') return null;
  return card(h('h2', {}, 'Where you stand'), standTable(whereYouStand({ [key]: res.score })), h('p', { class: 'small' }, link('Enter all three papers →', '#/cutoffs')));
}

// ---------------------------------------------------------------- review
function review({ store }) {
  const nb = store.get().mistakes;
  const entries = Object.values(nb);
  const due = dueMistakes(nb);
  return h('div', {},
    pageTitle('Mistake notebook', 'Spaced repetition: answer correctly to move a question to a longer interval. After 5 correct reviews it is mastered and removed.'),
    card(h('p', {}, `${entries.length} question(s) in the notebook, ${due.length} due now.`),
      due.length ? link(`Review ${Math.min(25, due.length)} due question(s)`, '#/practice/run?review=1', 'btn primary') : h('p', { class: 'muted' }, 'Nothing due right now.')),
    entries.length ? card(h('h2', {}, 'In the notebook'), h('ul', { class: 'small' }, entries.sort((a, b) => b.wrong - a.wrong).slice(0, 100).map((e) =>
      h('li', {}, `${e.q.subject} · ${e.q.topic}: ${e.q.q.slice(0, 80)} `, h('span', { class: 'pill' }, `box ${e.box}, wrong ×${e.wrong}, due ${fmtDate(e.due)}`))))) : null,
  );
}

// ---------------------------------------------------------------- history
function history({ store }) {
  const at = store.get().attempts.slice().reverse();
  const weak = weakTopics(store.get().attempts, 8);
  return h('div', {},
    pageTitle('History & analysis'),
    card(h('h2', {}, 'Weakest topics'), weak.length
      ? h('ul', {}, weak.map((w) => h('li', {}, `${w.subject} · ${w.topic}: ${Math.round(w.acc * 100)}% (${w.n} attempted) `, link('Practise', `#/practice/run?subject=${encodeURIComponent(w.subject)}&topic=${encodeURIComponent(w.topic)}&count=10`))))
      : h('p', { class: 'muted' }, 'Not enough data yet. Topics show up here after at least 3 attempted questions with under 60% accuracy.')),
    card(h('h2', {}, 'All attempts'), at.length ? h('div', { class: 'scroll-x' }, h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Date'), h('th', {}, 'Test'), h('th', { class: 'num' }, 'Score'), h('th', { class: 'num' }, 'Accuracy'), h('th', { class: 'num' }, 'Time'))),
      h('tbody', {}, at.map((a) => h('tr', {}, h('td', {}, fmtDate(a.date)), h('td', {}, a.title), h('td', { class: 'num' }, `${a.score}/${Math.round(a.max * 100) / 100}`), h('td', { class: 'num' }, `${a.accuracy}%`), h('td', { class: 'num' }, fmtTime(a.durationSec))))))) : h('p', { class: 'muted' }, 'No attempts yet.')),
  );
}

export default { index, run, review, history };
