// Captures every OgaFarm app screen, in every demo state, in day and night, as full-page 2x PNGs.
// Reads the screen list (read-only) from the app; drives the app's own "Screens" helper to switch states.
// Usage: start the app web preview (staging on :8090), then `npm run capture` (APP_URL to override).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP_URL = (process.env.APP_URL ?? 'http://localhost:8090').replace(/\/$/, '');
const ROOT = path.join(HERE, 'output', 'app');
const OUT = path.join(ROOT, 'screens');
const W = 390, H = 844, SCALE = 2;
const LOOKS = ['light', 'dark'];

/* ---------- screen list from the app (read-only) ---------- */
const registrySrc = fs.readFileSync(path.join(HERE, '..', 'app-prototype-staging', 'src', 'proto', 'registry.ts'), 'utf8');
const groups = [];
for (const m of registrySrc.matchAll(/\{ title: '([^']+)', screens: \[([\s\S]*?)\] \}/g)) {
  const screens = [...m[2].matchAll(/\{ href: '([^']+)', title: '([^']+)', version: '(V\d|Policy)'/g)].map(s => ({ href: s[1], title: s[2], version: s[3] }));
  groups.push({ title: m[1] === 'Account and sign-in' ? 'Sign-in & account' : m[1], screens });
}
// Sheets and menus the app's list leaves out
const EXTRA = { '/auth/welcome': [{ href: '/language', title: 'Language (sheet)', version: 'V1' }], '/buyer/browse': [{ href: '/buyer/filters', title: 'Filters (sheet)', version: 'V1' }], '/account': [{ href: '/role-menu?from=buyer', title: 'Avatar menu (sheet)', version: 'V1' }] };
for (const g of groups) g.screens = g.screens.flatMap(s => [s, ...(EXTRA[s.href] ?? []).filter(e => !g.screens.some(x => x.href === e.href))]);
// Where each screen sits in the app's list (used for numbering)
const ORDER = new Map();
groups.forEach((g, gi) => g.screens.forEach((s, si) => ORDER.set(s.href, { gi, si, group: g.title })));

// Pages to refresh: `node capture.mjs /buyer/browse /farmer/home` replaces only those pages' images.
// With no pages given, everything is removed and captured again.
const ONLY = process.argv.slice(2).filter(Boolean);
const unknown = ONLY.filter(h => !ORDER.has(h));
if (unknown.length) { console.error(`Not in the app's screen list: ${unknown.join(', ')}`); process.exit(1); }
const partial = ONLY.length > 0;
const todo = groups.map(g => ({ ...g, screens: partial ? g.screens.filter(s => ONLY.includes(s.href)) : g.screens }));
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pause = ms => new Promise(r => setTimeout(r, ms));
const SCREENS_BTN = '[aria-label="Prototype: open the screens list"]';
const HIDE_HELPERS = `${SCREENS_BTN}{display:none!important}`;

/* ---------- start: clear what is being replaced ---------- */
const MANIFEST = path.join(ROOT, 'manifest.json');
let kept = [];
if (partial && fs.existsSync(MANIFEST)) {
  const old = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).screens;
  for (const e of old) {
    if (ONLY.includes(e.href) || !ORDER.has(e.href)) fs.rmSync(path.join(OUT, e.file), { force: true }); // old image of a refreshed (or removed) page
    else kept.push(e);
  }
} else {
  fs.rmSync(ROOT, { recursive: true, force: true }); // full run: remove every old app image and board (output/admin is left alone)
}
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 300000, args: ['--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: SCALE });
// No entrance animations (the app's own web-only switch), so every capture is final
await page.evaluateOnNewDocument(() => { try { localStorage.setItem('noanim', '1'); } catch {} });

const settle = async (ms = 900) => {
  await page.evaluate(() => document.fonts?.ready).catch(() => {});
  await pause(ms);
  // wait for images in view to finish loading
  await page.waitForFunction(() => [...document.images].every(i => i.complete), { timeout: 8000 }).catch(() => {});
  await pause(200);
};
// Full page: grow the viewport until the screen's main scroll area no longer scrolls, so every field is in the image.
// Short screens stay phone height; long ones get taller. Returns the captured height.
const MAX_H = 16000;
const hiddenHeight = () => page.evaluate(() => {
  let best = 0;
  for (const el of document.querySelectorAll('*')) {
    if (!/(auto|scroll)/.test(getComputedStyle(el).overflowY) || el.clientWidth < 300) continue;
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
    await pause(400);
  }
  if (h > H) await page.waitForFunction(() => [...document.images].every(i => i.complete), { timeout: 8000 }).catch(() => {});
  const style = await page.addStyleTag({ content: HIDE_HELPERS });
  await pause(80);
  await page.screenshot({ path: path.join(OUT, file), type: 'png' });
  await style.evaluate(n => n.remove());
  if (h > H) { await page.setViewport({ width: W, height: H, deviceScaleFactor: SCALE }); await pause(150); }
  return h;
};
const openScreens = async () => {
  const btn = await page.$(SCREENS_BTN);
  if (!btn) return false;
  await btn.click();
  await page.waitForFunction(() => location.pathname === '/screens', { timeout: 5000 }).catch(() => {});
  await pause(500);
  return true;
};

// The state chips live in the helper's "State of …" section (the page below may have chips of its own)
const stateLabels = () => page.evaluate(() => {
  const head = [...document.querySelectorAll('div')].find(d => d.childElementCount === 0 && /^State of /.test(d.textContent ?? ''));
  return head ? [...head.parentElement.querySelectorAll('[role="checkbox"]')].map(e => e.getAttribute('aria-label')).filter(Boolean) : [];
});
const pickState = label => page.evaluate(l => {
  const head = [...document.querySelectorAll('div')].find(d => d.childElementCount === 0 && /^State of /.test(d.textContent ?? ''));
  const chip = head && [...head.parentElement.querySelectorAll('[role="checkbox"]')].find(e => e.getAttribute('aria-label') === l);
  chip?.click();
  return !!chip;
}, label);

const manifest = [];
let n = 0;
for (const g of todo) {
  for (const s of g.screens) {
    const { gi, si } = ORDER.get(s.href);
    for (const look of LOOKS) {
      await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: look }]);
      await page.goto(APP_URL + s.href, { waitUntil: 'networkidle0', timeout: 60000 });
      await settle();

      // Which demo states does this screen have? (chips in the Screens helper)
      let states = [];
      if (await page.$(SCREENS_BTN)) {
        await openScreens();
        states = await stateLabels();
        await page.goBack(); await settle(600);
      }
      if (!states.length) states = ['Default'];

      for (const [ti, state] of states.entries()) {
        if (states.length > 1) {
          await openScreens();
          // First state: leave it and come back, so a screen that moves on by itself starts its timer again
          if (ti === 0) { await pickState(states[states.length - 1]); await pause(250); }
          if (!(await pickState(state))) console.warn(`\n  could not pick state "${state}" on ${s.href}`);
          await pause(250);
          await page.goBack();
          await settle(500); // short: some states move on by themselves after a few seconds
        }
        const file = `new--${slug(g.title)}--${slug(s.title)}--${slug(state)}--${look === 'light' ? 'day' : 'night'}.png`; // numbered below
        const height = await shoot(file);
        manifest.push({ group: g.title, groupIndex: gi, screenIndex: si, title: s.title, version: s.version, href: s.href, state, stateIndex: ti, look: look === 'light' ? 'Day' : 'Night', file, width: W, height, scale: SCALE });
        n++;
        process.stdout.write(`\r${n} captured · ${g.title} · ${s.title} · ${state} · ${look}          `);
      }
    }
  }
}
await browser.close();

