// The stills of ONE SHEET OF THE ADDED KEY (the lead's line of Dec 6, 2026, 10:30 PM MT: "the bodys own key added over
// itself in the hits colour, to keep the darkest lines: ONE SHEET FIRST, yes: a dark body and a pale body, Flashing on and
// reduced, beside the flat shape of today, at true size; nothing wired").
// NOTHING OF THE GAME IS BUILT OR CHANGED BY IT: the way is a lever of the bodies' dev page (dev.ts, outlineStill, `hit.added`).
//   node src/world/bodies/dev/added-hit-still.mjs --seed <seed> --out out/work/bodies/<folder> [--windows wide,phoneUpright]
//        [--land body-la1-] [--leave <part>,<part>] [--adds 1,2,4]
// THE TWO BODIES ARE FOUND BY A MEASURE, not named: every regular body of the land the page holds (the bodies' list and
// the further pictures, the tougher forms; `--leave`: the parts left out, the sheet says which and why) is laid alone on
// flat black and on flat white with no contact shadow and no hit; assets-src/body-common/added-hit-proof.py pick reads
// the mean lightness (CIE L*) of each body's own pixels in the first window and names the darkest and the palest.
// EACH OF THE TWO, alone, living, at tick 0, by its own painter, its item carrying the flag of a hit (FLAG.flash), on the
// darkest place of the window's still of land 1's painted floor (cut by warm-hit-proof.py floors): `none` (the word off),
// then under the word on and under the word reduced: the flat shape plain as the game lays it today; the flat shape in the
// hit's ruled colour (DEAD_FUSE.warmWhite of src/world/effects/deadfuse.ts, the lead's ruling of 10:02 PM MT; read by its
// name, not typed, not wired); and the body's own key in that colour added over itself once, twice, four times (`--adds`).
// Writes <out>/<body>-<window>-<ground>-<how>.png, <out>/RANK.json, <out>/PICK.json and <out>/STILLS.json. No size is typed.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const need = (name) => { if (typeof a[name] !== 'string') { console.error(`bodies added hit: --${name} is asked`); process.exit(1); } return a[name]; };
const seed = Number(need('seed'));
const OUT = need('out');
if (!OUT.startsWith('out/')) { console.error('bodies added hit: --out is under out/ alone'); process.exit(1); }
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const LAND = typeof a.land === 'string' ? a.land : 'body-la1-';
const LEAVE = typeof a.leave === 'string' ? a.leave.split(',') : [];
const ADDS = (typeof a.adds === 'string' ? a.adds.split(',') : ['1', '2', '4']).map(Number);
const PACK = 'out/work/bodies/pack';
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', PACK, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const stills = [];
let colours = null, bodies = null, capped = null, ruled = null, rank = null;
const left = [];
const FLOOR = 'darkest';
try {
  rmSync(at(OUT), { recursive: true, force: true });
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    if (!cfg.windows[name]) throw new Error(`"${name}" is no window of the game`);
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/bodies/dev/index.html`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate(() => window.bodiesDev.load());
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    // the colours, by their names
    const read = await page.evaluate(async () => {
      const fuse = await import('/src/world/effects/deadfuse.ts');
      return { ...window.bodiesDev.hitColours(), deadFuse: fuse.DEAD_FUSE.warmWhite };
    });
    capped = read.capped;
    ruled = read.deadFuse;
    colours = [
      { name: 'plain', rgb: read.plain, key: 'the shape as the painters lay it today (src/world/bodies/regular.ts, WHITE; plan.ts, HIT_SHAPE_RGB)' },
      { name: 'ruled', rgb: read.deadFuse, key: 'DEAD_FUSE.warmWhite (src/world/effects/deadfuse.ts), the hit\'s colour by the lead\'s ruling of Dec 6, 2026, 10:02 PM MT; not wired' },
    ];
    const still = (b, under, parts, hit) => page.evaluate(([bo, p, fl, w, pa, h]) => window.bodiesDev.outlineStill(bo, p, fl, w, 'pair', pa, 'built', h), [[{ look: b.look, form: b.form, x: 0, y: 0, flash: true }], cam.pxPerL, under, win, parts, hit]);
    const keep = (b, ground, how, s, more) => {
      const file = `${OUT}/${b.name}-${name}-${ground}-${how}.png`;
      if (!s.url.startsWith('data:image/png')) throw new Error(`${file}: the page gave no PNG (${s.width}x${s.height}; the page said: ${errors.join(' | ')})`);
      writeFileSync(at(file), pngBytes(s.url));
      stills.push({ file, body: b.name, look: b.look, form: b.form, window: name, ground, how, pxPerL: cam.pxPerL, zoom: cam.zoom, width: s.width, height: s.height, place: s.place, hitLays: s.hitLays, ...more });
    };
    // THE TWO BODIES, by a measure in the first window: every regular of the land, alone on flat black and flat white
    if (bodies === null) {
      const small = await page.evaluate(() => window.bodiesDev.bodies.filter((b) => !b.elite).map((b) => ({ look: b.part, form: 'regular' })));
      const further = await page.evaluate(() => window.bodiesDev.further.filter((f) => f.form === 'regular').map((f) => ({ look: f.part, form: f.form })));
      const all = [...small, ...further].filter((b) => b.look.startsWith(LAND));
      for (const miss of LEAVE.filter((l) => !all.some((b) => b.look === l))) throw new Error(`--leave names "${miss}", no regular body of "${LAND}" on the page`);
      rank = [];
      for (const b of all) {
        if (LEAVE.includes(b.look)) { left.push({ look: b.look, why: 'left out by --leave' }); continue; }
        const two = {};
        try {
          for (const ground of ['black', 'white']) {
            const s = await still(b, ground, 'be', { flashing: 'off' });
            if (s.hitLays !== 0) throw new Error(`the word off laid ${s.hitLays} shape(s) of a hit`);
            const file = `${OUT}/rank-${b.look}-${ground}.png`;
            writeFileSync(at(file), pngBytes(s.url));
            two[ground] = file;
          }
        } catch (e) { left.push({ look: b.look, why: String(e.message ?? e).split('\n')[0].slice(0, 200) }); continue; }
        rank.push({ look: b.look, form: b.form, window: name, ...two });
      }
      writeFileSync(at(`${OUT}/RANK.json`), JSON.stringify({ window: name, land: LAND, rank, left }, null, 1) + '\n');
      const picked = spawnSync('python3', [at('assets-src/body-common/added-hit-proof.py'), 'pick', OUT], { cwd: ROOT, encoding: 'utf8' });
      if (picked.status !== 0) throw new Error(`the two bodies were not picked: ${picked.stderr || picked.stdout}`);
      const pick = JSON.parse(readFileSync(at(`${OUT}/PICK.json`), 'utf8'));
      bodies = [{ name: 'dark', look: pick.dark.look, form: pick.dark.form }, { name: 'pale', look: pick.pale.look, form: pick.pale.form }];
    }
    // the measure's two grounds: the body's own pixels, no shadow, no hit's shape
    const flat = {};
    for (const b of bodies) for (const ground of ['black', 'white']) {
      const s = await still(b, ground, 'be', { flashing: 'off' });
      if (s.hitLays !== 0) throw new Error(`${b.look}: the word off laid ${s.hitLays} shape(s) of a hit`);
      keep(b, ground, 'none', s, {});
      flat[b.name] = s;
    }
    // the floor, cut wide enough for the widest still of this window
    const side = Math.max(...Object.values(flat).map((s) => Math.max(s.width, s.height)));
    const cut = spawnSync('python3', [at('assets-src/body-common/warm-hit-proof.py'), 'floors', name, String(side), String(cam.pxPerL), OUT], { cwd: ROOT, encoding: 'utf8' });
    if (cut.status !== 0) throw new Error(`the floors of ${name} were not cut: ${cut.stderr || cut.stdout}`);
    const f = JSON.parse(readFileSync(at(`${OUT}/floors-${name}.json`), 'utf8'))[FLOOR];
    const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
    for (const b of bodies) {
      const none = await still(b, under, 'sbe', { flashing: 'off' });
      if (none.hitLays !== 0 || none.addedLays !== 0) throw new Error(`${b.look}: the word off laid ${none.hitLays} shape(s) of a hit, ${none.addedLays} added`);
      keep(b, FLOOR, 'none', none, { floorFile: f.file });
      for (const word of ['on', 'reduced']) {
        for (const c of colours) {
          const s = await still(b, under, 'sbe', c.name === 'plain' ? { flashing: word } : { flashing: word, rgb: c.rgb });
          if (s.hitLays < 1 || s.addedLays !== 0) throw new Error(`${b.look}, ${word}, flat ${c.name}: ${s.hitLays} shape(s) of a hit, ${s.addedLays} added`);
          keep(b, FLOOR, `${word}-flat-${c.name}`, s, { floorFile: f.file, word, way: 'flat', colour: c.name, rgb: c.rgb, adds: 0, addedLays: s.addedLays });
        }
        for (const n of ADDS) {
          const s = await still(b, under, 'sbe', { flashing: word, rgb: ruled, added: n });
          if (s.hitLays < 1 || s.addedLays !== n * s.hitLays) throw new Error(`${b.look}, ${word}, added ${n}: ${s.hitLays} shape(s) of a hit asked, ${s.addedLays} keys added`);
          keep(b, FLOOR, `${word}-added-${n}`, s, { floorFile: f.file, word, way: 'added', colour: 'ruled', rgb: ruled, adds: n, addedLays: s.addedLays });
        }
      }
    }
    console.log(`bodies added hit: ${name}: ${bodies.map((b) => `${b.look} (${b.form})`).join(', ')}; ${cam.pxPerL.toFixed(2)} px a L, zoom ${cam.zoom}; floor of ${side} px`);
    if (errors.length) { failed = true; console.error(`bodies added hit: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/STILLS.json`), JSON.stringify({ browser: version, drawing, seed, tree, dirty: dirty === '' ? [] : dirty.split('\n'), pack: PACK, colours, capped, ruled, adds: ADDS, floor: FLOOR, land: LAND, left, bodies, stills }, null, 1) + '\n');
} catch (e) {
  failed = true;
  console.error(`bodies added hit: ${e.stack ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
