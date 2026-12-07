// THE PICTURES OF THE FILM `the gallop of Holy stage 3, AS IT WAS beside THE ARC SHORTER` (the lead's ruling of Dec 7,
// 2026, 10:43 AM MT on the look of fe0a6fc2: `YOUR PICK (2) YES, the arc shorter, as the working trade ... a film by
// the games page of the gallop as built beside (2), upright phone and computer at true size, true speed then a
// quarter, on the palest and the darkest floor`). A SCRATCH DRIVER, the sibling of far-halt-film.mjs and built as it
// is: it opens the rider's own proof page (src/world/rider/dev/level.html) in one of the film's windows, steps the
// recorded ride to the step of the wing's marks (no foe on the field), lets the stick go so that he and the view
// stand, and then, a tick of the game a picture, sets him at the gallop on the palest and on the darkest piece of
// floor (the page's own `pose`) with the sweep's age told in his item's own `sweepAt` (riderLevel.wing) and cuts him
// twice: AS BUILT NOW (the rig's own `wing.raised.sweep`: the arc shorter) and AS IT WAS (riderLevel.beat: the rig's
// own beat with the near wing's figures at the gallop alone changed for those of b528fba9, read by name from
// holy-sweep-film.json `offer`, laid in the rig's place by the page alone). The rig is not touched.
// It stops unless: the page said no error; the rig turns the near wing alike on every key of the gallop and less far
// than it was turned; on every tick with the wing at rest the two pictures are one; on every tick the beat is whole
// they differ; every key of the rig's `gallop` was laid while the film ran.
//   node assets-src/mount-destrier/gallop-arc-film.mjs --window <a window of gallop-arc-film.json> --place "dx,dy;dx,dy" [--base /out/work/rider/sweep/assets/]
// Into out/work/rider/gallop-arc-film/cuts-<window>/ (scratch, never committed): the pictures and film.json;
// gallop-arc-film.py makes the film and the sheet of them.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/out/work/rider/sweep/assets/';
const pick = JSON.parse(readFileSync(at('assets-src/mount-destrier/gallop-arc-film.json'), 'utf8'));
if (!pick.windows.includes(a.window)) throw new Error(`--window: one of ${pick.windows.join(', ')}`);
const OUT = `out/work/rider/gallop-arc-film/cuts-${a.window}`;
const was = JSON.parse(readFileSync(at(`assets-src/mount-destrier/${pick.wasFrom}`), 'utf8'))[pick.wasKey];
const marks = JSON.parse(readFileSync(at('assets-src/mount-destrier/wing-cut-marks.json'), 'utf8'));
const rig = JSON.parse(readFileSync(at('src/world/rider/rig.json'), 'utf8'));
const replay = 'replays/la1-1-none-seed-0.json';
const file = JSON.parse(readFileSync(at(replay), 'utf8'));
const w = config().windows[a.window];
if (!w) throw new Error(`no window ${a.window} in config/showcase.json`);
const places = String(a.place ?? '').split(';').map((q) => q.split(',').map(Number));
if (places.length < 2 || !places.every((q) => q.length === 2 && q.every(Number.isFinite))) throw new Error('--place "dx,dy;dx,dy": the palest and the darkest piece of floor (moment-proof.py floor-pick)');
const high = rig.wing.raised, stage = high.fromStage;
const GAITS = ['gallop'];
const rad = (deg) => deg * Math.PI / 180;
const wasNear = [was.near.gallop[0], was.near.gallop[1], rad(was.near.gallop[2])];
const nowNear = high.sweep[rig.gallop[0]][high.near];
for (const key of rig.gallop) if (high.sweep[key][high.near].some((v, i) => v !== nowNear[i])) throw new Error(`the rig turns the near wing on ${key} otherwise than on ${rig.gallop[0]}`);
if (!(Math.abs(nowNear[2]) < Math.abs(wasNear[2])) || Math.sign(nowNear[2]) !== Math.sign(wasNear[2])) throw new Error(`the rig turns the near wing ${nowNear[2]} at the gallop; it was ${wasNear[2]}`);
/** The page's hand of AS IT WAS: the rig's own beat, the near wing's figures on the keys of the gallop alone changed (and so what the speed lost adds to them). */
const handWas = () => ({
  sweep: Object.fromEntries(Object.keys(high.sweep).map((key) => [key, rig.gallop.includes(key) ? { ...high.sweep[key], [high.near]: wasNear } : high.sweep[key]])),
  sweepStop: { ...high.sweepStop, [high.near]: [0, 1, 2].map((i) => high.sweep[rig.halt[0]][high.near][i] - wasNear[i]) },
});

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
  // the beat as the painter plays it (the rig's shares of the cue)
  const cue = rig.wing.cueS * loaded.hz;
  const opened = Math.ceil(rig.wing.beat[0][1] * cue), closing = Math.ceil(rig.wing.beat.slice(0, -1).reduce((to, b) => to + b[1] * cue, 0)), over = Math.ceil(rig.wing.beat.reduce((to, b) => to + b[1] * cue, 0));
  const stood = await page.evaluate((s) => window.riderLevel.stepTo(s), marks.proof.step);
  if (stood.enemies !== 0) throw new Error(`${stood.enemies} foes on the field at step ${stood.step}`);
  await page.evaluate(([p, q]) => window.riderLevel.letGo(p, q), [stood.step, file.steps + 1]);
  const start = await page.evaluate(() => window.riderLevel.where());
  /** One tick: every gait on every floor, each hand in turn; the pictures in that order. */
  const shoot = (age, hands) => page.evaluate(([age, hands, start, places, floors, gaits, stage, box]) => {
    const out = [];
    for (const gait of gaits) for (const f of floors) {
      window.riderLevel.pose(gait, 1);
      const now = window.riderLevel.where();
      window.riderLevel.place(start.x + places[f][0] - now.x, start.y + places[f][1] - now.y);
      window.riderLevel.wing(stage, age, null);
      for (const hand of hands) { window.riderLevel.beat(hand); out.push(window.riderLevel.cut(0, box)); }
    }
    window.riderLevel.beat(null);
    return out;
  }, [age, hands, start, places, pick.floors, GAITS, stage, pick.boxL]);
  const sha = (url) => createHash('sha256').update(pngBytes(url)).digest('hex');
  const facts = { note: 'MADE BY assets-src/mount-destrier/gallop-arc-film.mjs: scratch, never committed.', browser: version, drawing, window: w.name, windowKey: a.window, width: w.width, height: w.height, replay, base: packBase, treeData: loaded.treeData, sameData: loaded.sameData, hz: loaded.hz,
    step: stood.step, foes: stood.enemies, stage, boxL: pick.boxL, places, floors: pick.floors, gaits: GAITS, cueTicks: cue, opened, closing, over };
  {
    const hand = handWas();
    const ages = [];
    for (let s = 0; s < pick.sweeps; s++) { for (let i = 0; i < pick.leadTicks; i++) ages.push(null); for (let t = 0; t < over; t++) ages.push(t); for (let i = 0; i < pick.tailTicks; i++) ages.push(null); }
    const ticks = [], keys = { gallop: new Set() };
    let differ = 0;
    for (const [k, age] of ages.entries()) {
      if (k > 0) await page.evaluate((s) => window.riderLevel.stepTo(s), stood.step + k);
      const got = await shoot(age, [null, hand]);
      const one = { k, age, keys: {}, differs: {} };
      let n = 0;
      for (const gait of GAITS) for (const f of pick.floors) {
        const built = got[n++], offer = got[n++], same = sha(built.url) === sha(offer.url);   // `built`: as built now; `offer`: as it was
        if (age === null && !same) throw new Error(`tick ${k}, ${gait}, floor ${f}: the wing at rest, and the picture as it was is not the one as built now`);
        if (age !== null && age >= opened && age < closing && same) throw new Error(`tick ${k}, ${gait}, floor ${f}: the beat whole (${age} ticks after the sweep), and the picture as it was is the one as built now`);
        if (!same) differ++;
        one.keys[gait] = built.state; one.differs[`${gait}-${f}`] = !same; keys[gait].add(built.state);
        if (built.state !== offer.state || !rig[gait].includes(built.state)) throw new Error(`tick ${k}, ${gait}: the keys ${built.state} and ${offer.state}`);
        writeFileSync(at(`${OUT}/${String(k).padStart(4, '0')}-${gait}-${f}-now.png`), pngBytes(built.url));
        writeFileSync(at(`${OUT}/${String(k).padStart(4, '0')}-${gait}-${f}-was.png`), pngBytes(offer.url));
        facts.pxPerL = built.pxPerL;
      }
      ticks.push(one);
    }
    if ([...keys.gallop].sort().join() !== [...rig.gallop].sort().join()) throw new Error(`the keys of the gallop laid through the film: ${[...keys.gallop].join(',')}; the rig's: ${rig.gallop.join(',')}`);
    Object.assign(facts, { was: was.near.gallop, nowDeg: nowNear[2] * 180 / Math.PI, nowNear, wasFrom: `${pick.wasFrom} \`${pick.wasKey}\``, hand, now: { sweep: high.sweep, sweepStop: high.sweepStop }, ticks, keysSeen: { gallop: [...keys.gallop].sort() }, picturesThatDiffer: differ });
    console.log(`film: ${ages.length} ticks, ${ages.length * 4} pictures; the beat ${over} ticks (whole from ${opened} to ${closing}); keys ${facts.keysSeen.gallop.join(',')}; ${differ} pairs differ`);
  }
  await page.evaluate(() => { window.riderLevel.wing(null, null, null); window.riderLevel.pose(null, null); window.riderLevel.place(null, 0); });
  if (errors.length) throw new Error(`the page said: ${errors.slice(0, 5).join(' | ')}`);
  await context.close();
  writeFileSync(at(`${OUT}/film.json`), `${JSON.stringify(facts, null, 1)}\n`);
} catch (e) {
  console.error(String(e?.stack ?? e));
  failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
