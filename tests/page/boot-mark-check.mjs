// node tests/page/boot-mark-check.mjs [bytes a second] [red] [nobring] [rtt=<ms>]      (after `npm run build`)
// THE BOOT MARK in a real browser, on the built site (dist/), on a line held to a rate: what
// tests/page/boot-mark.test.ts cannot say under Node. The lead's ruling of Dec 5, 2026, 9:09 PM MT: "on a held
// line a still before the Title stands is not one colour"; the mark "fills as the files come" and is "gone the
// step the Title stands".
//
// The four windows of config/showcase.json, each as its device has it: the family's reference window in pt at
// its px a pt (src/data/ui/rules.json shapes.<family>.pt, px_per_pt), touch where the family is touch. Per window:
//   1. stills while the files come: the mark stands, the picture is not one colour, and THE FILL MOVES BY BYTES
//      (the lead's ruling of Dec 6, 2026, 6:26 AM MT: "the check's clause reads the fill at two moments a file
//      apart, not at two typed seconds"; "above 0 from the first file"). Three moments, none of them a typed
//      second: (a) the page has come and no script yet: the fill is above nothing by the page's own HTML;
//      (b) every script the page itself names has come and the boot's lines have run; (c) one file more has
//      come. The fill is wider at (c) than at (b) and at (b) than at (a), as set and as painted;
//   2. the mark is as wide as RIDE is drawn when the Title stands (the page's own `controls()`), and as high
//      as the family's groove at the layout's scale: the page's CSS chose the family the window rule chose;
//   3. at the step the Title stands the mark is gone and the picture is the Title's;
//   5. the game's name stands over the bar from the first still: as wide as the bar, one bar's height over it,
//      painted in the bar's gold; it goes with the mark (point 3);
//   4. the bar's whole and the files counted before the Title do not differ (the lead's ruling of 5:18 AM MT):
//      the page says how many files had come when it stood and of how many its bar's whole was, and the bytes
//      of both; every file of the build's list was asked of the line before the Title; no number is typed.
//   6. A MEASURE, no clause: how long the fill stood longest between two moves, and at what share (the page's
//      own clock, read by this check alone, in the browser); how long it stood over 99 in 100 before the Title;
//      and the bytes that came beyond the list beside the bytes the build foresaw of them.
//   7. THE SHARE HELD BACK (the lead's rulings of Dec 6, 2026, 6:58 and 7:05 AM MT): at every move the fill is
//      under 100 in 100 until the page stands, and it never runs backwards.
//   8. THE LIST'S SCRIPTS COME A FEW AT A TIME (the same ruling, B): of the list's scripts that the page
//      itself does not name, no more than `AT_ONCE` (src/app/boot-mark.ts) are on the line at a time.
//      With `nobring` the browser is one that brings no module ahead (`relList.supports('modulepreload')`
//      answers no): the page must stand all the same, with every other row, and point 8 is a note alone.
//   9. THE BUILT PAGE holds the mark as index.html types it, but for the list and the width the fill begins
//      at; its styles lie in the page (no sheet of styles is asked for, no file named in them); every script
//      of the page is a module. Asked once, of the page as it lies in the built folder.
// THE LINE is this command's own: one bucket of bytes a second for every answer (megabytes of 10^6 bytes);
// with rtt=<ms> each answer waits that long before its first byte. The default is 1.5 MB a second, the line
// the fault was measured on, and no wait.
// `red` is the control: the mark is cut from the page's answer, and the check must then FAIL
// at point 1 (a still of one colour). It ends 0 when it failed as it must.
// With OUT=<folder> the stills are kept there as PNG, with marks.json (what was read of each, the fill's every
// move, and each file asked of the line with its bytes and the ms its answer ended).
// With DIST=<folder> the built site is read from there (a build made beside dist/ or in memory, e.g.
// `vite build --outDir /dev/shm/<folder>`): a path from the tree's root, or a whole one.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { nextFile } from './boot-mark-sampling.mjs';

const { launch } = await import('../../tools/browser.mjs');
const { at, config } = await import('../../tools/lib.mjs');
const { decodePng } = await import('../../tools/lib/png.mjs');

