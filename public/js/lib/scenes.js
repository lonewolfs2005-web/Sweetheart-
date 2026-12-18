// Original hazy sketch scenes for PPDT / TAT practice, drawn as SVG from a
// few primitives (people in different poses, trees, vehicles, buildings…).
// Deliberately ambiguous and grainy, like the real test. Rendered with
// createElementNS from whitelisted data only — no innerHTML.

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; };
const g = (...kids) => { const e = el('g'); kids.forEach((k) => k && e.append(k)); return e; };
const path = (d, a = {}) => el('path', { d, ...a });

// ---------------- primitives (x, y = point on the ground; s = scale)
function person(x, y, s = 1, pose = 'stand', facing = 1) {
  const S = (v) => v * s, f = facing;
  const head = (hx, hy) => el('circle', { cx: hx, cy: hy, r: S(6), class: 'fill' });
  switch (pose) {
    case 'sit': return g(head(x, y - S(44)), path(`M${x},${y - S(38)} L${x},${y - S(18)} L${x + f * S(14)},${y - S(18)} L${x + f * S(14)},${y}`), path(`M${x},${y - S(32)} L${x + f * S(12)},${y - S(24)}`));
    case 'lie': return g(el('circle', { cx: x - S(26), cy: y - S(6), r: S(6), class: 'fill' }), path(`M${x - S(20)},${y - S(5)} L${x + S(14)},${y - S(4)} L${x + S(30)},${y - S(2)}`), path(`M${x},${y - S(5)} L${x + S(6)},${y - S(14)}`));
    case 'bend': return g(head(x + f * S(14), y - S(34)), path(`M${x + f * S(10)},${y - S(30)} L${x},${y - S(24)} L${x - f * S(2)},${y}`), path(`M${x},${y - S(24)} L${x + f * S(4)},${y}`), path(`M${x + f * S(8)},${y - S(28)} L${x + f * S(18)},${y - S(14)}`));
    case 'kneel': return g(head(x, y - S(40)), path(`M${x},${y - S(34)} L${x},${y - S(14)} L${x + f * S(12)},${y - S(12)} L${x + f * S(12)},${y}`), path(`M${x},${y - S(14)} L${x - f * S(10)},${y}`), path(`M${x},${y - S(28)} L${x + f * S(16)},${y - S(20)}`));
    case 'point': return g(head(x, y - S(56)), path(`M${x},${y - S(50)} L${x},${y - S(22)} M${x},${y - S(22)} L${x - S(7)},${y} M${x},${y - S(22)} L${x + S(7)},${y}`), path(`M${x},${y - S(44)} L${x + f * S(22)},${y - S(54)} M${x},${y - S(44)} L${x - f * S(8)},${y - S(30)}`));
    case 'walk': return g(head(x, y - S(56)), path(`M${x},${y - S(50)} L${x + f * S(2)},${y - S(22)} M${x + f * S(2)},${y - S(22)} L${x - f * S(9)},${y} M${x + f * S(2)},${y - S(22)} L${x + f * S(12)},${y}`), path(`M${x},${y - S(44)} L${x + f * S(10)},${y - S(32)} M${x},${y - S(44)} L${x - f * S(9)},${y - S(32)}`));
    case 'carry': return g(head(x, y - S(56)), path(`M${x},${y - S(50)} L${x},${y - S(22)} L${x - S(7)},${y} M${x},${y - S(22)} L${x + S(7)},${y}`), path(`M${x},${y - S(44)} L${x + f * S(14)},${y - S(40)}`), el('rect', { x: x + f * S(12) - (f < 0 ? S(14) : 0), y: y - S(48), width: S(14), height: S(12), class: 'fill-mid' }));
    default: return g(head(x, y - S(56)), path(`M${x},${y - S(50)} L${x},${y - S(22)} L${x - S(7)},${y} M${x},${y - S(22)} L${x + S(7)},${y}`), path(`M${x},${y - S(44)} L${x - S(9)},${y - S(30)} M${x},${y - S(44)} L${x + S(9)},${y - S(30)}`));
  }
}
const tree = (x, y, s = 1) => g(path(`M${x},${y} L${x},${y - 50 * s}`, { 'stroke-width': 4 * s }), el('ellipse', { cx: x, cy: y - 66 * s, rx: 24 * s, ry: 26 * s, class: 'fill-mid' }));
const fallenTree = (x, y, s = 1) => g(path(`M${x},${y - 4} L${x + 90 * s},${y - 10 * s}`, { 'stroke-width': 6 * s }), el('ellipse', { cx: x + 104 * s, cy: y - 20 * s, rx: 26 * s, ry: 18 * s, class: 'fill-mid' }));
const house = (x, y, s = 1) => g(el('rect', { x, y: y - 50 * s, width: 70 * s, height: 50 * s, class: 'fill-light' }), path(`M${x - 6 * s},${y - 50 * s} L${x + 35 * s},${y - 80 * s} L${x + 76 * s},${y - 50 * s} Z`, { class: 'fill-mid' }), el('rect', { x: x + 28 * s, y: y - 28 * s, width: 14 * s, height: 28 * s, class: 'fill' }));
const building = (x, y, w, hgt) => g(el('rect', { x, y: y - hgt, width: w, height: hgt, class: 'fill-light' }), ...Array.from({ length: Math.floor(hgt / 30) }, (_, r) => el('rect', { x: x + 8, y: y - hgt + 10 + r * 30, width: w - 16, height: 12, class: 'fill-mid' })));
const jeep = (x, y, s = 1) => g(path(`M${x},${y - 12 * s} L${x},${y - 34 * s} L${x + 30 * s},${y - 34 * s} L${x + 38 * s},${y - 22 * s} L${x + 70 * s},${y - 22 * s} L${x + 70 * s},${y - 12 * s} Z`, { class: 'fill-mid' }), el('circle', { cx: x + 14 * s, cy: y - 8 * s, r: 8 * s, class: 'fill' }), el('circle', { cx: x + 56 * s, cy: y - 8 * s, r: 8 * s, class: 'fill' }));
const bike = (x, y, s = 1) => g(el('circle', { cx: x, cy: y - 10 * s, r: 10 * s }), el('circle', { cx: x + 34 * s, cy: y - 10 * s, r: 10 * s }), path(`M${x},${y - 10 * s} L${x + 14 * s},${y - 26 * s} L${x + 34 * s},${y - 10 * s} M${x + 14 * s},${y - 26 * s} L${x + 26 * s},${y - 28 * s}`));
const boat = (x, y, s = 1) => g(path(`M${x},${y - 14 * s} L${x + 80 * s},${y - 14 * s} L${x + 66 * s},${y} L${x + 12 * s},${y} Z`, { class: 'fill-mid' }));
const water = (y, x1 = 0, x2 = 400) => g(el('rect', { x: x1, y, width: x2 - x1, height: 260 - y, class: 'fill-water' }), ...[0, 1, 2].map((k) => path(`M${x1 + 10},${y + 14 + k * 16} q 20,-6 40,0 t 40,0 t 40,0 t 40,0`, { class: 'faint' })));
const hill = (pts) => path(`M0,260 ${pts} L400,260 Z`, { class: 'fill-light' });
const table = (x, y, w = 80) => g(path(`M${x},${y - 26} L${x + w},${y - 26} M${x + 6},${y - 26} L${x + 6},${y} M${x + w - 6},${y - 26} L${x + w - 6},${y}`, { 'stroke-width': 3 }), el('rect', { x: x + 14, y: y - 32, width: w * 0.5, height: 6, class: 'fill-light' }));
const bed = (x, y) => g(el('rect', { x, y: y - 20, width: 110, height: 10, class: 'fill-light' }), path(`M${x},${y - 34} L${x},${y} M${x + 110},${y - 24} L${x + 110},${y}`, { 'stroke-width': 3 }));
const flag = (x, y) => g(path(`M${x},${y} L${x},${y - 90}`, { 'stroke-width': 2 }), path(`M${x},${y - 90} L${x + 30},${y - 82} L${x},${y - 74}`, { class: 'fill-mid' }));
const fire = (x, y) => g(path(`M${x - 12},${y} Q ${x - 14},${y - 18} ${x},${y - 34} Q ${x + 14},${y - 18} ${x + 12},${y} Z`, { class: 'fill-mid' }), path(`M${x - 16},${y} L${x + 16},${y - 4} M${x - 16},${y - 4} L${x + 16},${y}`, { 'stroke-width': 3 }));
const smoke = (x, y) => path(`M${x},${y} q -10,-20 0,-40 t 0,-40 t 10,-30`, { class: 'faint', 'stroke-width': 8 });
const rope = (x1, y1, x2, y2) => path(`M${x1},${y1} Q ${(x1 + x2) / 2},${(y1 + y2) / 2 + 20} ${x2},${y2}`, { 'stroke-dasharray': '4 3' });
const road = (y) => path(`M0,${y} L400,${y - 10} M0,${y + 24} L400,${y + 14}`, { class: 'faint' });
const sun = (x, y) => el('circle', { cx: x, cy: y, r: 14, class: 'fill-light' });
const doorway = (x, y) => g(el('rect', { x, y: y - 90, width: 46, height: 90, class: 'fill-light' }), path(`M${x + 46},${y - 90} L${x + 66},${y - 84} L${x + 66},${y + 4} L${x + 46},${y}`, { class: 'fill-mid' }));
const board = (x, y) => g(el('rect', { x, y: y - 110, width: 120, height: 70, class: 'fill-light' }), path(`M${x + 12},${y - 92} l 60,0 M${x + 12},${y - 78} l 80,0 M${x + 12},${y - 64} l 40,0`, { class: 'faint' }));
const tent = (x, y) => path(`M${x},${y} L${x + 40},${y - 50} L${x + 80},${y} Z M${x + 40},${y - 50} L${x + 40},${y}`, { class: 'fill-light' });
const mountain = (pts) => path(`M0,200 ${pts} L400,200 Z`, { class: 'fill-mid faint-fill' });

