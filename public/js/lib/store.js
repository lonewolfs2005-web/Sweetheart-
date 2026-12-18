// Local-first state. Everything lives on the device (localStorage). Optional
// cloud sync pushes the same JSON to the backend. Pure helpers are exported
// for tests; `createStore` takes any Storage-like object.

export const STORAGE_KEY = 'commissionprep:v1';
export const SCHEMA_VERSION = 1;
const MAX_ATTEMPTS = 500;
const MAX_LOGS = 2000;

export function defaultState() {
  return {
    version: SCHEMA_VERSION,
    profile: { name: '', target: 'both', examDate: '', service: 'army', heightCm: null },
    attempts: [],           // quiz/mock results
    mistakes: {},           // spaced-repetition notebook
    papers: {},             // { paperId: { status, link, attempts: [{date, score, max, note}] } }
    syllabus: {},           // { 'cds|English|Topic': 'done' | 'doing' }
    fitness: { logs: [], body: [] },
    ssb: { wat: [], srt: [], tat: [], sd: null, interview: {}, olq: {} },
    omr: { drafts: {}, results: [] },          // official-paper answer sheets
    planner: { hours: 3, weak: [], days: 6, done: {} },
    sd360: { responses: [] },                  // what others say about you
    speak: [],                                 // speak-aloud practice sessions
    current: { done: {} },                     // current-affairs pack progress
    settings: { theme: 'auto', sync: { enabled: false, id: '', key: '' }, reminders: { on: false, study: '19:00', run: '06:00' }, lastBackup: 0 },
    updatedAt: 0,
  };
}

// Merge unknown/partial input over defaults so older or hand-edited exports
// never crash the app. Unknown top-level keys are dropped.
export function normalize(input) {
  const d = defaultState();
  if (!input || typeof input !== 'object') return d;
  const out = { ...d };
  for (const k of Object.keys(d)) {
    if (!(k in input)) continue;
    const v = input[k];
    if (Array.isArray(d[k])) out[k] = Array.isArray(v) ? v : d[k];
    else if (d[k] && typeof d[k] === 'object') out[k] = v && typeof v === 'object' && !Array.isArray(v) ? deepMerge(d[k], v) : d[k];
    else out[k] = typeof v === typeof d[k] || d[k] === null ? v : d[k];
  }
  out.version = SCHEMA_VERSION;
  out.attempts = out.attempts.slice(-MAX_ATTEMPTS);
  out.fitness.logs = (out.fitness.logs || []).slice(-MAX_LOGS);
  out.omr.results = (out.omr.results || []).slice(-MAX_ATTEMPTS);
  out.speak = out.speak.slice(-200);
  out.sd360.responses = (out.sd360.responses || []).slice(-30);
  return out;
}

function deepMerge(base, v) {
  const o = { ...base };
  for (const [k, val] of Object.entries(v)) {
    if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && val && typeof val === 'object' && !Array.isArray(val)) o[k] = deepMerge(base[k], val);
    else if (Array.isArray(base[k])) o[k] = Array.isArray(val) ? val : base[k];
    else o[k] = val;
  }
  return o;
}

export function uid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function safeLocalStorage() {
  // Accessing localStorage can throw (blocked cookies, sandboxed frames).
  try { const s = globalThis.localStorage; s?.getItem('x'); return s; } catch { return null; }
}

export function createStore(storage = safeLocalStorage()) {
  let state;
  try { state = normalize(JSON.parse(storage?.getItem(STORAGE_KEY) || 'null')); }
  catch { state = defaultState(); }
  const listeners = new Set();
  return {
    get: () => state,
    update(fn) {
      const draft = structuredClone(state);
      const next = fn(draft) || draft;
      next.updatedAt = Date.now();
      state = normalize(next);
      try { storage?.setItem(STORAGE_KEY, JSON.stringify(state)); }
      catch (e) {
        console.warn('Storage full or unavailable', e);
        // Tell the person, not just the console: their latest change was not saved.
        globalThis.dispatchEvent?.(new CustomEvent('cp-save-failed', { detail: String(e?.name || e) }));
      }
      listeners.forEach((l) => l(state));
      return state;
    },
    replace(newState) { return this.update(() => normalize(newState)); },
    reset() { try { storage?.removeItem(STORAGE_KEY); } catch { /* ignore */ } state = defaultState(); listeners.forEach((l) => l(state)); },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}

// ---------- derived stats used by the dashboard ----------
export function streak(dates, today = new Date()) {
  const set = new Set(dates.map((d) => d.slice(0, 10)));
  let n = 0;
  const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (!set.has(day.toISOString().slice(0, 10))) day.setUTCDate(day.getUTCDate() - 1); // today not yet logged is OK
  while (set.has(day.toISOString().slice(0, 10))) { n++; day.setUTCDate(day.getUTCDate() - 1); }
  return n;
}

export function daysUntil(dateStr, now = new Date()) {
  if (!dateStr) return null;
  const t = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(t.getTime())) return null;
  return Math.ceil((t - now) / 86400000);
}