const args = process.argv.slice(2);
const RED = args.includes('red');
/** The browser brings no module ahead: the page's fall back. */
const NOBRING = args.includes('nobring');
/** The wait of each answer before its first byte, in ms: the check's own, no number of the game. */
const RTT = Number(args.find((a) => /^rtt=\d+$/.test(a))?.slice(4) ?? 0);
const NAME = RED ? 'boot-mark-check (red control)' : NOBRING ? 'boot-mark-check (no module brought ahead)' : 'boot-mark-check';
/** The line, in bytes a second: the check's own, no number of the game. */
const RATE = Number(args.find((a) => /^\d+$/.test(a)) ?? 1_500_000);
const OUT = process.env.OUT ?? null;
const dir = process.env.DIST ? normalize(resolve(process.cwd(), process.env.DIST)) : at('dist');
if (!existsSync(join(dir, 'index.html'))) { console.log(`${NAME}: no built site in ${dir}: run npm run build first`); process.exit(1); }
if (OUT) mkdirSync(OUT, { recursive: true });

let bad = 0;
/** The rows that failed, by their short name: the control is judged by WHICH rows fail, not by how many. */
const failed = new Map();
const say = (ok, text, row = '') => { if (!ok) { bad += 1; failed.set(row, (failed.get(row) ?? 0) + 1); } console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const rules = JSON.parse(readFileSync(at('src', 'data', 'ui', 'rules.json'), 'utf8'));
const page0 = readFileSync(join(dir, 'index.html'), 'utf8');
/** The list made at the build, as the built page carries it (pipeline/art/boot-list.mjs): null where it carries none. */
const LIST = (() => { try { return JSON.parse(/<div id="boot"[^>]* data-list='([^']*)'/.exec(page0)[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&')); } catch { return null; } })();
const LISTED = LIST ? Object.keys(LIST.first) : [];
/** How many of the list's scripts the page asks for at a time, as its own file says it. */
const AT_ONCE = Number(/export const AT_ONCE = (\d+);/.exec(readFileSync(at('src', 'app', 'boot-mark.ts'), 'utf8'))?.[1] ?? Number.NaN);
/** The scripts the page itself names: its entry and each it asks the browser to bring with it. When they have come the boot's lines run. */
const OWN = [...page0.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="\.\/([^"]+\.js)"/gi)].map((m) => m[1]);
/** The colour of the fill, as the page's own CSS says it. */
const FILL = /--fill:\s*#([0-9a-f]{6})/i.exec(page0)?.[1] ?? null;
const fillRgb = FILL ? [0, 2, 4].map((i) => Number.parseInt(FILL.slice(i, i + 2), 16)) : null;
/** The two ends of the name's gold, as the page's own mark says them (the stops of its gradient). */
const GOLD = [...page0.matchAll(/<stop\b[^>]*stop-color="#([0-9a-f]{6})"/gi)].map((m) => m[1]);
const goldRgb = GOLD.length === 2 ? GOLD.map((h) => [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16))) : null;