export const PRIMITIVES = ['path'];
const P = { person, tree, fallenTree, house, building, jeep, bike, boat, water, hill, table, bed, flag, fire, smoke, rope, road, sun, doorway, board, tent, mountain };

PRIMITIVES.push(...Object.keys(P));

// Each scene: a list of [primitive, ...args]. Prompts describe roughly what
// is drawn; they are shown only after the story is written.
export const SCENES = [
  { id: 'river', alt: 'Figures at a riverbank; one person in the water near a boat, another reaching out.', parts: [['hill', 'L0,170 Q120,150 200,175 L200,260'], ['water', 175, 200, 400], ['boat', 280, 200, 0.9], ['person', 120, 176, 0.9, 'kneel', 1], ['person', 70, 176, 0.9, 'point', 1], ['person', 225, 205, 0.7, 'lie']] },
  { id: 'roadblock', alt: 'A fallen tree across a hill road; a jeep stopped; a few people near the tree.', parts: [['hill', 'L0,150 Q200,110 400,150'], ['road', 200], ['fallenTree', 150, 200, 1], ['jeep', 40, 205, 1], ['person', 140, 200, 0.8, 'bend', 1], ['person', 250, 196, 0.8, 'stand'], ['tree', 340, 170, 0.8]] },
  { id: 'map', alt: 'Two people at a table with papers; one standing and pointing at a board.', parts: [['board', 250, 200], ['table', 60, 220, 110], ['person', 70, 220, 0.9, 'sit', 1], ['person', 160, 220, 0.9, 'sit', -1], ['person', 230, 220, 1, 'point', 1]] },
  { id: 'hospital', alt: 'A person lying on a bed; another sitting beside; a third standing at the door.', parts: [['doorway', 320, 225], ['bed', 70, 225], ['person', 140, 205, 0.9, 'lie'], ['person', 215, 225, 0.9, 'sit', -1], ['person', 340, 225, 0.85, 'stand']] },
  { id: 'fire', alt: 'Smoke rising from a house; people running; one carrying something.', parts: [['hill', 'L0,200 L400,200'], ['house', 210, 200, 1.1], ['smoke', 250, 110], ['fire', 300, 200], ['person', 90, 210, 0.9, 'walk', 1], ['person', 150, 214, 0.9, 'carry', -1], ['tree', 40, 200, 0.7]] },
  { id: 'village', alt: 'A group gathered under a tree in a village; one person standing and talking.', parts: [['hill', 'L0,190 L400,195'], ['tree', 200, 195, 1.3], ['house', 300, 195, 0.9], ['person', 120, 205, 0.8, 'sit', 1], ['person', 160, 208, 0.8, 'sit', 1], ['person', 240, 206, 0.8, 'sit', -1], ['person', 200, 210, 0.95, 'point', -1]] },
  { id: 'mountain', alt: 'Two climbers on a slope tied by a rope; one appears to have slipped.', parts: [['mountain', 'L80,60 L200,140 L300,40 L400,120'], ['hill', 'L0,250 L400,120'], ['person', 260, 160, 0.8, 'kneel', -1], ['person', 160, 205, 0.8, 'lie'], ['rope', 250, 140, 175, 200]] },
  { id: 'door', alt: 'A young man at a door holding an envelope; an older person seated inside.', parts: [['doorway', 80, 225], ['person', 120, 225, 1, 'stand'], ['table', 230, 225, 90], ['person', 290, 225, 0.95, 'sit', -1]] },
  { id: 'camp', alt: 'Tents in a camp at dusk; a figure near a fire; another walking towards a flag.', parts: [['mountain', 'L120,90 L220,150 L330,80 L400,140'], ['hill', 'L0,210 L400,205'], ['tent', 40, 212], ['tent', 300, 208], ['fire', 170, 215], ['person', 140, 218, 0.8, 'sit', 1], ['flag', 250, 210], ['person', 220, 214, 0.8, 'walk', 1]] },
  { id: 'accident', alt: 'A motorbike on its side by a road; one person on the ground; a second bending over; a car stopped.', parts: [['hill', 'L0,170 L400,165'], ['road', 205], ['bike', 120, 218, 1], ['person', 175, 222, 0.85, 'lie'], ['person', 220, 222, 0.9, 'bend', -1], ['jeep', 290, 214, 0.9]] },
  { id: 'lab', alt: 'A person bent over a desk with instruments; another holding papers behind them.', parts: [['building', 300, 230, 90, 150], ['table', 70, 230, 120], ['person', 110, 230, 0.95, 'bend', 1], ['person', 230, 230, 0.95, 'carry', -1]] },
  { id: 'field', alt: 'A boy and a girl walking along a field towards a building in the distance; the sun is low.', parts: [['sun', 330, 70], ['hill', 'L0,180 Q200,160 400,185'], ['building', 300, 182, 60, 70], ['person', 120, 230, 0.9, 'walk', 1], ['person', 150, 232, 0.85, 'walk', 1], ['tree', 40, 200, 0.8]] },
  { id: 'storm', alt: 'People pulling a boat ashore in rough water; one gesturing from the shore.', parts: [['water', 160], ['hill', 'L0,175 L160,190 L160,260'], ['boat', 180, 200, 1], ['rope', 160, 192, 182, 190], ['person', 120, 195, 0.9, 'bend', 1], ['person', 70, 192, 0.9, 'point', 1]] },
  { id: 'crowd', alt: 'A person standing on a raised platform addressing a small crowd.', parts: [['building', 20, 210, 80, 120], ['path', 'M150,180 L260,180 L260,210 L150,210 Z'], ['person', 205, 180, 1, 'point', 1], ['person', 140, 240, 0.7, 'stand'], ['person', 180, 244, 0.7, 'stand'], ['person', 230, 244, 0.7, 'stand'], ['person', 275, 240, 0.7, 'stand']] },
];

