// Checks the built site in dist/ against the agency pre-launch checklist (SITE_RULES) and Fins Electric's own rules.
// Fails on errors, prints warnings.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = join(process.cwd(), 'dist');
if (!existsSync(DIST)) { console.error('audit: run `npm run build` first'); process.exit(1); }
const site = JSON.parse(readFileSync('data/site.json', 'utf8'));
const PHONE_E164 = '+1' + site.business.phone.replace(/\D/g, '');
const BANNED_NUMBERS = [/893[\s.)-]*9092/, /946[\s.)-]*0004/];
// Claims on hold until the client confirms them (business profile in Hubert). Warnings: read each one.
// "Licensed", "insured" and the licence number leave this list only once business.facts and business.license confirm them
// (licence EC13013714 checked on the state's DBPR lookup 2026-11-09: current, active to 2028-08-31). Any other EC number still warns.
const F = site.business.facts;
const LIC = F.licensed && site.business.license ? site.business.license.number : null;
const HELD = [...(F.licensed ? [] : [/\blicensed\b/i, /\blicen[cs]e (no|number|#)/i]), ...(F.insured ? [] : [/\binsured\b/i]), LIC ? new RegExp(`\\b(?!${LIC}\\b)EC\\d{6,}`) : /\bEC\d{6,}/,/\byears? (of experience|in business)\b/i, /\bwarrant(y|ies)\b/i, /\bguarantee/i, /\bfinanc(e|ing)\b/i, /#1\b/, /\b(best|top-rated|top rated) electrician/i, /\bgenerac\b|\bkohler\b|\bchargepoint\b/i, /\$\s?\d/];
const WORD_TARGETS = { services: 1000, locations: 800, blog: 600 };
const errors = [];
const warnings = [];

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.name.endsWith('.html')) yield full;
  }
}
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`, 'i'))?.[1];

const titles = new Map();
const descriptions = new Map();
const noindexPages = [];
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');

for (const file of walk(DIST)) {
  const page = '/' + relative(DIST, file).split('\\').join('/');
  const html = readFileSync(file, 'utf8');
  const head = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1] ?? '';
  const noindex = /name="robots"[^>]*noindex/i.test(head);
  if (noindex) noindexPages.push(page.replace(/\.html$/, '').replace(/\/index$/, '/'));
  // Photos always show in full colour (owner, 2026-11-04): no grayscale, sepia or desaturating filter anywhere in the page's CSS.
  for (const css of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) {
    const bad = css[1].match(/filter:[^;}]*(grayscale\(|sepia\(|saturate\(\s*0?\.\d|saturate\(\s*0\s*\))/i);
    if (bad) errors.push(`${page}: a colour-draining filter in the CSS ("${bad[0].slice(0, 60)}"); photos must stay in full colour`);
  }

  const title = head.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? '';
  const description = head.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? '';
  if (!title) errors.push(`${page}: missing <title>`);
  if (title.length > 70) errors.push(`${page}: title is ${title.length} chars (70 max)`);
  else if (title.length > 60) warnings.push(`${page}: title is ${title.length} chars (aim for 60)`);
  if (!description) errors.push(`${page}: missing meta description`);
  if (description && (description.length < 50 || description.length > 170)) errors.push(`${page}: description is ${description.length} chars (50-170)`);
  if (!noindex) {
    const canon = head.match(/rel="canonical" href="([^"]+)"/)?.[1];
    if (!canon) errors.push(`${page}: missing canonical`);
    else if (!canon.startsWith(site.site.url) || /\/\/www\./.test(canon)) errors.push(`${page}: canonical ${canon} is not on the apex ${site.site.url}`);
    for (const [map, value, label] of [[titles, title, 'title'], [descriptions, description, 'description']]) {
      if (value && map.has(value)) errors.push(`${page}: duplicate ${label} (same as ${map.get(value)})`);
      else if (value) map.set(value, page);
    }
  }
  if (!/<html[^>]+lang="/i.test(html)) errors.push(`${page}: missing lang attribute`);
  if (!/property="og:title"/.test(head) || !/property="og:image"/.test(head)) errors.push(`${page}: missing Open Graph tags`);
  if (!/rel="apple-touch-icon"/.test(head)) warnings.push(`${page}: missing apple-touch-icon link`);
  if (/fonts\.googleapis\.com/.test(html)) errors.push(`${page}: Google Fonts link (fonts are self-hosted)`);
  if (/formsubmit\.co/.test(html)) errors.push(`${page}: formsubmit endpoint (Netlify Forms only)`);

  // phone numbers
  for (const re of BANNED_NUMBERS) if (re.test(html)) errors.push(`${page}: contains a number that must never be published (${re})`);
  for (const m of html.matchAll(/<a\b[^>]*href="tel:([^"]*)"[^>]*>/g)) {
    if (m[1] !== PHONE_E164) errors.push(`${page}: tel: link to ${m[1]} (expected ${PHONE_E164})`);
    if (!/data-cta="[a-z0-9_]+"/.test(m[0])) errors.push(`${page}: tel: link without a data-cta placement label`);
  }
  if (/href="\/sms:|href="sms:(?!\+1\d{10})/.test(html)) errors.push(`${page}: malformed sms: link`);

  // structured data: exactly one business node, no rating/review markup for the business itself
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { errors.push(`${page}: invalid JSON-LD`); return {}; } });
  const nodes = ld.filter((n) => n['@type'] === site.business.schemaType && n['@id']);
  if (nodes.length !== 1) errors.push(`${page}: expected one ${site.business.schemaType} business node, found ${nodes.length}`);
  if (nodes[0] && nodes[0].telephone !== PHONE_E164) errors.push(`${page}: schema telephone is ${nodes[0].telephone}`);
  if (/"aggregateRating"|"@type":"Review"/.test(html)) errors.push(`${page}: rating or review markup (SITE_RULES 3.2)`);

  const body = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html;
  const h1s = [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => text(m[1]));
  if (h1s.length !== 1) errors.push(`${page}: expected exactly one <h1>, found ${h1s.length}`);
  for (const img of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = img[0];
    // A bare `alt` (how Astro writes alt="") is a valid empty alt for a decorative photo.
    if (!/\salt(="|[\s>])/.test(tag)) errors.push(`${page}: image without alt: ${attr(tag, 'src')}`);
    if (!/width="/.test(tag) || !/height="/.test(tag)) warnings.push(`${page}: image without width/height: ${attr(tag, 'src')}`);
  }
  for (const w of html.matchAll(/<div[^>]*data-phone-photo[^>]*>/g)) if (!/aria-hidden="true"/.test(w[0])) errors.push(`${page}: data-phone-photo wrapper without aria-hidden`);
  if (page === '/index.html') {
    const firstImg = body.match(/<img\b[^>]*>/i)?.[0] ?? '';
    if (!/loading="eager"/.test(firstImg) || !/fetchpriority="high"/.test(firstImg)) errors.push('/: the hero image must be eager with fetchpriority="high"');
    const order = ['hero-home', 'id="work"', 'id="quote"', 'id="reviews"'].map((k) => body.indexOf(k));
    if (order.some((i) => i < 0) || order.some((v, i) => i > 0 && v < order[i - 1])) errors.push('/: homepage must open hero -> carousel -> quote form -> reviews (SITE_RULES 1.1)');
  }

  // forms: Netlify only, honeypot, form-name, page field, /thank-you, SMS consent (unchecked, optional, complete wording)
  for (const f of html.matchAll(/<form\b[\s\S]*?<\/form>/g)) {
    const form = f[0];
    const open = form.match(/<form\b[^>]*>/)[0];
    if (!/data-netlify="true"/.test(open) || !/netlify-honeypot=/.test(open)) errors.push(`${page}: form is not a Netlify form with a honeypot`);
    if (attr(open, 'action') !== '/thank-you') errors.push(`${page}: form action is not /thank-you`);
    if (!/name="form-name" value="[a-z-]+"/.test(form)) errors.push(`${page}: form without the hidden form-name`);
    if (!/name="page"/.test(form)) errors.push(`${page}: form without the hidden page field`);
    const box = form.match(/<input[^>]*name="sms_consent"[^>]*>/)?.[0];
    if (!box) errors.push(`${page}: form without the SMS consent checkbox`);
    else {
      if (/\bchecked\b/.test(box) || /\brequired\b/.test(box)) errors.push(`${page}: SMS consent must be unchecked and optional`);
      // the legal text is shown in full under the box (sms-legal, since 11-11 for 10DLC review); older markup used a <details>
      const words = text((form.match(/class="qf-consent"[\s\S]*?class="sms-legal"[\s\S]*?<\/p>/) ?? form.match(/class="qf-consent"[\s\S]*?<\/details>/))?.[0] ?? '');
      for (const need of [site.business.name, /frequency (varies|may vary)/i, /data rates may apply/i, /STOP/, /HELP/, /not share mobile information/i, /not a condition of purchase/i]) {
        if (!(typeof need === 'string' ? words.includes(need) : need.test(words))) errors.push(`${page}: SMS consent text is missing ${need}`);
      }
      if (!/href="\/privacy"/.test(form) || !/href="\/terms"/.test(form)) errors.push(`${page}: SMS consent must link /privacy and /terms`);
    }
  }

  const bodyText = text(body);
  for (const re of HELD) {
    const m = bodyText.match(re);
    if (m) warnings.push(`${page}: claim word "${m[0]}" (claims on hold: confirm it is not a claim) …${bodyText.slice(Math.max(0, m.index - 50), m.index + 60)}…`);
  }
  if (/24\/7/.test(bodyText) && !site.business.open24h) errors.push(`${page}: says 24/7 while business.open24h is false`);
  // Hours live in data/site.json only: with 24/7 on, written weekday hours in copy contradict the site (found on 10 town pages, 2026-11-09).
  if (site.business.open24h && /\b(Monday to Friday|Mon(day)?\s*[–-]\s*Fri(day)?|8 to 5|8\s*(am)?\s*[–-]\s*5\s*pm)\b/i.test(bodyText)) errors.push(`${page}: written weekday hours in the copy while the site says Available 24/7 (hours come from data/site.json)`);
  const section = Object.keys(WORD_TARGETS).find((s) => page.startsWith(`/${s}/`));
  if (section && !noindex) {
    const words = bodyText.split(/\s+/).length;
    if (words < WORD_TARGETS[section]) warnings.push(`${page}: ${words} words (target ~${WORD_TARGETS[section]} for ${section})`);
  }
}

for (const p of noindexPages) if (sitemap.includes(`${site.site.url}${p === '/' ? '/' : p}<`)) errors.push(`${p}: noindex page listed in the sitemap`);
const redirects = existsSync(join(DIST, '_redirects')) ? readFileSync(join(DIST, '_redirects'), 'utf8') : '';
if (!/\/about\.html\s+\/about\s+301!/.test(redirects)) errors.push('_redirects: the .html -> clean-address rules are missing');
if (!/\/areas-served\/venice-fl-electrician\s+\/locations\/venice\s+301!/.test(redirects)) errors.push('_redirects: the old finselectric.com URLs are missing');
const home = readFileSync(join(DIST, 'index.html'), 'utf8');
const weight = Buffer.byteLength(home);
if (weight > 120_000) warnings.push(`/: homepage HTML is ${Math.round(weight / 1024)} KB`);
if (site.site.stage === 'live' && !site.leads.clientInbox) errors.push('data/site.json: leads.clientInbox is empty at stage "live"');
if (site.site.stage === 'build') warnings.push('data/site.json: stage is "build" (set "live" on launch day; GA4 and the client inbox become required)');

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`audit: ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length > 0 ? 1 : 0);
