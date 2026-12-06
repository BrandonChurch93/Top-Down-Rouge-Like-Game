// The stills of A SWEEP AT PLAY IN ITS OWN LEVEL, from the bodies' dev page (dev/index.html): the real rules of
// the level named, the seed, the game's own painted floor and marks, the page's meeting rider kept alive (dev.ts,
// ride 'meet'), the knight, his weapons and the spark of a hit by the game's own painters (dev.ts, gameOn), and each bird as its painter lays it (../regular.ts) from the pack the page makes of
// assets-src/. The page rides the level a second at a time until the rules hold a body of the look named, then
// a tick at a time for as long as they hold one: that is one sweep (the rules form a flock at once and take it
// off when its crossing and its recovery are over). The sweeps are counted from the level's first; of each the
// tool writes what the rules say of it (its size, the tick it formed, its heading, the ticks of its tell, its
// strike and its recovery, the ticks at which a body of it lay in the view). Of the sweeps named by --still it
// takes a still of the game's whole window: one at the tell's first tick (the lane's warning), then one every
// --every ticks from the first tick a body lies in the view to the first tick none does. Nothing of the rules
// is touched, and no tick is typed.
//   node src/world/bodies/dev/crow-still.mjs --seed <seed> --level LA1.5 [--look enemy_la1_carrion_crow_swarm]
//        [--windows wide,phoneUpright] [--count 4] [--still 1,2] [--every 6] [--within 900]
//        [--out out/work/bodies/crow] [--nopack]
// --count: how many sweeps of the level are ridden through; --still: which of them are stilled (none: 0);
// --within: the most seconds of the rules' clock ridden.
// Writes <out>/sweep-<window>-<sweep>-<nnn>.png and <out>/SWEEPS.json.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/crow';
const seed = num(a.seed, 1);
const level = typeof a.level === 'string' ? a.level : 'LA1.5';
const LOOK = typeof a.look === 'string' ? a.look : 'enemy_la1_carrion_crow_swarm';
const COUNT = num(a.count, 4), EVERY = num(a.every, 6), WITHIN = num(a.within, 900);
const STILL = (typeof a.still === 'string' ? a.still : '1').split(',').map(Number).filter((n) => n > 0);
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
for (const n of WINDOWS) if (!cfg.windows[n]) { console.error(`bodies crow still: there is no window "${n}" in config/showcase.json`); process.exit(1); }

// the hang of a bird that flies level, in the words of its own line (../clip.ts, LEVEL_HANG): said in SWEEPS.json, typed nowhere
const HANG = /^export const LEVEL_HANG = ([^;]+);/m.exec(readFileSync(at('src/world/bodies/clip.ts'), 'utf8'))?.[1];
if (!HANG) { console.error('bodies crow still: src/world/bodies/clip.ts names no LEVEL_HANG'); process.exit(1); }