// ---------------- composer: setting × cast × mirror → 180 more pictures.
// Each setting gives a backdrop, a ground line and the free x-range where
// people can stand; each cast places people relative to that range and
// describes them. The description is generated from the same data that
// draws the picture, so the review text always matches the sketch.
const SETTINGS = [
  { key: 'riverbank', where: 'at a riverbank', y: 200, x: [40, 220], parts: [['water', 205, 230, 400], ['boat', 300, 220, 0.8], ['tree', 30, 200, 0.8]] },
  { key: 'hillroad', where: 'on a hill road', y: 210, x: [120, 330], parts: [['hill', 'L0,150 Q200,110 400,150'], ['road', 210], ['jeep', 20, 215, 0.9]] },
  { key: 'office', where: 'in a room with a table and a board', y: 225, x: [115, 250], parts: [['board', 270, 225], ['table', 15, 225, 80]] },
  { key: 'village', where: 'in a village', y: 215, x: [60, 260], parts: [['hill', 'L0,195 L400,200'], ['house', 300, 200, 0.9], ['tree', 30, 200, 1]] },
  { key: 'camp', where: 'at a camp in the hills', y: 220, x: [130, 330], parts: [['mountain', 'L120,90 L220,150 L330,80 L400,140'], ['hill', 'L0,215 L400,210'], ['tent', 20, 215], ['flag', 360, 214]] },
  { key: 'street', where: 'beside a town street', y: 225, x: [150, 360], parts: [['building', 20, 230, 70, 150], ['building', 95, 230, 45, 100], ['road', 236]] },
  { key: 'hospital', where: 'in a room with a bed', y: 228, x: [170, 305], parts: [['bed', 30, 228], ['doorway', 330, 228]] },
  { key: 'field', where: 'in an open field', y: 225, x: [60, 300], parts: [['sun', 340, 60], ['hill', 'L0,185 Q200,165 400,190'], ['building', 320, 188, 50, 60]] },
  { key: 'mountain', where: 'on a mountain slope', y: 215, x: [100, 300], parts: [['mountain', 'L60,70 L180,140 L280,50 L400,120'], ['hill', 'L0,230 L400,170'], ['tree', 360, 180, 0.7]] },
];
// Cast positions are fractions of the setting's free range; facing 1 = right.
const CASTS = [
  { who: 'two people facing each other, one pointing', people: [[0.25, 'stand', 1], [0.6, 'point', -1]] },
  { who: 'a person lying on the ground with another kneeling beside them', people: [[0.3, 'lie', 1], [0.65, 'kneel', -1]] },
  { who: 'a small group seated while one person stands and talks', people: [[0.1, 'sit', 1], [0.3, 'sit', 1], [0.55, 'point', -1], [0.8, 'sit', -1]] },
  { who: 'one person walking away while another watches', people: [[0.15, 'stand', 1], [0.75, 'walk', 1]] },
  { who: 'two people carrying something together', people: [[0.3, 'carry', 1], [0.55, 'carry', 1]] },
  { who: 'a single person sitting alone', people: [[0.5, 'sit', 1]] },
  { who: 'three people walking in the same direction', people: [[0.15, 'walk', 1], [0.4, 'walk', 1], [0.65, 'walk', 1]] },
  { who: 'one person pointing while two others bend over something', people: [[0.1, 'point', 1], [0.45, 'bend', 1], [0.7, 'bend', -1]] },
  { who: 'an older person seated and a younger one standing in front of them', people: [[0.25, 'sit', 1], [0.7, 'stand', -1]] },
  { who: 'one person running towards another who is bending down', people: [[0.15, 'walk', 1], [0.7, 'bend', -1]] },
];
export const GENERATED_COUNT = SETTINGS.length * CASTS.length * 2;

