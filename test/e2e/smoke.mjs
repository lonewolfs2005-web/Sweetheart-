// End-to-end smoke test: boots the real server, drives the app in Chromium
// (mobile viewport), visits every screen, completes core flows, and fails on
// any console error or page exception. Screenshots go to SCREENSHOT_DIR.
import { createRequire } from 'node:module';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../../server/app.js';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.NODE_PATH || '', 'playwright'))); }

const here = path.dirname(fileURLToPath(import.meta.url));
const shots = process.env.SCREENSHOT_DIR || path.join(tmpdir(), 'cp-shots');
await mkdir(shots, { recursive: true });
const dataDir = await mkdtemp(path.join(tmpdir(), 'cp-e2e-'));
const app = await createApp({ publicDir: path.join(here, '..', '..', 'public'), dataDir, coach: { feedback: async () => ({ feedback: 'Strong start. Add an outcome.' }) } });
await new Promise((r) => app.server.listen(0, r));
const base = `http://127.0.0.1:${app.server.address().port}`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('dialog', (d) => d.accept());

const results = [];
async function step(name, fn) {
  try { await fn(); results.push(['PASS', name]); console.log('PASS', name); }
  catch (e) { results.push(['FAIL', name, e.message.split('\n')[0]]); console.log('FAIL', name, e.message.split('\n')[0]); }
}
const go = async (hash) => { await page.goto(`${base}/#${hash}`); await page.waitForSelector('main h1'); };
const shot = (n) => page.screenshot({ path: path.join(shots, `${n}.png`), fullPage: false });

