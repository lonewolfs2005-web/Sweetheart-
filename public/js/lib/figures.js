// Non-verbal (figure) reasoning: figure series, mirror & water images,
// odd-one-out and figure analogies — the "spatial ability" part of AFCAT
// Reasoning & Military Aptitude and the non-verbal half of the SSB OIR.
//
// Figures are DATA, not markup: { items: [...], rot, fx, fy }. They are drawn
// with createElementNS from whitelisted fields only, so a tampered backup can
// never inject script. Generators are pure and seeded, like generators.js.

import { rng } from './generators.js';

const pick = (r, a) => a[Math.floor(r() * a.length)];
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------------------------------------------------------------- shapes
// Primitive item: { t, x, y, s (size), rot, fill }   t ∈ SHAPES
export const SHAPES = ['arrow', 'tri', 'square', 'circle', 'dot', 'flag', 'ell', 'star', 'poly'];

// A deliberately asymmetric composite (no mirror or 180° symmetry), used for
// mirror/water/chirality questions.
function chiral(r) {
  const variants = [
    [{ t: 'flag', x: -6, y: 0, s: 30, rot: 0 }, { t: 'dot', x: -18, y: 22, s: 5 }],
    [{ t: 'ell', x: 0, y: 0, s: 30, rot: 0 }, { t: 'circle', x: 16, y: -18, s: 7, fill: 1 }],
    [{ t: 'arrow', x: 0, y: 4, s: 30, rot: 0 }, { t: 'square', x: -18, y: -18, s: 9, fill: 1 }, { t: 'dot', x: 20, y: 20, s: 4 }],
    [{ t: 'tri', x: -4, y: 6, s: 26, rot: 20 }, { t: 'dot', x: 18, y: -20, s: 5 }, { t: 'square', x: -22, y: 22, s: 6 }],
  ];
  return { items: pick(r, variants).map((i) => ({ ...i })) };
}

// Key points for each primitive (used for fingerprints in tests and for
// checking that options are really different).
function keyPoints(it) {
  const s = it.s || 10;
  switch (it.t) {
    case 'arrow': return [[0, -s], [-s * 0.5, -s * 0.3], [s * 0.5, -s * 0.3], [0, s]];
    case 'tri': return [[0, -s], [s * 0.87, s * 0.5], [-s * 0.87, s * 0.5]];
    case 'flag': return [[0, -s], [0, s], [s * 0.8, -s * 0.6], [0, -s * 0.2]];
    case 'ell': return [[0, -s], [0, s * 0.6], [s * 0.7, s * 0.6]];
    case 'square': return [[-s, -s], [s, -s], [s, s], [-s, s]];
    case 'star': return Array.from({ length: 5 }, (_, k) => [Math.sin((k * 2 * Math.PI) / 5) * s, -Math.cos((k * 2 * Math.PI) / 5) * s]);
    case 'poly': return Array.from({ length: it.n || 5 }, (_, k) => [Math.sin((k * 2 * Math.PI) / (it.n || 5)) * s, -Math.cos((k * 2 * Math.PI) / (it.n || 5)) * s]);
    default: return [[0, 0], [s, 0]]; // circle/dot: centre + radius marker (rotation-invariant enough)
  }
}

const rotPt = ([x, y], deg) => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };

// Canonical point set of a whole figure after its own transforms.
export function fingerprint(fig) {
  const pts = [];
  for (const it of fig.items || []) {
    const round = it.t === 'circle' || it.t === 'dot';
    for (const p of round ? [[0, 0]] : keyPoints(it)) {
      let [x, y] = rotPt(p, it.rot || 0);
      x += it.x || 0; y += it.y || 0;
      if (fig.fx) x = -x;
      if (fig.fy) y = -y;
      [x, y] = rotPt([x, y], fig.rot || 0);
      pts.push(`${it.t}${it.fill ? '*' : ''}${round ? `r${it.s}` : ''}:${Math.round(x)},${Math.round(y)}`);
    }
  }
  return pts.sort().join('|');
}