export function composeScene(n) {
  const i = ((n % GENERATED_COUNT) + GENERATED_COUNT) % GENERATED_COUNT;
  const flip = i % 2 === 1, rest = Math.floor(i / 2);
  const st = SETTINGS[rest % SETTINGS.length], cast = CASTS[Math.floor(rest / SETTINGS.length)];
  const [x0, x1] = st.x, size = st.key === 'office' || st.key === 'hospital' ? 0.95 : 0.85;
  const people = cast.people.map(([fx, pose, f]) => ['person', Math.round(x0 + fx * (x1 - x0)), st.y, size, pose, f]);
  const who = cast.who.charAt(0).toUpperCase() + cast.who.slice(1);
  return { id: `gen-${i}`, flip, alt: `${who} ${st.where}.`, parts: [...st.parts, ...people] };
}
// Look up any scene: a hand-drawn one by id, or a composed one by "gen-N".
export function getScene(id) {
  const m = /^gen-(\d+)$/.exec(id || '');
  return m ? composeScene(Number(m[1])) : SCENES.find((s) => s.id === id) || null;
}
export const SCENE_TOTAL = () => SCENES.length + GENERATED_COUNT;
// The whole pool: hand-drawn scenes first, then composed ones.
export function sceneAt(k) { return k < SCENES.length ? SCENES[k] : composeScene(k - SCENES.length); }

