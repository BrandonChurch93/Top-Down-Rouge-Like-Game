// node tests/page/boot-mark-check.mjs [bytes a second] [red]      (after `npm run build`)
// THE BOOT MARK in a real browser, on the built site (dist/), on a line held to a rate: what
// tests/page/boot-mark.test.ts cannot say under Node. The lead's ruling of Dec 5, 2026, 9:09 PM MT: "on a held
// line a still before the Title stands is not one colour"; the mark "fills as the files come" and is "gone the
// step the Title stands".
//
// The four windows of config/showcase.json, each as its device has it: the family's reference window in pt at
// its px a pt (src/data/ui/rules.json shapes.<family>.pt, px_per_pt), touch where the family is touch. Per window:
//   1. stills while the files come (STILLS_S, seconds after the address): the mark stands, the picture is not
//      one colour, the later still holds more of the fill than the earlier, and the fill's colour is on it;
//   2. the mark is as wide as RIDE is drawn when the Title stands (the page's own `controls()`), and as high
//      as the family's groove at the layout's scale: the page's CSS chose the family the window rule chose;
//   3. at the step the Title stands the mark is gone and the picture is the Title's;
//   5. the game's name stands over the bar from the first still: as wide as the bar, one bar's height over it,
//      painted in the bar's gold; it goes with the mark (point 3);
//   4. the files the page counted before it stood are the count index.html says (`data-files`): the bar ended
//      full and no earlier. A count that moved is said with the figure to type (FAIL: the page's word is stale).
// THE LINE is this command's own: one bucket of bytes a second for every answer, no added latency (megabytes
// of 10^6 bytes). The default is 1.5 MB a second, the line the fault was measured on.
// `red` is the control: the mark is hidden by a style set before the page's own, and the check must then FAIL
// at point 1 (a still of one colour). It ends 0 when it failed as it must.
// With OUT=<folder> the stills are kept there as PNG, with marks.json (what was read of each).
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';

const { launch } = await import('../../tools/browser.mjs');
const { at, config } = await import('../../tools/lib.mjs');
const { decodePng } = await import('../../tools/lib/png.mjs');

