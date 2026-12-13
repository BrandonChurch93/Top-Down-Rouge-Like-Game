// A run that repeats BY AXIS, measured on a page (the lead's ask of Dec 4, 2026, 1:06 AM MT, for the map walls'
// runs: a run repeats along its length and is held at its long sides). One picture made by code, four flat
// fields (its two long sides and its two short sides each of another colour), is packed four times by the real
// packer: with no word, with "repeat": true, "x" and "y". The real loader loads the pack on a page, each frame
// is laid once, larger than its pixels, and axis.py reads the outermost drawn pixels of its four sides from
// the still: a side that repeats carries the far side's colour, a side that is held does not.
//   node src/world/sheets/dev/axis.mjs            the look into out/work/sheets/proof/ (a proof sheet, JPEG of quality 92)
//   --times 6 --out <dir>
//   --glass       a SEE-THROUGH run (the floors' ask of Dec 4, 2026, 2:40 AM MT): the picture's top half is
//                 half see-through paint, its bottom half clear; packed alone with no word, "x" and "y" in a
//                 part whose alpha is "asis" (the pack refuses true on a see-through frame). The colours the
//                 sides are held against are the paint over the ground, as the page draws it.
// Exit 0 only when every side of every frame is as its word says and no two of the four stills are equal.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { buildAll, writeAll } from '../../../../pipeline/art/pack.mjs';
import { encodePng } from '../../../../pipeline/art/lib/png.mjs';

const a = args();
// no folder typed: under out/work/ (git leaves it out); the committed proofs are made again only by a typed `--out pipeline/art/proof`
const OUT = typeof a.out === 'string' ? a.out : 'out/work/sheets/proof';
const TIMES = typeof a.times === 'string' ? Number(a.times) : 6;
const WORK = 'out/work/sheets/axis';
const PAGE = '/src/world/sheets/dev/axis.html';
// The test run: a framing of this measure, no size of the game. Four flat fields: the top long side, the bottom
// long side, and each in another colour at the right short side, so that every side has a far side unlike it.
const RUN_W = 96, RUN_H = 24, RUN_L = 12;
const GLASS = Boolean(a.glass);
const PAINT = { topLeft: [208, 56, 40], topRight: [216, 196, 48], bottomLeft: [40, 72, 208], bottomRight: [48, 200, 208] };
// the alpha of each field: whole for the opaque run; for the see-through run half above and clear below
const ALPHA = GLASS ? { topLeft: 128, topRight: 128, bottomLeft: 0, bottomRight: 0 } : { topLeft: 255, topRight: 255, bottomLeft: 255, bottomRight: 255 };
const GROUND = 0x404040, GAP = 24;
const GROUND_RGB = [(GROUND >> 16) & 255, (GROUND >> 8) & 255, GROUND & 255];
// what the page draws of a field: its paint over the ground by its alpha
const FIELDS = Object.fromEntries(Object.entries(PAINT).map(([k, c]) => [k, c.map((v, i) => Math.round((v * ALPHA[k] + GROUND_RGB[i] * (255 - ALPHA[k])) / 255))]));
const WORDS = GLASS ? [['plain', undefined], ['along-x', 'x'], ['along-y', 'y']] : [['plain', undefined], ['both', true], ['along-x', 'x'], ['along-y', 'y']];

