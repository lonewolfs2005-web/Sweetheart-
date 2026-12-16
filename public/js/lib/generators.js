// Procedural question generators for Elementary Maths / Numerical Ability and
// Reasoning (OIR / AFCAT verbal reasoning). Every answer is computed, so the
// bank is unlimited and always correct. Deterministic when given a seeded RNG.

export function rng(seed = Date.now()) {
  // mulberry32
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a / gcd(a, b)) * b;
const round2 = (x) => Math.round(x * 100) / 100;
const fmt = (x) => (Number.isInteger(x) ? String(x) : String(round2(x)));

function shuffle(r, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Build 4 distinct options with the correct one at a random index.
function options(r, correct, distractors, unit = '') {
  const c = String(correct) + unit;
  const set = new Set([c]);
  for (const d of distractors) {
    const s = String(d) + unit;
    if (set.size >= 4) break;
    if (!set.has(s)) set.add(s);
  }
  let bump = 1;
  while (set.size < 4) {
    // numeric fallback distractors
    const n = Number(correct);
    const s = (Number.isFinite(n) ? fmt(n + bump * (bump % 2 ? 1 : -1) * Math.max(1, Math.round(Math.abs(n) * 0.1))) : `${correct}${bump}`) + unit;
    if (!set.has(s)) set.add(s);
    bump++;
  }
  const opts = shuffle(r, [...set]);
  return { options: opts, a: opts.indexOf(c) };
}

const near = (r, x, spread = 0.2) => {
  const out = [];
  const deltas = shuffle(r, [-3, -2, -1, 1, 2, 3]);
  for (const d of deltas) {
    const v = x + d * Math.max(1, Math.round(Math.abs(x) * spread / 2));
    if (v !== x && v > 0) out.push(fmt(v));
  }
  return out;
};

// ------------------------------- MATHS --------------------------------------
export const MATHS = {
  percentage(r) {
    const p = pick(r, [5, 10, 12, 15, 20, 25, 30, 40, 45, 60, 75]);
    const base = int(r, 4, 60) * 20;
    const ans = (p * base) / 100;
    return { topic: 'Percentage', q: `What is ${p}% of ${base}?`, ...options(r, fmt(ans), near(r, ans)), explanation: `${p}/100 × ${base} = ${fmt(ans)}.` };
  },
  percentChange(r) {
    const a = int(r, 2, 20) * 50;
    const pct = pick(r, [10, 20, 25, 40, 50]);
    const up = r() < 0.5;
    const b = up ? a * (1 + pct / 100) : a * (1 - pct / 100);
    return { topic: 'Percentage', q: `A value changes from ${a} to ${fmt(b)}. What is the percentage ${up ? 'increase' : 'decrease'}?`, ...options(r, pct, [pct + 5, pct - 5, pct * 2, Math.round(pct / 2)].filter((x) => x > 0), '%'), explanation: `Change = ${fmt(Math.abs(b - a))}; ${fmt(Math.abs(b - a))}/${a} × 100 = ${pct}%.` };
  },
  profitLoss(r) {
    const cp = int(r, 5, 80) * 10;
    const pct = pick(r, [5, 10, 15, 20, 25, 30]);
    const profit = r() < 0.6;
    const sp = profit ? cp * (1 + pct / 100) : cp * (1 - pct / 100);
    return { topic: 'Profit & loss', q: `An article bought for ₹${cp} is sold at a ${profit ? 'profit' : 'loss'} of ${pct}%. Find the selling price.`, ...options(r, fmt(sp), [fmt(cp * (1 + (profit ? -1 : 1) * pct / 100)), fmt(sp + 10), fmt(sp - 10), fmt(cp + pct)], ''), explanation: `SP = CP × (100 ${profit ? '+' : '−'} ${pct})/100 = ${fmt(sp)}.` };
  },
  successiveDiscount(r) {
    const [d1, d2] = [pick(r, [10, 20, 25]), pick(r, [5, 10, 20])];
    const eff = round2(d1 + d2 - (d1 * d2) / 100);
    return { topic: 'Profit & loss', q: `Two successive discounts of ${d1}% and ${d2}% are equivalent to a single discount of:`, ...options(r, fmt(eff), [fmt(d1 + d2), fmt(eff + 2), fmt(eff - 1.5)], '%'), explanation: `Single discount = a + b − ab/100 = ${d1} + ${d2} − ${(d1 * d2) / 100} = ${fmt(eff)}%.` };
  },
  simpleInterest(r) {
    const P = int(r, 2, 40) * 500;
    const R = pick(r, [4, 5, 6, 8, 10, 12]);
    const T = int(r, 2, 6);
    const si = (P * R * T) / 100;
    return { topic: 'Simple & compound interest', q: `Find the simple interest on ₹${P} at ${R}% per annum for ${T} years.`, ...options(r, fmt(si), near(r, si)), explanation: `SI = PRT/100 = ${P}×${R}×${T}/100 = ₹${fmt(si)}.` };
  },
  compoundInterest(r) {
    const P = int(r, 1, 20) * 1000;
    const R = pick(r, [5, 10, 20]);
    const T = 2;
    const A = P * (1 + R / 100) ** T;
    const ci = round2(A - P);
    const si = (P * R * T) / 100;
    return { topic: 'Simple & compound interest', q: `Find the compound interest on ₹${P} at ${R}% per annum for 2 years, compounded annually.`, ...options(r, fmt(ci), [fmt(si), fmt(ci + P * 0.01), fmt(round2(A))]), explanation: `A = P(1 + R/100)² = ${fmt(round2(A))}; CI = A − P = ₹${fmt(ci)}. (Note CI − SI = P(R/100)² = ${fmt(P * (R / 100) ** 2)}.)` };
  },
  ratio(r) {
    const a = int(r, 1, 7), b = int(r, 1, 7);
    if (a === b) return MATHS.ratio(r);
    const k = int(r, 3, 30);
    const total = (a + b) * k;
    return { topic: 'Ratio & proportion', q: `₹${total} is divided between A and B in the ratio ${a}:${b}. What is A's share?`, ...options(r, a * k, [b * k, (a + 1) * k, total / 2 | 0]), explanation: `A = ${a}/(${a}+${b}) × ${total} = ${a * k}.` };
  },
  average(r) {
    const n = int(r, 4, 7);
    const xs = Array.from({ length: n }, () => int(r, 10, 99));
    const sum = xs.reduce((s, x) => s + x, 0);
    const avg = round2(sum / n);
    return { topic: 'Averages', q: `Find the average of: ${xs.join(', ')}.`, ...options(r, fmt(avg), [fmt(avg + 1), fmt(avg - 1), fmt(round2(sum / (n - 1)))]), explanation: `Sum = ${sum}; ${sum}/${n} = ${fmt(avg)}.` };
  },
  timeWork(r) {
    const pairs = [[10, 15], [12, 24], [20, 30], [6, 12], [15, 10], [18, 36], [12, 6], [8, 24], [20, 5]];
    const [a, b] = pick(r, pairs);
    const t = (a * b) / (a + b);
    return { topic: 'Time & work', q: `A can finish a job in ${a} days and B in ${b} days. Working together, how many days will they take?`, ...options(r, fmt(t), [fmt((a + b) / 2), fmt(t + 2), fmt(Math.abs(a - b) || t + 1)]), explanation: `Combined rate = 1/${a} + 1/${b}; time = ${a}×${b}/(${a}+${b}) = ${fmt(t)} days.` };
  },
  speedDistance(r) {
    const v = pick(r, [36, 45, 54, 60, 72, 90, 108]);
    const ms = (v * 5) / 18;
    return { topic: 'Time, speed & distance', q: `Convert ${v} km/h into m/s.`, ...options(r, fmt(ms), [fmt((v * 18) / 5), fmt(ms + 5), fmt(v / 3.6 + 2.5)]), explanation: `Multiply by 5/18: ${v} × 5/18 = ${fmt(ms)} m/s.` };
  },
  train(r) {
    const len = int(r, 10, 40) * 10;
    const v = pick(r, [36, 54, 72, 90]);
    const t = len / ((v * 5) / 18);
    return { topic: 'Time, speed & distance', q: `A train ${len} m long runs at ${v} km/h. How long will it take to cross a pole?`, ...options(r, fmt(t), near(r, t, 0.4), ' s'), explanation: `${v} km/h = ${fmt((v * 5) / 18)} m/s; time = ${len}/${fmt((v * 5) / 18)} = ${fmt(t)} s.` };
  },
  averageSpeed(r) {
    const [a, b] = pick(r, [[40, 60], [30, 60], [60, 90], [20, 30], [45, 90]]);
    const avg = round2((2 * a * b) / (a + b));
    return { topic: 'Time, speed & distance', q: `A convoy goes from A to B at ${a} km/h and returns at ${b} km/h. Find the average speed for the round trip.`, ...options(r, fmt(avg), [fmt((a + b) / 2), fmt(avg + 3), fmt(avg - 4)], ' km/h'), explanation: `Average speed = 2ab/(a+b) = ${fmt(avg)} km/h (not the simple mean ${fmt((a + b) / 2)}).` };
  },
  hcfLcm(r) {
    const g = int(r, 2, 12);
    const a = g * int(r, 2, 9), b = g * int(r, 2, 9);
    if (a === b) return MATHS.hcfLcm(r);
    const want = r() < 0.5 ? 'HCF' : 'LCM';
    const ans = want === 'HCF' ? gcd(a, b) : lcm(a, b);
    return { topic: 'HCF & LCM', q: `Find the ${want} of ${a} and ${b}.`, ...options(r, ans, want === 'HCF' ? [lcm(a, b), g * 2, Math.max(1, gcd(a, b) / 2)] : [gcd(a, b), a * b, lcm(a, b) * 2]), explanation: `HCF(${a}, ${b}) = ${gcd(a, b)}; LCM = ${a}×${b}/HCF = ${lcm(a, b)}.` };
  },
  squareRoot(r) {
    const n = int(r, 11, 99);
    return { topic: 'Simplification', q: `What is √${n * n}?`, ...options(r, n, [n + 1, n - 1, n + 10]), explanation: `${n} × ${n} = ${n * n}.` };
  },
  circle(r) {
    const rad = pick(r, [7, 14, 21, 28, 35]);
    const area = (22 / 7) * rad * rad;
    const circ = 2 * (22 / 7) * rad;
    const askArea = r() < 0.5;
    return { topic: 'Mensuration', q: `Find the ${askArea ? 'area' : 'circumference'} of a circle of radius ${rad} cm (π = 22/7).`, ...options(r, fmt(askArea ? area : circ), askArea ? [fmt(circ), fmt(area * 2), fmt(area / 2)] : [fmt(area), fmt(circ / 2), fmt(circ * 2)], askArea ? ' cm²' : ' cm'), explanation: askArea ? `πr² = 22/7 × ${rad}² = ${fmt(area)} cm².` : `2πr = 2 × 22/7 × ${rad} = ${fmt(circ)} cm.` };
  },
  cuboid(r) {
    const [l, b, h] = [int(r, 2, 15), int(r, 2, 12), int(r, 2, 10)];
    const v = l * b * h;
    return { topic: 'Mensuration', q: `Find the volume of a cuboid ${l} cm × ${b} cm × ${h} cm.`, ...options(r, v, [2 * (l * b + b * h + h * l), v + l, v - b], ' cm³'), explanation: `V = l × b × h = ${v} cm³.` };
  },
  trig(r) {
    const table = [
      ['sin 30°', '1/2'], ['cos 60°', '1/2'], ['tan 45°', '1'], ['sin 90°', '1'], ['cos 0°', '1'],
      ['sin 60°', '√3/2'], ['cos 30°', '√3/2'], ['tan 60°', '√3'], ['tan 30°', '1/√3'], ['sin 45°', '1/√2'], ['cos 90°', '0'], ['sin 0°', '0'],
    ];
    const [expr, val] = pick(r, table);
    const all = ['0', '1/2', '1', '√3/2', '√3', '1/√3', '1/√2', '2'];
    return { topic: 'Trigonometry', q: `What is the value of ${expr}?`, ...options(r, val, shuffle(r, all.filter((x) => x !== val))), explanation: `Standard value: ${expr} = ${val}.` };
  },
  trigIdentity(r) {
    const theta = pick(r, [17, 23, 35, 41, 52, 68]);
    const kind = pick(r, ['pyth', 'comp']);
    if (kind === 'pyth') return { topic: 'Trigonometry', q: `What is sin²${theta}° + cos²${theta}°?`, ...options(r, '1', ['0', '2', `sin ${2 * theta}°`]), explanation: 'sin²θ + cos²θ = 1 for every θ.' };
    return { topic: 'Trigonometry', q: `What is sin ${theta}° / cos ${90 - theta}°?`, ...options(r, '1', ['0', `tan ${theta}°`, '√2']), explanation: `cos(90° − θ) = sin θ, so the ratio is 1.` };
  },
  heightDistance(r) {
    const d = pick(r, [10, 20, 30, 40, 50]);
    const ang = pick(r, [45, 60]);
    const h = ang === 45 ? `${d}` : `${d}√3`;
    return { topic: 'Trigonometry', q: `From a point ${d} m from the foot of a tower, the angle of elevation of the top is ${ang}°. Find the height of the tower.`, ...options(r, h, ang === 45 ? [`${d}√3`, `${d}/√3`, `${2 * d}`] : [`${d}`, `${d}/√3`, `${2 * d}`], ' m'), explanation: `tan ${ang}° = h/${d} → h = ${d} × tan ${ang}° = ${h} m.` };
  },
  linear(r) {
    const x = int(r, -9, 12);
    const a = int(r, 2, 9), b = int(r, -20, 20);
    const c = a * x + b;
    return { topic: 'Algebra', q: `Solve for x: ${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${c}`, ...options(r, x, [x + 1, x - 1, -x || 2]), explanation: `${a}x = ${c} ${b >= 0 ? '−' : '+'} ${Math.abs(b)} = ${c - b} → x = ${x}.` };
  },
  quadratic(r) {
    const p = int(r, 1, 9), s = int(r, 1, 9);
    // (x - p)(x - s) = x² - (p+s)x + ps
    const sum = p + s, prod = p * s;
    return { topic: 'Algebra', q: `The sum of the roots of x² − ${sum}x + ${prod} = 0 is:`, ...options(r, sum, [prod, -sum, sum + 1]), explanation: `For ax² + bx + c = 0, sum of roots = −b/a = ${sum}. (Roots: ${p} and ${s}.)` };
  },
  logs(r) {
    const base = pick(r, [2, 3, 5, 10]);
    const k = int(r, 2, base === 10 ? 4 : 5);
    return { topic: 'Logarithms & indices', q: `What is log${toSub(base)} ${base ** k}?`, ...options(r, k, [k + 1, k - 1, base]), explanation: `${base}^${k} = ${base ** k}, so the log is ${k}.` };
  },
  angleSum(r) {
    const a = int(r, 30, 80), b = int(r, 30, 80);
    return { topic: 'Geometry', q: `Two angles of a triangle are ${a}° and ${b}°. Find the third angle.`, ...options(r, 180 - a - b, [180 - a, 90 - (a + b) / 2 | 0, 360 - a - b], '°'), explanation: `Angles sum to 180°: 180 − ${a} − ${b} = ${180 - a - b}°.` };
  },
  pythagoras(r) {
    const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]]);
    return { topic: 'Geometry', q: `A right triangle has legs ${a} cm and ${b} cm. Find the hypotenuse.`, ...options(r, c, [a + b, c + 1, c - 1], ' cm'), explanation: `√(${a}² + ${b}²) = √${a * a + b * b} = ${c}.` };
  },
};

