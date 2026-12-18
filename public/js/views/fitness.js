import { h, card, pageTitle, list, btn, toast, today, lineChart, details, stat, kids } from '../lib/ui.js';
import { EXERCISES, STANDARDS, PLAN, FITNESS_TIPS, meetsStandard, bmi, bmiBand } from '../data/fitness.js';
import { uid, streak } from '../lib/store.js';

const SERVICE_STD = { army: 'army', navy: 'navy', airforce: 'airforce' };

export default function fitness({ store, rerender }) {
  const s = store.get();
  const svc = SERVICE_STD[s.profile.service] || 'army';
  const std = STANDARDS[svc];
  const logs = s.fitness.logs;
  const best = (ex) => {
    const vals = logs.filter((l) => l.ex === ex).map((l) => l.value);
    if (!vals.length) return null;
    return EXERCISES[ex].lowerIsBetter ? Math.min(...vals) : Math.max(...vals);
  };

  // ---- log form
  const exSel = h('select', { id: 'ex' }, Object.entries(EXERCISES).map(([k, v]) => h('option', { value: k }, `${v.name} (${v.unit})`)));
  const val = h('input', { id: 'val', type: 'number', step: 'any', min: '0', inputmode: 'decimal', required: true });
  const date = h('input', { id: 'date', type: 'date', value: today(), max: today() });
  const note = h('input', { id: 'note', maxlength: 120, placeholder: 'optional' });
  const hint = h('p', { class: 'small muted' });
  const updHint = () => { hint.textContent = EXERCISES[exSel.value].kind === 'time' ? 'For runs, enter minutes as a decimal: 10:30 → 10.5' : ''; };
  exSel.addEventListener('change', updHint); updHint();

  const form = h('form', { onSubmit: (e) => {
    e.preventDefault();
    const v = Number(val.value);
    if (!Number.isFinite(v) || v <= 0 || v > 100000) { toast('Enter a valid positive number.', 'bad'); return; }
    store.update((st) => { st.fitness.logs.push({ id: uid(), date: date.value || today(), ex: exSel.value, value: v, note: note.value.slice(0, 120) }); });
    toast('Logged. Keep going.');
    rerender();
  } },
    h('div', { class: 'grid-2' },
      h('div', {}, h('label', { for: 'ex' }, 'Exercise'), exSel),
      h('div', {}, h('label', { for: 'val' }, 'Result'), val, hint),
      h('div', {}, h('label', { for: 'date' }, 'Date'), date),
      h('div', {}, h('label', { for: 'note' }, 'Note'), note),
    ),
    h('div', { class: 'row', style: { marginTop: '.75rem' } }, h('button', { class: 'btn primary', type: 'submit' }, 'Log result')),
  );

  // ---- body metrics
  const lastW = s.fitness.body.at(-1);
  const height = s.profile.heightCm;
  const b = bmi(lastW?.weightKg, height);
  const wIn = h('input', { id: 'wt', type: 'number', step: '0.1', min: '25', max: '250', placeholder: 'kg' });
  const hIn = h('input', { id: 'ht', type: 'number', step: '0.5', min: '120', max: '230', placeholder: 'cm', value: height || '' });
  const bodyForm = h('form', { onSubmit: (e) => {
    e.preventDefault();
    const w = Number(wIn.value), hc = Number(hIn.value);
    if (hc && (hc < 120 || hc > 230)) { toast('Height looks wrong (120–230 cm).', 'bad'); return; }
    if (w && (w < 25 || w > 250)) { toast('Weight looks wrong (25–250 kg).', 'bad'); return; }
    store.update((st) => { if (hc) st.profile.heightCm = hc; if (w) st.fitness.body.push({ date: today(), weightKg: w }); });
    rerender();
  } }, h('div', { class: 'grid-2' }, h('div', {}, h('label', { for: 'wt' }, 'Weight (kg)'), wIn), h('div', {}, h('label', { for: 'ht' }, 'Height (cm)'), hIn)),
  h('div', { class: 'row', style: { marginTop: '.75rem' } }, h('button', { class: 'btn', type: 'submit' }, 'Save')));

  // ---- chart selector
  const chartEx = h('select', { 'aria-label': 'Exercise to chart' }, Object.entries(EXERCISES).filter(([k]) => logs.some((l) => l.ex === k)).map(([k, v]) => h('option', { value: k }, v.name)));
  const chartBox = h('div', {});
  const drawChart = () => {
    const ex = chartEx.value;
    if (!ex) { chartBox.replaceChildren(...kids(h('p', { class: 'muted' }, 'Log a result to see your progress chart.'))); return; }
    const pts = logs.filter((l) => l.ex === ex).sort((a, b) => a.date.localeCompare(b.date)).slice(-30).map((l) => ({ x: l.date, y: l.value }));
    const target = std.items.find((i) => i.ex === ex)?.target ?? null;
    chartBox.replaceChildren(...kids(lineChart(pts, { unit: EXERCISES[ex].unit, label: EXERCISES[ex].name, target }), EXERCISES[ex].lowerIsBetter ? h('p', { class: 'small muted' }, 'Lower is better for timed runs.') : null));
  };
  chartEx.addEventListener('change', drawChart);
  drawChart();

  // ---- plan
  let startedWeek = 1;
  try { startedWeek = Number(localStorage.getItem('cp:planWeek') || 1); } catch { /* storage blocked */ }
  const weekSel = h('select', { 'aria-label': 'Plan week' }, PLAN.map((w) => h('option', { value: w.week, selected: w.week === startedWeek }, `Week ${w.week} (${w.phase})`)));
  const planBox = h('div', {});
  const drawPlan = () => {
    try { localStorage.setItem('cp:planWeek', weekSel.value); } catch { /* storage blocked */ }
    const w = PLAN[Number(weekSel.value) - 1];
    planBox.replaceChildren(...kids(h('table', { class: 'table' }, h('tbody', {}, w.days.map((d) => h('tr', {}, h('td', {}, h('strong', {}, d.day)), h('td', {}, h('div', {}, d.focus), h('div', { class: 'small muted' }, d.detail))))))));
  };
  weekSel.addEventListener('change', drawPlan);
  drawPlan();

  const recent = logs.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);

  return h('div', {},
    pageTitle('Fitness tracker', `Standards shown for: ${std.label}. Change your service in Settings.`),
    card(h('div', { class: 'stats' },
      stat('Workout streak', String(streak(logs.map((l) => l.date)))),
      stat('Entries logged', String(logs.length)),
      stat('BMI', b ? String(b) : '—', b ? bmiBand(b) : 'Add weight & height'),
      stat('Latest weight', lastW ? `${lastW.weightKg} kg` : '—'),
    )),
    card(h('h2', {}, 'Your standards'),
      h('div', { class: 'scroll-x' }, h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Test'), h('th', { class: 'num' }, 'Minimum'), h('th', { class: 'num' }, 'Target'), h('th', { class: 'num' }, 'Your best'), h('th', {}, 'Status'))),
        h('tbody', {}, std.items.map((it) => {
          const bv = best(it.ex);
          const e = EXERCISES[it.ex];
          const status = bv == null ? h('span', { class: 'pill' }, 'Not tested') : meetsStandard(it.ex, bv, it.target) ? h('span', { class: 'pill good' }, '✓ Target met') : meetsStandard(it.ex, bv, it.min) ? h('span', { class: 'pill warn' }, '△ Minimum met') : h('span', { class: 'pill bad' }, '✗ Below minimum');
          return h('tr', {}, h('td', {}, e.name), h('td', { class: 'num' }, `${it.min} ${e.unit}`), h('td', { class: 'num' }, `${it.target} ${e.unit}`), h('td', { class: 'num' }, bv == null ? '—' : `${bv} ${e.unit}`), h('td', {}, status));
        })))),
      h('p', { class: 'notice' }, '"Minimum" values are the commonly published guidance and are not a formal test at the SSB. Academies test fitness during training, so train well above the minimum. Verify current standards on the official recruitment sites.')),
    card(h('div', { class: 'spread' }, h('h2', {}, 'GPS run tracker'), h('a', { class: 'btn primary small', href: '#/fitness/run' }, 'Start a run')),
      h('p', { class: 'small muted' }, 'Track distance, pace and splits with GPS, or time a 1.6 km / 2.4 km test that stops itself at the distance.')),
    card(h('h2', {}, 'Log a result'), form),
    card(h('div', { class: 'spread' }, h('h2', {}, 'Progress'), chartEx), chartBox),
    card(h('div', { class: 'spread' }, h('h2', {}, '12-week plan'), weekSel), planBox),
    card(h('h2', {}, 'Body metrics'), bodyForm),
    recent.length ? card(h('h2', {}, 'Recent entries'), h('table', { class: 'table' }, h('tbody', {}, recent.map((l) => h('tr', {},
      h('td', {}, l.date), h('td', {}, EXERCISES[l.ex]?.name || l.ex), h('td', { class: 'num' }, `${l.value} ${EXERCISES[l.ex]?.unit || ''}`), h('td', { class: 'small muted' }, l.note || ''),
      h('td', {}, btn('Delete', () => { if (confirm('Delete this entry?')) { store.update((st) => { st.fitness.logs = st.fitness.logs.filter((x) => x.id !== l.id); }); rerender(); } }, 'small danger'))),
    )))) : null,
    details('Training tips & safety', list(FITNESS_TIPS)),
  );
}