/* ---------- number every image in app order: 001-, 002-, … ---------- */
// Order: group → screen (as listed in the app) → state → day before night. Refreshed pages slot back into place.
const all = [...kept.map(e => ({ ...e, groupIndex: ORDER.get(e.href).gi, screenIndex: ORDER.get(e.href).si, group: ORDER.get(e.href).group })), ...manifest]
  .sort((a, b) => a.groupIndex - b.groupIndex || a.screenIndex - b.screenIndex || a.stateIndex - b.stateIndex || (a.look === 'Day' ? 0 : 1) - (b.look === 'Day' ? 0 : 1));
const digits = Math.max(3, String(all.length).length);
const base = f => f.replace(/^(new|\d+)--?/, '');
// two steps so a new name never overwrites a file that has not moved yet
for (const e of all) { const tmp = `tmp--${e.file}`; fs.renameSync(path.join(OUT, e.file), path.join(OUT, tmp)); e.file = tmp; }
all.forEach((e, i) => {
  const name = `${String(i + 1).padStart(digits, '0')}-${base(e.file.slice(5))}`;
  fs.renameSync(path.join(OUT, e.file), path.join(OUT, name));
  e.file = name; e.serial = i + 1;
});
fs.writeFileSync(MANIFEST, JSON.stringify({ app: APP_URL, captured: new Date().toISOString(), screens: all }, null, 2));
console.log(`\nDone: ${n} images ${partial ? `replaced for ${ONLY.join(', ')}` : 'captured'} · ${all.length} in total, numbered 1–${all.length} in ${path.relative(process.cwd(), OUT)}`);

// rebuild the Figma boards from the numbered images
const { buildBoards } = await import('./boards.mjs');
buildBoards('app');
