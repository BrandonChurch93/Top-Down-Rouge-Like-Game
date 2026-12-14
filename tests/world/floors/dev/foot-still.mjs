// The stills of A MARK LAPPING A WALL, on the walls' dev page (walls.ts), for the sheet the lead asked on Dec 4,
// 2026, 1:25 PM MT: "a ring and a lane lapping the upper and the lower wall of the Courtyard and the Bridge's
// lower rail, before and after, wide and upright at 100 percent, with the count of mark pixels covered before
// and after".
//   node tests/world/floors/dev/foot-still.mjs --windows wide,phoneUpright
//   --in 5.6,2.2       how far inside the corner (the Bridge: along the way, and inside the wall) the rider's goal lies, in L
//   --near 0.3  --seconds 40  --seed 20261202  --share 0.6 (how much of the stand-in marks' tell has run)  --rest 8
// A run of the real rules, ridden by the page's own rider (no committed replay), in the run's own view. At ONE
// tick of each place the page draws seven stills (walls.ts, `order`, `marks`): the stand-in marks are a ring and
// a lane laid into a COPY of the state the scene is shown, painted by the marks' own painter;
//   none         no wall, no foot, the stand-in marks listed and not painted
//   marks        no wall, no foot, the marks
//   wall         the wall's painter alone, no marks (the face line is read from it)
//   before-0/1   R99 as it rode before the cut (foot and wall joined, after the last mark), without and with the marks
//   after-0/1    the cut, the feet under the marks and the wall over them (R116 and R99), without and with the marks
// THE ORDER IS A STAND-IN OF THE PAGE (this tree lists a map's wall before the marks): what came of it is read
// back from the stills by assets-src/walls-la1/proof14.py, never from what was laid. No size of the game is
// typed here: the marks' places are lengths of this sheet alone from where the rider stands, hurting nobody.
// It packs assets-src/ into out/work/floors/assets/ (never public/assets/); the stills go to out/work/floors/foot/.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`foot still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const inside = typeof a.in === 'string' ? a.in.split(',').map(Number) : [5.6, 2.2];
const near = typeof a.near === 'string' ? Number(a.near) : 0.3;
const seconds = typeof a.seconds === 'string' ? Number(a.seconds) : 40;
const share = typeof a.share === 'string' ? Number(a.share) : 0.6;
const cls = typeof a.class === 'string' ? a.class : 'Hit';
const rest = typeof a.rest === 'string' ? Number(a.rest) : 8;
/** A step of the wait for a picture at rest, in seconds of the rules' clock (the tool's own). */
const REST_STEP_S = 0.1;
const PACK_OUT = 'out/work/floors/assets';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/foot';
const PAGE = '/tests/world/floors/dev/walls.html';
const ALPHA = 1;
/** The three places: the map (the Bridge or the Courtyard) and the wall (the lower: the greater y). */
const PLACES = [
  { name: 'courtyard-upper', bridge: false, lower: false, says: "the Walled Courtyard's upper wall" },
  { name: 'courtyard-lower', bridge: false, lower: true, says: "the Walled Courtyard's lower wall" },
  { name: 'bridge-lower', bridge: true, lower: true, says: "the Bridge's lower rail" },
].filter((p) => typeof a.places !== 'string' || a.places.split(',').includes(p.name));
/** The stand-in marks, by lengths of this sheet (L) from where the rider stands: a ring whose middle lies inside the face, a lane that runs out over it. */
const RING = { besideL: -2.3, insideL: 0.7, rL: 1.5 };
const LANE = { fromBesideL: 1.2, toBesideL: 3.0, fromInsideL: 2.6, toOutsideL: 0.4, rL: 0.45 };

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--out', PACK_OUT], { cwd: ROOT, encoding: 'utf8' });
process.stdout.write(packed.stdout.split('\n').slice(-2).join('\n'));
if (packed.status !== 0) { process.stderr.write(packed.stdout + packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/floors/dev/walls.html'] },
  cacheDir: at('out/work/floors/.vite-walls'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) for (const place of PLACES) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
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
    await page.waitForFunction(() => Boolean(window.wallsDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the walls page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const started = await page.evaluate(([s, br]) => window.wallsDev.startRun('computer', s, br), [seed, place.bridge]);
    const got = place.bridge
      ? await page.evaluate(([x, y, n, sec, lo]) => window.wallsDev.rideAlong(x, y, n, sec, lo), [inside[0], inside[1], near, seconds, place.lower])
      : await page.evaluate(([x, y, n, sec, lo]) => window.wallsDev.rideToCorner(x, y, n, sec, false, lo), [inside[0], inside[1], near, seconds, place.lower]);
    if (got.end !== 'reached') { failed = true; console.error(`foot still: ${name}, ${place.name}: the rider did not reach his place (${got.end})`); }
    // A STILL THAT IS READ BY ROWS IS DRAWN AT REST: the scene's shake moves and rolls the whole picture, and a
    // rolled face line is no row. The knight stands (no steer) a step of the wait at a time until the scene's
    // shake is nothing, at most `--rest` seconds of the rules' clock.
    let shake = await page.evaluate(() => window.wallsDev.shakeNow());
    for (let waited = 0; (shake.x !== 0 || shake.y !== 0 || shake.roll !== 0) && waited < rest; waited += REST_STEP_S) {
      const stood = await page.evaluate(([w]) => window.wallsDev.stand(w), [REST_STEP_S]);
      got.tick = stood.tick; got.clockS = stood.clockS; got.enemies = stood.enemies;
      shake = await page.evaluate(() => window.wallsDev.shakeNow());
    }
    if (shake.x !== 0 || shake.y !== 0 || shake.roll !== 0) { failed = true; console.error(`foot still: ${name}, ${place.name}: the picture is not at rest after ${rest} s: ${JSON.stringify(shake)}`); }
    const stoodAt = await page.evaluate(() => window.wallsDev.thingsNow());
    got.x = stoodAt.rider.x; got.y = stoodAt.rider.y;
    const view = await page.evaluate(() => window.wallsDev.viewNow());
    errors.length = 0;
    const door = await page.evaluate(([b]) => window.wallsDev.world(b), [`/${PACK_OUT}/`]);
    if (!door.ready || !door.stood || !door.ground || !door.wall || door.faults.length) { failed = true; console.error(`foot still: ${name}, ${place.name}: the door: ${JSON.stringify(door)}`); }
    // The face of the wall and the way into the ground from it.
    const face = place.lower ? started.bounds.y1 : started.bounds.y0;
    const into = place.lower ? -1 : 1;
    const shapes = [
      { kind: 'circle', x: got.x + RING.besideL, y: face + into * RING.insideL, r: RING.rL },
      { kind: 'capsule', x0: got.x + LANE.fromBesideL, y0: face + into * LANE.fromInsideL, x1: got.x + LANE.toBesideL, y1: face - into * LANE.toOutsideL, r: LANE.rL },
    ];
    const ids = await page.evaluate(([l]) => window.wallsDev.marks(l), [{ shapes, cls, share }]);
    const stills = [['none', 'none', true], ['marks', 'none', false], ['wall', 'wall', true], ['before-0', 'before', true], ['before-1', 'before', false], ['after-0', 'after', true], ['after-1', 'after', false]];
    for (const [kind, mode, hidden] of stills) {
      await page.evaluate(([m, h]) => window.wallsDev.wallOrder(m, h), [mode, hidden ? ids : []]);
      const shot = await page.evaluate(([al]) => ({ counts: window.wallsDev.show(al), url: window.wallsDev.png(al), order: window.wallsDev.orderNow() }), [ALPHA]);
      const file = `${OUT}/foot-${name}-${place.name}-${kind}.png`;
      writeFileSync(at(file), pngBytes(shot.url));
      facts.push({ file, window: name, width, height, place: place.name, says: place.says, still: kind, order: shot.order, marksHidden: hidden, seed, level: started.level, bounds: started.bounds, face, into, tick: got.tick, clockS: got.clockS, bodies: got.enemies, rider: { x: got.x, y: got.y }, shake, view, pxPerL: Math.max(width / view.w, height / view.h), marks: { ids, shapes, class: cls, share }, counts: shot.counts });
      console.log(`foot still: ${file}  ${width}x${height}  ${started.level}, tick ${got.tick}; ${kind}: marks listed ${shot.order.marks}, walls laid after them ${shot.order.wallsLaidAfterTheMarks}, walls handed ${shot.counts.walls}`);
      if ((mode === 'before' || mode === 'after') && !(shot.order.wallsLaidAfterTheMarks > 0)) { failed = true; console.error(`foot still: ${name}, ${place.name}, ${kind}: no wall was laid after the marks`); }
    }
    if (errors.length) { failed = true; console.error(`foot still: errors of the page at ${name}, ${place.name}: ${errors.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`foot still: ${name}: requests to another site: ${outside.length}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const dirty = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'status', '--porcelain', '--untracked-files=no'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim().split('\n').filter(Boolean);
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ made: `node tests/world/floors/dev/foot-still.mjs --windows ${names.join(',')} --in ${inside.join(',')} --near ${near} --seconds ${seconds} --seed ${seed} --share ${share} --class ${cls}`, tree, changedFilesOfTheTree: dirty, browser: version, drawing, ring: RING, lane: LANE, stills: facts }, null, 1) + '\n');
  console.log(`foot still: ${version}, ${drawing}; the tree ${tree}${dirty.length ? `, with ${dirty.length} changed files` : ''}`);
} catch (e) {
  failed = true;
  console.error(`foot still: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
