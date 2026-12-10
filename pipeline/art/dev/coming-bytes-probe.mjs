// node pipeline/art/dev/coming-bytes-probe.mjs [bytes a second] [ride=<in 100>] [nostore] [level=<id>]
// A MEASURE, no clause of the game: THE DOOR'S BYTES IN A REAL BROWSER (the lead's order of Dec 6, 2026, 7:54 AM
// MT: "the loader reports bytes received, and the bar may not read full before the last byte"). What
// tests/world/sheets/coming-bytes.test.ts cannot say under Node: what the browser's own store does with a
// file the door asked for ahead of its load, and whether the bytes the door says have come are ever ahead of
// the line.
// The door alone is built into the machine's memory folder (no file of it lies in the tree) and served with
// the committed packs of public/assets/ on a line held to a rate, the pictures with the play copy's own word
// to the browser's store (MEASURED by the lead on the play copy, 7:54 AM: pictures `max-age=14400` with their
// length, a list compressed and with no length; `nostore` serves every file as a host that keeps nothing).
// The level is warmed as the Title does; RIDE is "pressed" (the level entered) when so many in 100 of the
// warming's bytes have come; `coming(level)` is read each 20 ms of the page's clock (the probe's own reading,
// no line of the game reads a clock) until the enter answers.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';

const { launch } = await import('../../../tools/browser.mjs');
const { at } = await import('../../../tools/lib.mjs');
const { build } = await import('vite');

const args = process.argv.slice(2);
const RATE = Number(args.find((a) => /^\d+$/.test(a)) ?? 1_500_000);
const RIDE = Number(args.find((a) => /^ride=\d+$/.test(a))?.slice(5) ?? 40);
const NOSTORE = args.includes('nostore');
const LEVEL = args.find((a) => /^level=/.test(a))?.slice(6) ?? 'LA1.1';
const NAME = 'coming-bytes-probe';
const WORK = process.env.WORK ?? '/dev/shm/coming-bytes-probe';

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`${NAME}: NOTE  ${text}`);

rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });
await build({
  configFile: false, root: at(), logLevel: 'error', publicDir: false,
  build: { outDir: WORK, emptyOutDir: true, minify: false, lib: { entry: at('pipeline', 'art', 'dev', 'coming-bytes-entry.ts'), formats: ['es'], fileName: 'door' } },
});
const script = ['door.js', 'door.mjs'].find((f) => existsSync(join(WORK, f)));
if (!script) { console.log(`${NAME}: the door was not built into ${WORK}`); process.exit(1); }
writeFileSync(join(WORK, 'index.html'), `<!doctype html><meta charset="utf-8"><title>the door's bytes</title><script type="module" src="./${script}"></script>`);

