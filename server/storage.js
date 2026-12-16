// File-backed storage for anonymous sync blobs. One JSON file per sync ID,
// written atomically (tmp file + rename). Good for a single instance MVP;
// docs/ARCHITECTURE.md describes the Postgres migration path.
import { mkdir, readFile, writeFile, rename, unlink, readdir, stat } from 'node:fs/promises';
import { createHash, timingSafeEqual, randomBytes } from 'node:crypto';
import path from 'node:path';

export const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const sha256 = (s) => createHash('sha256').update(s).digest('hex');

export function createStorage(dir) {
  const ready = mkdir(dir, { recursive: true });
  const file = (id) => path.join(dir, `${id.toLowerCase()}.json`);
  const locks = new Map(); // serialise writes per id

  async function withLock(id, fn) {
    const prev = locks.get(id) || Promise.resolve();
    const next = prev.then(fn, fn);
    locks.set(id, next.catch(() => {}));
    return next;
  }

  async function read(id) {
    await ready;
    try { return JSON.parse(await readFile(file(id), 'utf8')); }
    catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  }

  function keyMatches(rec, key) {
    const a = Buffer.from(sha256(key), 'hex');
    const b = Buffer.from(rec.keyHash, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  return {
    async get(id, key) {
      const rec = await read(id);
      if (!rec) return { status: 404 };
      if (!keyMatches(rec, key)) return { status: 401 };
      return { status: 200, state: rec.state, updatedAt: rec.updatedAt };
    },
    async put(id, key, state) {
      return withLock(id, async () => {
        const rec = await read(id);
        if (rec && !keyMatches(rec, key)) return { status: 401 };
        const now = Date.now();
        const out = { keyHash: rec?.keyHash || sha256(key), createdAt: rec?.createdAt || now, updatedAt: now, state };
        const tmp = `${file(id)}.${randomBytes(6).toString('hex')}.tmp`;
        await writeFile(tmp, JSON.stringify(out), { mode: 0o600 });
        await rename(tmp, file(id));
        return { status: rec ? 200 : 201, updatedAt: now };
      });
    },
    async remove(id, key) {
      return withLock(id, async () => {
        const rec = await read(id);
        if (!rec) return { status: 404 };
        if (!keyMatches(rec, key)) return { status: 401 };
        await unlink(file(id));
        return { status: 204 };
      });
    },
    // Retention: delete blobs not updated for maxAgeMs (privacy policy: 12 months).
    async purge(maxAgeMs, now = Date.now()) {
      await ready;
      let removed = 0;
      for (const f of await readdir(dir)) {
        if (!f.endsWith('.json')) continue;
        const p = path.join(dir, f);
        const st = await stat(p);
        if (now - st.mtimeMs > maxAgeMs) { await unlink(p); removed++; }
      }
      return removed;
    },
    async count() {
      await ready;
      return (await readdir(dir)).filter((f) => f.endsWith('.json')).length;
    },
  };
}