// 1. the part, made by code: the picture at the pack's own pixels (one source pixel a packed pixel)
const img = { width: RUN_W, height: RUN_H, data: new Uint8Array(RUN_W * RUN_H * 4) };
for (let y = 0; y < RUN_H; y++) for (let x = 0; x < RUN_W; x++) {
  const k = `${y < RUN_H / 2 ? 'top' : 'bottom'}${x < RUN_W / 2 ? 'Left' : 'Right'}`;
  img.data.set([...PAINT[k], ALPHA[k]], (y * RUN_W + x) * 4);
}
rmSync(at(WORK), { recursive: true, force: true });
mkdirSync(at(`${WORK}/src/axis-run`), { recursive: true });
writeFileSync(at(`${WORK}/src/axis-run/run.png`), encodePng(img));
writeFileSync(at(`${WORK}/src/axis-run/part.json`), JSON.stringify({
  part: 'axis-run', pack: 'axis', made: 'code', ...(GLASS ? { alpha: 'asis' } : {}),
  // few pixels a L: under every window's own, so the pack lays the picture pixel for pixel (it never scales up)
  size: { px: RUN_W, L: RUN_L, pick: 'a test run kept at its own pixels: a framing of this measure (src/world/sheets/dev/axis.mjs), no size of the game' },
  frames: WORDS.map(([name, word]) => ({ name, file: 'run.png', alone: true, ...(GLASS ? {} : { opaque: true }), ...(word === undefined ? {} : { repeat: word }) })),
}, null, 2));
const built = buildAll({ src: at(`${WORK}/src`), format: 'webp' });
if (built.faults.length) { console.error(`axis: the pack was not made: ${built.faults.join(' | ')}`); process.exit(1); }
writeAll(at(`${WORK}/assets`), built.packs);
const json = built.packs.get('axis').json;
const said = WORDS.map(([name]) => { const f = json.frames[`axis-run/${name}`]; const s = json.sheets[f.sheet]; return { frame: `axis-run/${name}`, sheet: s.file, width: s.width, height: s.height, repeat: s.repeat ?? null, sha256: s.sha256 }; });
console.log(`axis: the pack: ${said.map((s) => `${s.frame} on ${s.sheet} ${s.width}x${s.height}, repeat ${JSON.stringify(s.repeat)}`).join('; ')}`);
if (new Set(said.map((s) => s.sha256)).size !== 1) { console.error('axis: the sheets are not one picture: the word moved a byte'); process.exit(1); }
if (said.some((s) => s.width !== RUN_W || s.height !== RUN_H)) { console.error(`axis: a sheet is not the whole picture of ${RUN_W} by ${RUN_H} px: a side was trimmed`); process.exit(1); }

// 2. the page: the real loader, each frame laid once
const git = (...c) => spawnSync('git', c, { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error', appType: 'mpa',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/sheets/dev/axis.html'] },
  cacheDir: at('out/work/sheets/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [], errors = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.sheetsAxis), null, { timeout: 60000 }).catch(() => { throw new Error(`the page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  const shot = await page.evaluate(([p, b, f, t, g, c]) => window.sheetsAxis.draw(p, b, f, t, g, c), ['axis', `/${WORK}/assets/`, said.map((s) => s.frame), TIMES, GAP, GROUND]);
  const bytes = pngBytes(shot.url);
  const still = `${WORK}/still-${shot.width}x${shot.height}.png`;
  writeFileSync(at(still), bytes);
  const facts = {
    made: `node src/world/sheets/dev/axis.mjs${GLASS ? ' --glass' : ''}${typeof a.times === 'string' ? ` --times ${TIMES}` : ''}`, head: git('rev-parse', 'HEAD'),
    browser: version, drawing, times: TIMES, ground: GROUND, fields: FIELDS, paint: PAINT, alpha: ALPHA, glass: GLASS, run: { width: RUN_W, height: RUN_H },
    pack: said, laid: shot.laid, still: { width: shot.width, height: shot.height, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), kept: false },
    outside: outside.length, errors,
  };
  const record = `${OUT}/repeat-by-axis${GLASS ? '-see-through' : ''}.json`;
  writeFileSync(at(record), JSON.stringify(facts, null, 2) + '\n');
  if (errors.length || outside.length) { failed = true; console.error(`axis: FAULT ${errors.join(' | ')}; ${outside.length} asked outside`); }
  await context.close();
  if (!failed) {
    const sheet = spawnSync('python3', [at('src/world/sheets/dev/axis.py'), at(still), at(OUT), at(record)], { encoding: 'utf8' });
    process.stdout.write(sheet.stdout);
    if (sheet.status !== 0) { failed = true; process.stderr.write(sheet.stderr); }
  }
} catch (e) {
  failed = true;
  console.error(`axis: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
