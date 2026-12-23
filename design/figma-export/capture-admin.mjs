// Captures every OgaFarm admin web console page (design/prototype-staging, staging on :5174) in day and night,
// as full-page 2x desktop PNGs, into output/admin, then builds the admin Figma boards.
// Each page's "states" are its list, tabs, detail panels and example dialogs (listed below).
// Usage: `npm run admin` (everything) or `npm run admin -- /refunds /payouts` (only those pages, numbering kept).
// ADMIN_URL to override (e.g. http://localhost:5173 for the live copy).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { buildBoards } from './boards.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const URL = (process.env.ADMIN_URL ?? 'http://localhost:5174').replace(/\/$/, '');
const ROOT = path.join(HERE, 'output', 'admin');
const OUT = path.join(ROOT, 'screens');
const W = 1440, H = 900, SCALE = 2;
const LOOKS = ['light', 'dark'];

/* ---------- page list, in the console's own menu order (nav.ts, read-only) ---------- */
const navSrc = fs.readFileSync(path.join(HERE, '..', 'prototype-staging', 'src', 'admin', 'nav.ts'), 'utf8');
const MODS = [...navSrc.matchAll(/\{ id: '([^']+)', label: '([^']+)', icon: '[^']+', group: '([^']+)'/g)].map(m => ({ id: m[1], label: m[2], group: m[3] }));

// A state = how to reach it: hash, role (sessionStorage), and buttons to click by their text.
const S = (name, hash, more = {}) => ({ name, hash, ...more });
const STATES = {
  signin: [S('Sign in', ''), S('Forgot password', '', { click: ['Forgot password?'] }), S('Account locked', '', { click: ['Show locked state'] })],
  denied: [S('Finance officer opens Settings', '#/settings', { role: 'finance' })],
  overview: [S('Super admin', '#/overview'), S('Verification reviewer', '#/overview', { role: 'verification' }), S('Content moderator', '#/overview', { role: 'moderation' }), S('Finance officer', '#/overview', { role: 'finance' }), S('Support agent', '#/overview', { role: 'support' })],
  users: [S('List', '#/users'), S('Account detail', '#/users/U-1008'), S('Suspend dialog', '#/users/U-1002', { click: ['Suspend'] })],
  verification: [S('Waiting', '#/verification'), S('Needs info', '#/verification', { click: ['Needs info'] }), S('Review', '#/verification/VER-3311'), S('Review company', '#/verification/VER-3287'), S('Reject dialog', '#/verification/VER-3311', { click: ['Reject'] })],
  appeals: [S('List', '#/appeals'), S('Appeal', '#/appeals/APL-0041')],
  listings: [S('Open reports', '#/listings'), S('Stale stock', '#/listings', { click: ['Stale stock'] }), S('Report', '#/listings/REP-882'), S('Remove dialog', '#/listings/REP-876', { click: ['Remove'] })],
  reviews: [S('List', '#/reviews'), S('Review check', '#/reviews/RV-410'), S('Redact part', '#/reviews/RV-407')],
  orders: [S('List', '#/orders'), S('Order', '#/orders/OGF-10452')],
  deliveries: [S('List', '#/deliveries'), S('Code help', '#/deliveries/OGF-10448')],
  groups: [S('Groups', '#/groups'), S('Rescue deals', '#/groups', { click: ['Rescue deals'] })],
  disputes: [S('List', '#/disputes'), S('Case', '#/disputes/DSP-2031')],
  refunds: [S('To approve', '#/refunds'), S('In progress', '#/refunds', { click: ['In progress'] }), S('Partial refund', '#/refunds/RF-1095'), S('Approve dialog', '#/refunds/RF-1095', { click: ['Approve refund'] })],
  payouts: [S('All', '#/payouts'), S('On hold', '#/payouts/PO-7735'), S('Account changes', '#/payouts', { click: ['Account changes'] }), S('Change in 48 h pause', '#/payouts/PAC-0219'), S('Frozen by user', '#/payouts/PAC-0217'), S('First payout review', '#/payouts/PAC-0214')],
  payments: [S('All', '#/payments'), S('Mismatch', '#/payments/PAY-55098')],
  subscriptions: [S('All', '#/subscriptions'), S('Free trial', '#/subscriptions', { click: ['Free trial'] })],
  directory: [S('Jobs', '#/directory'), S('Consultants', '#/directory', { click: ['Consultants'] }), S('Markets', '#/directory', { click: ['Markets'] })],
  privacy: [S('List', '#/privacy'), S('Deletion, 30-day timer', '#/privacy/DEL-0091'), S('Legal hold', '#/privacy/DEL-0087'), S('Anonymised', '#/privacy/DEL-0071'), S('Download request', '#/privacy/PRV-0412')],
  messages: [S('Default', '#/messages')],
  audit: [S('Super admin', '#/audit'), S('Own actions only', '#/audit', { role: 'finance' })],
  settings: [S('Plans and fees', '#/settings'), S('Plans for a free account type', '#/settings', { click: ['Transporter'] }), S('Policies', '#/settings', { click: ['Policies'] }), S('Staff', '#/settings', { click: ['Staff'] }), S('Rules', '#/settings', { click: ['Rules'] })]
};
const groups = [{ title: 'Sign-in & access', screens: [{ href: '/signin', title: 'Staff sign in', key: 'signin' }, { href: '/denied', title: 'No access to a page', key: 'denied' }] }];
for (const m of MODS) {
  const title = m.group === 'Home' ? 'Overview' : m.group;
  let g = groups.find(x => x.title === title); if (!g) groups.push(g = { title, screens: [] });
  g.screens.push({ href: `/${m.id}`, title: m.label, key: m.id });
}
const missing = MODS.filter(m => !STATES[m.id]).map(m => m.id);
if (missing.length) console.warn(`No states listed for: ${missing.join(', ')} (captured as Default)`);
const ORDER = new Map();
groups.forEach((g, gi) => g.screens.forEach((s, si) => ORDER.set(s.href, { gi, si, group: g.title })));

const ONLY = process.argv.slice(2).filter(Boolean);
const unknown = ONLY.filter(h => !ORDER.has(h));
if (unknown.length) { console.error(`Not an admin page: ${unknown.join(', ')}. Use e.g. /refunds or /signin.`); process.exit(1); }
const partial = ONLY.length > 0;
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pause = ms => new Promise(r => setTimeout(r, ms));

/* ---------- clear what is being replaced ---------- */
const MANIFEST = path.join(ROOT, 'manifest.json');
let kept = [];
if (partial && fs.existsSync(MANIFEST)) {
  for (const e of JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).screens) {
    if (ONLY.includes(e.href) || !ORDER.has(e.href)) fs.rmSync(path.join(OUT, e.file), { force: true });
    else kept.push(e);
  }
} else fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ headless: true, protocolTimeout: 300000, args: ['--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: SCALE });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
// Still frames: no animations or transitions; the theme follows the emulated device setting
await page.evaluateOnNewDocument(() => {
  try { localStorage.removeItem('oga-theme'); } catch {}
  addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}.toast-wrap{display:none!important}'; document.head.append(st); });
});
const clickText = t => page.evaluate(label => {
  const b = [...document.querySelectorAll('button')].reverse().find(x => x.offsetParent !== null && x.textContent.trim().replace(/\s*\d+$/, '') === label);
  b?.click(); return !!b;
}, t);

// Full page: grow the window until neither the page nor its main scroll area scrolls, so every row and field is in the image.
const MAX_H = 16000;
const hiddenHeight = () => page.evaluate(() => {
  let best = document.documentElement.scrollHeight - innerHeight;
  for (const el of document.querySelectorAll('*')) {
    if (!/(auto|scroll)/.test(getComputedStyle(el).overflowY) || el.clientWidth < 200) continue;
    best = Math.max(best, el.scrollHeight - el.clientHeight);
  }
  return best;
});
const shoot = async file => {
  let h = H;
  for (let i = 0; i < 6; i++) {
    const extra = await hiddenHeight();
    if (extra <= 1 || h >= MAX_H) break;
    h = Math.min(h + extra, MAX_H);
    await page.setViewport({ width: W, height: h, deviceScaleFactor: SCALE });
    await pause(300);
  }
  await page.screenshot({ path: path.join(OUT, file), type: 'png' });
  if (h > H) await page.setViewport({ width: W, height: H, deviceScaleFactor: SCALE });
  return h;
};

const manifest = [];
let n = 0;
for (const g of groups) for (const s of g.screens) {
  if (partial && !ONLY.includes(s.href)) continue;
  const { gi, si } = ORDER.get(s.href);
  const states = STATES[s.key] ?? [S('Default', s.href === '/signin' ? '' : `#${s.href}`)];
  for (const look of LOOKS) {
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: look }]);
    for (const [ti, st] of states.entries()) {
      // signed in (with the state's role) for console pages, signed out for the sign-in page
      await page.goto(`${URL}/`, { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluate((key, role) => { if (key === 'signin') sessionStorage.removeItem('oga-admin'); else sessionStorage.setItem('oga-admin', role); }, s.key, st.role ?? 'super');
      await page.evaluate(h => { location.hash = h; }, st.hash);
      await page.reload({ waitUntil: 'networkidle0' });
      await page.evaluate(() => document.fonts?.ready).catch(() => {});
      await pause(500);
      for (const c of st.click ?? []) { if (!(await clickText(c))) console.warn(`\n  could not click "${c}" on ${s.href}`); await pause(350); }
      const file = `new--${slug(g.title)}--${slug(s.title)}--${slug(st.name)}--${look === 'light' ? 'day' : 'night'}.png`;
      const height = await shoot(file);
      manifest.push({ group: g.title, groupIndex: gi, screenIndex: si, title: s.title, version: '', href: s.href, state: st.name, stateIndex: ti, look: look === 'light' ? 'Day' : 'Night', file, width: W, height, scale: SCALE });
      n++;
      process.stdout.write(`\r${n} captured · ${g.title} · ${s.title} · ${st.name} · ${look}          `);
    }
  }
}
await browser.close();