// Draw a scene. Each picture gets its own grain seed.
export function renderScene(scene, { hazy = true, label = 'Practice picture' } = {}) {
  const svg = el('svg', { viewBox: '0 0 400 260', class: `scene ${hazy ? 'hazy' : ''}`, role: 'img', 'aria-label': label });
  const fid = `haze-${scene.id}`;
  const defs = el('defs');
  const filt = el('filter', { id: fid, x: '-5%', y: '-5%', width: '110%', height: '110%' });
  filt.append(el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.9, numOctaves: 2, seed: [...scene.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 97, result: 'n' }),
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: hazy ? 3 : 0, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }),
    el('feGaussianBlur', { in: 'd', stdDeviation: hazy ? 1.1 : 0 }));
  defs.append(filt);
  svg.append(defs, el('rect', { x: 0, y: 0, width: 400, height: 260, class: 'scene-bg' }));
  const layer = el('g', { filter: `url(#${fid})`, class: 'ink' });
  const art = scene.flip ? el('g', { transform: 'translate(400,0) scale(-1,1)' }) : layer;
  if (art !== layer) layer.append(art);
  for (const [name, ...args] of scene.parts) {
    if (name === 'path') { art.append(path(args[0], { class: 'fill-light' })); continue; }
    const fn = P[name];
    if (fn) art.append(fn(...args));
  }
  svg.append(layer);
  if (hazy) svg.append(el('rect', { x: 0, y: 0, width: 400, height: 260, class: 'scene-fog' }));
  return svg;
}