if (!a.nopack) {
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
  if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
}
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const sweeps = [];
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
    await page.evaluate(() => window.bodiesDev.load());
    const game = await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); return window.bodiesDev.gameOn(); });
    if (!game.painted.rider || !game.painted.spark) throw new Error(`the game's own painters did not come (${JSON.stringify(game)})`);
    const hz = await page.evaluate(() => window.bodiesDev.setting('sim_step_hz'));
    await page.evaluate(([s, r, l]) => { window.bodiesDev.ride('meet'); window.bodiesDev.startRun(r, s, true, null, l); window.bodiesDev.paint('on'); }, [seed, row, level]);
    let found = 0, second = 0, over = false;
    while (found < COUNT && !over) {
      // a second at a time until the rules hold a body of the look
      let flock = await page.evaluate((l) => window.bodiesDev.flockOf(l), LOOK);
      while (flock.bodies.length === 0) {
        second = Math.floor(flock.tick / hz) + 1;
        if (second > WITHIN) { over = true; break; }
        const now = await page.evaluate((sec) => window.bodiesDev.rideTo(sec), second);
        if (now.end === 'runOver') { over = true; break; }
        flock = await page.evaluate((l) => window.bodiesDev.flockOf(l), LOOK);
      }
      if (over) break;
      found++;
      const stilled = STILL.includes(found);
      const first = flock.bodies[0];
      const sweep = {
        window: name, width, height, capRow: row, seed, level, sweep: found, seenAt: flock.tick, formed: first.formed, size: flock.bodies.length, form: first.form,
        ids: flock.bodies.map((b) => b.id), radiusL: first.radius, pxPerL: flock.pxPerL, heading: null, states: {}, inViewFrom: -1, inViewTo: -1, mostInView: 0, died: 0, stills: [],
      };
      let n = 0, lastStill = -1, seenIn = false, told = false, living = flock.bodies.length;
      // a tick at a time for as long as the rules hold a body of it
      while (flock.bodies.length > 0) {
        const tick = flock.tick, inView = flock.bodies.filter((b) => b.inView).length;
        for (const b of flock.bodies) {
          const w = b.state === '' ? 'none' : b.state;
          const s = (sweep.states[w] ??= { from: tick, to: tick });
          s.to = tick;
          if (sweep.heading === null && (b.vx !== 0 || b.vy !== 0)) sweep.heading = Math.abs(b.vx) >= Math.abs(b.vy) ? (b.vx > 0 ? 'right' : 'left') : (b.vy > 0 ? 'down' : 'up');
        }
        if (flock.bodies.length < living) { sweep.died += living - flock.bodies.length; living = flock.bodies.length; }
        if (inView > 0) { if (sweep.inViewFrom < 0) sweep.inViewFrom = tick; sweep.inViewTo = tick; seenIn = true; }
        sweep.mostInView = Math.max(sweep.mostInView, inView);
        const want = stilled && ((!told && flock.bodies.some((b) => b.state === 'tell')) || (inView > 0 && (lastStill < 0 || tick - lastStill >= EVERY)) || (seenIn && inView === 0 && lastStill !== tick && lastStill >= 0 && tick - lastStill < EVERY && sweep.stills.at(-1)?.inView > 0));
        if (want) {
          const url = await page.evaluate(() => window.bodiesDev.png(0));
          n++;
          const file = `${OUT}/sweep-${name}-${found}-${String(n).padStart(3, '0')}.png`;
          writeFileSync(at(file), pngBytes(url));
          const tell = !told && inView === 0;
          told = true;
          if (inView > 0 || !tell) lastStill = tick;
          sweep.stills.push({ file, tick, inView, bodies: flock.bodies.map((b) => ({ id: b.id, state: b.state, px: Math.round(b.px * 10) / 10, py: Math.round(b.py * 10) / 10, inView: b.inView })) });
        }
        const now = await page.evaluate((t) => window.bodiesDev.rideTo(t), (tick + 1) / hz);
        if (now.end === 'runOver') { over = true; break; }
        flock = await page.evaluate((l) => window.bodiesDev.flockOf(l), LOOK);
      }
      sweep.goneAt = flock.tick;
      sweeps.push(sweep);
      console.log(`bodies crow still: ${name}: sweep ${found}: ${sweep.size} bodies formed at tick ${sweep.formed}, heading ${sweep.heading}, in the view from tick ${sweep.inViewFrom} to ${sweep.inViewTo} (${sweep.mostInView} at the most), ${n} stills`);
    }
    if (found === 0) { failed = true; console.error(`bodies crow still: ${name}: the rules formed no sweep of ${LOOK} in ${WITHIN} s of ${level}`); }
    if (errors.length) { failed = true; console.error(`bodies crow still: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/SWEEPS.json`), JSON.stringify({ browser: version, drawing, seed, level, look: LOOK, rider: 'meet', keptAlive: true, hang: HANG, every: EVERY, count: COUNT, stilled: STILL, sweeps }, null, 1));
  console.log(`bodies crow still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
