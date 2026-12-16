// Fitness standards and a 12-week SSB/academy preparation plan.
// The "minimum" values are the commonly published guidance from the services'
// recruitment sites; they change, so the UI labels them "verify". The "target"
// values are what a well-prepared candidate should aim for so that academy
// training is not a shock.

export const EXERCISES = {
  run24: { name: '2.4 km run', unit: 'min', lowerIsBetter: true, kind: 'time' },
  run16: { name: '1.6 km run', unit: 'min', lowerIsBetter: true, kind: 'time' },
  pushups: { name: 'Push-ups (1 set, max reps)', unit: 'reps' },
  situps: { name: 'Sit-ups (1 min)', unit: 'reps' },
  chinups: { name: 'Chin-ups / pull-ups (max)', unit: 'reps' },
  squats: { name: 'Squats (1 set)', unit: 'reps' },
  plank: { name: 'Plank hold', unit: 'sec' },
  rope: { name: 'Rope climb', unit: 'm' },
  steps: { name: 'Daily steps', unit: 'steps' },
  rundist: { name: 'Run distance (GPS tracker)', unit: 'km' },
};

export const STANDARDS = {
  army: {
    label: 'Army (IMA / OTA) — guidance',
    items: [
      { ex: 'run24', min: 15, target: 11 },
      { ex: 'pushups', min: 13, target: 35 },
      { ex: 'situps', min: 25, target: 45 },
      { ex: 'chinups', min: 6, target: 10 },
      { ex: 'rope', min: 3, target: 4 },
    ],
  },
  airforce: {
    label: 'Air Force (AFA / AFCAT) — commonly cited guidance: 1.6 km in 10 min, 10 push-ups, 3 chin-ups',
    items: [
      { ex: 'run16', min: 10, target: 6.5 },
      { ex: 'pushups', min: 10, target: 30 },
      { ex: 'chinups', min: 3, target: 8 },
      { ex: 'situps', min: 10, target: 40 }, // sit-up minimum not confirmed by official text; kept as a training baseline
    ],
  },
  navy: {
    label: 'Navy (INA) — training target',
    items: [
      { ex: 'run16', min: 8, target: 6.5 },
      { ex: 'pushups', min: 15, target: 30 },
      { ex: 'squats', min: 20, target: 50 },
      { ex: 'situps', min: 15, target: 40 },
    ],
  },
};

export function meetsStandard(ex, value, threshold) {
  const lower = EXERCISES[ex]?.lowerIsBetter;
  return lower ? value <= threshold : value >= threshold;
}

export function bmi(weightKg, heightCm) {
  if (!weightKg || !heightCm) return null;
  const h = heightCm / 100;
  return Math.round((weightKg / (h * h)) * 10) / 10;
}

export function bmiBand(v) {
  if (v == null) return '';
  if (v < 18.5) return 'Underweight';
  if (v < 25) return 'Normal';
  if (v < 30) return 'Overweight';
  return 'Obese';
}

// 12-week progressive plan. Each week: 6 sessions; day 7 rest.
const phase = (w) => (w <= 4 ? 'Base' : w <= 8 ? 'Build' : 'Peak');
export const PLAN = Array.from({ length: 12 }, (_, i) => {
  const w = i + 1;
  const easy = 2 + Math.min(w, 8) * 0.25; // km
  const reps = 3 + Math.floor(w / 2);
  return {
    week: w,
    phase: phase(w),
    days: [
      { day: 'Mon', focus: 'Run — easy', detail: `${easy.toFixed(1)} km easy pace (you can talk while running) + 10 min stretching` },
      { day: 'Tue', focus: 'Strength', detail: `Push-ups ${reps}×${8 + w}, Squats ${reps}×${12 + w}, Plank ${3}×${20 + w * 5}s, Chin-up negatives ${3}×${Math.min(3 + Math.floor(w / 2), 8)}` },
      { day: 'Wed', focus: 'Run — intervals', detail: w <= 4 ? `${4 + Math.floor(w / 2)} × 400 m fast, 2 min walk between` : `${5 + Math.floor((w - 4) / 2)} × 400 m at target pace, 90 s jog between` },
      { day: 'Thu', focus: 'Mobility + core', detail: `Yoga/mobility 20 min; sit-ups ${reps}×${15 + w}; leg raises ${reps}×${10 + w}` },
      { day: 'Fri', focus: 'Strength + agility', detail: `Pull-ups/chin-ups ${reps}×max, burpees ${3}×${8 + w}, shuttle runs 6×20 m, broad jumps 3×5` },
      { day: 'Sat', focus: 'Test / long run', detail: w % 4 === 0 ? 'TEST DAY: time your 2.4 km or 1.6 km, and log max push-ups, sit-ups (1 min) and chin-ups in the app.' : `Long run ${(easy + 1.5).toFixed(1)} km steady; finish with 5×20 m strides` },
      { day: 'Sun', focus: 'Rest', detail: 'Full rest. Sleep 8 hours. Light walk only.' },
    ],
  };
});

export const FITNESS_TIPS = [
  'Warm up 10 minutes before every session (jog + dynamic stretches). Most SSB-season injuries happen to cold muscles.',
  'Increase weekly running distance by no more than ~10% per week.',
  'Run on soft surfaces when possible, and replace worn-out shoes.',
  'Protein at every meal (dal, eggs, paneer, milk, soya, chicken) and 3–4 litres of water a day.',
  'GTO tasks (PGT, HGT, IOT, snake race) need grip, upper body and agility — not just running. Practise rope climbing and jumping.',
  'Stop and see a doctor for sharp pain, chest pain or dizziness. Train hard, not stupid.',
];
