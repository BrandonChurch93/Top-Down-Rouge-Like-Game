// THE PICTURES OF THE FILM `the sweep's beat at Holy stage 3, AS BUILT beside ONE OFFER` (the lead's row of Dec 7,
// 2026, 8:09 AM MT: `ONE film of the beat as built at stage 3, gallop and halt, palest and darkest floor, upright
// phone at true size, true speed then a quarter; beside it in the same film ONE offer ... no cut, no new picture,
// nothing wired beyond a dev page`). A SCRATCH DRIVER: it opens the rider's own proof page
// (src/world/rider/dev/level.html) in the film's window, steps the recorded ride to the step of the wing's marks
// (no foe on the field), lets the stick go so that he and the view stand, and then, a tick of the game a picture,
// sets him on the palest and on the darkest piece of floor at the gallop and at the halt (the page's own `pose`,
// as the sheets of Holy stage 3 do) with the sweep's age told in his item's own `sweepAt` (riderLevel.wing) and cuts
// him twice: AS BUILT (the rig's own `wing.raised.sweep`) and THE OFFER (riderLevel.beat: the picks of
// holy-sweep-film.json `offer` laid in the rig's place by the page alone; index.ts `Proof.sweep`). The rig is not
// touched, the game gives no such hand.
// It stops unless: the page said no error; on every tick with the wing at rest the offer's picture IS the built one;
// on every tick the beat is whole they differ; the horse changed keys at the gallop while the film ran.
//   node assets-src/mount-destrier/holy-sweep-film.mjs --place "dx,dy;dx,dy" [--base /out/work/rider/sweep/assets/]
//   node assets-src/mount-destrier/holy-sweep-film.mjs --place "..." --tries     (stills of `tries` where the beat is whole)
// Into out/work/rider/sweep-film/ (scratch, never committed): the pictures and film.json; holy-sweep-film.py makes
// the film and the sheet of them.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/out/work/rider/sweep/assets/';
const OUT = a.tries ? 'out/work/rider/sweep-film/tries' : 'out/work/rider/sweep-film/cuts';
const pick = JSON.parse(readFileSync(at('assets-src/mount-destrier/holy-sweep-film.json'), 'utf8'));
const marks = JSON.parse(readFileSync(at('assets-src/mount-destrier/wing-cut-marks.json'), 'utf8'));
const rig = JSON.parse(readFileSync(at('src/world/rider/rig.json'), 'utf8'));
const replay = 'replays/la1-1-none-seed-0.json';
const file = JSON.parse(readFileSync(at(replay), 'utf8'));
const w = config().windows[pick.window];
if (!w) throw new Error(`no window ${pick.window} in config/showcase.json`);
const places = String(a.place ?? '').split(';').map((q) => q.split(',').map(Number));
if (places.length < 2 || !places.every((q) => q.length === 2 && q.every(Number.isFinite))) throw new Error('--place "dx,dy;dx,dy": the palest and the darkest piece of floor (moment-proof.py floor-pick)');
const high = rig.wing.raised, stage = high.fromStage;
const GAITS = ['gallop', 'halt'];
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
  const facts = { note: 'MADE BY assets-src/mount-destrier/holy-sweep-film.mjs: scratch, never committed.', browser: version, drawing, window: w.name, width: w.width, height: w.height, replay, base: packBase, treeData: loaded.treeData, sameData: loaded.sameData, hz: loaded.hz,
    step: stood.step, foes: stood.enemies, stage, boxL: pick.boxL, places, floors: pick.floors, gaits: GAITS, cueTicks: cue, opened, closing, over };
  if (a.tries) {
    const got = await shoot(opened, [null, ...pick.tries.map(handOf)]);
    const rest = await shoot(null, [null]);
    let n = 0;
    for (const gait of GAITS) for (const f of pick.floors) {
      writeFileSync(at(`${OUT}/${gait}-${f}-rest.png`), pngBytes(rest[n / (pick.tries.length + 1)].url));
      for (const name of ['built', ...pick.tries.map((t) => t.name)]) writeFileSync(at(`${OUT}/${gait}-${f}-${name}.png`), pngBytes(got[n++].url));
    }
    facts.pxPerL = got[0].pxPerL; facts.tries = pick.tries;
  } else {
    const hand = handOf(pick.offer);
    const ages = [];
    for (let s = 0; s < pick.sweeps; s++) { for (let i = 0; i < pick.leadTicks; i++) ages.push(null); for (let t = 0; t < over; t++) ages.push(t); for (let i = 0; i < pick.tailTicks; i++) ages.push(null); }
    const ticks = [], keys = { gallop: new Set(), halt: new Set() };
    let differ = 0;
    for (const [k, age] of ages.entries()) {
      if (k > 0) await page.evaluate((s) => window.riderLevel.stepTo(s), stood.step + k);
      const got = await shoot(age, [null, hand]);
      const one = { k, age, keys: {}, differs: {} };
      let n = 0;
      for (const gait of GAITS) for (const f of pick.floors) {
        const built = got[n++], offer = got[n++], same = sha(built.url) === sha(offer.url);
        if (age === null && !same) throw new Error(`tick ${k}, ${gait}, floor ${f}: the wing at rest, and the offer's picture is not the built one`);
        if (age !== null && age >= opened && age < closing && same) throw new Error(`tick ${k}, ${gait}, floor ${f}: the beat whole (${age} ticks after the sweep), and the offer's picture is the built one`);
        if (!same) differ++;
        one.keys[gait] = built.state; one.differs[`${gait}-${f}`] = !same; keys[gait].add(built.state);
        if (built.state !== offer.state || !rig[gait].includes(built.state)) throw new Error(`tick ${k}, ${gait}: the keys ${built.state} and ${offer.state}`);
        writeFileSync(at(`${OUT}/${String(k).padStart(4, '0')}-${gait}-${f}-built.png`), pngBytes(built.url));
        writeFileSync(at(`${OUT}/${String(k).padStart(4, '0')}-${gait}-${f}-offer.png`), pngBytes(offer.url));
        facts.pxPerL = built.pxPerL;
      }
      ticks.push(one);
    }
    if (keys.gallop.size < 2) throw new Error(`the horse held one key at the gallop through the film: ${[...keys.gallop].join(',')}`);
    Object.assign(facts, { offer: pick.offer, hand, ticks, keysSeen: { gallop: [...keys.gallop].sort(), halt: [...keys.halt].sort() }, picturesThatDiffer: differ });
    console.log(`film: ${ages.length} ticks, ${ages.length * 8} pictures; the beat ${over} ticks (whole from ${opened} to ${closing}); keys ${facts.keysSeen.gallop.join(',')} | ${facts.keysSeen.halt.join(',')}; ${differ} pairs differ`);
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
