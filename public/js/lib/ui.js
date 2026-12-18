// Tiny DOM helpers. All text goes through textContent — never innerHTML with
// user data — which keeps the app free of XSS by construction.

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') {
      el.className = v;
      // Wide tables scroll sideways: make the box reachable by keyboard and named.
      if (/\bscroll-x\b/.test(v) && !attrs.tabindex) { el.tabIndex = 0; el.setAttribute('role', 'region'); el.setAttribute('aria-label', attrs['aria-label'] || 'Table, scroll sideways to see all columns'); }
    }
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked' || k === 'disabled' || k === 'selected') el[k] = !!v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export const card = (...children) => h('section', { class: 'card' }, ...children);
export const pageTitle = (title, sub) => h('header', { class: 'page-head' }, h('h1', {}, title), sub ? h('p', { class: 'muted' }, sub) : null);
export const btn = (label, onClick, cls = '') => h('button', { class: `btn ${cls}`, type: 'button', onClick }, label);
export const link = (label, href, cls = '') => h('a', { class: cls, href }, label);
export const ext = (label, href) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, label, ' ↗');
export const list = (items, cls = '') => h('ul', { class: cls }, items.map((i) => h('li', {}, i)));

export function stat(label, value, hint) {
  return h('div', { class: 'stat' }, h('div', { class: 'stat-value' }, value), h('div', { class: 'stat-label' }, label), hint ? h('div', { class: 'stat-hint' }, hint) : null);
}

export function details(summary, ...body) {
  return h('details', { class: 'acc' }, h('summary', {}, summary), h('div', { class: 'acc-body' }, ...body));
}

export function toast(msg, kind = 'info') {
  document.querySelectorAll('.toast').forEach((x) => x.remove());
  const t = h('div', { class: `toast toast-${kind}`, role: 'status' }, msg);
  document.body.append(t);
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
}

export function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function fmtDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

// Countdown timer bound to an element. Returns {stop, elapsed}.
export function countdown(el, seconds, onDone, onTick) {
  const start = Date.now();
  el.textContent = fmtTime(seconds);
  const iv = setInterval(() => {
    const left = seconds - (Date.now() - start) / 1000;
    el.textContent = fmtTime(left);
    el.classList.toggle('warn', left <= Math.min(60, seconds * 0.2));
    onTick?.(left);
    if (left <= 0) { clearInterval(iv); onDone?.(); }
  }, 250);
  return { stop: () => clearInterval(iv), elapsed: () => (Date.now() - start) / 1000 };
}

// Minimal accessible single-series line chart (SVG) with hover tooltip and a
// table fallback. lowerIsBetter flips the "good direction" note only.
export function lineChart(points, { unit = '', height = 180, label = 'Progress', target = null } = {}) {
  const wrap = h('figure', { class: 'chart' });
  if (points.length < 2) {
    wrap.append(h('p', { class: 'muted' }, points.length ? `One entry so far: ${points[0].y} ${unit}. Log again to see a trend.` : 'No entries yet.'));
    return wrap;
  }
  const W = 640, H = height, P = { l: 40, r: 16, t: 14, b: 26 };
  const ys = points.map((p) => p.y).concat(target != null ? [target] : []);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if (lo === hi) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.1; lo -= pad; hi += pad;
  const x = (i) => P.l + (i * (W - P.l - P.r)) / (points.length - 1);
  const y = (v) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b);
  const NS = 'http://www.w3.org/2000/svg';
  const s = (tag, a) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${label} line chart`, class: 'chart-svg' });
  for (let g = 0; g <= 3; g++) {
    const v = lo + ((hi - lo) * g) / 3;
    svg.append(s('line', { x1: P.l, x2: W - P.r, y1: y(v), y2: y(v), class: 'grid' }));
    const t = s('text', { x: P.l - 6, y: y(v) + 4, class: 'axis', 'text-anchor': 'end' }); t.textContent = Math.round(v * 10) / 10; svg.append(t);
  }
  if (target != null) {
    svg.append(s('line', { x1: P.l, x2: W - P.r, y1: y(target), y2: y(target), class: 'target' }));
    const t = s('text', { x: W - P.r, y: y(target) - 4, class: 'axis', 'text-anchor': 'end' }); t.textContent = `target ${target}`; svg.append(t);
  }
  svg.append(s('path', { d: points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.y)}`).join(' '), class: 'line' }));
  const tip = h('div', { class: 'tip', hidden: true });
  const cross = s('line', { y1: P.t, y2: H - P.b, class: 'cross', visibility: 'hidden' });
  svg.append(cross);
  points.forEach((p, i) => svg.append(s('circle', { cx: x(i), cy: y(p.y), r: 4, class: 'dot' })));
  const first = s('text', { x: P.l, y: H - 6, class: 'axis' }); first.textContent = points[0].x; svg.append(first);
  const last = s('text', { x: W - P.r, y: H - 6, class: 'axis', 'text-anchor': 'end' }); last.textContent = points.at(-1).x; svg.append(last);
  svg.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.max(0, Math.min(points.length - 1, Math.round(((px - P.l) / (W - P.l - P.r)) * (points.length - 1))));
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
    tip.hidden = false;
    tip.textContent = `${points[i].x}: ${points[i].y} ${unit}`;
    tip.style.left = `${(x(i) / W) * 100}%`;
  });
  svg.addEventListener('pointerleave', () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); });
  wrap.append(svg, tip);
  wrap.append(details('Show as table', h('table', { class: 'table' }, h('thead', {}, h('tr', {}, h('th', {}, 'Date'), h('th', {}, `Value (${unit})`))), h('tbody', {}, points.map((p) => h('tr', {}, h('td', {}, p.x), h('td', {}, p.y)))))));
  return wrap;
}

// Node.replaceChildren() turns null into the text "null"; filter first.
export function kids(...children) {
  return children.flat(Infinity).filter((c) => c != null && c !== false);
}