function toSub(n) {
  return String(n).split('').map((d) => '₀₁₂₃₄₅₆₇₈₉'[+d]).join('');
}

// ------------------------------ REASONING -----------------------------------
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const L = (i) => ALPHA[((i % 26) + 26) % 26];

export const REASONING = {
  numberSeries(r) {
    const kind = pick(r, ['ap', 'gp', 'sq', 'diff']);
    let seq;
    if (kind === 'ap') { const a = int(r, 1, 30), d = int(r, 2, 13); seq = Array.from({ length: 6 }, (_, i) => a + i * d); }
    else if (kind === 'gp') { const a = int(r, 1, 5), m = pick(r, [2, 3]); seq = Array.from({ length: 6 }, (_, i) => a * m ** i); }
    else if (kind === 'sq') { const s = int(r, 1, 6); seq = Array.from({ length: 6 }, (_, i) => (s + i) ** 2); }
    else { let v = int(r, 1, 10), d = int(r, 1, 4); seq = []; for (let i = 0; i < 6; i++) { seq.push(v); v += d; d += 2; } }
    const ans = seq[5];
    const rule = { ap: 'constant difference', gp: 'constant ratio', sq: 'consecutive squares', diff: 'differences increase by 2' }[kind];
    return { topic: 'Number series', q: `Find the next number: ${seq.slice(0, 5).join(', ')}, ?`, ...options(r, ans, near(r, ans, 0.15)), explanation: `Pattern: ${rule}. Next term = ${ans}.` };
  },
  letterSeries(r) {
    const start = int(r, 0, 10), step = int(r, 2, 4);
    const seq = Array.from({ length: 5 }, (_, i) => L(start + i * step));
    const ans = seq[4];
    return { topic: 'Letter series', q: `Find the next letter: ${seq.slice(0, 4).join(', ')}, ?`, ...options(r, ans, [L(start + 4 * step + 1), L(start + 4 * step - 1), L(start + 3 * step + 1)]), explanation: `Each letter moves +${step}: next is ${ans}.` };
  },
  coding(r) {
    const words = ['ARMY', 'NAVY', 'FORT', 'TANK', 'JETS', 'CAMP', 'DRILL', 'RADAR', 'PILOT', 'CADET', 'MARCH'];
    const shift = pick(r, [1, 2, 3, -1]);
    const [w1, w2] = shuffle(r, words).slice(0, 2);
    const enc = (w) => w.split('').map((c) => L(ALPHA.indexOf(c) + shift)).join('');
    const ans = enc(w2);
    const wrong1 = w2.split('').map((c) => L(ALPHA.indexOf(c) - shift)).join('');
    const wrong2 = w2.split('').map((c) => L(ALPHA.indexOf(c) + shift + 1)).join('');
    const wrong3 = ans.split('').reverse().join('');
    return { topic: 'Coding-decoding', q: `If ${w1} is coded as ${enc(w1)}, how is ${w2} coded?`, ...options(r, ans, [wrong1, wrong2, wrong3]), explanation: `Each letter is shifted ${shift > 0 ? '+' : ''}${shift}. ${w2} → ${ans}.` };
  },
  oddOneOut(r) {
    const groups = [
      { set: ['Rifle', 'Carbine', 'Pistol', 'Sonar'], odd: 'Sonar', why: 'The others are firearms; sonar is a detection system.' },
      { set: ['Mercury', 'Venus', 'Moon', 'Mars'], odd: 'Moon', why: 'The Moon is a satellite; the others are planets.' },
      { set: ['Brigadier', 'Commodore', 'Air Commodore', 'Colonel'], odd: 'Colonel', why: 'The others are equivalent one-star ranks.' },
      { set: ['Sukhoi', 'Rafale', 'Tejas', 'Arjun'], odd: 'Arjun', why: 'Arjun is a tank; the others are fighter aircraft.' },
      { set: ['Ganga', 'Yamuna', 'Chilika', 'Godavari'], odd: 'Chilika', why: 'Chilika is a lake; the others are rivers.' },
      { set: ['Square', 'Rectangle', 'Rhombus', 'Triangle'], odd: 'Triangle', why: 'The others are quadrilaterals.' },
      { set: ['Ohm', 'Volt', 'Ampere', 'Kelvin'], odd: 'Kelvin', why: 'Kelvin is a temperature unit; the others are electrical.' },
      { set: ['Agni', 'Prithvi', 'Akash', 'Pinaka'], odd: 'Pinaka', why: 'Pinaka is a rocket artillery system; the others are guided missiles.' },
    ];
    if (r() < 0.5) {
      const g = pick(r, groups);
      const opts = shuffle(r, g.set);
      return { topic: 'Odd one out', q: 'Which one is different from the others?', options: opts, a: opts.indexOf(g.odd), explanation: g.why };
    }
    const base = pick(r, [2, 3, 5, 7]);
    const nums = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).map((k) => base * k * (base === 2 ? 1 : 1));
    let odd = base * int(r, 2, 15) + int(r, 1, base - 1);
    const opts = shuffle(r, [...nums.map(String), String(odd)]);
    return { topic: 'Odd one out', q: 'Which number is the odd one out?', options: opts, a: opts.indexOf(String(odd)), explanation: `All the others are multiples of ${base}.` };
  },
  analogy(r) {
    const n = int(r, 2, 9), m = int(r, 2, 9);
    const kind = pick(r, ['sq', 'cube', 'double']);
    const f = { sq: (x) => x * x, cube: (x) => x ** 3, double: (x) => 2 * x + 1 }[kind];
    if (n === m) return REASONING.analogy(r);
    return { topic: 'Analogy', q: `${n} : ${f(n)} :: ${m} : ?`, ...options(r, f(m), near(r, f(m), 0.2)), explanation: `Rule: ${ { sq: 'x → x²', cube: 'x → x³', double: 'x → 2x + 1' }[kind] }. ${m} → ${f(m)}.` };
  },
  direction(r) {
    const a = int(r, 2, 9), b = int(r, 2, 9);
    const c = int(r, 1, a - 1 || 1);
    // walk north a, east b, south c → distance from start
    const dy = a - c, dx = b;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const isInt = Number.isInteger(dist);
    if (!isInt) return REASONING.directionSimple(r);
    return { topic: 'Direction sense', q: `A soldier walks ${a} km North, then ${b} km East, then ${c} km South. How far is he from the start?`, ...options(r, dist, [a + b + c, dx + dy, dist + 1], ' km'), explanation: `Net: ${dy} km N, ${dx} km E → √(${dy}² + ${dx}²) = ${dist} km.` };
  },
  directionSimple(r) {
    const turns = [['right', 'East'], ['left', 'West']];
    const [t1, d1] = pick(r, turns);
    const second = pick(r, ['right', 'left']);
    const map = { East: { right: 'South', left: 'North' }, West: { right: 'North', left: 'South' } };
    const ans = map[d1][second];
    return { topic: 'Direction sense', q: `Facing North, a cadet turns ${t1}, then turns ${second}. Which direction is he facing now?`, ...options(r, ans, ['North', 'South', 'East', 'West'].filter((x) => x !== ans)), explanation: `North → ${t1} → ${d1} → ${second} → ${ans}.` };
  },
  clock(r) {
    const h = int(r, 1, 11), mm = pick(r, [0, 10, 15, 20, 30, 40, 45]);
    let ang = Math.abs(30 * h - 5.5 * mm);
    if (ang > 180) ang = 360 - ang;
    return { topic: 'Clocks', q: `What is the angle between the hour and minute hands at ${h}:${String(mm).padStart(2, '0')}?`, ...options(r, fmt(ang), [fmt(Math.abs(30 * h - 6 * mm) % 360), fmt(ang + 15), fmt(Math.abs(ang - 30) || 45)], '°'), explanation: `|30H − 5.5M| = |${30 * h} − ${5.5 * mm}| = ${fmt(Math.abs(30 * h - 5.5 * mm))}°${Math.abs(30 * h - 5.5 * mm) > 180 ? `; reflex, so 360 − that = ${fmt(ang)}°` : ''}.` };
  },
  ranking(r) {
    const n = int(r, 20, 60);
    const top = int(r, 3, n - 3);
    return { topic: 'Ranking', q: `In a row of ${n} cadets, Arjun is ${ordinal(top)} from the front. What is his position from the back?`, ...options(r, ordinal(n - top + 1), [ordinal(n - top), ordinal(n - top + 2), ordinal(top)]), explanation: `Position from back = total − front + 1 = ${n} − ${top} + 1 = ${n - top + 1}.` };
  },
};

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export const SUBJECT_GENERATORS = {
  'Elementary Mathematics': MATHS,
  Reasoning: REASONING,
};

export function generate(subject, count, seed, topicFilter) {
  const r = rng(seed);
  const gens = Object.values(SUBJECT_GENERATORS[subject] || {});
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 20) {
    const g = gens[Math.floor(r() * gens.length)];
    const item = g(r);
    if (topicFilter && item.topic !== topicFilter) continue;
    out.push({ id: `${subject === 'Reasoning' ? 'rs' : 'mx'}-${seed}-${out.length}`, subject, exams: ['cds', 'afcat'], generated: true, ...item });
  }
  return out;
}

export function topicsFor(subject) {
  const r = rng(1);
  const set = new Set();
  for (const g of Object.values(SUBJECT_GENERATORS[subject] || {})) set.add(g(r).topic);
  return [...set];
}