await step('dashboard renders', async () => { await go('/'); await page.getByText('Jai Hind').waitFor(); await page.getByText('Word of the day').waitFor(); await shot('01-dashboard'); });
await step('settings: save profile', async () => {
  await go('/settings');
  await page.fill('#name', 'Arjun');
  await page.fill('#examDate', '2027-04-12');
  await page.selectOption('#service', 'airforce');
  await page.getByRole('button', { name: 'Save' }).first().click();
  await go('/');
  await page.getByText('Jai Hind, Arjun').waitFor();
});
await step('exams: CDS detail + syllabus tick', async () => {
  await go('/exams/cds');
  await page.getByText('Exam pattern').waitFor();
  await page.locator('details.acc').first().click();
  await page.locator('input[type=checkbox]').first().check();
  await page.getByText('1 of').waitFor();
  await shot('02-cds');
});
await step('papers archive lists 40 papers', async () => {
  await go('/papers');
  const n = await page.locator('strong', { hasText: /^(CDS (I|II)|AFCAT (1|2)) 20\d\d$/ }).count();
  if (n !== 40) throw new Error(`expected 40 papers, got ${n}`);
  await page.getByRole('button', { name: 'Log score' }).first().click();
  await page.locator('input[name=score]').first().fill('72');
  await page.getByRole('button', { name: 'Save' }).first().click();
  await page.getByText('Best 72/').first().waitFor();
  await shot('03-papers');
});
await step('official paper: answer sheet scores against a pasted key', async () => {
  await go('/papers?exam=cds');
  const n = await page.getByRole('link', { name: 'Answer sheet' }).count();
  if (n !== 60) throw new Error(`expected 60 answer-sheet links (20 sittings × 3 papers), got ${n}`);
  await go('/papers/omr?id=cds-2024-II&p=maths');
  const bubbles = await page.locator('.omr .bubble').count();
  if (bubbles !== 400) throw new Error(`expected 100×4 bubbles, got ${bubbles}`);
  await page.getByRole('button', { name: 'Question 1 option a' }).click();
  await page.getByRole('button', { name: 'Question 2 option b' }).click();
  await page.getByRole('button', { name: 'Question 3 option c' }).click();
  await shot('03b-omr');
  await page.locator('textarea').fill('A'.repeat(50) + 'B'.repeat(50));
  await page.getByRole('button', { name: 'Score my sheet' }).click();
  await page.getByText(/Score: 0\.33 \/ 100/).waitFor(); // 1 right (+1), 2 wrong (−2 × ⅓)
  await page.locator('.stand-row').first().waitFor();
  // UPSC's four-series key table: the app must read the column for the chosen series.
  const table = Array.from({ length: 100 }, (_, i) => `${i + 1} ${['A B C D', 'C D A B', 'B A D C'][i % 3]}`).join('\n');
  await page.locator('textarea').fill(table);
  await page.getByText(/Read 100 of 100 answers \(UPSC table, series A column\)/).waitFor();
  await page.getByRole('combobox', { name: 'Booklet series' }).selectOption('C');
  await page.getByText(/series C column\)\. First ten: 1c 2a 3d/).waitFor();
  await page.getByRole('button', { name: 'Score my sheet' }).click();
  // Series C key starts c, a, d: answers a, b, c are all wrong → −3 × ⅓ = −1.
  await page.getByText(/Score: -1 \/ 100/).waitFor();
});
await step('cut-offs page: official table and calculator', async () => {
  await go('/cutoffs');
  const rows = await page.locator('table tbody tr').count();
  if (rows < 14) throw new Error(`expected ≥14 cut-off rows, got ${rows}`);
  await page.fill('#co-english', '60'); await page.fill('#co-gk', '45'); await page.fill('#co-maths', '50');
  await page.getByText(/IMA \(Army\)/).first().waitFor();
  await shot('03c-cutoffs');
});
await step('current affairs packs + quiz', async () => {
  await go('/current');
  await page.getByText('November 2026').waitFor();
  await page.getByRole('link', { name: /^Quiz/ }).first().click();
  await page.locator('.opt').first().waitFor();
});
await step('planner: dated plan and adaptive tasks', async () => {
  await go('/planner');
  await page.locator('.tasks li').first().waitFor();
  const weeks = await page.locator('table tbody tr').count();
  if (weeks < 1) throw new Error('no weeks in plan');
  await page.locator('.tasks input[type=checkbox]').first().check();
  await page.getByText(/1\/\d+ done/).waitFor();
  await shot('03d-planner');
});
await step('mock series: fixed full-length paper opens', async () => {
  await go('/practice');
  await page.locator('a.series-cell').first().click();
  await page.getByText(/Mock 1 of 10/).waitFor();
  await page.getByText(/Question 1 of 120/).waitFor();
});
await step('practice: 5-question English quiz with instant feedback', async () => {
  await go('/practice/run?subject=English&count=5');
  for (let i = 0; i < 5; i++) {
    await page.locator('.opt').first().click();
    await page.locator('.explain').waitFor();
    if (i === 0) await shot('04-quiz');
    if (i < 4) await page.getByRole('button', { name: 'Next →' }).click();
  }
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.getByRole('heading', { name: 'Result' }).waitFor();
  await shot('05-result');
});
await step('practice: AFCAT mock builds 100 questions and submits', async () => {
  await go('/practice/run?mock=afcat');
  await page.locator('.opt').nth(1).click();
  await page.getByRole('button', { name: 'Submit test' }).click();
  await page.getByRole('heading', { name: 'Result' }).waitFor();
  const txt = await page.locator('.stat-value').first().innerText();
  if (!/\/300$/.test(txt)) throw new Error(`unexpected max: ${txt}`);
});
await step('non-verbal: figure questions render with SVG options', async () => {
  await go('/practice/run?subject=Non-verbal%20Reasoning&count=3');
  await page.locator('.opt svg.fig').first().waitFor();
  const n = await page.locator('.opt svg.fig').count();
  if (n !== 4) throw new Error(`expected 4 option figures, got ${n}`);
  await shot('04b-nonverbal');
  await page.locator('.opt').first().click();
  await page.locator('.explain').waitFor();
  const text = await page.locator('main').innerText();
  if (/\bnull\b|undefined/.test(text)) throw new Error('stray null/undefined text rendered');
  const label = (await page.locator('.opt').first().innerText()).trim();
  if (label !== 'A') throw new Error(`figure option label should be just "A", got "${label}"`);
});
await step('mistake notebook has entries', async () => {
  await go('/practice/review');
  await page.getByText(/question\(s\) in the notebook/).waitFor();
});
await step('ssb hub + procedure + OLQ', async () => {
  await go('/ssb'); await shot('06-ssb');
  await go('/ssb/procedure'); await page.getByText('Day 1: Stage I').waitFor();
  await go('/ssb/olq'); await page.getByText('Effective Intelligence').waitFor();
  await go('/ssb/afsb'); await page.getByText('CPSS preparation tips').waitFor();
});
await step('WAT: type 2 responses then end test', async () => {
  await go('/ssb/wat');
  await page.getByRole('button', { name: 'Start test' }).click();
  await page.locator('.big-word').waitFor();
  await shot('07-wat');
  await page.fill('input[aria-label="Your response"]', 'Training helps soldiers overcome challenges');
  await page.keyboard.press('Enter');
  await page.fill('input[aria-label="Your response"]', 'One should never lose');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'End test' }).click();
  await page.getByText('Word Association Test: review').waitFor();
});
await step('SRT start/end', async () => {
  await go('/ssb/srt');
  await page.getByRole('button', { name: 'Start test' }).click();
  await page.fill('input[aria-label="Your response"]', 'Took him to hospital, informed family, reached exam in time');
  await page.getByRole('button', { name: 'End test' }).click();
  await page.getByText('Situation Reaction Test: review').waitFor();
});
await step('PPDT: observe → write → review', async () => {
  await go('/ssb/ppdt');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByText(/observe/).waitFor();
  await page.locator('svg.scene').first().waitFor();
  await shot('11b-ppdt-picture');
  await page.waitForSelector('textarea', { timeout: 40000 });
  await page.fill('textarea', 'Ravi, 22, saw a damaged bridge. He organised villagers, collected ropes and built a temporary crossing, and informed authorities. Children reached school safely.');
  await page.getByRole('button', { name: 'Done →' }).click();
  await page.getByText('PPDT: review').waitFor();
});
await step('SD, GTO, interview, documents render', async () => {
  await go('/ssb/sd'); await page.getByText('What do your parents think of you?').waitFor();
  await go('/ssb/gto'); await page.getByText('Lecturette practice').waitFor();
  await go('/ssb/interview'); await page.getByText('Rapid fire (personal)').waitFor();
  await go('/ssb/documents'); await page.locator('input[type=checkbox]').first().check();
});
await step('AI coach: offline check + AI feedback', async () => {
  await go('/coach?kind=srt');
  await page.fill('#prompt', 'He saw an accident on the way to his exam.');
  await page.fill('#text', 'Took the injured to hospital, informed police and family, and reached the exam late but completed it.');
  await page.getByRole('button', { name: 'Get feedback' }).click();
  await page.getByText('AI coach feedback').waitFor();
  await shot('08-coach');
});
await step('fitness: log run + chart + plan', async () => {
  await go('/fitness');
  await page.selectOption('#ex', 'run16');
  await page.fill('#val', '8.5');
  await page.fill('#date', '2026-12-10');
  await page.getByRole('button', { name: 'Log result' }).click();
  await page.waitForTimeout(150);
  await page.selectOption('#ex', 'run16');
  await page.fill('#val', '7.9');
  await page.getByRole('button', { name: 'Log result' }).click();
  await page.locator('svg.chart-svg').waitFor();
  await page.getByText('Week 1 (Base)').first().waitFor({ state: 'attached' });
  await shot('09-fitness');
});
await step('speak-aloud: typed transcript is analysed', async () => {
  await go('/ssb/speak');
  await page.locator('textarea').fill('Um when I was in college I organised a blood donation camp. As a result we collected 120 units and I learnt to plan.');
  // No microphone in the test browser: start and stop just times the answer.
  await page.getByRole('button', { name: 'Start speaking' }).click();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Stop' }).click();
  await page.getByText(/Delivery score/).waitFor();
  await shot('12b-speak');
});
await step('360 SD: save self + friend and compare', async () => {
  await go('/ssb/sd360');
  await page.locator('select[aria-label="Rating for Leads and influences others"]').selectOption('5');
  await page.getByRole('button', { name: 'Save reply' }).click();
  await page.locator('#sd-role').selectOption('friend');
  await page.locator('select[aria-label="Rating for Leads and influences others"]').selectOption('3');
  await page.getByRole('button', { name: 'Save reply' }).click();
  await page.getByText('blind spot').first().waitFor();
});
await step('GPS run tracker renders', async () => {
  await go('/fitness/run');
  await page.getByRole('button', { name: '2.4 km test' }).click();
  await page.getByText(/target/).first().waitFor();
});
await step('offline: service worker serves the app without network', async () => {
  await go('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // ensure SW controls the page
  await page.evaluate(() => navigator.serviceWorker.ready);
  await ctx.setOffline(true);
  await page.reload();
  await page.getByText('Jai Hind').waitFor();
  await ctx.setOffline(false);
});
await step('cloud backup: enable + push', async () => {
  await go('/settings');
  await page.getByRole('button', { name: 'Turn on cloud backup' }).click();
  await page.getByText('Cloud backup is ON').waitFor();
  await page.waitForTimeout(300);
  if ((await app.storage.count()) < 1) throw new Error('no blob stored');
});
await step('desktop layout renders', async () => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await go('/'); await shot('10-desktop');
});

await browser.close();
app.server.close();
await rm(dataDir, { recursive: true, force: true });

const benign = (e) => /favicon|Failed to load resource.*(404|net::ERR_INTERNET_DISCONNECTED)|ERR_INTERNET_DISCONNECTED/.test(e);
const realErrors = errors.filter((e) => !benign(e));
for (const r of results) console.log(r.join(' | '));
if (realErrors.length) console.log('\nJS errors:\n' + realErrors.join('\n'));
const failed = results.filter((r) => r[0] === 'FAIL').length + realErrors.length;
console.log(`\n${results.length - results.filter((r) => r[0] === 'FAIL').length}/${results.length} steps passed, ${realErrors.length} JS errors. Screenshots: ${shots}`);
process.exit(failed ? 1 : 0);
