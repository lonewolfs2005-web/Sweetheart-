// Study planner view: settings, today's adaptive tasks and the week-by-week plan.
import { h, card, pageTitle, link, today, kids } from '../lib/ui.js';
import { buildPlan, PHASES } from '../lib/planner.js';
import { weakTopics, dueMistakes } from '../lib/quiz.js';
import { scheduleReminders, remindersSupported } from '../lib/native.js';

const SUBJ = ['English', 'General Knowledge', 'Elementary Mathematics', 'Reasoning', 'Non-verbal Reasoning', 'Military Aptitude'];

export default function planner({ store, rerender }) {
  const s = store.get();
  const pl = s.planner;
  const plan = buildPlan({ examDate: s.profile.examDate, hours: pl.hours, days: pl.days, target: s.profile.target, weakSubjects: pl.weak, weakTopics: weakTopics(s.attempts, 3), due: dueMistakes(s.mistakes).length });
  const d = today();
  const doneKey = (i) => `${d}:${i}`;
  const doneCount = plan.tasks.filter((_, i) => pl.done[doneKey(i)]).length;

  const hoursIn = h('input', { id: 'pl-hours', type: 'number', min: 0.5, max: 12, step: 0.5, value: pl.hours });
  const daysIn = h('select', { id: 'pl-days' }, [5, 6, 7].map((n) => h('option', { value: n, selected: pl.days === n }, `${n} days/week`)));
  const weakBoxes = SUBJ.map((x) => h('label', { class: 'inline small' }, h('input', { type: 'checkbox', value: x, checked: pl.weak.includes(x) }), x));
  const save = () => {
    store.update((st) => {
      st.planner.hours = Math.min(12, Math.max(0.5, Number(hoursIn.value) || 3));
      st.planner.days = Number(daysIn.value) || 6;
      st.planner.weak = weakBoxes.map((l) => l.querySelector('input')).filter((i) => i.checked).map((i) => i.value);
    });
    rerender();
  };

  const remind = s.settings.reminders;
  const remOn = h('input', { type: 'checkbox', checked: remind.on, id: 'rem-on' });
  const remStudy = h('input', { type: 'time', value: remind.study, id: 'rem-study' });
  const remRun = h('input', { type: 'time', value: remind.run, id: 'rem-run' });
  const remMsg = h('p', { class: 'small muted' });
  const saveRem = async () => {
    store.update((st) => { st.settings.reminders = { on: remOn.checked, study: remStudy.value || '19:00', run: remRun.value || '06:00' }; });
    remMsg.textContent = await scheduleReminders(store.get().settings.reminders);
  };

  return h('div', {},
    pageTitle('Study planner', plan.passed ? 'Your exam date has passed. Set your next exam date in Settings. Showing a 12-week plan meanwhile.'
      : plan.daysLeft === 0 ? `Exam day: good luck! Light revision only. · phase: ${PHASES[plan.phase].label}`
        : plan.daysLeft != null ? `${plan.daysLeft} day${plan.daysLeft === 1 ? '' : 's'} to your exam · ${plan.totalWeeks} week${plan.totalWeeks === 1 ? '' : 's'} · phase: ${PHASES[plan.phase].label}` : 'Set your exam date in Settings for a dated plan. Showing a 12-week plan.'),
    card(
      h('div', { class: 'spread' }, h('h2', {}, `Today · ${doneCount}/${plan.tasks.length} done`), link('Settings', '#/settings', 'small')),
      h('p', { class: 'small muted' }, PHASES[plan.phase].note),
      h('ul', { class: 'tasks' }, plan.tasks.map((t, i) => h('li', { class: pl.done[doneKey(i)] ? 'done' : '' },
        h('input', { type: 'checkbox', 'aria-label': `Done: ${t.label}`, checked: !!pl.done[doneKey(i)], onChange: (e) => { store.update((st) => { st.planner.done[doneKey(i)] = e.target.checked; for (const k of Object.keys(st.planner.done)) if (k.slice(0, 10) < d) delete st.planner.done[k]; }); rerender(); } }),
        h('a', { href: t.href }, t.label), h('span', { class: 'pill' }, `${t.minutes} min`)))),
      h('p', { class: 'small muted' }, 'Tasks adapt every day: weak topics from your quiz history and due mistakes are pushed to the top.'),
    ),
    card(
      h('h2', {}, 'Your plan settings'),
      h('div', { class: 'grid-2' },
        h('div', {}, h('label', { for: 'pl-hours' }, 'Study hours per day'), hoursIn),
        h('div', {}, h('label', { for: 'pl-days' }, 'Study days'), daysIn)),
      h('p', { class: 'small' }, 'Subjects you find hard (get 50% more time):'),
      h('div', { class: 'row' }, weakBoxes),
      h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'btn primary small', type: 'button', onClick: save }, 'Update plan')),
    ),
    card(
      h('h2', {}, 'Daily reminders'),
      remindersSupported() ? null : h('p', { class: 'small muted' }, 'Reminders work in the Android app. In a browser, keep this page as a shortcut instead.'),
      h('div', { class: 'grid-3' },
        h('label', { class: 'inline', for: 'rem-on' }, remOn, 'Remind me'),
        h('div', {}, h('label', { for: 'rem-study' }, 'Study'), remStudy),
        h('div', {}, h('label', { for: 'rem-run' }, 'Run / workout'), remRun)),
      h('div', { class: 'row', style: { marginTop: '.5rem' } }, h('button', { class: 'btn small', type: 'button', onClick: saveRem }, 'Save reminders')),
      remMsg,
    ),
    card(
      h('h2', {}, 'Week by week'),
      h('div', { class: 'scroll-x' }, h('table', { class: 'table small' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Week'), h('th', {}, 'Starts'), h('th', {}, 'Phase'), h('th', { class: 'num' }, 'Mocks'), h('th', {}, 'Hours by subject'))),
        h('tbody', {}, plan.weeks.slice(0, 26).map((w) => h('tr', { class: `phase-${w.phase}` }, h('td', {}, String(w.n)), h('td', {}, w.start), h('td', {}, PHASES[w.phase].label), h('td', { class: 'num' }, String(w.mocks)),
          h('td', {}, Object.entries(w.split).map(([k, v]) => `${k.replace('Elementary Mathematics', 'Maths').replace('General Knowledge', 'GK')} ${v}h`).join(' · '))))))),
      plan.weeks.length > 26 ? h('p', { class: 'small muted' }, `Showing the first 26 of ${plan.weeks.length} weeks.`) : null,
    ),
  );
}
