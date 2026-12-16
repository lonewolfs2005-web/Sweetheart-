// Optional cloud backup/sync. Anonymous: a random sync ID + secret key are
// generated on the device; the server stores only a hash of the key. Anyone
// with both values can restore — the user is told to keep them private.
import { api } from './api.js';
import { uid } from './store.js';

function randomKey() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

export function enableSync(store) {
  return store.update((s) => {
    s.settings.sync = { enabled: true, id: s.settings.sync.id || uid(), key: s.settings.sync.key || randomKey() };
  });
}

const authFor = (sync) => ({ Authorization: `Bearer ${sync.key}` });

export async function push(store) {
  const s = store.get();
  const { sync } = s.settings;
  if (!sync.enabled) throw new Error('Sync is off');
  // The key itself never leaves the device inside the payload.
  const payload = structuredClone(s);
  payload.settings.sync = { enabled: true, id: sync.id, key: '' };
  return api.put(`/api/sync/${encodeURIComponent(sync.id)}`, { state: payload }, authFor(sync));
}

export async function pull(store, id, key) {
  const data = await api.get(`/api/sync/${encodeURIComponent(id)}`, { Authorization: `Bearer ${key}` });
  const incoming = data.state;
  incoming.settings = { ...(incoming.settings || {}), sync: { enabled: true, id, key } };
  store.replace(incoming);
  return data;
}

export async function deleteRemote(store) {
  const { sync } = store.get().settings;
  await api.del(`/api/sync/${encodeURIComponent(sync.id)}`, authFor(sync));
  store.update((s) => { s.settings.sync = { enabled: false, id: '', key: '' }; });
}

let timer = null;
export function autoSync(store) {
  const run = () => {
    if (!store.get().settings.sync.enabled || !navigator.onLine) return;
    clearTimeout(timer);
    timer = setTimeout(() => push(store).catch(() => {}), 5000);
  };
  store.subscribe(run);
}
