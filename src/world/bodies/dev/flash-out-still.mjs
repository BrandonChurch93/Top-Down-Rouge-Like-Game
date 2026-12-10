// The stills of THE FLASH FRAMES OUT OF THE PACKS (the lead's ruling of Dec 4, 2026, 11:12 PM MT: the flash
// frames the draw can make leave part.json; "Owed with the hand-in: stills of a hit on the Boar Raider, the
// Hound, the Ogre-Knight and one elite with the frames in and out, wide and upright phone at 100 and 300 percent,
// with the count of pixels that differ"). The real level of land 1, the game's own painted floor and marks, the
// real rules riding the seed. For each window and each of the four bodies the rules are ridden to their first
// tick that LANDS A HIT on such a body well inside the view, not held by the ice, its item handed to its painter
// with the flash (dev.ts, rideToHit). That tick is drawn:
//   on a page loaded with THE PACKS AS THIS TREE'S SOURCES NAME THEM (no flash frame the draw can make):
//     out      as the game lays it: the scene's sink has the contract's `shapeOf`, the painter asks it;
//     none     no flash laid at all: the control that says a flash is IN the others;
//   on a page loaded with THE PACKS WITH THOSE FRAMES PUT BACK (flash-in-pack.mjs), the same seed ridden to the
//   same tick:
//     in       as the game laid it with the frames in its pack: by `shapeOf` all the same (the frames lay unused);
//     stored   the way before the word, laid by the page (dev.ts, paint's `flash`): the stored frame as a picture.
//   node src/world/bodies/dev/flash-out-still.mjs --seed <seed> [--from 20] [--within 600] [--starter <id>] [--rider meet]
//        [--windows wide,phoneUpright] [--out out/work/bodies/flashout]
// Writes <out>/flashout-<window>-<body>-<way>.png and <out>/FLASHOUT.json. assets-src/body-common/flash-out-proof.py
// counts the pixels that differ and lays the sheets.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';
import { packWithFlashIn } from './flash-in-pack.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/flashout';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 20;
const within = typeof a.within === 'string' ? Number(a.within) : 600;
const starter = typeof a.starter === 'string' ? a.starter : null;
const rider = typeof a.rider === 'string' ? a.rider : 'meet';
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
/**
 * The four bodies of the order, by their parts (the elite: the Boar Raider's, the page's pick). `level`: the
 * level ridden where it is not the first ride's: the Ogre-Knight is first met at Level 2 (game-plan/ENEMIES-rosters.md,
 * Land 1, 3. Ogre-Knight; src/world/bodies/index.ts).
 */
const BODIES = [
  { part: 'body-la1-boar-raider', form: 'regular', name: 'the Boar Raider', level: null },
  { part: 'body-la1-gargoyle-hound', form: 'regular', name: 'the Gargoyle Hound', level: null },
  { part: 'body-la1-ogre-knight', form: 'regular', name: 'the Ogre-Knight', level: 'LA1.2' },
  { part: 'body-la1-boar-raider-elite', form: 'elite', name: 'the Boar Raider elite', level: null },
];
/** The two pages (the folder of packs each is loaded with) and the ways each draws the tick (dev.ts, FlashAs). */
const PAGES = [
  { packs: '/out/work/bodies/pack/', ways: [['out', 'made'], ['none', 'none']] },
  { packs: '/out/work/bodies/pack-in/', ways: [['in', 'made'], ['stored', 'stored']] },
];

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
const packIn = packWithFlashIn();
console.log(`bodies flash out: the packs with the flash frames put back: ${packIn.frames} frames of ${Object.keys(packIn.parts).length} parts, as main ${packIn.main.slice(0, 8)} named them`);

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const stills = [];
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const row = pageRowOf(name);
    const found = new Map();
    for (const [n, pageOf] of PAGES.entries()) {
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
      const loaded = await page.evaluate((p) => window.bodiesDev.load(p), pageOf.packs);
      // the page says what its packs hold: none of those frames on the first page, every one put back on the second
      if (loaded.flashFrames !== (n === 0 ? 0 : packIn.frames)) throw new Error(`bodies flash out: ${name}: the page loaded with ${pageOf.packs} holds ${loaded.flashFrames} flash frames the draw can make, not ${n === 0 ? 0 : packIn.frames}`);
      await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); });
      for (const body of BODIES) {
        let hit = found.get(body.part) ?? null;
        if (n === 0) {
          // the first page: the rules' own first hit on such a body in the frame, flashed
          hit = await page.evaluate(([s, r, f, w, st, rd, part, form, lv]) => {
            const dev = window.bodiesDev;
            dev.ride(rd);
            dev.startRun(r, s, true, st, lv);
            const first = dev.rideTo(f);
            dev.paint('on', { flash: 'made' });
            const got = dev.rideToHit(w, part, form);
            return got === null ? null : { ...got, hz: first.tick / first.clockS };
          }, [seed, row, from, within, starter, rider, body.part, body.form, body.level]);
          if (hit === null) { failed = true; console.error(`bodies flash out: ${name}: the rules landed no hit on ${body.name} well inside the view within ${within} s of second ${from}`); continue; }
          found.set(body.part, hit);
        } else {
          if (hit === null) continue;
          // the second page: the same seed ridden to the same tick; the rules are seeded, so it is the same
          const there = await page.evaluate(([s, r, sec, st, rd, lv]) => { const dev = window.bodiesDev; dev.ride(rd); dev.startRun(r, s, true, st, lv); return dev.rideTo(sec); }, [seed, row, hit.tick / hit.hz, starter, rider, body.level]);
          if (there.tick !== hit.tick) throw new Error(`bodies flash out: ${name}: ${body.name}: the second ride stands at tick ${there.tick}, the hit is at ${hit.tick}`);
        }
        for (const [way, flash] of pageOf.ways) {
          const shot = await page.evaluate((w) => { const dev = window.bodiesDev; dev.paint('on', { flash: w }); const counts = dev.show(0); const url = dev.png(0); const laid = dev.flashes(); const where = dev.laid(); dev.paint('on'); return { url, laid, counts, bodies: where.bodies, elites: where.elites }; }, flash);
          const file = `${OUT}/flashout-${name}-${body.part}-${way}.png`;
          const bytes = pngBytes(shot.url);
          writeFileSync(at(file), bytes);
          stills.push({ file, window: name, width, height, capRow: row, seed, starter, rider, keptAlive: true, body: body.part, form: body.form, name: body.name, level: body.level ?? 'the first ride\'s', way, packs: pageOf.packs, flashFramesInPack: loaded.flashFrames, tick: hit.tick, clockS: hit.clockS, hit: { id: hit.id, px: hit.px, py: hit.py, pxPerL: hit.pxPerL, tried: hit.tried }, flashes: shot.laid, bodies: shot.bodies, elites: shot.elites, counts: shot.counts, sha256: createHash('sha256').update(bytes).digest('hex') });
          console.log(`bodies flash out: ${file}  ${width}x${height}  tick ${hit.tick}: ${shot.bodies} bodies handed; flashes made ${shot.laid.made}, stored ${shot.laid.stored}, dropped ${shot.laid.dropped}`);
        }
      }
      if (errors.length) { failed = true; console.error(`bodies flash out: the page said: ${errors.join(' | ')}`); }
      await context.close();
    }
  }
  writeFileSync(at(`${OUT}/FLASHOUT.json`), JSON.stringify({ browser: version, drawing, packIn, seed, starter, rider, from, within, windows: WINDOWS, bodies: BODIES, stills }, null, 2) + '\n');
  console.log(`bodies flash out: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
