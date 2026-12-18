// Headless smoke test: serves www/ on a random port and drives Chrome via puppeteer-core.
// Checks: home renders with all levels, every lesson with an animation mounts it without errors,
// a quiz can be answered to the result screen, the Android back hook works, no console errors.
// Usage: npm run test:smoke   (CHROME_PATH=/path/to/chrome to override; SCREENSHOTS=dir to save PNGs)
import http from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WWW = path.join(root, 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

const server = http.createServer(async (req, res) => {
  const p = path.normalize(path.join(WWW, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!p.startsWith(WWW)) { res.writeHead(403).end(); return; }
  const f = (await stat(p).catch(() => null))?.isDirectory() ? path.join(p, 'index.html') : p;
  try { const b = await readFile(f); res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }).end(b); }
  catch { res.writeHead(404).end('not found'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const candidates = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
const executablePath = candidates.find(p => existsSync(p));
if (!executablePath) { console.error('No Chrome found. Set CHROME_PATH.'); process.exit(1); }

const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const errors = [];
const results = [];
const ok = (name, cond, extra = '') => { results.push([cond ? 'PASS' : 'FAIL', name, extra]); if (!cond) process.exitCode = 1; };
const shots = process.env.SCREENSHOTS;
if (shots) await mkdir(shots, { recursive: true });

async function newPage(w = 1440, hgt = 900) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: hgt });
  page.on('console', m => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`); });
  page.on('pageerror', e => errors.push(`[pageerror] ${e.message}`));
  page.on('requestfailed', r => errors.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', r => { if (r.status() >= 400) errors.push(`[http ${r.status()}] ${r.url()}`); });
  // Skip onboarding and unlock everything so every route is reachable.
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('cyber.progress.v1', JSON.stringify({ v: 1, onboarded: true, settings: { theme: 'dark', unlockAll: true } }));
  });
  return page;
}
const settle = (page, ms = 600) => new Promise(r => setTimeout(r, ms));

try {
  const page = await newPage();
  await page.goto(BASE + 'index.html#/home', { waitUntil: 'networkidle0' });
  await page.waitForSelector('.hero', { timeout: 10000 });
  const levelLinks = await page.$$eval('.sidebar a[href^="#/level/"]', a => a.map(x => x.getAttribute('href')));
  ok('home renders', true);
  ok('5 levels in navigation', levelLinks.length === 5, levelLinks.join(' '));
  ok('no sample-data toast', !(await page.$eval('#toast-root', el => el.textContent)).includes('Sample'));
  if (shots) await page.screenshot({ path: `${shots}/home-1440.png` });

  // Every lesson that contains an animation: render it and check the animation mounted.
  const cur = JSON.parse(readFileSync(path.join(WWW, 'data/curriculum.json'), 'utf8'));
  const ids = cur.levels.flatMap(L => L.modules.flatMap(m => m.lessons.map(l => l.id)));
  const withAnim = ids.filter(id => JSON.parse(readFileSync(path.join(WWW, `data/lessons/${id}.json`), 'utf8')).blocks.some(b => b.type === 'animation'));
  let animOk = 0; const animFail = [];
  for (const id of withAnim) {
    await page.goto(BASE + `index.html#/lesson/${id}`, { waitUntil: 'networkidle0' });
    try {
      await page.waitForSelector('.b-anim', { timeout: 8000 });
      const n = await page.$$eval('.b-anim', els => els.length);
      for (let i = 0; i < n; i++) {   // animations are lazy-mounted when scrolled near
        await page.evaluate(j => document.querySelectorAll('.b-anim')[j].scrollIntoView({ block: 'center' }), i);
        await page.waitForFunction(j => document.querySelectorAll('.b-anim')[j].querySelector('.ax'), { timeout: 10000 }, i).catch(() => {});
      }
      const bad = await page.$$eval('.b-anim', els => els.filter(e => { const ax = e.querySelector('.ax'); return !ax || ax.classList.contains('ax-error') || !ax.querySelector('svg, canvas'); }).length);
      bad ? animFail.push(id) : animOk++;
    } catch { animFail.push(id); }
  }
  ok(`lessons with animations render (${animOk}/${withAnim.length})`, animFail.length === 0, animFail.join(', '));

  // Quiz flow on the first lesson.
  const first = ids[0];
  await page.goto(BASE + `index.html#/quiz/${first}`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.q-card .option');
  let guard = 0;
  while (await page.$('.q-card .option') && guard++ < 30) {
    await page.click('.q-card .option');
    await page.waitForSelector('.quiz-actions .btn:not([hidden])');
    await page.click('.quiz-actions .btn');
    await settle(page, 150);
    if (await page.$('.result-card')) break;
  }
  ok('quiz reaches result screen', !!(await page.$('.result-card')));
  if (shots) await page.screenshot({ path: `${shots}/quiz-result.png` });

  // Android back hook.
  await page.goto(BASE + `index.html#/home`, { waitUntil: 'networkidle0' });
  await page.goto(BASE + `index.html#/glossary`, { waitUntil: 'networkidle0' });
  const backHome = await page.evaluate(() => { location.hash = '#/home'; return new Promise(r => setTimeout(() => r(window.CyberApp.back()), 300)); });
  ok('CyberApp.back() returns false on Home (app exits)', backHome === false);

  // Phone layout: hero arc must not overlap subtitle text.
  const phone = await newPage(390, 844);
  await phone.goto(BASE + 'index.html#/home', { waitUntil: 'networkidle0' });
  await phone.waitForSelector('.hero');
  const overlap = await phone.evaluate(() => {
    const hero = document.querySelector('.hero');
    const cs = getComputedStyle(hero, '::after');
    const hr = hero.getBoundingClientRect();
    const arc = { left: hr.right - parseFloat(cs.right) - parseFloat(cs.width), bottom: hr.top + parseFloat(cs.top) + parseFloat(cs.height) };
    const p = hero.querySelector('.greet p'); if (!p) return false;
    const pr = p.getBoundingClientRect();
    return pr.top < arc.bottom && pr.right > arc.left;
  });
  ok('phone hero arc does not cross subtitle', !overlap);
  if (shots) await phone.screenshot({ path: `${shots}/home-390.png` });

  ok('no console errors / failed requests', errors.length === 0, errors.slice(0, 10).join('\n   '));
} catch (e) {
  ok('smoke test crashed', false, e.stack);
} finally {
  await browser.close();
  server.close();
}
for (const [s, n, x] of results) console.log(`${s}  ${n}${x ? `\n   ${x}` : ''}`);
console.log(process.exitCode ? '\nSMOKE TEST FAILED' : '\nSMOKE TEST PASSED');
