// THE STILL PAIR OF THE TICK ON WHICH THE MOST HELD BODIES TURN (the lead's ruling of Dec 4, 2026, 4:12 PM MT,
// point 3: "the largest count of held bodies whose look changes in one tick on the stored rides, and one still pair
// of that tick"). The tick is the measure's own (ice-turn.mjs; its record names the ride and the step).
//
//   node src/world/bodies/dev/ice-turn-still.mjs [--record assets-src/body-ice/proof/turn-measures.json]
//
// The stored ride is played in the window it was made in, on the real loop, as stored (dev.ts, startReplay: the
// rules refuse a ride of another data set); the real level, the game's own painted floor and marks, this folder's
// painters with the pack made anew from assets-src. Two stills, drawn as the game draws: `before`, the step before
// the turn; `after`, the step of the turn. Writes them and ICE-TURN.json (the bodies that turned and where they
// stand in the picture, for the sheet's crops) under out/work/bodies/iceturn/. Changes nothing of the run.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const OUT = 'out/work/bodies/iceturn';
const record = JSON.parse(readFileSync(at(typeof a.record === 'string' ? a.record : 'assets-src/body-ice/proof/turn-measures.json'), 'utf8'));
const most = record.mostTurnsInOneTick;
if (!most || !most.at || most.count === 0) { console.error('bodies ice turn: the record holds no turn: no pair to make'); process.exit(1); }
const file = JSON.parse(readFileSync(at(most.ride), 'utf8'));
// the window the ride was made in: the one of the showcase's whose shape is the ride's own view
const own = file.start.view;
const SLACK = 1e-6;
const name = Object.keys(cfg.windows).find((n) => Math.abs(cfg.windows[n].width / cfg.windows[n].height - own.w / own.h) < SLACK);
if (!name) { console.error(`bodies ice turn: no window of the showcase has the shape of ${most.ride}'s view`); process.exit(1); }

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', `${OUT}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at(`${OUT}/.vite`),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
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
  const marks = await page.evaluate(() => { window.bodiesDev.floorOn(); return window.bodiesDev.marksOn(); });
  await page.evaluate((f) => { window.bodiesDev.startReplay(f); window.bodiesDev.paint('on'); }, file);
  const stills = [];
  // the measure's `gateTick` is the count of steps made BEFORE the step of the turn
  for (const [what, steps] of [['before', most.at.gateTick], ['after', most.at.gateTick + 1]]) {
    const shot = await page.evaluate(([n, ids]) => {
      const at = window.bodiesDev.replayTo(n);
      window.bodiesDev.standIn(null);
      window.bodiesDev.hold([]);
      const url = window.bodiesDev.png(0);
      return { at, url, bodies: ids.map((id) => ({ id, ...window.bodiesDev.where(id) })) };
    }, [steps, most.at.bodies]);
    const png = `${OUT}/ice-turn-${name}-${what}.png`;
    const bytes = pngBytes(shot.url);
    writeFileSync(at(png), bytes);
    stills.push({ file: png, what, window: name, width, height, steps: shot.at.steps, tick: shot.at.tick, held: shot.at.held, hash: shot.at.hash, sha256: createHash('sha256').update(bytes).digest('hex'), bodies: shot.bodies });
    console.log(`bodies ice turn: ${name}: ${what}: ${shot.at.steps} steps, tick ${shot.at.tick}, ${shot.at.held} held; the bodies that turn: ${shot.bodies.map((b) => `${b.id} at ${Math.round(b.px)}, ${Math.round(b.py)} px`).join('; ')}`);
  }
  if (stills[1].tick !== most.at.tick) { failed = true; console.error(`bodies ice turn: the page stands at tick ${stills[1].tick}, the measure's turn is at ${most.at.tick}`); }
  if (errors.length) { failed = true; console.error(`bodies ice turn: the page said: ${errors.join(' | ')}`); }
  writeFileSync(at(`${OUT}/ICE-TURN.json`), JSON.stringify({ browser: version, drawing, ride: most.ride, seed: file.seed, window: name, marks, turn: most, measuresTree: record.tree, stills }, null, 1));
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
