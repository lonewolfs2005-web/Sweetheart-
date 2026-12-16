import { createStore } from './lib/store.js';
import { h, kids } from './lib/ui.js';
import { api } from './lib/api.js';
import dashboard from './views/dashboard.js';
import exams from './views/exams.js';
import papers from './views/papers.js';
import practice from './views/practice.js';
import ssb from './views/ssb.js';
import fitness from './views/fitness.js';
import coach from './views/coach.js';
import settings from './views/settings.js';
import omr from './views/omr.js';
import cutoffs from './views/cutoffs.js';
import current from './views/current.js';
import planner from './views/planner.js';
import run from './views/run.js';

export const store = createStore();

// Route table: pattern → view(ctx). Views return a Node (or a Promise of one)
// and may return a cleanup function on ctx.onLeave.
const routes = [
  [/^\/?$/, dashboard, 'home'],
  [/^\/exams$/, exams.index, 'exams'],
  [/^\/exams\/(cds|afcat)$/, exams.detail, 'exams'],
  [/^\/papers$/, papers, 'exams'],
  [/^\/papers\/omr$/, omr, 'exams'],
  [/^\/cutoffs$/, cutoffs, 'exams'],
  [/^\/current$/, current, 'exams'],
  [/^\/planner$/, planner, 'home'],
  [/^\/fitness\/run$/, run, 'fitness'],
  [/^\/practice$/, practice.index, 'practice'],
  [/^\/practice\/run$/, practice.run, 'practice'],
  [/^\/practice\/review$/, practice.review, 'practice'],
  [/^\/practice\/history$/, practice.history, 'practice'],
  [/^\/ssb$/, ssb.index, 'ssb'],
  [/^\/ssb\/(\w+)$/, ssb.tool, 'ssb'],
  [/^\/fitness$/, fitness, 'fitness'],
  [/^\/coach$/, coach, 'ssb'],
  [/^\/settings$/, settings, 'settings'],
];

let cleanup = null;

async function render() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  const params = Object.fromEntries(new URLSearchParams(qs || ''));
  const main = document.getElementById('main');
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  let match = null;
  for (const [re, view, nav] of routes) {
    const m = path.match(re);
    if (m) { match = { view, nav, args: m.slice(1) }; break; }
  }
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === match?.nav));
  const ctx = { store, params, args: match?.args || [], onLeave: (fn) => { cleanup = fn; }, rerender: render };
  let node;
  try {
    node = match ? await match.view(ctx) : h('div', { class: 'card' }, h('h1', {}, 'Page not found'), h('a', { href: '#/' }, 'Go home'));
  } catch (e) {
    reportError(e);
    node = h('div', { class: 'card' }, h('h1', {}, 'Something went wrong'), h('p', {}, 'This screen failed to load. Your data is safe on this device.'), h('a', { href: '#/' }, 'Go home'));
  }
  main.replaceChildren(...kids(node));
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
  else delete root.dataset.theme;
}

// Client error monitoring: anonymous, no user content — message + stack head only.
let errorsSent = 0;
export function reportError(err) {
  console.error(err);
  if (errorsSent++ > 5) return;
  const e = err instanceof Error ? err : new Error(String(err?.reason || err?.message || err));
  api.post('/api/telemetry/error', { message: String(e.message).slice(0, 300), stack: String(e.stack || '').split('\n').slice(0, 4).join('\n').slice(0, 800), route: location.hash.split('?')[0].slice(0, 60), v: '1' }).catch(() => {});
}
window.addEventListener('error', (e) => reportError(e.error || e.message));
window.addEventListener('unhandledrejection', (e) => reportError(e.reason));

applyTheme(store.get().settings.theme);
window.addEventListener('hashchange', render);
render();

// The Android app already ships every file locally, so it needs no service worker.
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !window.Capacitor) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

// Opportunistic background sync if the user enabled it.
import('./lib/sync.js').then(({ autoSync }) => autoSync(store)).catch(() => {});
