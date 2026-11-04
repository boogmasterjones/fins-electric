// Phone-to-desktop check of the built site in headless Chrome (real device emulation through the DevTools protocol,
// not a cropped window): every page at 360, 390, 430, 768 and 1440 px wide. Fails on sideways scroll, console errors,
// uncaught exceptions or a same-site request that 404s. Analytics hosts are blocked so tests never send fake visits.
//
//   npm run build && npm run check:pages                 # every page in the sitemap, plus /404 and /thank-you
//   node scripts/check-pages.mjs --shots .shots / /services/generator-installation   # also full-page screenshots
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import { extname, join, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const SHOTS = opt('--shots');
const EVAL = opt('--eval');
const WIDTHS = (opt('--widths') ?? '360,390,430,768,1440').split(',').map(Number);
const DIST = resolve('dist');
const CHROME = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => existsSync(p));
if (!existsSync(DIST)) { console.error('check-pages: run npm run build first'); process.exit(1); }
if (!CHROME) { console.error('check-pages: Chrome not found; set CHROME_PATH'); process.exit(1); }
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const site = JSON.parse(readFileSync('data/site.json', 'utf8')).site.url;
const fromSitemap = [...readFileSync(join(DIST, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(site, '') || '/');
const PAGES = args.length ? args : [...fromSitemap, '/blog', '/thank-you', '/404'];

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = p === '/' ? join(DIST, 'index.html') : join(DIST, p);
  if (!extname(p) && p !== '/') file = `${file}.html`;
  if (!file.startsWith(DIST) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  const body = readFileSync(file);
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'content-length': body.length });
  res.end(body);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const profile = mkdtempSync(join(os.tmpdir(), 'fins-check-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, fail) => { let buf = ''; chrome.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); }); setTimeout(() => fail(new Error('Chrome did not start')), 30000); });
const ws = new WebSocket(wsUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 1;
const pending = new Map();
const listeners = new Set();
ws.onmessage = (ev) => { const msg = JSON.parse(ev.data); if (msg.id && pending.has(msg.id)) { const { ok, fail } = pending.get(msg.id); pending.delete(msg.id); msg.error ? fail(new Error(msg.error.message)) : ok(msg.result); } else listeners.forEach((fn) => fn(msg)); };
const send = (method, params = {}, sessionId) => new Promise((ok, fail) => { const id = nextId++; pending.set(id, { ok, fail }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BLOCKED = ['*googletagmanager.com*', '*google-analytics.com*', '*analytics.google.com*', '*doubleclick.net*', '*facebook.net*', '*clarity.ms*'];

const problems = [];
for (const width of WIDTHS) {
  const mobile = width < 768;
  const height = mobile ? 844 : width < 1200 ? 1024 : 900;
  const { browserContextId } = await send('Target.createBrowserContext', { disposeOnDetach: true });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s('Page.enable'); await s('Network.enable'); await s('Runtime.enable'); await s('Log.enable');
  await s('Network.setBlockedURLs', { urls: BLOCKED });
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile, screenWidth: width, screenHeight: height });
  if (mobile) { await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await s('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] }); }
  let current = '';
  const errs = [];
  const onMsg = (msg) => {
    if (msg.sessionId !== sessionId) return;
    if (msg.method === 'Runtime.exceptionThrown') errs.push(`exception: ${msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text}`);
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errs.push(`console.error: ${msg.params.args.map((a) => a.value ?? a.description).join(' ')}`);
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error' && !/ERR_BLOCKED_BY_CLIENT/.test(msg.params.entry.text)) errs.push(`log: ${msg.params.entry.text} ${msg.params.entry.url ?? ''}`);
    if (msg.method === 'Network.responseReceived' && msg.params.response.url.startsWith(BASE) && msg.params.response.status >= 400 && current !== '/404') errs.push(`HTTP ${msg.params.response.status}: ${msg.params.response.url.replace(BASE, '')}`);
  };
  listeners.add(onMsg);
  for (const page of PAGES) {
    current = page;
    errs.length = 0;
    const loaded = new Promise((ok) => { const fn = (m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { listeners.delete(fn); ok(); } }; listeners.add(fn); setTimeout(ok, 20000); });
    await s('Page.navigate', { url: BASE + page + (SHOTS ? '?shot' : '') });
    await loaded;
    await sleep(600);
    // scroll through so lazy images, reveals and the power path all run, then measure
    const r = await s('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: `(async () => {
      const step = innerHeight * 0.8;
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 60)); }
      await new Promise(r => setTimeout(r, 400));
      scrollTo({ top: 0, behavior: 'instant' }); await new Promise(r => setTimeout(r, 300));
      const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
      const wide = sw > vw ? [...document.querySelectorAll('body *')].filter(el => { const b = el.getBoundingClientRect(); return b.right > vw + 1 && b.width > 0 && getComputedStyle(el).position !== 'fixed' && !el.closest('.strip-track,.waterline,.livery,.nav,.prose table,.callbar'); }).slice(0, 5).map(el => el.tagName.toLowerCase() + '.' + String(el.className).split(' ').join('.') + ' r=' + Math.round(el.getBoundingClientRect().right)) : [];
      const small = [...document.querySelectorAll('a[href], button, input, summary')].filter(el => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.height < 24 && !el.closest('.qf-honeypot, .prose, .crumbs, .foot-bottom, .qf-consent, .lg-t, .rev-more, .hero-book, .quote-call, .also'); }).slice(0, 3).map(el => (el.textContent || el.name || '').trim().slice(0, 30) + ' h=' + Math.round(el.getBoundingClientRect().height));
      return { vw, sw, wide, small, title: document.title };
    })()` });
    const v = r.result.value;
    const tag = `${String(width).padStart(4)} ${page}`;
    if (EVAL) { const e = await s('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: readFileSync(EVAL, 'utf8') }); console.log(tag, JSON.stringify(e.result.value ?? e.exceptionDetails, null, 1)); }
    if (v.sw > v.vw) problems.push(`${tag}: sideways scroll (${v.sw} > ${v.vw}) ${v.wide.join(' | ')}`);
    if (mobile && v.small.length) problems.push(`${tag}: small tap targets: ${v.small.join(' | ')}`);
    for (const e of [...new Set(errs)]) problems.push(`${tag}: ${e}`);
    if (SHOTS) {
      const first = await s('Page.captureScreenshot', { format: 'jpeg', quality: 75 });
      writeFileSync(join(SHOTS, `${(page.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home')}-${width}-first.jpg`), Buffer.from(first.data, 'base64'));
      const { cssContentSize } = await s('Page.getLayoutMetrics');
      const h = Math.min(Math.ceil(cssContentSize.height), 16000);
      await s('Runtime.evaluate', { expression: `document.querySelectorAll('.rv').forEach(e=>e.classList.add('in'))` });
      const shot = await s('Page.captureScreenshot', { format: 'jpeg', quality: 70, captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: mobile ? 0.5 : 0.6 } });
      writeFileSync(join(SHOTS, `${(page.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home')}-${width}.jpg`), Buffer.from(shot.data, 'base64'));
    }
    process.stdout.write('.');
  }
  listeners.delete(onMsg);
  await send('Target.disposeBrowserContext', { browserContextId });
}
console.log(`\ncheck-pages: ${PAGES.length} pages x ${WIDTHS.length} widths`);
for (const p of problems) console.log(`PROBLEM ${p}`);
console.log(problems.length ? `${problems.length} problems` : 'no sideways scroll, no console errors, no broken same-site requests');
ws.close(); chrome.kill(); server.close();
process.exit(problems.length ? 1 : 0);
