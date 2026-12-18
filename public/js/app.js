import { createStore } from './lib/store.js';
import { h, kids } from './lib/ui.js';
import { api } from './lib/api.js';
import dashboard from './views/dashboard.js';

export const store = createStore();

// Route table: pattern → view(ctx). Views return a Node (or a Promise of one)
// and may return a cleanup function on ctx.onLeave.
// Screens other than Home are loaded on first visit, so the app starts fast.
const loaded = {};
const lazy = (file, pick = (m) => m.default) => (ctx) => {
  // After the first visit the module is reused synchronously, so re-renders are instant.
  if (loaded[file]) return pick(loaded[file])(ctx);
  return import(`./views/${file}.js`).then((m) => { loaded[file] = m; return pick(m)(ctx); });
};
const routes = [
  [/^\/?$/, dashboard, 'home'],
  [/^\/exams$/, lazy('exams', (m) => m.default.index), 'exams'],
  [/^\/exams\/(cds|afcat)$/, lazy('exams', (m) => m.default.detail), 'exams'],
  [/^\/papers$/, lazy('papers'), 'exams'],
  [/^\/papers\/omr$/, lazy('omr'), 'exams'],
  [/^\/cutoffs$/, lazy('cutoffs'), 'exams'],
  [/^\/current$/, lazy('current'), 'exams'],
  [/^\/planner$/, lazy('planner'), 'home'],
  [/^\/fitness\/run$/, lazy('run'), 'fitness'],
  [/^\/practice$/, lazy('practice', (m) => m.default.index), 'practice'],
  [/^\/practice\/run$/, lazy('practice', (m) => m.default.run), 'practice'],
  [/^\/practice\/review$/, lazy('practice', (m) => m.default.review), 'practice'],
  [/^\/practice\/history$/, lazy('practice', (m) => m.default.history), 'practice'],
  [/^\/ssb$/, lazy('ssb', (m) => m.default.index), 'ssb'],
  [/^\/ssb\/(\w+)$/, lazy('ssb', (m) => m.default.tool), 'ssb'],
  [/^\/fitness$/, lazy('fitness'), 'fitness'],
  [/^\/coach$/, lazy('coach'), 'ssb'],
  [/^\/settings$/, lazy('settings'), 'settings'],
];

let cleanup = null;

let renderSeq = 0;
async function render() {
  const seq = ++renderSeq;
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
  if (seq !== renderSeq) return; // the person already moved on to another screen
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
let saveWarned = 0;
window.addEventListener('cp-save-failed', () => {
  if (Date.now() - saveWarned < 60000) return;
  saveWarned = Date.now();
  import('./lib/ui.js').then(({ toast }) => toast('Could not save: your phone storage is full. Free some space, then export a backup in Settings.', 'bad'));
});
window.addEventListener('hashchange', render);
render();

// The Android app already ships every file locally, so it needs no service worker.
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !window.Capacitor) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

// Opportunistic background sync if the user enabled it.
import('./lib/sync.js').then(({ autoSync }) => autoSync(store)).catch(() => {});
