// The stills of A SHEET OF THE HIT'S COLOUR (the lead's ruling of Dec 6, 2026, 8:33 PM MT: game-plan/GAME-PLAN-settings.md
// l.96 says "0.05 s local warm-white hit pulse" and the shape laid today is plain white: "A SHEET FIRST, nothing wired:
// the hit pulse on a regular, an elite and a giant, plain white as today beside two or three warm whites that the palette
// of the game already holds, on the palest and the darkest floor of land 1, computer and upright phone").
// NOTHING OF THE GAME IS BUILT OR CHANGED BY IT: the colour is a lever of the bodies' dev page (dev.ts, outlineStill, `hit`).
// SINCE THE WIRING OF ADDENDUM 047 (kit/addenda/047-a-hits-pulse-is-warm-white.md): the game lays the hit's shape in the
// setting HitFlash_rgb. The column `pulse` is the game's own lay, no lever; `plain` (no tint, the white laid before the
// addendum) and the two other warm whites are the lever's. The dead fuse's own warm white is written beside, not shown.
//   node src/world/bodies/dev/warm-hit-still.mjs --seed <seed> --out out/work/bodies/<folder> [--windows wide,phoneUpright]
// EACH BODY ALONE, living, at tick 0, by its own painter, its item carrying the flag of a hit (FLAG.flash), as the scene
// sets it for the hit's time:
//   on flat black and on flat white, with no contact shadow and the word `off` (no hit's shape laid): a measure reads the
//   body's own opaque pixels from the two;
//   on each floor (the palest and the darkest place of the window's still of land 1's painted floor, cut by
//   assets-src/body-common/warm-hit-proof.py floors, which this script calls when it knows how wide its stills are):
//   `none` (the word off), then under the word on and under the word reduced the hit's shape in each colour.
// THE COLOURS are read by their names and none is typed: `plain` as the painters lay it today; `ringLight` and
// `edgeIvory` the plan's data (veteran_ring_light_rgb, edge_ivory_rgb, through ../plan.ts); `deadFuse` the pick
// DEAD_FUSE.warmWhite of src/world/effects/deadfuse.ts (read, not edited: the one colour of the game's code named for the
// plan's words "warm white").
// Writes <out>/<body>-<window>-<ground>-<how>.png and <out>/STILLS.json. No size is typed: px a L is the window's own camera's.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const need = (name) => { if (typeof a[name] !== 'string') { console.error(`bodies warm hit: --${name} is asked`); process.exit(1); } return a[name]; };
const seed = Number(need('seed'));
const OUT = need('out');
if (!OUT.startsWith('out/')) { console.error('bodies warm hit: --out is under out/ alone'); process.exit(1); }
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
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
let colours = null, bodies = null, capped = null, deadFuse = null;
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
    deadFuse = read.deadFuse;
    colours = [
      { name: 'plain', rgb: read.plain, key: 'no tint, the white the painters laid before addendum 047 (the page\'s lever)' },
      { name: 'pulse', rgb: read.pulse, key: 'HitFlash_rgb, the setting of addendum 047, as the game lays the hit (src/world/bodies/plan.ts, hitPulseRgb; no lever)' },
      { name: 'ringLight', rgb: read.ringLight, key: 'veteran_ring_light_rgb (the plan\'s data)' },
      { name: 'edgeIvory', rgb: read.edgeIvory, key: 'edge_ivory_rgb (the plan\'s data)' },
    ];
    // the bodies, found by the pages' own lists: the Boar Raider's three sizes
    const small = await page.evaluate(() => window.bodiesDev.bodies.map((b) => ({ look: b.part, form: b.elite ? 'elite' : 'regular' })));
    const big = await page.evaluate(() => window.bodiesDev.big);
    const regular = small.find((b) => b.form === 'regular' && /boar-raider$/.test(b.look));
    const elite = small.find((b) => b.form === 'elite' && /boar-raider/.test(b.look));
    const giant = big.find((b) => /giant/.test(b.look) && /boar/.test(b.look));
    if (!regular || !elite || !giant) throw new Error(`no regular, elite or giant Boar Raider among ${small.map((b) => `${b.look} ${b.form}`).join(', ')}; ${big.map((b) => `${b.look} ${b.form}`).join(', ')}`);
    bodies = [{ name: 'regular', ...regular }, { name: 'elite', ...elite }, { name: 'giant', look: giant.look, form: giant.form }];
    const still = (b, under, parts, hit) => page.evaluate(([bo, p, fl, w, pa, h]) => window.bodiesDev.outlineStill(bo, p, fl, w, 'pair', pa, 'built', h), [[{ look: b.look, form: b.form, x: 0, y: 0, flash: true }], cam.pxPerL, under, win, parts, hit]);
    const keep = (b, ground, how, s, more) => {
      const file = `${OUT}/${b.name}-${name}-${ground}-${how}.png`;
      if (!s.url.startsWith('data:image/png')) throw new Error(`${file}: the page gave no PNG (${s.width}x${s.height}; the page said: ${errors.join(' | ')})`);
      writeFileSync(at(file), pngBytes(s.url));
      stills.push({ file, body: b.name, look: b.look, form: b.form, window: name, ground, how, pxPerL: cam.pxPerL, zoom: cam.zoom, width: s.width, height: s.height, place: s.place, hitLays: s.hitLays, ...more });
    };
    // the measure's two grounds: the body's own pixels, no shadow, no hit's shape
    const flat = {};
    for (const b of bodies) for (const ground of ['black', 'white']) {
      const s = await still(b, ground, 'be', { flashing: 'off' });
      if (s.hitLays !== 0) throw new Error(`${b.look}: the word off laid ${s.hitLays} shape(s) of a hit`);
      keep(b, ground, 'none', s, {});
      flat[b.name] = s;
    }
    // the floors, cut wide enough for the widest still of this window
    const side = Math.max(...Object.values(flat).map((s) => Math.max(s.width, s.height)));
    const cut = spawnSync('python3', [at('assets-src/body-common/warm-hit-proof.py'), 'floors', name, String(side), String(cam.pxPerL), OUT], { cwd: ROOT, encoding: 'utf8' });
    if (cut.status !== 0) throw new Error(`the floors of ${name} were not cut: ${cut.stderr || cut.stdout}`);
    const floors = JSON.parse(readFileSync(at(`${OUT}/floors-${name}.json`), 'utf8'));
    for (const [floor, f] of Object.entries(floors)) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      for (const b of bodies) {
        const none = await still(b, under, 'sbe', { flashing: 'off' });
        if (none.hitLays !== 0) throw new Error(`${b.look}: the word off laid ${none.hitLays} shape(s) of a hit`);
        keep(b, floor, 'none', none, { floorFile: f.file });
        for (const word of ['on', 'reduced']) for (const c of colours) {
          const s = await still(b, under, 'sbe', c.name === 'pulse' ? { flashing: word } : { flashing: word, rgb: c.rgb });
          if (s.hitLays < 1) throw new Error(`${b.look}, ${word}, ${c.name}: no shape of a hit was laid`);
          keep(b, floor, `${word}-${c.name}`, s, { floorFile: f.file, word, colour: c.name, rgb: c.rgb });
        }
      }
    }
    console.log(`bodies warm hit: ${name}: ${bodies.map((b) => `${b.look} (${b.form})`).join(', ')}; ${cam.pxPerL.toFixed(2)} px a L, zoom ${cam.zoom}; floors of ${side} px`);
    if (errors.length) { failed = true; console.error(`bodies warm hit: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/STILLS.json`), JSON.stringify({ browser: version, drawing, seed, tree, dirty: dirty === '' ? [] : dirty.split('\n'), pack: PACK, colours, capped, deadFuse, bodies, stills }, null, 1) + '\n');
} catch (e) {
  failed = true;
  console.error(`bodies warm hit: ${e.stack ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