/* ---------- number every image in console order: 001-, 002-, … ---------- */
const all = [...kept.map(e => ({ ...e, ...ORDER.get(e.href), groupIndex: ORDER.get(e.href).gi, screenIndex: ORDER.get(e.href).si })), ...manifest]
  .sort((a, b) => a.groupIndex - b.groupIndex || a.screenIndex - b.screenIndex || a.stateIndex - b.stateIndex || (a.look === 'Day' ? 0 : 1) - (b.look === 'Day' ? 0 : 1));
const digits = Math.max(3, String(all.length).length);
const base = f => f.replace(/^(new|\d+)--?/, '');
for (const e of all) { const tmp = `tmp--${e.file}`; fs.renameSync(path.join(OUT, e.file), path.join(OUT, tmp)); e.file = tmp; }
all.forEach((e, i) => { const name = `${String(i + 1).padStart(digits, '0')}-${base(e.file.slice(5))}`; fs.renameSync(path.join(OUT, e.file), path.join(OUT, name)); e.file = name; e.serial = i + 1; delete e.gi; delete e.si; });
fs.writeFileSync(MANIFEST, JSON.stringify({ app: URL, captured: new Date().toISOString(), screens: all }, null, 2));
console.log(`\nDone: ${n} images ${partial ? `replaced for ${ONLY.join(', ')}` : 'captured'} · ${all.length} in total in ${path.relative(process.cwd(), OUT)}`);
if (errors.length) console.warn(`Page errors: ${[...new Set(errors)].join(' | ')}`);
buildBoards('admin');
