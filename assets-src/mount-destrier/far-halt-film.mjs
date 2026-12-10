// THE PICTURES OF THE FILM `the far wing at the halt, AS IT WAS beside AS BUILT NOW` (the lead's ruling of Dec 7, 2026,
// 9:58 AM MT on the look of 0cd56c53: `the far wing is not moved by the beat at the halt, as at the gallop, tone as
// built ... A FILM by the test page of the game before I take it (true speed and a quarter, upright phone, both
// floors), since motion is unknown from stills`). A SCRATCH DRIVER, the sibling of holy-sweep-film.mjs and built as it
// is: it opens the rider's own proof page (src/world/rider/dev/level.html) in the film's window, steps the recorded
// ride to the step of the wing's marks (no foe on the field), lets the stick go so that he and the view stand, and
// then, a tick of the game a picture, sets him at the halt on the palest and on the darkest piece of floor (the page's
// own `pose`) with the sweep's age told in his item's own `sweepAt` (riderLevel.wing) and cuts him twice: AS BUILT NOW
// (the rig's own `wing.raised.sweep`: the far wing still) and AS IT WAS (riderLevel.beat: the beat of b528fba9, read
// by name from holy-sweep-film.json `offer`, laid in the rig's place by the page alone). The rig is not touched.
// It stops unless: the page said no error; the rig's far wing is moved by no beat on every key; on every tick with
// the wing at rest the two pictures are one; on every tick the beat is whole they differ; every key of the rig's
// `halt` was laid while the film ran.
//   node assets-src/mount-destrier/far-halt-film.mjs --place "dx,dy;dx,dy" [--base /out/work/rider/sweep/assets/]
// Into out/work/rider/far-halt-film/ (scratch, never committed): the pictures and film.json; far-halt-film.py makes
// the film and the sheet of them.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/out/work/rider/sweep/assets/';
const OUT = 'out/work/rider/far-halt-film/cuts';
const pick = JSON.parse(readFileSync(at('assets-src/mount-destrier/far-halt-film.json'), 'utf8'));
const was = JSON.parse(readFileSync(at(`assets-src/mount-destrier/${pick.wasFrom}`), 'utf8'))[pick.wasKey];
const marks = JSON.parse(readFileSync(at('assets-src/mount-destrier/wing-cut-marks.json'), 'utf8'));
const rig = JSON.parse(readFileSync(at('src/world/rider/rig.json'), 'utf8'));
const replay = 'replays/la1-1-none-seed-0.json';
const file = JSON.parse(readFileSync(at(replay), 'utf8'));
const w = config().windows[pick.window];
if (!w) throw new Error(`no window ${pick.window} in config/showcase.json`);
const places = String(a.place ?? '').split(';').map((q) => q.split(',').map(Number));
if (places.length < 2 || !places.every((q) => q.length === 2 && q.every(Number.isFinite))) throw new Error('--place "dx,dy;dx,dy": the palest and the darkest piece of floor (moment-proof.py floor-pick)');
const high = rig.wing.raised, stage = high.fromStage;
const GAITS = ['halt'];
for (const key of Object.keys(high.sweep)) if (high.sweep[key][high.far].some((v) => v !== 0)) throw new Error(`the rig moves the far wing by the beat on ${key}`);
if (high.sweepStop[high.far].some((v) => v !== 0)) throw new Error('the rig moves the far wing by the beat with the speed lost');
const rad = (deg) => deg * Math.PI / 180;
/** The page's hand of an offer: the rig's own shape (`sweep` a key, `sweepStop` what the speed lost adds on a key of the gallop). */
const handOf = (offer) => {
  const one = (gait) => ({ [high.near]: [offer.near[gait][0], offer.near[gait][1], rad(offer.near[gait][2])], [high.far]: [offer.far[gait][0], offer.far[gait][1], rad(offer.far[gait][2])], [high.ring]: [0, 0, 0] });
  const beat = { gallop: one('gallop'), halt: one('halt') };
  return {
    sweep: Object.fromEntries(Object.keys(high.sweep).map((key) => [key, beat[rig.gallop.includes(key) ? 'gallop' : 'halt']])),
    sweepStop: Object.fromEntries([high.near, high.far, high.ring].map((n) => [n, [0, 1, 2].map((i) => beat.halt[n][i] - beat.gallop[n][i])])),
  };
};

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
  const facts = { note: 'MADE BY assets-src/mount-destrier/far-halt-film.mjs: scratch, never committed.', browser: version, drawing, window: w.name, width: w.width, height: w.height, replay, base: packBase, treeData: loaded.treeData, sameData: loaded.sameData, hz: loaded.hz,
    step: stood.step, foes: stood.enemies, stage, boxL: pick.boxL, places, floors: pick.floors, gaits: GAITS, cueTicks: cue, opened, closing, over };
  {
    const hand = handOf(was);
    const ages = [];
    for (let s = 0; s < pick.sweeps; s++) { for (let i = 0; i < pick.leadTicks; i++) ages.push(null); for (let t = 0; t < over; t++) ages.push(t); for (let i = 0; i < pick.tailTicks; i++) ages.push(null); }
    const ticks = [], keys = { halt: new Set() };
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
    if ([...keys.halt].sort().join() !== [...rig.halt].sort().join()) throw new Error(`the keys of the halt laid through the film: ${[...keys.halt].join(',')}; the rig's: ${rig.halt.join(',')}`);
    Object.assign(facts, { was, wasFrom: `${pick.wasFrom} \`${pick.wasKey}\``, hand, now: { sweep: high.sweep, sweepStop: high.sweepStop }, ticks, keysSeen: { halt: [...keys.halt].sort() }, picturesThatDiffer: differ });
    console.log(`film: ${ages.length} ticks, ${ages.length * 4} pictures; the beat ${over} ticks (whole from ${opened} to ${closing}); keys ${facts.keysSeen.halt.join(',')}; ${differ} pairs differ`);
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
