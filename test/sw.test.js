// The service worker must precache every shipped JS/CSS file, otherwise the
// app breaks offline after an update.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

async function walk(dir) {
  const out = [];
  for (const f of await readdir(dir)) {
    const p = path.join(dir, f);
    if ((await stat(p)).isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

test('sw.js precaches all JS and CSS and only existing files', async () => {
  const sw = await readFile(path.join(pub, 'sw.js'), 'utf8');
  const listed = [...sw.matchAll(/'(\/[^']*)'/g)].map((m) => m[1]).filter((p) => p !== '/');
  const files = (await walk(pub)).map((f) => '/' + path.relative(pub, f).split(path.sep).join('/'));
  for (const f of files.filter((f) => /\.(js|css)$/.test(f) && f !== '/sw.js')) assert.ok(listed.includes(f), `missing from precache: ${f}`);
  for (const l of listed.filter((l) => !l.startsWith('/api'))) assert.ok(files.includes(l), `precache lists missing file: ${l}`);
});

test('manifest is valid and icons exist', async () => {
  const m = JSON.parse(await readFile(path.join(pub, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.display, 'standalone');
  for (const i of m.icons) await stat(path.join(pub, i.src));
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
});

test('every client JS file parses (catches syntax errors the unit tests do not import)', async () => {
  const { execFileSync } = await import('node:child_process');
  const files = (await walk(path.join(pub, 'js'))).filter((f) => f.endsWith('.js'));
  for (const f of files) execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  assert.ok(files.length >= 15);
});
