// THE STILLS OF THE SHEET `the wing opening with the sweep` (the lead's order of Dec 7, 2026, 1:41 AM MT): A SCRATCH
// DRIVER, nothing of src/ is changed or added. It opens the rider's own proof page as it stands
// (src/world/rider/dev/level.html), loads the ride of wing-sweep-ride.mjs (out/work/rider/sweep/ride.json: the rules
// reach Holy stage 2 by themselves and sweep the wings by themselves), and on each tick it is asked for cuts two
// stills round him at the window's own pixels:
//   `today`  the game as it stands: the scene's item says the Holy stage, nothing says the sweep, the wing lies folded;
//   `told`   the same tick with the sweep's tick told to the painter through the proof's own door (`Proof.sweepAt`,
//            by riderLevel.wing(null, <ticks since the sweep>, null)): the tick is the rules' own, read from the
//            event weaponFired of the Holy line in the ride's facts, not guessed. The stage is the scene's word.
// Before any still it holds the page's ride to the recorded one: on each sweep's tick the page's step and his place
// must be the ride's own, or it stops.
//   node assets-src/mount-destrier/wing-sweep.mjs [--base /out/work/rider/sweep/assets/]
// The packs: the game's own of public/assets/ with the shared pack packed anew from this tree's parts (the wing's
// frames are in no pack of the game yet): see RECIPE.md, THE WING OPENING WITH THE SWEEP.
// Into out/work/rider/sweep/stills/ (scratch, never committed) with stills.json.
// NO PLAYER'S RIDE: what this script makes hangs on wing-sweep-ride.mjs (tests/sim/cards/outside-rides.list.ts). After it,
// `python3 assets-src/mount-destrier/hand-set.py` lays HAND-SET and the facts line (playersRide: false) into its record;
// tests/world/rider/hand-set.test.ts is red until then.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/out/work/rider/sweep/assets/';
const DIR = 'out/work/rider/sweep';
const OUT = `${DIR}/stills`;
const pick = JSON.parse(readFileSync(at('assets-src/mount-destrier/wing-sweep-sheet.json'), 'utf8')).stills;
const file = JSON.parse(readFileSync(at(`${DIR}/ride.json`), 'utf8'));
const ride = JSON.parse(readFileSync(at(`${DIR}/ride-facts.json`), 'utf8'));
const w = config().windows[pick.window];
if (!w) throw new Error(`no window ${pick.window} in config/showcase.json`);
const SAME_PLACE = 1e-9;

const server = await createServer({
  configFile: false, root: at('.'), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/rider/dev/level.html'] },
  cacheDir: at('out/work/rider/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  rmSync(at(OUT), { recursive: true, force: true });
  mkdirSync(at(OUT), { recursive: true });
  const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => (/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}/src/world/rider/dev/level.html`);
  await page.waitForFunction(() => Boolean(window.riderLevel), null, { timeout: 120000 });
  const loaded = await page.evaluate((f) => window.riderLevel.load(f), file);
  const world = await page.evaluate((b) => window.riderLevel.world(b), packBase);
  if (!world.ready || !world.stood || !world.rider) throw new Error(`the world did not stand with a painter for the rider: ${JSON.stringify(world)}`);
  const facts = { made: `node assets-src/mount-destrier/wing-sweep.mjs ${process.argv.slice(2).join(' ')}`.trim(), browser: version, drawing, window: w.name, width: w.width, height: w.height, base: packBase, level: loaded.level, field: loaded.field, sameData: loaded.sameData, treeData: loaded.treeData, ride: { starter: ride.starter, seed: ride.seed, from: ride.from, stages: ride.stages, halt: ride.halt, periodTicks: ride.periodTicks }, pxPerL: null, sweeps: [] };
  const shoot = async (name, since, box) => {
    const got = await page.evaluate(([s, b]) => { window.riderLevel.wing(null, s, null); return window.riderLevel.cut(0, b); }, [since, box]);
    writeFileSync(at(`${OUT}/${name}.png`), pngBytes(got.url));
    facts.pxPerL = got.pxPerL;
    return { file: `${name}.png`, w: got.w, h: got.h, key: got.state };
  };
  for (const { n, word, boxL, bareL } of pick.sweeps) {
    const sweep = ride.sweeps.find((s) => s.n === n);
    if (!sweep) throw new Error(`the ride holds no sweep ${n}`);
    const one = { n, word, boxL, bareL: bareL ?? null, tick: sweep.tick, step: sweep.step, speed: sweep.speed, facing: sweep.facing, lines: sweep.lines, foes: sweep.foes, hp: sweep.hp, stills: [] };
    for (const age of pick.ages) {
      const stood = await page.evaluate((t) => window.riderLevel.toTick(t, 100000), sweep.tick + age);
      if (stood.tick !== sweep.tick + age || stood.end !== null) throw new Error(`the page stands at tick ${stood.tick}, not ${sweep.tick + age} (end ${stood.end})`);
      if (age === 0) {
        // THE PAGE'S RIDE IS THE RECORDED ONE: on the sweep's tick, the same step and the same place as the rules gave the ride's maker.
        const where = await page.evaluate(() => window.riderLevel.where());
        one.pageStep = stood.step;
        one.placeOff = Math.max(Math.abs(where.x - sweep.x), Math.abs(where.y - sweep.y));
        if (stood.step !== sweep.step || one.placeOff > SAME_PLACE) throw new Error(`the page rides another ride: at tick ${sweep.tick} step ${stood.step} (the ride: ${sweep.step}), his place off by ${one.placeOff} L`);
      }
      // What the game lays today: no sweep told. Then the same tick with the rules' own sweep tick told; before the sweep, none.
      const today = await shoot(`s${n}-today-${age}`, null, boxL);
      const told = await shoot(`s${n}-told-${age}`, age < 0 ? null : age, boxL);
      const still = { age, tick: stood.tick, step: stood.step, overlay: stood.overlay, today, told };
      one.stills.push(still);
    }
    facts.sweeps.push(one);
    console.log(`sweep ${n} (${word}): tick ${sweep.tick}, step ${one.pageStep}, his place off the ride's by ${one.placeOff} L, ${one.stills.length} ticks cut; keys ${[...new Set(one.stills.map((s) => s.told.key))].join(',')}`);
  }
  await page.evaluate(() => window.riderLevel.wing(null, null, null));
  facts.errors = errors;
  writeFileSync(at(`${OUT}/stills.json`), `${JSON.stringify(facts, null, 1)}\n`);
  if (errors.length) { console.error(`the page said: ${errors.slice(0, 5).join(' | ')}`); failed = true; }
  await context.close();
} catch (e) {
  console.error(String(e?.stack ?? e));
  failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