// The line: one bucket for every answer (as tests/page/boot-mark-check.mjs).
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const active = []; let budget = 0; let last = Date.now(); let turn = 0;
/** Each answer of a picture: the file, its bytes, how many of them went out. */
const pictures = [];
const pump = () => {
  const now = Date.now(); budget = Math.min(budget + (RATE * (now - last)) / 1000, RATE * 0.05); last = now;
  while (budget >= 1 && active.length > 0) {
    turn %= active.length; const a = active[turn];
    const n = Math.min(8192, a.buf.length - a.off, Math.floor(budget));
    a.res.write(a.buf.subarray(a.off, a.off + n)); a.off += n; budget -= n;
    if (a.row) a.row.out = a.off;
    if (a.off >= a.buf.length) { a.res.end(); active.splice(turn, 1); } else turn += 1;
  }
};
const pumping = setInterval(pump, 5);
const PACKS = at('public', 'assets');
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const root = path.startsWith('/assets/') ? PACKS : WORK;
  let file = normalize(join(root, path.startsWith('/assets/') ? path.slice('/assets'.length) : path));
  if (!file.startsWith(root + sep) && file !== root) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
  const buf = readFileSync(file);
  const picture = extname(file) === '.webp';
  const head = { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': NOSTORE ? 'no-store' : picture ? 'max-age=14400' : extname(file) === '.json' ? 'max-age=3600' : 'no-store' };
  // a picture goes with its length, a list without (the play copy sends it compressed and in pieces)
  if (picture) head['content-length'] = buf.length;
  res.on('close', () => { const i = active.findIndex((a) => a.res === res); if (i >= 0) active.splice(i, 1); });
  res.writeHead(200, head);
  const row = picture ? { file: file.slice(PACKS.length + 1).split(sep).join('/'), bytes: buf.length, out: 0 } : null;
  if (row) pictures.push(row);
  active.push({ res, buf, off: 0, row });
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`;
const out = () => pictures.reduce((n, p) => n + p.out, 0);

const { browser, version, drawing } = await launch({});
console.log(`${NAME}: the browser: Chromium ${version}, ${drawing}; the line: ${RATE} bytes a second; the pictures' word to the store: ${NOSTORE ? 'no-store' : 'max-age=14400'}; ${LEVEL}; RIDE at ${RIDE} in 100 of the warming's bytes`);
const context = await browser.newContext();
const page = await context.newPage();
const faults = [];
page.on('pageerror', (e) => faults.push(String(e)));
await page.goto(url);
await page.waitForFunction(() => 'door' in window);
// the shared pack stands before the Title does; then the level is warmed, as the Title does
await page.evaluate(async (level) => {
  const w = window;
  w.said = [];
  await w.door.common();
  w.t0 = performance.now();
  w.read = (what) => { w.said.push({ ms: Math.round(performance.now() - w.t0), what, ...w.door.coming(level) }); };
  w.door.warm(level);
  w.read('warmed');
  w.reading = setInterval(() => w.read(w.entered ? 'entered' : 'warmed'), 20);
}, LEVEL);
const sharedOut = out();
await page.waitForFunction((share) => { const c = window.said[window.said.length - 1]; return c.askedBytes !== null && c.askedBytes > 0 && c.comeBytes * 100 >= c.askedBytes * share; }, RIDE, { timeout: 240_000, polling: 20 });
// RIDE: the level is entered; what the door says in that step is read beside what the line has sent
const atRide = await page.evaluate((level) => {
  const w = window;
  w.read('warmed');
  const before = w.said[w.said.length - 1];
  w.entered = true;
  w.over = false;
  w.stood = null;
  void w.door.enter(level).then((s) => { w.stood = s; w.over = true; w.read('whole'); clearInterval(w.reading); });
  w.read('entered');
  return before;
}, LEVEL);
const outAtRide = out() - sharedOut;
await page.waitForFunction(() => window.over === true, null, { timeout: 240_000, polling: 20 });
const said = await page.evaluate(() => window.said);
const stood = await page.evaluate(() => window.stood);
await browser.close();
clearInterval(pumping);
server.close();

// what the line was asked for
const land = pictures.filter((p) => !p.file.startsWith('common/'));
const once = new Map();
for (const p of land) once.set(p.file, (once.get(p.file) ?? 0) + 1);
const files = [...once.keys()];
const listed = JSON.parse(readFileSync(join(PACKS, land[0]?.file.split('/')[0] ?? 'la1', 'pack.json'), 'utf8')).sheets;
const sizeOf = (file) => listed.find((s) => s.file === file.split('/')[1])?.bytes ?? Number.NaN;
const whole = files.reduce((n, f) => n + sizeOf(f), 0);
const twice = [...once.entries()].filter(([, n]) => n > 1);
const sent = land.reduce((n, p) => n + p.out, 0);

const warm = said.filter((s) => s.what === 'warmed');
const enter = said.filter((s) => s.what !== 'warmed');
const known = enter.filter((s) => s.askedBytes !== null);
const end = said[said.length - 1];
say(faults.length === 0, `the page threw nothing${faults.length ? `: ${faults[0]}` : ''}`);
say(stood === true, `the enter answered true (${stood})`);
say(end.asked > 0 && end.come === end.asked && end.askedBytes === whole && end.comeBytes === whole, `at the enter's end every file has answered (${end.come} of ${end.asked}) and the door's bytes are the bytes the lists name of the ${files.length} pictures the line was asked for: ${end.comeBytes} of ${end.askedBytes} said, ${whole} named`);
const mono = (rows) => rows.every((s, i) => s.comeBytes <= s.askedBytes && Number.isInteger(s.comeBytes) && (i === 0 || (s.comeBytes >= rows[i - 1].comeBytes && s.askedBytes >= rows[i - 1].askedBytes)));
say(mono(warm.filter((s) => s.askedBytes !== null)), `from the warming to RIDE: ${warm.length} readings, none smaller than the one before, none with more come than asked`);
say(mono(known), `from RIDE to the end: ${enter.length} readings, ${enter.length - known.length} of them null (a list yet to answer), the others none smaller than the one before, none with more come than asked`);
say(atRide.comeBytes <= outAtRide, `at RIDE the door said ${atRide.comeBytes} of ${atRide.askedBytes} bytes had come; the line had sent ${outAtRide} bytes of the land's pictures by then: the door is not ahead of the line`);
const early = known.filter((s) => s.comeBytes === s.askedBytes && s.come < s.asked);
const full = known.find((s) => s.comeBytes === s.askedBytes);
note(`every byte had come at ${full?.ms ?? '?'} ms and the last file answered at ${end.ms} ms: ${early.length} readings (${early.length ? early[early.length - 1].ms - early[0].ms : 0} ms) with every byte come and a file yet to answer; the files hold the bar then`);
const first = known[0];
note(`the first reading of the enter with bytes: ${first?.comeBytes} of ${first?.askedBytes} at ${first?.ms} ms (RIDE at ${atRide.ms} ms; before it ${atRide.comeBytes} of ${atRide.askedBytes})`);
let longest = 0; let at0 = 0;
for (let i = 1; i < known.length; i += 1) if (known[i].comeBytes === known[i - 1].comeBytes) { let j = i; while (j < known.length && known[j].comeBytes === known[i - 1].comeBytes) j += 1; const ms = known[Math.min(j, known.length - 1)].ms - known[i - 1].ms; if (ms > longest) { longest = ms; at0 = known[i - 1].comeBytes; } i = j; }
note(`the longest stand of the bytes after RIDE: ${longest} ms at ${at0} of ${whole} (${whole ? Math.round((at0 * 1000) / whole) / 10 : '?'} in 100)`);
note(`the line: ${land.length} answers of ${files.length} pictures of the land, ${sent} bytes sent of ${whole} named; asked for twice: ${twice.length}${twice.length ? ` (${twice.map(([f, n]) => `${f} x${n}`).join(', ')})` : ''}`);
console.log(`${NAME}: ${bad === 0 ? 'PASS' : 'FAIL'}: ${bad} failed`);
process.exit(bad === 0 ? 0 : 1);