// The line: one bucket for every answer. Each 5 ms the bucket gains RATE * dt bytes and hands them out in slices, one answer after another.
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
const active = []; let budget = 0; let last = Date.now(); let turn = 0; let served = 0; let servedBytes = 0;
/** Each answer the line gave: the file from the site's folder, its bytes, and when its last byte went (ms of this command's clock). */
let answers = [];
const pump = () => {
  const now = Date.now(); budget = Math.min(budget + (RATE * (now - last)) / 1000, RATE * 0.05); last = now;
  while (budget >= 1 && active.length > 0) {
    turn %= active.length; const a = active[turn];
    const n = Math.min(8192, a.buf.length - a.off, Math.floor(budget));
    a.res.write(a.buf.subarray(a.off, a.off + n)); a.off += n; budget -= n;
    if (a.off >= a.buf.length) { a.res.end(); a.row.end = Date.now(); active.splice(turn, 1); } else turn += 1;
  }
};
const pumping = setInterval(pump, 5);
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = normalize(join(dir, path));
  if (!file.startsWith(dir + sep) && file !== dir) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
  let buf = readFileSync(file);
  // the control: the page as it was before the mark (its element cut out of the answer; nothing else is touched)
  if (RED && file === join(dir, 'index.html')) buf = Buffer.from(buf.toString('utf8').replace(/<div id="boot"[\s\S]*?<\/div>\s*<\/div>/, ''), 'utf8');
  served += 1; servedBytes += buf.length;
  res.on('close', () => { const i = active.findIndex((a) => a.res === res); if (i >= 0) active.splice(i, 1); });
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store', 'content-length': buf.length });
  const row = { file: file.slice(dir.length + 1).split(sep).join('/'), bytes: buf.length, asked: Date.now(), end: null };
  answers.push(row);
  if (RTT > 0) setTimeout(() => active.push({ res, buf, off: 0, row }), RTT); else active.push({ res, buf, off: 0, row });
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`;

/** A still's colours: how many there are (two at most are counted apart from "more"), and how many pixels are the fill's colour. */
function read(png, nameBox = null, dpr = 1) {
  const p = decodePng(png);
  const seen = new Set(); let fill = 0; let gold = 0;
  // the name's gold: pixels inside the name's box whose every channel lies between the two ends of its gradient
  if (nameBox && goldRgb) {
    const [a, b] = goldRgb; const lo = a.map((v, i) => Math.min(v, b[i])); const hi = a.map((v, i) => Math.max(v, b[i]));
    const x0 = Math.max(0, Math.floor(nameBox.x * dpr)); const x1 = Math.min(p.width, Math.ceil((nameBox.x + nameBox.width) * dpr));
    const y0 = Math.max(0, Math.floor(nameBox.y * dpr)); const y1 = Math.min(p.height, Math.ceil((nameBox.y + nameBox.height) * dpr));
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { const i = (y * p.width + x) * 4; if ([0, 1, 2].every((c) => p.data[i + c] >= lo[c] && p.data[i + c] <= hi[c])) gold += 1; }
  }
  for (let i = 0; i < p.data.length; i += 4) {
    const r = p.data[i]; const g = p.data[i + 1]; const b = p.data[i + 2];
    if (seen.size < 64) seen.add((r << 16) | (g << 8) | b);
    if (fillRgb && r === fillRgb[0] && g === fillRgb[1] && b === fillRgb[2]) fill += 1;
  }
  return { width: p.width, height: p.height, colours: seen.size, fill, gold };
}

const { browser, version, drawing } = await launch({});
console.log(`${NAME}: the browser: Chromium ${version}, ${drawing}; the line: ${RATE} bytes a second${RTT > 0 ? `, each answer ${RTT} ms before its first byte` : ''}; the built page's list: ${LIST ? `${LISTED.length} files, ${LISTED.reduce((n, k) => n + LIST.first[k], 0)} bytes, the page's own ${LIST.page}, and ${LIST.beyond ?? 0} foreseen beyond them` : 'none'}; the page itself names ${OWN.length} scripts`);
say(RED || (LIST !== null && LISTED.length > 0 && OWN.length > 0 && OWN.every((f) => LISTED.includes(f))), `the built page carries the list made at the build, and every script the page names is in it (${LISTED.length} files listed, ${OWN.length} named)`, 'list');
{
  // THE BUILT PAGE (point 9): the mark as it is typed, its styles in the page, every script a module
  const typed0 = readFileSync(at('index.html'), 'utf8');
  const markOf = (html) => /<div id="boot"[^>]*>[\s\S]*?<\/div>\s*<\/div>/.exec(html)?.[0] ?? null;
  const [typedMark, builtMark] = [markOf(typed0), markOf(page0)];
  const asTyped = builtMark !== null && typedMark !== null && builtMark.replace(/ data-list='[^']*'/, ' data-list=""').replace(/<i style="[^"]*">/, '<i>') === typedMark;
  const styles = [...page0.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  const inPage = !/<link\b[^>]*rel="stylesheet"/i.test(page0) && /#boot\b/.test(styles) && !/url\(|@import|@font-face/i.test(styles);
  const scripts = [...page0.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);
  const modules = scripts.length > 0 && scripts.every((t) => /type="module"/.test(t));
  say(asTyped && inPage && modules, `the built page holds the mark as index.html types it but for the list and the fill's width (${asTyped ? 'yes' : 'NO'}); its styles lie in the page, no sheet and no file asked for (${inPage ? 'yes' : 'NO'}); each of its ${scripts.length} scripts is a module (${modules ? 'yes' : 'NO'})`, 'page');
}
const marks = [];
const windows = config().windows;
for (const name of ['wide', 'ipad', 'phoneUpright', 'phoneSideways']) {
  const win = windows[name];
  const family = Object.keys(rules.shapes).find((f) => rules.shapes[f].pt[0] * rules.shapes[f].px_per_pt === win.width && rules.shapes[f].pt[1] * rules.shapes[f].px_per_pt === win.height);
  if (!family) { say(false, `${name}: no family of rules.json has a reference window of ${win.width} by ${win.height} px`); continue; }
  const shape = rules.shapes[family];
  const context = await browser.newContext({ viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch });
  if (NOBRING) await context.addInitScript(() => { const real = DOMTokenList.prototype.supports; DOMTokenList.prototype.supports = function supports(token) { return token === 'modulepreload' ? false : real.call(this, token); }; });
  const page = await context.newPage();
  const faults = []; page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  const before = served; const beforeBytes = servedBytes; answers = [];
  const from = Date.now();
  await page.goto(url, { waitUntil: 'commit' });
  const stoodP = page.evaluate(async () => {
    for (let i = 0; i < 4800 && !(window.game && window.game.controls); i++) await new Promise((d) => setTimeout(d, 25));
    try { await window.showcase?.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
    const ride = window.game.controls().find((k) => k.id === 'menu.title.ride') ?? null;
    const word = document.documentElement.dataset;
    return { screen: window.game.screen(), family: window.game.layout().family, scale: window.game.layout().scale, ride, mark: document.getElementById('boot') !== null, said: word.bootFiles ?? null, whole: word.bootWhole ?? null, bytes: word.bootBytes ?? null, beyond: word.bootBeyond ?? null, fills: window.__bootFills ?? null, now: performance.now(), dpr: window.devicePixelRatio };
  });
  let stood = null; void stoodP.then((s) => { stood = s; }, (e) => { stood = { fault: String(e) }; });
  const row = { window: name, family, stills: [] };
  // The three moments, each told by the files that have come and never by a typed second:
  //   page     the page has come, no script yet (the fill as the page's own HTML sets it);
  //   scripts  every script the page names has come and two frames have passed (the boot's lines have run);
  //   a file   one file more than at `scripts` has come AND the fill's box is a pixel wider than at `scripts`, and two
  //            frames have passed. (Before Dec 6, 2026: one file more alone. MEASURED on main 7e5612b0 with rtt=100:
  //            the next file was 0.027 in 100 of the line, under a pixel of the bar, and the row below said FAIL in
  //            three windows of a page whose fill moved rightly. A still is judged by its painted pixels, so the
  //            later moment is the first that can paint one more.) In red there is no fill: wait instead for
  //            a distinct file on the build's list to arrive after the scripts still.
  // The fill's every move is kept from the first moment on, for the measure of its longest stand.
  // (The first moment waits for the mark itself while the page is still read: the built page names its script
  //  in its head, above the mark, and a page that came in two parts answered the question between them, with
  //  no mark to watch yet; the moves were then never kept and the row of the share said "0 shares from none% to
  //  none%" of a page whose fill moved rightly. MEASURED, Dec 6, by 11:28 PM MT, on a built page sent in two
  //  parts 600 ms apart: the question without the wait said yes after 211 ms with no mark read and kept no
  //  move to the Title; with the wait it said yes after 645 ms with the mark read and kept 25. A page with no
  //  mark at all still reaches the moment, once it is read whole.)
  const MOMENTS = [
    ['page', () => { if (document.querySelector('script[type="module"]') === null) return false; const i = document.querySelector('#boot i'); if (i === null && document.readyState === 'loading') return false; if (i && !window.__bootFills) { window.__bootFills = [{ t: performance.now(), w: i.style.width }]; new MutationObserver(() => window.__bootFills.push({ t: performance.now(), w: i.style.width })).observe(i, { attributes: true, attributeFilter: ['style'] }); } return true; }],
    ['scripts', (own, files) => { const come = performance.getEntriesByType('resource').map((e) => e.name); return come.length > files && own.every((f) => come.some((c) => c.endsWith(`/${f}`))); }],
    ['a file', nextFile],
  ];
  let files = 0;
  let control = null;
  /** The fill's box at the last still, in the page's px: the next moment's fill is a pixel wider at the least. */
  let wide = 0;
  for (const [moment, come] of MOMENTS) {
    // the page is read from its head down: its mark stands before its script, so a page whose script is read holds its mark
    const reached = await Promise.race([
      page.waitForFunction(`document.body !== null && (${come})(${JSON.stringify(OWN)}, ${files}, ${wide}, ${JSON.stringify(control)})`, null, { timeout: 120_000, polling: 25 }).then(() => true, () => false),
      stoodP.then(() => false),
    ]);
    if (!reached) { say(false, `${name}: the page stood before the moment "${moment}": the line is too fast for this check (give a slower rate)`); break; }
    const seen = await page.evaluate(async () => {
      for (let n = 0; n < 2; n += 1) await new Promise((d) => requestAnimationFrame(d));
      const mark = document.getElementById('boot');
      const track = mark?.querySelector(':scope > div') ?? null; const fill = track?.firstElementChild ?? null;
      const name = mark?.querySelector(':scope > svg') ?? null;
      const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
      return { mark: mark !== null && getComputedStyle(mark).display !== 'none', track: box(track), fill: box(fill), name: box(name), set: fill?.style.width ?? null, files: performance.getEntriesByType('resource').length };
    }).catch(() => null);
    const png = await page.screenshot();
    const got = read(png, seen?.name ?? null, shape.px_per_pt);
    files = seen?.files ?? files;
    // the still is painted AFTER `seen` was read: the fill may have moved between the two (MEASURED Dec 6, 2026, the
    // sideways phone on 97e6985b: both stills painted the same pixels). So the fill's box is read once more after the
    // still, and the next moment waits a pixel beyond the wider of the two readings.
    const after = await page.evaluate(() => document.querySelector('#boot i')?.getBoundingClientRect().width ?? 0).catch(() => 0);
    wide = Math.max(seen?.fill?.width ?? wide, after);
    if (RED && moment === 'scripts') {
      // Snapshot after the still, not before it. Resource entries are ordered by start, not completion.
      const received = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name));
      control = { listed: LISTED.map((file) => url + file), seen: received };
      files = received.length;
    }
    if (OUT) writeFileSync(join(OUT, `${name}-${moment.replace(' ', '-')}.png`), png);
    row.stills.push({ sec: moment, ms: Date.now() - from, ...got, seen });
  }
  const share = (st) => Number.parseFloat(st?.seen?.set ?? '') || 0;
  const [early, late] = [row.stills[0], row.stills.at(-1)];
  if (early && late) {
    say(row.stills.every((s) => s.seen?.mark === true), `${name}: the mark stands while the files come (${row.stills.map((s) => `${s.sec}: ${s.seen?.mark === true ? 'stands' : 'not there'}`).join('; ')})`, 'stands');
    say(row.stills.every((s) => s.colours > 1), `${name}: no still is one colour (${row.stills.map((s) => `${s.sec}: ${s.colours >= 64 ? '64 or more' : s.colours} colours`).join('; ')})`, 'colours');
    // above nothing from the first file: the page's own share, set by the page's HTML before any script (a sliver: asked of the box, not of the paint)
    say(share(early) > 0 && (early.seen?.fill?.width ?? 0) > 0, `${name}: the fill is above nothing from the first file: set ${early.seen?.set || 'none'} by the page itself, ${(early.seen?.fill?.width ?? 0).toFixed(2)} px wide, ${early.seen?.files ?? 'no'} files come`, 'fill');
    // two moments a file and a pixel apart: the fill is wider at the later, as set and as painted
    const [b, c] = [row.stills[1], row.stills[2]];
    say(row.stills.length === 3 && share(b) > share(early) && share(c) > share(b) && b.fill > 0 && c.fill > b.fill, `${name}: the fill moves by bytes, two moments a file apart: ${row.stills.map((st) => `${st.seen?.files ?? 'no'} files come (${(st.ms / 1000).toFixed(1)} s): set ${share(st).toFixed(4)}%, ${st.fill} px of #${FILL}`).join('; ')}`, 'fill');
  }
  if (early && late) {
    // THE NAME OVER THE BAR (the lead's ruling of Dec 6, 2026, 12:49 AM MT): it stands in the first still, as wide as
    // the bar and over it by one bar's height, and its gold is painted (the top of the ramp is on the picture)
    const close = (a, b) => Math.abs(a - b) <= 0.5;
    const stands = row.stills.every((st) => { const n = st.seen?.name; const t = st.seen?.track; return n && t && n.height > t.height && close(n.width, t.width) && close(n.x, t.x) && close(n.y + n.height + t.height, t.y); });
    const n = early.seen?.name; const t = early.seen?.track;
    say(stands, `${name}: the game's name stands over the bar from the first still: ${n ? `${n.width.toFixed(2)} by ${n.height.toFixed(2)} px` : 'none'} over a bar of ${t ? `${t.width.toFixed(2)} by ${t.height.toFixed(2)} px` : 'none'}, ${n && t ? (t.y - n.y - n.height).toFixed(2) : 'no'} px between`, 'name');
    say(row.stills.every((st) => st.gold > 0), `${name}: the name is painted in the bar's gold (${row.stills.map((st) => `${st.sec}: ${st.gold} px between #${GOLD?.[0]} and #${GOLD?.[1]} in the name's box`).join('; ')})`, 'name');
  }
  const s = await stoodP;
  /** What the line was asked for until the page stood (the rest of the kit comes behind the Title). */
  const asks = answers.slice();
  const titleMs = Date.now() - from;
  await page.waitForTimeout(300);
  const png = await page.screenshot();
  const title = read(png);
  if (OUT) writeFileSync(join(OUT, `${name}-title.png`), png);
  if (s.fault) say(false, `${name}: the page did not stand: ${s.fault}`);
  else {
    say(s.mark === false && title.colours >= 64 && s.screen?.id === 'title', `${name}: at the step the Title stands the mark is gone and the Title is drawn (after ${(titleMs / 1000).toFixed(1)} s; the screen ${s.screen?.id}; ${served - before} files, ${servedBytes - beforeBytes} bytes asked of the line)`, 'title');
    // RIDE as the page draws it, in the window's own px (CSS px: device px over the px a pt); the groove at the layout's scale
    const rideWide = s.ride ? s.ride.width / s.dpr : null;
    const track = late?.seen?.track ?? null;
    const near = (a, b) => a !== null && b !== null && Math.abs(a - b) <= 0.5;
    say(s.family === family && track !== null && near(track.width, rideWide), `${name}: the mark is as wide as RIDE: ${track ? track.width.toFixed(2) : 'none'} px against RIDE's ${rideWide === null ? 'none' : rideWide.toFixed(2)} px (the family ${s.family}, scale ${s.scale}; the rule's for this window: ${family})`, 'wide');
    // the page's own px a unit of the layout: RIDE as drawn over RIDE's box in the family's Title
    const rideBox = JSON.parse(readFileSync(at('src', 'ui', 'layouts', 'title', `first_ride_${family}.json`), 'utf8')).elements.flatMap((e) => [e, ...(e.children ?? [])]).find((e) => e.text_key === 'menu.title.ride')?.box ?? null;
    const unit = rideWide !== null && rideBox ? rideWide / rideBox[2] : null;
    const groove = shape.sizes.slider.groove;
    say(track !== null && unit !== null && near(track.height, groove * unit), `${name}: the mark is as high as the family's groove: ${track ? track.height.toFixed(2) : 'none'} px against ${groove} units of ${unit === null ? 'none' : unit.toFixed(4)} px`, 'high');
    // the bar's whole and the files counted before the Title do not differ; its bytes come are its whole's: it ended full, and no file of the list is owed
    const [comeB, wholeB] = String(s.bytes ?? '').split('/').map(Number);
    say(s.said !== null && s.said === s.whole && comeB > 0 && comeB === wholeB, `${name}: the bar's whole was of ${s.whole} files, ${wholeB} bytes; the page counted ${s.said} files, ${comeB} bytes before it stood`, 'said');
    const asked = new Set(asks.map((a) => a.file));
    const owed = LISTED.filter((f) => !asked.has(f));
    say(RED || (LISTED.length > 0 && owed.length === 0), `${name}: every file of the build's list was asked of the line before the Title (${LISTED.length - owed.length} of ${LISTED.length}${owed.length ? `; not asked: ${owed.join(', ')}` : ''}); ${asks.length - LISTED.length + owed.length - 1} more files were asked that the list does not name`, 'said');
    const fills = s.fills ?? [];
    const moves = fills.filter((f, i) => i === 0 || f.w !== fills[i - 1].w);
    // THE SHARE HELD BACK: under 100 in 100 at every move until the page stood, and never backwards
    const widths = moves.map((m) => Number.parseFloat(m.w));
    const under = widths.length > 1 && widths.every((w) => w > 0 && w < 100);
    const onward = widths.every((w, i) => i === 0 || w >= widths[i - 1]);
    say(under && onward, `${name}: the fill is under 100 in 100 until the page stands and never runs backwards: ${widths.length} shares from ${widths.length ? widths[0] : 'none'}% to ${widths.length ? widths.at(-1) : 'none'}%${under ? '' : '; NOT UNDER 100 AT EACH'}${onward ? '' : '; IT RAN BACKWARDS'}`, 'held');
    // THE LIST'S SCRIPTS A FEW AT A TIME: of those the page itself does not name, how many were on the line at a time
    const brought = asks.filter((a) => LISTED.includes(a.file) && a.file.endsWith('.js') && !OWN.includes(a.file));
    const atOnce = brought.reduce((most, a) => Math.max(most, brought.filter((b) => b.asked <= a.asked && (b.end === null || b.end > a.asked)).length), 0);
    if (NOBRING || RED) console.log(`${NAME}: NOTE  ${name}: of the list's ${brought.length} scripts the page does not name, ${atOnce} were on the line at a time`);
    else say(Number.isFinite(AT_ONCE) && brought.length > 0 && atOnce <= AT_ONCE, `${name}: the list's scripts come a few at a time: of the ${brought.length} the page does not name, ${atOnce} at most were on the line at a time (the page's own word: ${AT_ONCE})`, 'one');
    // A MEASURE: the fill's longest stand between two moves, from the first moment to the step the page stood
    let stand = { ms: 0, at: null };
    moves.forEach((m, i) => { const until = i + 1 < moves.length ? moves[i + 1].t : s.now; if (until - m.t > stand.ms) stand = { ms: until - m.t, at: m.w }; });
    const nearFull = moves.find((m) => Number.parseFloat(m.w) > 99);
    const [cameB, foreseenB] = String(s.beyond ?? '').split('/').map(Number);
    console.log(`${NAME}: NOTE  ${name}: beyond the list came ${cameB} bytes, foreseen by the build ${foreseenB} (${foreseenB > 0 ? ((100 * cameB) / foreseenB).toFixed(1) : 'no'} in 100 of it); the fill stood over 99 in 100 for ${nearFull ? ((s.now - nearFull.t) / 1000).toFixed(2) : '0.00'} s before the page stood`);
    console.log(`${NAME}: NOTE  ${name}: the fill moved ${Math.max(0, moves.length - 1)} times; its longest stand was ${(stand.ms / 1000).toFixed(1)} s at ${stand.at === null ? 'no share' : `${Number.parseFloat(stand.at).toFixed(1)}%`}; the largest file asked: ${asks.reduce((m, a) => (a.bytes > m.bytes ? a : m), { bytes: 0, file: 'none' }).file}, ${asks.reduce((m, a) => Math.max(m, a.bytes), 0)} bytes`);
    row.title = { ms: titleMs, files: served - before, bytes: servedBytes - beforeBytes, said: s.said, whole: s.whole, bootBytes: s.bytes, bootBeyond: s.beyond, atOnce, overNinetyNineMs: nearFull ? s.now - nearFull.t : 0, stand, family: s.family, scale: s.scale, rideWide, track };
    row.fills = fills.map((f) => ({ ms: Math.round(f.t), set: f.w }));
    row.answers = asks.map((a) => ({ file: a.file, bytes: a.bytes, asked: a.asked - from, ms: a.end === null ? null : a.end - from }));
  }
  say(faults.length === 0, `${name}: the page threw nothing${faults.length ? `: ${faults.join(' | ')}` : ''}`, 'threw');
  marks.push(row);
  await context.close();
}
await browser.close(); clearInterval(pumping); server.close();
if (OUT) writeFileSync(join(OUT, 'marks.json'), `${JSON.stringify({ browser: `Chromium ${version}`, drawing, rate: RATE, rtt: RTT, nobring: NOBRING, list: LIST, marks }, null, 1)}\n`);
if (RED) {
  // the control holds only where it fails for the fault itself: in each of the four windows the mark does not
  // stand and a still is one colour, and the page threw nothing (a control that fails by its own fault proves nothing)
  const right = failed.get('stands') === 4 && failed.get('colours') === 4 && !failed.has('threw') && !failed.has('');
  console.log(`${NAME}: ${right ? 'the control failed as it must: without the mark every window is one colour while the files come' : 'THE CONTROL DOES NOT HOLD'} (${bad} FAIL: ${[...failed].map(([k, n]) => `${k || 'another row'} ${n}`).join(', ') || 'none'})`);
  process.exit(right ? 0 : 1);
}
console.log(`${NAME}: ${bad === 0 ? 'PASS' : `${bad} FAIL`}`);
process.exit(bad === 0 ? 0 : 1);
