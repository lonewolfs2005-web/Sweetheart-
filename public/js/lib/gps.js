// GPS run maths. Pure functions, unit-tested in Node.

const R = 6371000; // Earth radius, metres
const rad = (d) => (d * Math.PI) / 180;

export function haversine(a, b) {
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
}

// Add a fix to a running track, rejecting noisy points: poor accuracy, or
// implied speed above maxSpeed (a sprinter tops out near 10–12 m/s).
// state: { last, meters, splits: [secondsAtEachKm], points }
export function addFix(state, fix, { maxAcc = 35, maxSpeed = 9, minStep = 3 } = {}) {
  const st = { ...state, splits: state.splits.slice() };
  if (fix.acc != null && fix.acc > maxAcc) return { ...st, rejected: (st.rejected || 0) + 1 };
  if (!st.last) return { ...st, last: fix, points: (st.points || 0) + 1 };
  const d = haversine(st.last, fix);
  const dt = Math.max(0.001, (fix.t - st.last.t) / 1000);
  if (d / dt > maxSpeed) return { ...st, rejected: (st.rejected || 0) + 1 };
  if (d < minStep) return st; // standing still: ignore GPS jitter
  const before = st.meters;
  st.meters = before + d;
  st.last = fix;
  st.points = (st.points || 0) + 1;
  // Record the moment each full kilometre is crossed (by elapsed seconds).
  if (Math.floor(st.meters / 1000) > Math.floor(before / 1000)) st.splits.push(fix.elapsed ?? null);
  return st;
}

export const newTrack = () => ({ last: null, meters: 0, splits: [], points: 0, rejected: 0 });

// Pace in seconds per km.
export const paceSecPerKm = (meters, seconds) => (meters > 20 ? seconds / (meters / 1000) : null);

export function fmtPace(sec) {
  if (sec == null || !Number.isFinite(sec)) return '–';
  const m = Math.floor(sec / 60), s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, '0')} /km`;
}

// Weekly distance target from the last 4 weeks of runs: build up by ~10% a
// week (a common, conservative rule), with a floor for beginners.
export function weeklyTarget(runs, now = new Date()) {
  const day = 86400000;
  const weekKm = [0, 0, 0, 0];
  for (const r of runs) {
    const age = Math.floor((now - new Date(r.date + 'T12:00:00')) / day);
    if (age >= 0 && age < 28) weekKm[Math.floor(age / 7)] += r.km;
  }
  const lastFull = Math.max(weekKm[1], weekKm[2], weekKm[3]);
  const target = Math.max(8, Math.round(lastFull * 1.1 * 10) / 10);
  return { thisWeek: Math.round(weekKm[0] * 10) / 10, target, history: weekKm.map((k) => Math.round(k * 10) / 10) };
}
