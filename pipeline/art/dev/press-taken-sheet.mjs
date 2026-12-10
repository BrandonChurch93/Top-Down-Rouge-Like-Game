// The sheet of the press-taken mark (the apps builder's, src/ui/press-taken.ts) in the four judged windows. It drives
// the built site as his own check does (tests/app/page-check.mjs, only=taken: the land's files are held, RIDE is
// pressed, the files are let through one by one) and keeps one more still than that check: the mark at the last share
// it shows before the field stands. Run from the repo, after `npm run build`:
//   SHOWCASE_BROWSER=<chromium> node pipeline/art/dev/press-taken-sheet.mjs [out=<folder>] [sha=<the built sha>] [note=<a line>]
// Writes the stills, facts.json and the sheet (PNG) into the folder. Sheet layout and the script's own patience alone
// are typed here: no number of the game.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { launch, serveDist } from '../../../tools/browser.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`${k}=`)) ?? `${k}=${d}`).slice(k.length + 1);
const OUT = resolve(ROOT, arg('out', 'out/work/sheets/press-taken'));
const sha = arg('sha', '');
const windows = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')).windows;
const names = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
mkdirSync(OUT, { recursive: true });
const RIDE = 'menu.title.ride';
const [TITLE_MS, ASK_MS, RIDE_MS] = [20000, 30000, 60000];
const NOT_LANDS = ['ui', 'common', 'items', 'pictures'];
const packsAt = join(ROOT, 'dist/assets');
const lands = readdirSync(packsAt).filter((d) => existsSync(join(packsAt, d, 'pack.json')) && !NOT_LANDS.includes(d));
if (lands.length === 0) throw new Error('the built site holds no land\'s pack: no press waits for a land');
const landFile = new RegExp(`assets/(${lands.join('|')})/`);
const site = await serveDist();
const { browser, version, drawing } = await launch({});
const facts = {};
for (const n of names) {
  const size = windows[n];
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  const until = (fn, ms, a = null) => page.waitForFunction(fn, a, { timeout: ms }).then(() => true, () => false);
  const held = []; let holding = false; let heldN = 0;
  await page.route(landFile, (route) => { if (holding) { held.push(route); heldN += 1; } else void route.continue(); });
  await page.goto(`${site.url}?mode=capture&scene=game&window=${n}`);
  await page.evaluate(async () => { await window.showcase.ready; await window.game.draw(); });
  if (!(await until((id) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE))) throw new Error(`${n}: the Title does not stand with RIDE`);
  const title = await page.evaluate(() => {
    const c = document.getElementById('stage'); const r = c.getBoundingClientRect();
    const [kx, ky] = [r.width / c.width, r.height / c.height];
    return { kx, ky, left: r.left, top: r.top, controls: window.game.controls().filter((k) => k.enabled).map((k) => ({ id: k.id, x: r.left + k.x * kx, y: r.top + k.y * ky, width: k.width * kx, height: k.height * ky })) };
  });
  const ride = title.controls.find((k) => k.id === RIDE);
  const shot = (m) => page.screenshot({ path: join(OUT, `taken--${n}--${m}.png`) });
  const look = () => page.evaluate(() => { window.game.drawNow(); const t = window.game.taken(); return { taken: t, screen: window.game.screen().id, live: window.game.controls().filter((k) => k.enabled).length, tick: window.game.state()?.clock.tick ?? null }; });
  await shot('before');
  holding = true;
  await page.mouse.click(ride.x + ride.width / 2, ride.y + ride.height / 2);
  const asking = await until(() => window.game.core.asking() === true, ASK_MS);
  const first = await look();
  await shot('first');
  const t = first.taken;
  const bar = { x: title.left + t.bar.x * title.kx, y: title.top + t.bar.y * title.ky, width: t.bar.width * title.kx, height: t.bar.height * title.ky };
  const shares = [[t.share, t.fill]];
  // The land's files stay held and are let through one at a time, so every share the mark shows is seen.
  let ended = false; let stillAt = null; let stillHeld = false; let midAt = null;
  for (const end = Date.now() + RIDE_MS; !ended && Date.now() < end;) {
    const route = held.shift();
    if (route !== undefined) await route.continue().catch(() => undefined);
    await page.waitForTimeout(route === undefined ? 100 : 20);
    const now = await look();
    if (now.taken === null) ended = true;
    else if (shares.at(-1)[0] !== now.taken.share) {
      shares.push([now.taken.share, now.taken.fill]);
      // The middle: the first share at or over the half, where the mark shows one.
      if (midAt === null && now.taken.share >= 1 / 2 && now.screen === 'title') { await shot('mid'); midAt = now.taken.share; }
      await shot('come');
      // The still is the mark's only if the mark still stands at the same share after it was taken.
      const after = await page.evaluate(() => window.game.taken());
      stillAt = now.taken.share; stillHeld = after !== null && after.share === now.taken.share && now.screen === 'title';
    }
  }
  const begun = await until(() => window.game.state() !== null && window.game.taken() === null, RIDE_MS);
  await page.evaluate(() => { window.game.drawNow(); });
  await shot('field');
  const screen = await page.evaluate(() => window.game.screen().id);
  facts[n] = { window: `${size.width}x${size.height}`, ride, bar, asking, first: { screen: first.screen, live: first.live, tick: first.tick, pressed: t.pressed, control: t.control }, shares, heldFiles: heldN, midStill: midAt, comeStill: { share: stillAt, drawnByTheLookBeforeIt: true, theMarkStillStoodAfterIt: stillHeld }, ended, begun, screenAfter: screen, faults };
  console.log(n, JSON.stringify(facts[n]));
  await context.close();
}
await browser.close();
await site.close?.();
const SH = 420, GAP = 30, LABEL = 56, TOP = 170, PAD = 36;
const MOMENTS = [['before', 'the Title before the press', 'before'], ['first', 'the first picture after the press', 'after the press'], ['mid', "the land's files come: the first share over the half", 'half'], ['come', 'the last share the mark shows', 'the last'], ['field', 'the field stands, the mark is gone', 'the field']];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const parts = []; const text = [];
let y = TOP; let W = 0;
for (const n of names) {
  const w = windows[n]; const f = facts[n];
  const k = SH / w.height; const sw = Math.round(w.width * k);
  text.push(`<text x="${GAP}" y="${y + 40}" font-size="36" fill="#e39627" font-family="DejaVu Sans, sans-serif" font-weight="bold">${esc(`${n} ${w.width}x${w.height}`)}</text>`);
  text.push(`<text x="${GAP + 640}" y="${y + 40}" font-size="26" fill="#b9ad8e" font-family="DejaVu Sans, sans-serif">${esc(`the bar ${f.bar.width} x ${f.bar.height} px at ${f.bar.x}, ${f.bar.y}; ${f.shares.length} shares shown, ${Math.round(f.shares[0][0] * 1000) / 10}% to ${Math.round(f.shares.at(-1)[0] * 1000) / 10}%, the largest step ${Math.round(Math.max(...f.shares.slice(1).map((s, i) => s[0] - f.shares[i][0])) * 1000) / 10}%; files of the land held: ${f.heldFiles}; nothing of the Title can be pressed while it stands (${f.first.live} live controls); page faults ${f.faults.length}`)}</text>`);
  y += LABEL;
  let x = GAP;
  for (const [m, said, short] of MOMENTS) {
    if (!existsSync(join(OUT, `taken--${n}--${m}.png`))) continue;
    const png = readFileSync(join(OUT, `taken--${n}--${m}.png`));
    text.push(`<text x="${x}" y="${y + 24}" font-size="22" fill="#f2e6c8" font-family="DejaVu Sans, sans-serif">${esc(sw < 560 ? short : said)}</text>`);
    text.push(`<rect x="${x - 1}" y="${y + 35}" width="${sw + 2}" height="${SH + 2}" fill="none" stroke="#5a5140" stroke-width="2"/>`);
    parts.push({ input: await sharp(png).resize(sw, SH, { kernel: 'lanczos3' }).png().toBuffer(), left: x, top: y + 36 });
    x += sw + GAP;
  }
  W = Math.max(W, x);
  y += 36 + SH + GAP;
  // RIDE and the bar, each of the three moments, at the window's own pixels.
  const box = { left: Math.max(0, Math.floor(Math.min(f.ride.x, f.bar.x) - PAD)), top: Math.max(0, Math.floor(f.ride.y - PAD)) };
  box.width = Math.min(w.width - box.left, Math.ceil(Math.max(f.ride.x + f.ride.width, f.bar.x + f.bar.width) + PAD) - box.left);
  box.height = Math.min(w.height - box.top, Math.ceil(f.bar.y + f.bar.height + PAD) - box.top);
  x = GAP;
  text.push(`<text x="${x}" y="${y + 24}" font-size="22" fill="#f2e6c8" font-family="DejaVu Sans, sans-serif">${esc('RIDE and the bar under it at the window\'s own pixels: before the press, the first picture after it, the half (where shown), the last share shown')}</text>`);
  for (const [m] of MOMENTS.slice(0, 4)) {
    if (!existsSync(join(OUT, `taken--${n}--${m}.png`))) continue;
    const png = readFileSync(join(OUT, `taken--${n}--${m}.png`));
    text.push(`<rect x="${x - 1}" y="${y + 35}" width="${box.width + 2}" height="${box.height + 2}" fill="none" stroke="#5a5140" stroke-width="2"/>`);
    parts.push({ input: await sharp(png).extract(box).png().toBuffer(), left: x, top: y + 36 });
    x += box.width + GAP;
  }
  W = Math.max(W, x);
  y += 36 + box.height + GAP + 20;
}
const H = y;
text.unshift(`<text x="${GAP}" y="112" font-size="26" fill="#b9ad8e" font-family="DejaVu Sans, sans-serif">${esc(`The built site${sha ? ` of ${sha}` : ''}, driven as the apps builder's own check drives it (tests/app/page-check.mjs only=taken): the land's files are held, RIDE is pressed, then they are let through one by one. Chromium ${version}, ${drawing}.`)}</text>`);
text.unshift(`<text x="${GAP}" y="148" font-size="26" fill="#b9ad8e" font-family="DejaVu Sans, sans-serif">${esc(arg('note', ''))}</text>`);
text.unshift(`<text x="${GAP}" y="62" font-size="46" fill="#f2e6c8" font-family="DejaVu Sans, sans-serif" font-weight="bold">${esc('Dusk Knight: the press of RIDE is taken, the mark in the four windows')}</text>`);
const out = join(OUT, `Dusk Knight - the press of RIDE taken, the mark in four windows - ${W}x${H}.png`);
await sharp({ create: { width: W, height: H, channels: 3, background: '#1b1812' } }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${text.join('')}</svg>`), left: 0, top: 0 }, ...parts]).png().toFile(out);
writeFileSync(join(OUT, 'facts.json'), JSON.stringify({ sha, browser: version, drawing, lands, windows: facts }, null, 1));
console.log(out);