// ---------------------------------------------------------------- generators
export const FIGURES = {
  rotationSeries(r) {
    const base = pick(r, [chiral(r), { items: [{ t: 'arrow', x: 0, y: 0, s: 30 }] }, { items: [{ t: 'flag', x: 0, y: 0, s: 30 }] }]);
    const step = pick(r, [45, 90, -45, -90, 135]);
    const start = pick(r, [0, 45, 90, 180]);
    const frames = [0, 1, 2, 3].map((k) => ({ ...base, rot: start + k * step }));
    const ansRot = start + 4 * step;
    const wrong = [ansRot + 45, ansRot - 45, ansRot + 90, ansRot + 180, start + 3 * step].filter((d) => ((d - ansRot) % 360 + 360) % 360 !== 0);
    const opts = [{ ...base, rot: ansRot }, ...wrong.map((d) => ({ ...base, rot: d }))];
    return assemble(r, {
      topic: 'Figure series', q: 'Which figure comes next in the series?',
      stem: { kind: 'series', frames }, opts,
      explanation: `Each figure turns ${Math.abs(step)}° ${step > 0 ? 'clockwise' : 'anticlockwise'}.`,
    });
  },

  countSeries(r) {
    const kind = pick(r, ['poly', 'dots']);
    const start = kind === 'poly' ? int(r, 3, 4) : int(r, 1, 3);
    const step = kind === 'poly' ? 1 : pick(r, [1, 2]);
    const make = (n) => (kind === 'poly' ? { items: [{ t: 'poly', x: 0, y: 0, s: 30, n }] } : { items: dotsGrid(n) });
    const frames = [0, 1, 2, 3].map((k) => make(start + k * step));
    const ans = start + 4 * step;
    const opts = [make(ans), make(ans + step), make(ans - 1 === start + 3 * step ? ans + 2 * step : ans - 1), make(start + 3 * step)];
    return assemble(r, {
      topic: 'Figure series', q: 'Which figure continues the pattern?', stem: { kind: 'series', frames }, opts,
      explanation: kind === 'poly' ? `The number of sides increases by 1 each time: ${ans} sides next.` : `The number of dots increases by ${step}: ${ans} dots next.`,
    });
  },

  mirror(r) {
    const base = chiral(r);
    const opts = [{ ...base, fx: 1 }, { ...base }, { ...base, fy: 1 }, { ...base, rot: 180 }, { ...base, rot: 90 }];
    return assemble(r, {
      topic: 'Mirror images', q: 'A mirror is placed vertically to the RIGHT of the figure. Which option is its mirror image?',
      stem: { kind: 'single', frames: [base], mirror: 'v' }, opts,
      explanation: 'A vertical mirror swaps left and right but keeps top and bottom.',
    });
  },

  water(r) {
    const base = chiral(r);
    const opts = [{ ...base, fy: 1 }, { ...base, fx: 1 }, { ...base }, { ...base, rot: 180 }, { ...base, rot: 270 }];
    return assemble(r, {
      topic: 'Water images', q: 'Which option is the water image (reflection in water BELOW the figure)?',
      stem: { kind: 'single', frames: [base], mirror: 'h' }, opts,
      explanation: 'A water image swaps top and bottom but keeps left and right.',
    });
  },

  oddOneOut(r) {
    // Three rotations of a chiral figure and one mirrored copy.
    const base = chiral(r);
    const rots = shuffle(r, [0, 90, 180, 270, 45, 135]).slice(0, 4);
    const odd = { ...base, fx: 1, rot: rots[3] };
    const same = rots.slice(0, 3).map((d) => ({ ...base, rot: d }));
    return assemble(r, {
      topic: 'Odd one out (figures)', q: 'Three figures are the same figure rotated. Which one is different?',
      stem: null, opts: [odd, ...same],
      explanation: 'The odd figure is a mirror image: no rotation can turn it into the others.',
    });
  },

  analogy(r) {
    const a = chiral(r);
    const cItems = chiral(r);
    const rule = pick(r, [{ name: 'turns 90° clockwise', f: (x) => ({ ...x, rot: (x.rot || 0) + 90 }) }, { name: 'is flipped left–right', f: (x) => ({ ...x, fx: x.fx ? 0 : 1 }) }, { name: 'turns 180°', f: (x) => ({ ...x, rot: (x.rot || 0) + 180 }) }]);
    const c = { ...cItems, rot: pick(r, [0, 90]) };
    const ans = rule.f(c);
    const opts = [ans, { ...c }, { ...c, rot: (c.rot || 0) + 270 }, { ...c, fy: 1 }, { ...c, rot: (c.rot || 0) + 90, fx: 1 }];
    return assemble(r, {
      topic: 'Figure analogy', q: 'Figure 1 is to Figure 2 as Figure 3 is to which option?',
      stem: { kind: 'analogy', frames: [a, rule.f(a), c] }, opts,
      explanation: `From figure 1 to figure 2, the figure ${rule.name}. Apply the same change to figure 3.`,
    });
  },
};

function dotsGrid(n) {
  const out = [];
  for (let k = 0; k < n; k++) out.push({ t: 'dot', x: -24 + (k % 4) * 16, y: -16 + Math.floor(k / 4) * 16, s: 5 });
  return out;
}

// Keep the correct option first in `opts`; pick 3 distinct distractors.
function assemble(r, { topic, q, stem, opts, explanation }) {
  const seen = new Set([fingerprint(opts[0])]);
  const chosen = [opts[0]];
  for (const o of opts.slice(1)) {
    const fp = fingerprint(o);
    if (!seen.has(fp)) { seen.add(fp); chosen.push(o); }
    if (chosen.length === 4) break;
  }
  if (chosen.length < 4) throw new Error(`figure generator produced too few distinct options (${topic})`);
  const order = shuffle(r, [0, 1, 2, 3]);
  const optionFigs = order.map((k) => chosen[k]);
  return { topic, q, figure: stem, optionFigs, options: ['Option A', 'Option B', 'Option C', 'Option D'], a: order.indexOf(0), explanation };
}

