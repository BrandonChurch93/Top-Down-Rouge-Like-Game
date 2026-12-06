// DIST=<built folder> node pipeline/art/dev/files-asked-probe.mjs [window=<name>] [ride=now] [json=<file>] [limit=<ms>]
// A MEASURE, no clause of the game: WHAT THE PLAYED PAGE ASKS OF THE LINE, AND WHEN (the lead's order of Dec 6,
// 2026, 8:52 AM MT for the rev that cuts the build's scripts: "MEASURE before and after: the count and the bytes
// of files asked before the Title stands and between RIDE and the level's first step").
// A built site is served as the play copy's host serves it by its word to the browser's store (MEASURED by the
// lead on the play copy, 7:54 AM: pictures and scripts `max-age=14400`, a list one hour, the page `no-store`),
// each file whole and at once (no line held to a rate: this measure counts, it times nothing). The page is opened
// in one window as a player opens it, and three stretches are counted apart:
//   title   from the page's address to the step the Title stands (`window.showcase.ready`, the screen `title`);
//   quiet   from there until the line has been asked nothing for the probe's own quiet time (what the Title
//           brings ahead while the player reads it); with `ride=now` this stretch is skipped;
//   ride    from the press of RIDE (`window.game.pressControl`, the page's own door) to the first step the
//           level plays: the first reading where the Title's screen has gone, no press waits for its land
//           (`window.game.taken()` is null), a ride is begun (`state()`), and the door to the painted world
//           says the land has come and stands (`world()`: not `entering`, `painted`);
//   play    from there until the line is quiet again (what the level brings after its first step).
// For each: the files asked, their bytes as they lie in the build, and their bytes as gzip of this machine packs
// the scripts and lists (the host sends those compressed: a figure NEAR the host's, STATED, not the host's own);
// then the same by kind, and the files asked twice. No time of the game is typed here: the quiet time and the
// wait's limits are the probe's own.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

const { launch } = await import('../../../tools/browser.mjs');
const { config } = await import('../../../tools/lib.mjs');

const args = process.argv.slice(2);
const NAME = 'files-asked-probe';
const WINDOW = args.find((a) => /^window=/.test(a))?.slice(7) ?? 'wide';
const NOW = args.includes('ride=now');
const JSON_OUT = args.find((a) => /^json=/.test(a))?.slice(5) ?? null;
/** The probe's own: the line is "quiet" when nothing was asked for so long, and a stretch is given up after so long. */
const QUIET_MS = 3000;
const LIMIT_MS = Number(args.find((a) => /^limit=\d+$/.test(a))?.slice(6) ?? 180_000);
if (!process.env.DIST) { console.log(`${NAME}: name the built folder: DIST=<folder>`); process.exit(1); }
const dir = normalize(resolve(process.cwd(), process.env.DIST));
if (!existsSync(join(dir, 'index.html'))) { console.log(`${NAME}: no built site in ${dir}`); process.exit(1); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
/** The host's word to the browser's store, by the file's ending. */
const keep = (ext) => (ext === '.html' ? 'no-store' : ext === '.json' || ext === '.webmanifest' ? 'max-age=3600' : 'max-age=14400');
const packed = new Map();
/** The bytes on the line: scripts, lists and the page compressed, every other file as it lies. */
const onLine = (file, ext, buf) => {
  if (!['.js', '.json', '.html', '.css', '.svg', '.webmanifest'].includes(ext)) return buf.length;
  if (!packed.has(file)) packed.set(file, gzipSync(buf).length);
  return packed.get(file);
};
/** Every answer: the file, its kind, its bytes in the build and on the line, the ms it was asked at. */
let answers = [];
let lastAsk = Date.now();
const kindOf = (rel, ext) => (ext === '.js' ? (/^assets\/layouts-/.test(rel) || /_(computer|ipad|phone|phone_upright|phone_sideways|tv)(_t\d+)?-[\w-]{8}\.js$/.test(rel) ? 'layout script' : 'script') : ext === '.json' ? 'list' : ['.webp', '.png', '.svg'].includes(ext) ? 'picture' : ['.mp3', '.ogg', '.wav'].includes(ext) ? 'sound' : ['.ttf', '.woff2'].includes(ext) ? 'font' : ext === '.html' ? 'page' : 'other');
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = normalize(join(dir, path));
  if (!file.startsWith(dir + sep) && file !== dir) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end('not found'); answers.push({ file: path, kind: 'missing', bytes: 0, line: 0, at: Date.now() }); return; }
  const buf = readFileSync(file);
  const ext = extname(file);
  const rel = file.slice(dir.length + 1).split(sep).join('/');
  lastAsk = Date.now();
  answers.push({ file: rel, kind: kindOf(rel, ext), bytes: buf.length, line: onLine(rel, ext, buf), at: lastAsk });
  res.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream', 'cache-control': keep(ext), 'content-length': buf.length });
  res.end(buf);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`;

const win = config().windows[WINDOW];
if (!win) { console.log(`${NAME}: no window ${WINDOW} in the config`); process.exit(1); }
const rules = JSON.parse(readFileSync(new URL('../../../src/data/ui/rules.json', import.meta.url), 'utf8'));
const family = Object.keys(rules.shapes).find((f) => rules.shapes[f].pt[0] * rules.shapes[f].px_per_pt === win.width && rules.shapes[f].pt[1] * rules.shapes[f].px_per_pt === win.height);
if (!family) { console.log(`${NAME}: no family of rules.json has a reference window of ${win.width} by ${win.height} px`); process.exit(1); }
const shape = rules.shapes[family];

const { browser, version, drawing } = await launch({});
console.log(`${NAME}: the browser: Chromium ${version}, ${drawing}; the window ${WINDOW} (${win.width} by ${win.height} px, the family ${family}); the built site ${dir}`);
const context = await browser.newContext({ viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch });
const page = await context.newPage();
const faults = []; page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 300)));

const stretches = [];
/** Close a stretch: what was asked since the last close. */
const close = (name, ms) => {
  const rows = answers; answers = [];
  const sum = (list, key) => list.reduce((n, r) => n + r[key], 0);
  const kinds = {};
  for (const r of rows) { const k = (kinds[r.kind] ??= { files: 0, bytes: 0, line: 0 }); k.files += 1; k.bytes += r.bytes; k.line += r.line; }
  const seen = new Map(); for (const r of rows) seen.set(r.file, (seen.get(r.file) ?? 0) + 1);
  const twice = [...seen].filter(([, n]) => n > 1).map(([f, n]) => `${f} x${n}`);
  const largest = rows.reduce((a, r) => (a === null || r.bytes > a.bytes ? r : a), null);
  const row = { name, ms, files: rows.length, bytes: sum(rows, 'bytes'), line: sum(rows, 'line'), kinds, twice, largest: largest && { file: largest.file, bytes: largest.bytes }, rows };
  stretches.push(row);
  console.log(`${NAME}: ${name}: ${row.files} files, ${row.bytes} bytes in the build, ${row.line} bytes with scripts and lists compressed; ${ms} ms on this machine (no line's time)`);
  for (const [k, v] of Object.entries(kinds).sort((a, b) => b[1].bytes - a[1].bytes)) console.log(`${NAME}:     ${k}: ${v.files} files, ${v.bytes} bytes, ${v.line} compressed`);
  if (largest) console.log(`${NAME}:     the largest: ${largest.file}, ${largest.bytes} bytes`);
  if (twice.length > 0) console.log(`${NAME}:     asked more than once (${twice.length}): ${twice.slice(0, 6).join(', ')}${twice.length > 6 ? ' ...' : ''}`);
  return row;
};
const quiet = async () => { const from = Date.now(); while (Date.now() - lastAsk < QUIET_MS && Date.now() - from < LIMIT_MS) await new Promise((d) => setTimeout(d, 100)); };

