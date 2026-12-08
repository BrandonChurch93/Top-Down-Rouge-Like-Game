// THE BODIES OF A CLOSER CUT, EACH ALONE AT THE SIZE THE GAME DRAWS IT AT A RIDE'S START, in the judged windows:
// the stills of one side of the sheet "today beside the closer cut" (the lead's order of Dec 7, 2026, 9:35 PM MT:
// "ONE sheet of the eight bodies today beside the closer cut in the four windows at true size").
//   node src/world/sheets/dev/closer-eight-still.mjs --side before --parts body-la1-ogre-knight,body-la1-camp-looter
//        [--windows wide,ipad,phoneUpright,phoneSideways] [--seed 20261202] [--out out/work/sheets/closer-eight]
// ONE RUN DRAWS ONE TREE: the packs are made of this tree's assets-src/ by the game's own packer, with this
// tree's pipeline/art/held.json (a part whose row stands in `closer_waits` is cut at the pack's own size, a part
// whose row has left at its closer cut), into <out>/<side>/pack/ as PNG, and nowhere else. `--side` is only the
// folder's name; the record says what each part's cut was (the pack's own `parts[part].pxPerL` and `closer`).
// Each body is laid by the game's own painter on the bodies' dev page (src/world/bodies/dev/, the bodies
// builder's, read and not written: `load` of another folder of packs, `startRun`, `rideTo(0)`, `strip`), alone on
// the page's flat ground, at the pixels a L of the rules' camera at the first tick of a ride in that window (the
// start of the view, where the closer cut is seen), one pixel of the still a pixel of the window, nothing enlarged.
// Two moments a body: standing (its idle's first tick) and walking (the middle of its walk's first key).
// Writes <out>/<side>/<window>-<part>.png and <out>/<side>/STILLS.json. No number of the game is typed here, and
// the page reads no wall clock and no random number.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from '../../bodies/dev/rows.mjs';

const a = args();
const cfg = config();
const SIDE = a.side;
if (typeof SIDE !== 'string' || !/^[a-z]+$/.test(SIDE)) { console.error('closer eight: --side <word> is asked (the folder of this tree\'s stills)'); process.exit(1); }
if (typeof a.parts !== 'string') { console.error('closer eight: --parts <part,part> is asked'); process.exit(1); }
const PARTS = a.parts.split(',');
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
for (const n of WINDOWS) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`closer eight: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed;
if (!Number.isInteger(seed)) { console.error('closer eight: --seed <whole number> is asked (config/showcase.json names none)'); process.exit(1); }
const OUT = `${typeof a.out === 'string' ? a.out : 'out/work/sheets/closer-eight'}/${SIDE}`;
const PAGE = '/src/world/bodies/dev/index.html';
/** The ground of the strips: the bodies' page's own flat colour (src/world/bodies/dev/still.mjs, GROUND). A level of a picture, none of the game. */
const GROUND = 0x626e24;

mkdirSync(at(OUT), { recursive: true });
const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', `${OUT}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
if (packed.status !== 0) { process.stderr.write(packed.stdout + packed.stderr); process.exit(1); }
const waits = (JSON.parse(readFileSync(at('pipeline/art/held.json'), 'utf8')).closer_waits ?? []).map((r) => r.part);
const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--untracked-files=no'], { cwd: ROOT, encoding: 'utf8' }).stdout.split('\n').filter((l) => l !== '').map((l) => l.slice(3));

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] },
  cacheDir: at(`${OUT}/.vite`),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const stills = [];
try {
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const row = pageRowOf(name);
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    const outside = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the bodies page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const loaded = await page.evaluate((b) => window.bodiesDev.load(b), `/${OUT}/pack/`);
    const cam = await page.evaluate(([r, s]) => { window.bodiesDev.startRun(r, s, false, null, null); return window.bodiesDev.rideTo(0); }, [row, seed]);
    const all = await page.evaluate(() => window.bodiesDev.bodies);
    const win = { widthPx: width, heightPx: height, capRow: row };
    for (const part of PARTS) {
      const b = all.find((x) => x.part === part);
      if (!b) { failed = true; console.error(`closer eight: ${name}: "${part}" is no painted body of the bodies' page`); continue; }
      const walk = b.clips.moveStarts.length > 1 ? b.clips.moveStarts[1] / 2 : b.clips.move / 2;
      const moments = [{ idle: 0 }, { walk }];
      const st = await page.evaluate(([m, px, g, p, w]) => window.bodiesDev.strip(m, px, 1, g, 1, p, false, w), [moments, cam.pxPerL, GROUND, part, win]);
      if (st.frames.length < moments.length) { failed = true; console.error(`closer eight: ${name}: ${part}: the painter laid ${st.frames.length} keys for ${moments.length} moments (${st.frames.join(', ')})`); }
      const file = `${OUT}/${name}-${part}.png`;
      const bytes = pngBytes(st.url);
      writeFileSync(at(file), bytes);
      stills.push({ file, window: name, width: st.width, height: st.height, windowWidthPx: width, windowHeightPx: height, capRow: row, part, body: b.id, drawnL: b.drawnL, moments, frames: st.frames, pxPerL: cam.pxPerL, basePxPerL: cam.basePxPerL, zoom: cam.zoom, tick: cam.tick, ground: GROUND, sha256: createHash('sha256').update(bytes).digest('hex') });
    }
    console.log(`closer eight: ${SIDE}: ${name}: ${PARTS.length} bodies at ${cam.pxPerL.toFixed(2)} px a L (the window's own ${cam.basePxPerL.toFixed(2)}, the rules' zoom ${cam.zoom}) at tick ${cam.tick}; packs entered ${loaded.entered.join(', ')}; requests to another site: ${outside.length}`);
    if (errors.length) { failed = true; console.error(`closer eight: errors of the page at ${name}: ${errors.join(' | ')}`); }
    if (outside.length) failed = true;
    await context.close();
  }
  const packs = {};
  for (const part of PARTS) {
    const folder = JSON.parse(readFileSync(at(`assets-src/${part}/part.json`), 'utf8')).pack;
    packs[folder] ??= JSON.parse(readFileSync(at(`${OUT}/pack/${folder}/pack.json`), 'utf8'));
  }
  const cuts = Object.fromEntries(PARTS.map((part) => {
    const json = Object.values(packs).find((p) => p.parts[part]);
    const group = json?.groups?.[part];
    return [part, { pxPerL: json?.parts[part].pxPerL ?? null, closer: json?.parts[part].closer ?? null, waits: waits.includes(part), memoryBytes: group?.memoryBytes ?? null }];
  }));
  writeFileSync(at(`${OUT}/STILLS.json`), JSON.stringify({ side: SIDE, head, dirty, browser: version, drawing, seed, parts: cuts, stills }, null, 2) + '\n');
  console.log(`closer eight: ${SIDE}: ${stills.length} stills in ${OUT}; ${version}, ${drawing}; the tree ${head}${dirty.length ? `, with ${dirty.length} files moved` : ''}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
