// The stills of THE FLASH MADE AT THE DRAW, THE PAINTER'S SIDE (the lead's order of Dec 4, 2026, 6:56 PM MT: "lay
// sink.shapeOf where the sink has it and the stored flash frame where it has not"): the real level of land 1, the
// game's own painted floor and marks, the real rules riding the seed, in each of the four windows, at the tick of
// the ride on which the bodies' painters lay the most kinds of flash (the hit's white, the ice's wash, a rim's line
// round an elite) and of those the most flashes made at the draw (an elite whose head travels lays its layers'
// stored frames in every way: flash.ts, FLASH.stored). That tick is drawn three times, the run untouched between:
//   made     as the game lays it: the scene's sink has the contract's `shapeOf`, the painters ask it;
//   stored   THE WAY BEFORE THE WORD, laid by the page (dev.ts, paint's `flash`): each made shape goes to the
//            sink's `picture` under its flash frame's name. No pack of the game holds those frames since the
//            lead's ruling of Dec 4, 2026, 11:12 PM MT, so THIS PAGE IS LOADED WITH THE PACKS THAT HAVE THEM PUT
//            BACK (flash-in-pack.mjs); the game's own way (made) asks no frame of them;
//   none     no flash frame laid at all: the control that says the flash is IN the other two.
//   node src/world/bodies/dev/flash-still.mjs --seed <seed> [--from 30] [--within 600] [--starter longbow] [--rider meet]
//        [--windows wide,ipad,phoneUpright,phoneSideways] [--out out/work/bodies/flash]
// The tick is found in a first ride: from second `from` the rules are ridden, for at most `within` seconds, to
// their first tick with a held elite well inside the view (where a window's ride holds none in that time: with
// any held body, and the still's record says so, `heldFirst.asked`), and every tick of the two seconds after it
// is drawn and counted. Then the run is started anew and ridden to the tick found: the rules are seeded, so it is the same.
// Writes <out>/flash-<window>-<made|stored|none>.png and <out>/FLASH.json. assets-src/body-common/flash-proof.py
// measures the three against each other and lays the sheet.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';
import { packWithFlashIn } from './flash-in-pack.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/flash';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 30;
const within = typeof a.within === 'string' ? Number(a.within) : 600;
/**
 * The starter the run begins with and the page's rider: by default the starter that chills (the Longbow:
 * GAME-PLAN-systems.md l.147, `Chill` from rank 1; at status_chill_stacks_to_freeze stacks the rules freeze the
 * body, l.175) and the rider that rides towards an elite, so that the rules themselves give the three kinds of
 * flash in one tick: a hit, a held body and an elite. The page sets no flag in the level.
 */
const starter = typeof a.starter === 'string' ? a.starter : 'longbow';
const rider = typeof a.rider === 'string' ? a.rider : 'meet';
/** The four windows, by their names in config/showcase.json. */
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
/** Ticks into a body's Freeze before the search begins, and the seconds after it that are drawn tick by tick and counted. The page's own, no number of the game. */
const INTO = 6, AFTER = 2;
/** The three pictures of the tick, in the order drawn (dev.ts, FlashAs). */
const WAYS = ['made', 'stored', 'none'];

const packIn = packWithFlashIn();
console.log(`bodies flash: the packs with the flash frames put back: ${packIn.frames} frames of ${Object.keys(packIn.parts).length} parts, as main ${packIn.main.slice(0, 8)} named them`);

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
    await page.evaluate(() => window.bodiesDev.load('/out/work/bodies/pack-in/'));
    await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); });
    // the first ride: the tick with the most kinds of flash, and of those the most flashes
    const best = await page.evaluate(([s, r, f, w, st, rd, into, after]) => {
      const dev = window.bodiesDev;
      // the rules' own first tick with a held elite well inside the view (dev.ts, rideToFrozen); where the ride
      // holds none within the time, the run is started anew and ridden to its first tick with any held body
      let hz = 0, held = null, asked = 'elite';
      for (const want of ['elite', undefined]) {
        dev.ride(rd);
        dev.startRun(r, s, true, st);
        const first = dev.rideTo(f);
        dev.paint('on', { flash: 'made' });
        hz = first.tick / first.clockS;
        held = dev.rideToFrozen(w, into, undefined, want);
        asked = want ?? 'any';
        if (held !== null) break;
      }
      if (held === null) return { hz, held: null, found: null };
      let found = null;
      for (let tick = held.tick; tick < held.tick + after * hz; tick++) {
        // half a step short: a whole tick over the rate, times the rate, is not always that tick in a float (tests/world/bodies/ride-to-tick.test.ts)
        const there = dev.rideTo((tick - 0.5) / hz);
        if (there.end !== 'reached') break;
        dev.show(0);
        const n = dev.flashes();
        const kinds = (n.white > 0 ? 1 : 0) + (n.wash > 0 ? 1 : 0) + (n.other > 0 ? 1 : 0), all = n.white + n.wash + n.other;
        if (found === null || kinds > found.kinds || (kinds === found.kinds && n.made > found.made)) found = { tick: there.tick, clockS: there.clockS, kinds, all, made: n.made };
      }
      return { hz, held: { tick: held.tick, part: held.part, id: held.id, form: held.form, asked }, found };
    }, [seed, row, from, within, starter, rider, INTO, AFTER]);
    if (!best.found || best.found.made === 0) { failed = true; console.error(`bodies flash: ${name}: ${best.held === null ? 'the rules held no body well inside the view' : 'no flash was laid'} within ${within} s of second ${from}`); await context.close(); continue; }
    if (best.held.asked !== 'elite') console.log(`bodies flash: ${name}: the ride held no elite well inside the view within ${within} s of second ${from}; the tick is sought after its first held body (${best.held.part}, ${best.held.form})`);
    // the second ride, to that tick: the three pictures of it
    await page.evaluate(([s, r, sec, st, rd]) => { window.bodiesDev.ride(rd); window.bodiesDev.startRun(r, s, true, st); window.bodiesDev.rideTo(sec); }, [seed, row, best.found.tick / best.hz, starter, rider]);
    for (const way of WAYS) {
      const shot = await page.evaluate((w) => { const dev = window.bodiesDev; dev.paint('on', { flash: w }); const counts = dev.show(0); const url = dev.png(0); const laid = dev.flashes(); const where = dev.laid(); dev.paint('on'); return { url, laid, counts, bodies: where.bodies, elites: where.elites }; }, way);
      const file = `${OUT}/flash-${name}-${way}.png`;
      const bytes = pngBytes(shot.url);
      writeFileSync(at(file), bytes);
      stills.push({ file, window: name, width, height, capRow: row, seed, starter, rider, keptAlive: true, heldFirst: best.held, way, tick: best.found.tick, clockS: best.found.clockS, flashes: shot.laid, bodies: shot.bodies, elites: shot.elites, counts: shot.counts, sha256: createHash('sha256').update(bytes).digest('hex') });
      console.log(`bodies flash: ${file}  ${width}x${height}  tick ${best.found.tick}: ${shot.bodies} bodies handed; flashes made ${shot.laid.made}, stored ${shot.laid.stored}, dropped ${shot.laid.dropped} (white ${shot.laid.white}, wash ${shot.laid.wash}, other ${shot.laid.other})`);
    }
    if (errors.length) { failed = true; console.error(`bodies flash: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FLASH.json`), JSON.stringify({ browser: version, drawing, packIn, seed, starter, rider, from, within, windows: WINDOWS, ways: WAYS, stills }, null, 2) + '\n');
  console.log(`bodies flash: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