let bad = 0;
let t = Date.now();
await page.goto(url, { waitUntil: 'commit' });
const stood = await page.evaluate(async (limit) => {
  const from = performance.now();
  while (!(window.game && window.game.controls) && performance.now() - from < limit) await new Promise((d) => setTimeout(d, 25));
  try { await window.showcase?.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
  return { screen: window.game?.screen?.().id ?? null, ride: window.game?.controls?.().some((k) => k.id === 'menu.title.ride') ?? false };
}, LIMIT_MS);
close('to the Title', Date.now() - t);
if (stood.fault || stood.screen !== 'title' || !stood.ride) { bad += 1; console.log(`${NAME}: FAIL  the Title did not stand: ${JSON.stringify(stood)}`); }
if (bad === 0 && !NOW) { t = Date.now(); await quiet(); close('the Title standing, until the line is quiet', Date.now() - t - QUIET_MS); }
if (bad === 0) {
  t = Date.now();
  const rode = await page.evaluate(async (limit) => {
    const from = performance.now();
    window.game.pressControl('menu.title.ride');
    const seen = [];
    while (performance.now() - from < limit) {
      const g = window.game;
      const w = g.world();
      const now = `${g.screen().id}${g.taken() === null ? '' : ' (the press waits)'}${g.state() === null ? ' (no ride yet)' : ''}${w.entering ? ' (the land comes)' : ''}${w.painted ? '' : ' (not painted)'}`;
      if (seen[seen.length - 1] !== now) seen.push(now);
      if (g.screen().id !== 'title' && g.taken() === null && g.state() !== null && !w.entering && w.painted) return { seen, ms: performance.now() - from };
      await new Promise((d) => setTimeout(d, 25));
    }
    return { seen, ms: null };
  }, LIMIT_MS);
  close(`from RIDE to the level's first step (what the page said on the way: ${rode.seen.join('; ')})`, Date.now() - t);
  if (rode.ms === null) { bad += 1; console.log(`${NAME}: FAIL  the level did not begin within the probe's limit; the screens passed: ${rode.seen.join(', ')}`); }
  t = Date.now(); await quiet(); close('the level playing, until the line is quiet', Date.now() - t - QUIET_MS);
}
if (faults.length > 0) { bad += 1; console.log(`${NAME}: FAIL  the page's own faults (${faults.length}): ${faults.slice(0, 3).join(' | ')}`); }
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify({ window: WINDOW, family, browser: version, stretches }, null, 1));
await browser.close();
server.close();
console.log(`${NAME}: ${bad === 0 ? 'MEASURED' : 'FAULT'}`);
process.exit(bad === 0 ? 0 : 1);
