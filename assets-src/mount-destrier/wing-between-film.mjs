// THE PICTURES OF THE TWO FILMS OF THE BEAT WITH PICTURES BETWEEN (the lead, Dec 7, 2026, 4:25 AM MT: `Cut both as
// proofs on your test page and make the film of the beat twice, with one picture between and with two, at true size
// and at 300 percent, computer. What is WIRED I rule after I have looked at that film`). A SCRATCH DRIVER as
// wing-beat-film.mjs is: nothing of src/ is changed or added, NOTHING IS WIRED. It opens the rider's own proof page
// as it stands (src/world/rider/dev/level.html) on a scratch pack of wing-between.py (`--base`), loads the ride of
// wing-sweep-ride.mjs and, round each sweep of the picks (wing-between-marks.json, `film`), cuts round him at the
// window's own pixels: outside the beat the game's picture as it stands; on every tick of the beat the picture with
// the tick told at which the painter lays the HALF-OPEN frame's name and the one at which it lays the SPREAD frame's
// name (riderLevel.wing(null, <ticks since the sweep>, null)). On the pack `today` those are the cut's own pictures;
// on the pack `film` the two pictures between stand under those names, so the game's own painter lays them.
// It stops unless the page's ride is the recorded one on each sweep's tick and the page said no error.
//   python3 assets-src/mount-destrier/wing-between.py packs
//   node assets-src/mount-destrier/wing-between-film.mjs --tag today
//   node assets-src/mount-destrier/wing-between-film.mjs --tag film
//   python3 assets-src/mount-destrier/wing-between.py films
// Into out/work/rider/between/pictures-<tag>/ (scratch: NO FILM AND NO PICTURE OF IT IS COMMITTED).
// NO PLAYER'S RIDE: what this script makes hangs on wing-sweep-ride.mjs (tests/sim/cards/outside-rides.list.ts). After it,
// `python3 assets-src/mount-destrier/hand-set.py` lays HAND-SET and the facts line (playersRide: false) into its record;
// tests/world/rider/hand-set.test.ts is red until then.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const tag = typeof a.tag === 'string' ? a.tag : 'today';
const packBase = `/out/work/rider/between/assets-${tag}/`;
const DIR = 'out/work/rider/sweep';
const OUT = `out/work/rider/between/pictures-${tag}`;
const pick = JSON.parse(readFileSync(at('assets-src/mount-destrier/wing-between-marks.json'), 'utf8')).film;
const game = JSON.parse(readFileSync(at('assets-src/mount-destrier/proof/wing-game.json'), 'utf8'));   // the beat as the cut's sheet proved it
const file = JSON.parse(readFileSync(at(`${DIR}/ride.json`), 'utf8'));
const ride = JSON.parse(readFileSync(at(`${DIR}/ride-facts.json`), 'utf8'));
const w = config().windows[pick.window];
if (!w) throw new Error(`no window ${pick.window} in config/showcase.json`);
const OVER = game.overAtTick;           // the first tick after the cue: the wing at rest again
const HALF = game.beat[0].since, SPREAD = game.beat[1].since, BACK = game.beat[2].since;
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
rmSync(at(OUT), { recursive: true, force: true });
mkdirSync(at(OUT), { recursive: true });
let failed = false;
try {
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
  const cut = (since) => page.evaluate(([s, b]) => { window.riderLevel.wing(null, s, null); return window.riderLevel.cut(0, b); }, [since, pick.boxL]);
  const facts = { tag, base: packBase, browser: version, drawing, window: w.name, width: w.width, height: w.height, treeData: loaded.treeData, sameData: loaded.sameData,
    picturesASecond: loaded.hz, boxL: pick.boxL, beat: { half: HALF, spread: SPREAD, back: BACK, over: OVER }, pictures: [] };
  let n = 0;
  for (const which of pick.sweeps) {
    const sweep = ride.sweeps.find((s) => s.n === which);
    if (!sweep) throw new Error(`the ride holds no sweep ${which}`);
    for (let age = -pick.leadTicks; age < OVER + pick.tailTicks; age++) {
      const stood = await page.evaluate((t) => window.riderLevel.toTick(t, 100000), sweep.tick + age);
      if (stood.tick !== sweep.tick + age || stood.end !== null) throw new Error(`the page stands at tick ${stood.tick}, not ${sweep.tick + age} (end ${stood.end})`);
      if (age === 0) {
        const where = await page.evaluate(() => window.riderLevel.where());
        const off = Math.max(Math.abs(where.x - sweep.x), Math.abs(where.y - sweep.y));
        if (stood.step !== sweep.step || off > SAME_PLACE) throw new Error(`the page rides another ride: at tick ${sweep.tick} step ${stood.step} (the ride: ${sweep.step}), his place off by ${off} L`);
      }
      const inBeat = age >= 0 && age < OVER;
      const name = String(n++).padStart(5, '0');
      let got;
      if (inBeat) {
        for (const [word, told] of [['half', HALF], ['spread', SPREAD]]) {
          got = await cut(told);
          writeFileSync(at(join(OUT, `${name}-${word}.png`)), pngBytes(got.url));
        }
      } else {
        got = await cut(null);
        writeFileSync(at(join(OUT, `${name}-rest.png`)), pngBytes(got.url));
      }
      facts.pxPerL = got.pxPerL;
      facts.pictures.push({ n: name, sweep: which, tick: sweep.tick + age, age, inBeat, key: got.state });
    }
    console.log(`${tag}: sweep ${which}: tick ${sweep.tick}, speed ${sweep.speed.toFixed(2)} L a second`);
  }
  await page.evaluate(() => window.riderLevel.wing(null, null, null));
  if (errors.length) throw new Error(`the page said: ${errors.slice(0, 5).join(' | ')}`);
  await context.close();
  writeFileSync(at(join(OUT, 'pictures.json')), `${JSON.stringify(facts, null, 1)}\n`);
  console.log(`${tag}: ${n} ticks cut into ${OUT}`);
} catch (e) {
  console.error(String(e?.stack ?? e));
  failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
