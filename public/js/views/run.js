// GPS run tracker: free run or a timed test (1.6 km / 2.4 km) that stops
// itself at the distance and compares your time with the service standard.
import { h, card, pageTitle, btn, link, toast, fmtTime, today, kids } from '../lib/ui.js';
import { uid } from '../lib/store.js';
import { STANDARDS } from '../data/fitness.js';
import { addFix, newTrack, paceSecPerKm, fmtPace, weeklyTarget } from '../lib/gps.js';
import { watchGps, keepAwake, gpsSupported, isNative } from '../lib/native.js';

const MODES = {
  free: { label: 'Free run', meters: null },
  run16: { label: '1.6 km test', meters: 1600, ex: 'run16' },
  run24: { label: '2.4 km test', meters: 2400, ex: 'run24' },
};

export default function run({ store, onLeave }) {
  const s = store.get();
  const runs = s.fitness.logs.filter((l) => l.ex === 'rundist').map((l) => ({ date: l.date, km: l.value }));
  const wk = weeklyTarget(runs);
  const svc = { army: 'army', navy: 'navy', airforce: 'airforce' }[s.profile.service] || 'army';

  let mode = 'free';
  let track = newTrack(), watcher = null, timer = null, startAt = 0, elapsed = 0, state = 'idle';
  const dist = h('div', { class: 'big-num' }, '0.00');
  const time = h('div', { class: 'big-num' }, '0:00');
  const pace = h('div', { class: 'big-num small-num' }, '–');
  const status = h('p', { class: 'small muted', 'aria-live': 'polite' }, gpsSupported() ? 'Ready. Go outdoors with a clear view of the sky.' : 'GPS is not available on this device.');
  const splitsEl = h('ol', { class: 'small' });
  const modeRow = h('div', { class: 'row', role: 'group', 'aria-label': 'Run type' });
  const drawModes = () => modeRow.replaceChildren(...kids(...Object.entries(MODES).map(([k, m]) => btn(m.label, () => { if (state === 'idle') { mode = k; drawModes(); } }, `small ${mode === k ? 'primary' : ''}`))));
  drawModes();
  const startBtn = btn('Start', () => (state === 'running' ? pause() : start()), 'primary');
  const stopBtn = btn('Finish & save', () => finish(), '');
  stopBtn.disabled = true;

  const tickUi = () => {
    const sec = elapsed + (state === 'running' ? (Date.now() - startAt) / 1000 : 0);
    time.textContent = fmtTime(sec);
    dist.textContent = (track.meters / 1000).toFixed(2);
    pace.textContent = fmtPace(paceSecPerKm(track.meters, sec));
    splitsEl.replaceChildren(...kids(...track.splits.map((t, i) => h('li', {}, `km ${i + 1}: ${t != null ? fmtTime(t) : '–'}`))));
    const target = MODES[mode].meters;
    if (target && track.meters >= target && state === 'running') { toast(`${MODES[mode].label} done!`); finish(); }
    return sec;
  };

  async function start() {
    try {
      if (state === 'idle') { track = newTrack(); elapsed = 0; }
      status.textContent = 'Getting a GPS fix…';
      watcher = await watchGps((fix) => {
        const sec = elapsed + (Date.now() - startAt) / 1000;
        track = addFix(track, { ...fix, elapsed: sec });
        status.textContent = `GPS accuracy ±${Math.round(fix.acc || 0)} m${track.rejected ? ` · ${track.rejected} noisy points ignored` : ''}${watcher?.background ? ' · keeps tracking with the screen off' : ''}`;
        // Check the distance here too: timers slow down while the screen is off.
        const target = MODES[mode].meters;
        if (target && track.meters >= target && state === 'running') { toast(`${MODES[mode].label} done!`); finish(); }
      }, (e) => { status.textContent = `GPS problem: ${e?.message || e}`; });
      if (!watcher.background) await keepAwake(true);
      startAt = Date.now(); state = 'running';
      startBtn.textContent = 'Pause'; stopBtn.disabled = false;
      timer = setInterval(tickUi, 500);
    } catch (e) { status.textContent = e.message; toast(e.message, 'bad'); }
  }
  function pause() {
    elapsed += (Date.now() - startAt) / 1000; state = 'paused';
    watcher?.stop(); watcher = null; clearInterval(timer); track = { ...track, last: null }; // don't count the gap
    startBtn.textContent = 'Resume'; tickUi(); keepAwake(false);
  }
  function finish() {
    if (state === 'running') pause();
    state = 'idle'; startBtn.textContent = 'Start'; stopBtn.disabled = true;
    const sec = Math.round(elapsed);
    const km = Math.round((track.meters / 1000) * 100) / 100;
    if (km < 0.05) { toast('Too short to save.', 'bad'); return; }
    const m = MODES[mode];
    // A test counts only when the full distance was covered.
    const testDone = m.ex && track.meters >= m.meters * 0.98;
    store.update((st) => {
      st.fitness.logs.push({ id: uid(), date: today(), ex: 'rundist', value: km, note: `GPS ${m.label}, ${fmtTime(sec)}, ${fmtPace(paceSecPerKm(track.meters, sec))}` });
      if (testDone) st.fitness.logs.push({ id: uid(), date: today(), ex: m.ex, value: Math.round((sec / 60) * 100) / 100, note: 'GPS-timed' });
    });
    const std = STANDARDS[svc].items.find((i) => i.ex === m.ex);
    const msg = testDone && std ? ` ${m.label}: ${fmtTime(sec)} (standard ${std.min} min, target ${std.target} min).` : '';
    toast(`Saved ${km} km in ${fmtTime(sec)}.${msg}`);
    summary.replaceChildren(...kids(card(h('h2', {}, 'Run saved'), h('p', {}, `${km} km · ${fmtTime(sec)} · ${fmtPace(paceSecPerKm(track.meters, sec))}${msg}`), link('See progress in Fitness', '#/fitness', 'btn small'))));
  }
  onLeave(() => { clearInterval(timer); watcher?.stop(); keepAwake(false); });
  const summary = h('div', {});

  return h('div', {},
    pageTitle('GPS run tracker', 'Distance, pace and kilometre splits. Test mode stops itself at 1.6 km or 2.4 km.'),
    card(
      h('h2', {}, 'This week'),
      h('div', { class: 'bar', role: 'img', 'aria-label': `${wk.thisWeek} of ${wk.target} km` }, h('span', { class: 'fill', style: { width: `${Math.min(100, (wk.thisWeek / wk.target) * 100)}%` } })),
      h('p', { class: 'small muted' }, `${wk.thisWeek} km of a ${wk.target} km target. The target grows about 10% a week from your recent running (last weeks: ${wk.history.slice(1).join(', ')} km).`),
    ),
    card(
      modeRow,
      h('div', { class: 'run-stats' }, h('div', {}, dist, h('span', { class: 'small muted' }, 'km')), h('div', {}, time, h('span', { class: 'small muted' }, 'time')), h('div', {}, pace, h('span', { class: 'small muted' }, 'pace'))),
      h('div', { class: 'row' }, startBtn, stopBtn),
      status,
      splitsEl,
      h('p', { class: 'small muted' }, isNative()
        ? 'You can lock the screen or use music apps while you run: a "Run in progress" notification shows that tracking is on. Allow location and notifications when asked.'
        : 'In a browser, keep this tab open and the screen on. For the best tracking, use the Android app.'),
    ),
    summary,
    h('p', {}, link('← Fitness', '#/fitness')),
  );
}