export function generateFigures(count, seed, topicFilter) {
  const r = rng(seed);
  const gens = Object.values(FIGURES);
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 30) {
    const item = pick(r, gens)(r);
    if (topicFilter && item.topic !== topicFilter) continue;
    out.push({ id: `nv-${seed}-${out.length}`, subject: 'Non-verbal Reasoning', exams: ['afcat', 'cds'], generated: true, ...item });
  }
  return out;
}

export function figureTopics() {
  const r = rng(3);
  return [...new Set(Object.values(FIGURES).map((g) => g(r).topic))];
}

// ---------------------------------------------------------------- rendering
const NS = 'http://www.w3.org/2000/svg';
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.max(-400, Math.min(400, Number(v))) : d);

function el(tag, attrs) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

function drawItem(it) {
  const t = SHAPES.includes(it?.t) ? it.t : 'dot';
  const s = Math.max(1, Math.min(60, num(it.s, 10)));
  const g = el('g', { transform: `translate(${num(it.x)} ${num(it.y)}) rotate(${num(it.rot)})` });
  const fill = it.fill ? 'currentColor' : 'none';
  const stroke = { stroke: 'currentColor', 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill };
  const pts = (arr) => arr.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  switch (t) {
    case 'arrow': g.append(el('line', { x1: 0, y1: s, x2: 0, y2: -s * 0.9, ...stroke }), el('polyline', { points: pts([[-s * 0.5, -s * 0.3], [0, -s], [s * 0.5, -s * 0.3]]), ...stroke, fill: 'none' })); break;
    case 'tri': g.append(el('polygon', { points: pts(keyPoints({ t, s })), ...stroke })); break;
    case 'square': g.append(el('rect', { x: -s, y: -s, width: 2 * s, height: 2 * s, ...stroke })); break;
    case 'circle': g.append(el('circle', { r: s, ...stroke })); break;
    case 'dot': g.append(el('circle', { r: s, fill: 'currentColor' })); break;
    case 'flag': g.append(el('line', { x1: 0, y1: s, x2: 0, y2: -s, ...stroke }), el('polygon', { points: pts([[0, -s], [s * 0.8, -s * 0.6], [0, -s * 0.2]]), ...stroke, fill: 'currentColor' })); break;
    case 'ell': g.append(el('polyline', { points: pts([[0, -s], [0, s * 0.6], [s * 0.7, s * 0.6]]), ...stroke, fill: 'none' })); break;
    case 'star': { const p = []; for (let k = 0; k < 10; k++) { const rr = k % 2 ? s * 0.45 : s; const a = (k * Math.PI) / 5; p.push([Math.sin(a) * rr, -Math.cos(a) * rr]); } g.append(el('polygon', { points: pts(p), ...stroke })); break; }
    case 'poly': g.append(el('polygon', { points: pts(keyPoints({ t, s, n: Math.max(3, Math.min(12, Math.round(num(it.n, 5)))) })), ...stroke })); break;
  }
  return g;
}

export function renderFigure(fig, { size = 72, label = 'figure' } = {}) {
  const svg = el('svg', { viewBox: '-50 -50 100 100', width: size, height: size, role: 'img', 'aria-label': label, class: 'fig' });
  svg.append(el('rect', { x: -48, y: -48, width: 96, height: 96, rx: 6, fill: 'none', stroke: 'currentColor', 'stroke-opacity': 0.25 }));
  const tr = [];
  if (num(fig?.rot)) tr.push(`rotate(${num(fig.rot)})`);
  if (fig?.fx || fig?.fy) tr.push(`scale(${fig.fx ? -1 : 1} ${fig.fy ? -1 : 1})`);
  const g = el('g', { transform: tr.join(' ') });
  for (const it of (Array.isArray(fig?.items) ? fig.items : []).slice(0, 20)) g.append(drawItem(it));
  svg.append(g);
  return svg;
}

// Stem: series (frames + "?"), single (with mirror line), analogy (A:B :: C:?).
export function renderStem(stem, h) {
  if (!stem || !Array.isArray(stem.frames)) return null;
  const frames = stem.frames.slice(0, 6);
  const box = h('div', { class: 'fig-row' });
  if (stem.kind === 'analogy') {
    box.append(renderFigure(frames[0], { label: 'figure 1' }), h('span', { class: 'fig-sep' }, ':'), renderFigure(frames[1], { label: 'figure 2' }), h('span', { class: 'fig-sep' }, '::'), renderFigure(frames[2], { label: 'figure 3' }), h('span', { class: 'fig-sep' }, ':'), h('span', { class: 'fig-q' }, '?'));
  } else if (stem.kind === 'single') {
    const wrap = h('div', { class: `fig-mirror fig-mirror-${stem.mirror === 'h' ? 'h' : 'v'}` }, renderFigure(frames[0], { size: 96, label: 'question figure' }));
    box.append(wrap);
  } else {
    frames.forEach((f, k) => box.append(renderFigure(f, { label: `figure ${k + 1}` })));
    box.append(h('span', { class: 'fig-q' }, '?'));
  }
  return box;
}