const args = process.argv.slice(2);
const RED = args.includes('red');
const NAME = RED ? 'boot-mark-check (red control)' : 'boot-mark-check';
/** The line, in bytes a second: the check's own, no number of the game. */
const RATE = Number(args.find((a) => /^\d+$/.test(a)) ?? 1_500_000);
/** When the stills are taken, in seconds after the address: early, and when about a third of the files of the slowest window have come at the default rate. */
const STILLS_S = (process.env.STILLS_S ?? '2,10').split(',').map(Number);
const OUT = process.env.OUT ?? null;
const dir = at('dist');
if (!existsSync(join(dir, 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
if (OUT) mkdirSync(OUT, { recursive: true });

let bad = 0;
/** The rows that failed, by their short name: the control is judged by WHICH rows fail, not by how many. */
const failed = new Map();
const say = (ok, text, row = '') => { if (!ok) { bad += 1; failed.set(row, (failed.get(row) ?? 0) + 1); } console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const rules = JSON.parse(readFileSync(at('src', 'data', 'ui', 'rules.json'), 'utf8'));
const page0 = readFileSync(join(dir, 'index.html'), 'utf8');
const SAID = Number(/<div id="boot"[^>]* data-files="(\d+)"/.exec(page0)?.[1] ?? Number.NaN);
/** The colour of the fill, as the page's own CSS says it. */
const FILL = /--fill:\s*#([0-9a-f]{6})/i.exec(page0)?.[1] ?? null;
const fillRgb = FILL ? [0, 2, 4].map((i) => Number.parseInt(FILL.slice(i, i + 2), 16)) : null;
/** The two ends of the name's gold, as the page's own mark says them (the stops of its gradient). */
const GOLD = [...page0.matchAll(/<stop\b[^>]*stop-color="#([0-9a-f]{6})"/gi)].map((m) => m[1]);
const goldRgb = GOLD.length === 2 ? GOLD.map((h) => [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16))) : null;

// The line: one bucket for every answer. Each 5 ms the bucket gains RATE * dt bytes and hands them out in slices, one answer after another.
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
const active = []; let budget = 0; let last = Date.now(); let turn = 0; let served = 0; let servedBytes = 0;
const pump = () => {
  const now = Date.now(); budget = Math.min(budget + (RATE * (now - last)) / 1000, RATE * 0.05); last = now;
  while (budget >= 1 && active.length > 0) {
    turn %= active.length; const a = active[turn];
    const n = Math.min(8192, a.buf.length - a.off, Math.floor(budget));
    a.res.write(a.buf.subarray(a.off, a.off + n)); a.off += n; budget -= n;
    if (a.off >= a.buf.length) { a.res.end(); active.splice(turn, 1); } else turn += 1;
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
  active.push({ res, buf, off: 0 });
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
console.log(`${NAME}: the browser: Chromium ${version}, ${drawing}; the line: ${RATE} bytes a second; the page says ${SAID} files; stills at ${STILLS_S.join(' and ')} s`);
const marks = [];
const windows = config().windows;
for (const name of ['wide', 'ipad', 'phoneUpright', 'phoneSideways']) {
  const win = windows[name];
  const family = Object.keys(rules.shapes).find((f) => rules.shapes[f].pt[0] * rules.shapes[f].px_per_pt === win.width && rules.shapes[f].pt[1] * rules.shapes[f].px_per_pt === win.height);
  if (!family) { say(false, `${name}: no family of rules.json has a reference window of ${win.width} by ${win.height} px`); continue; }
  const shape = rules.shapes[family];
  const context = await browser.newContext({ viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch });
  const page = await context.newPage();
  const faults = []; page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  const before = served; const beforeBytes = servedBytes;
  const from = Date.now();
  await page.goto(url, { waitUntil: 'commit' });
  const stoodP = page.evaluate(async () => {
    for (let i = 0; i < 4800 && !(window.game && window.game.controls); i++) await new Promise((d) => setTimeout(d, 25));
    try { await window.showcase?.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
    const ride = window.game.controls().find((k) => k.id === 'menu.title.ride') ?? null;
    return { screen: window.game.screen(), family: window.game.layout().family, scale: window.game.layout().scale, ride, mark: document.getElementById('boot') !== null, said: document.documentElement.dataset.bootFiles ?? null, dpr: window.devicePixelRatio };
  });
  let stood = null; void stoodP.then((s) => { stood = s; }, (e) => { stood = { fault: String(e) }; });
  const row = { window: name, family, stills: [] };
  for (const sec of STILLS_S) {
    const wait = from + sec * 1000 - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
    if (stood !== null) { say(false, `${name}: the page stood before the still at ${sec} s: the line is too fast for this check (give a slower rate)`); break; }
    const seen = await page.evaluate(() => {
      const mark = document.getElementById('boot');
      const track = mark?.querySelector(':scope > div') ?? null; const fill = track?.firstElementChild ?? null;
      const name = mark?.querySelector(':scope > svg') ?? null;
      const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
      return { mark: mark !== null && getComputedStyle(mark).display !== 'none', track: box(track), fill: box(fill), name: box(name), set: fill?.style.width ?? null };
    }).catch(() => null);
    const png = await page.screenshot();
    const got = read(png, seen?.name ?? null, shape.px_per_pt);
    if (OUT) writeFileSync(join(OUT, `${name}-${sec}s.png`), png);
    row.stills.push({ sec, ...got, seen });
  }
  const [early, late] = [row.stills[0], row.stills.at(-1)];
  if (early && late) {
    say(row.stills.every((s) => s.seen?.mark === true), `${name}: the mark stands while the files come (${row.stills.map((s) => `${s.sec} s: ${s.seen?.mark === true ? 'stands' : 'not there'}`).join('; ')})`, 'stands');
    say(row.stills.every((s) => s.colours > 1), `${name}: no still is one colour (${row.stills.map((s) => `${s.sec} s: ${s.colours >= 64 ? '64 or more' : s.colours} colours`).join('; ')})`, 'colours');
    say(late.fill > 0 && late.fill > early.fill, `${name}: the fill grows as the files come: ${early.fill} px of #${FILL} at ${early.sec} s, ${late.fill} px at ${late.sec} s (the fill's width as set: ${early.seen?.set || 'none'}, then ${late.seen?.set || 'none'})`, 'fill');
  }
  if (early && late) {
    // THE NAME OVER THE BAR (the lead's ruling of Dec 6, 2026, 12:49 AM MT): it stands in the first still, as wide as
    // the bar and over it by one bar's height, and its gold is painted (the top of the ramp is on the picture)
    const close = (a, b) => Math.abs(a - b) <= 0.5;
    const stands = row.stills.every((st) => { const n = st.seen?.name; const t = st.seen?.track; return n && t && n.height > t.height && close(n.width, t.width) && close(n.x, t.x) && close(n.y + n.height + t.height, t.y); });
    const n = early.seen?.name; const t = early.seen?.track;
    say(stands, `${name}: the game's name stands over the bar from the first still: ${n ? `${n.width.toFixed(2)} by ${n.height.toFixed(2)} px` : 'none'} over a bar of ${t ? `${t.width.toFixed(2)} by ${t.height.toFixed(2)} px` : 'none'}, ${n && t ? (t.y - n.y - n.height).toFixed(2) : 'no'} px between`, 'name');
    say(row.stills.every((st) => st.gold > 0), `${name}: the name is painted in the bar's gold (${row.stills.map((st) => `${st.sec} s: ${st.gold} px between #${GOLD?.[0]} and #${GOLD?.[1]} in the name's box`).join('; ')})`, 'name');
  }
  const s = await stoodP;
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
    say(Number(s.said) === SAID, `${name}: the page counted ${s.said} files before it stood and index.html says ${SAID}${Number(s.said) === SAID ? '' : ': the page\'s word is stale, type data-files="' + s.said + '" where every window counts the same'}`, 'said');
    row.title = { ms: titleMs, files: served - before, bytes: servedBytes - beforeBytes, said: s.said, family: s.family, scale: s.scale, rideWide, track };
  }
  say(faults.length === 0, `${name}: the page threw nothing${faults.length ? `: ${faults.join(' | ')}` : ''}`, 'threw');
  marks.push(row);
  await context.close();
}
await browser.close(); clearInterval(pumping); server.close();
if (OUT) writeFileSync(join(OUT, 'marks.json'), `${JSON.stringify({ browser: `Chromium ${version}`, drawing, rate: RATE, said: SAID, marks }, null, 1)}\n`);
if (RED) {
  // the control holds only where it fails for the fault itself: in each of the four windows the mark does not
  // stand and a still is one colour, and the page threw nothing (a control that fails by its own fault proves nothing)
  const right = failed.get('stands') === 4 && failed.get('colours') === 4 && !failed.has('threw') && !failed.has('');
  console.log(`${NAME}: ${right ? 'the control failed as it must: without the mark every window is one colour while the files come' : 'THE CONTROL DOES NOT HOLD'} (${bad} FAIL: ${[...failed].map(([k, n]) => `${k || 'another row'} ${n}`).join(', ') || 'none'})`);
  process.exit(right ? 0 : 1);
}
console.log(`${NAME}: ${bad === 0 ? 'PASS' : `${bad} FAIL`}`);
process.exit(bad === 0 ? 0 : 1);
