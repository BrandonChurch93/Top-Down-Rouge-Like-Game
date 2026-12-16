// A REAL LEVEL WITH A FREEZE AT ITS FULLEST (the lead's order of Dec 6, 2026, 8:18 AM MT, for the fifth way of the
// ice's veil: "the draws MEASURED, not read ... on a real level with a Freeze at its fullest (139 held at once if a
// ride gives it), frame at the 95th and draw calls a frame before and after"; "a real level with a Freeze, stills at
// 100 and 300 percent, computer and upright phone, palest and darkest floor"; "ONE trial beside it ...: the added lay
// in the ice's colour and not the body's own"). The real level of land 1 on the page of the bodies (dev.ts): the
// game's own painted floor, marks, effects, knight and great bodies, the real rules. THE FREEZE IS THE RULES' OWN: the
// Stillwater Phial (src/sim/field/index.ts: every ordinary body on screen is asked the Freeze once), touched in a
// STORED RIDE of the repo that the page plays step for step (dev.ts, startReplay, replayTo). Nothing is written.
//   node src/world/bodies/dev/ice-phial.mjs [--cases wide,phoneUpright,cap] [--into 12] [--pictures 120] [--out out/work/bodies/phial]
// WHICH RIDES (CASES, below; THE STEPS ARE FOUND AT EACH RUN, phial-scan.mjs, and those named here are of that
// morning's rides). MEASURED Dec 6, 2026, 8:37 AM MT on main fe55e8f6 by playing every committed ride with
// the rules alone (each step: the Phials on the field and the bodies held, before and after): the fullest Freeze a
// committed ride gives is, on the computer, 103 held in view of 103 (replays/la1-1-none-seed-0.json, step 35200); on
// the upright phone 52 of 52 (judged/la1-1-none-seed-20261202-phone-upright.json, step 40992). The judged ride of the
// computer (seed 20261202) meets no Phial at all, and the page's own rider met none in 900 s of that seed (no Phial
// lay on the field). NO RIDE GIVES 139 HELD AT ONCE. So a third case, `cap`, is A STAND-IN OF THE PAGE and is said so
// wherever its figures stand: the judged ride of the computer at the step of its fullest view (142 bodies in view,
// step 41166), every living body shown frozen in a copy of the state (dev.ts, standInAll); it is timed, not shown.
// Of each case's tick (`--into` steps after the touch, so that the ice stands whole; fewer where the Freeze is cut
// short by the level's end, and the case's record says how many):
//  - THE STILLS (PNG; not of `cap`): the veil's ways (dev.ts, veilWay): `built` (the game: the body in the ice's
//    colour, and the same picture added over a danger mark alone), `tint` (the colour alone), `all` (the fifth way on
//    every held baked body: the same picture added), `shape` (the trial: the frame's shape in the ice's colour added
//    in that picture's place); and `floor`: no body, no ice, no health mark, no mark of danger (dev.ts, hold), for
//    the floor under each held body.
//  - THE DRAW CALLS of one picture in each way and in `game` (no wrap of the page at all), counted on the canvas'
//    own context.
//  - THE TIME of one picture in each way, each picture one call timed from outside the page (the page reads no clock),
//    the ways in turns of ten; what a call into the page costs is measured and taken off.
// Facts to <out>/PHIAL.json. The page is served by Vite's dev server (not the built site).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';
import { fullestFreeze, scanRide } from './phial-scan.mjs';

const a = args();
const cfg = config();
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/phial';
/**
 * THE JUDGED RIDE OF A LEVEL IN A WINDOW'S OWN SHAPE, FOUND FROM THE FOLDER, NOT TYPED (the lead's pr412 (2), Dec 16,
 * 2026, 12:09 AM MT: "each typed ride gives place to the ride of the same level and window that the judged folder
 * holds, the lowest setting where it holds several; where it holds none of that level and window, stop"; the typed
 * rides were of seed 20261202, which the folder holds in no window any more). By the file's own name, the rider none
 * (tools/lib/judged-ride.mjs, replayName: level, rider, seed, window), as ice-come-still.mjs lists the folder, so that
 * rides made anew move it with no edit here. To undo: the typed names again.
 */
const judgedRide = (level, end) => {
  const held = readdirSync(at('judged')).map((f) => new RegExp(`^${level}-none-seed-(\\d+)-${end}\\.json$`).exec(f)).filter((m) => m !== null);
  if (held.length === 0) throw new Error(`STOP (pr412 (2)): the judged folder holds no ride of ${level}, rider none, in the window ${end}`);
  return `judged/${held.sort((x, y) => Number(x[1]) - Number(y[1]))[0][0]}`;
};
/**
 * The cases: a window, the stored rides of the repo it may play, and whether the Freeze is the page's stand-in. NEITHER
 * THE RIDE NOR THE STEP IS TYPED AS FOUND: each of a case's rides is played with the rules alone at each run
 * (phial-scan.mjs, scanRide), and the case takes the ride and the step of the fullest Freeze by a Phial among them (the
 * step after which a Phial fewer lies on the field and the most bodies in view are held: fullestFreeze), so that rides
 * made anew move both with no edit here (T52's second head made the judged rides anew, and the upright phone's ride
 * of the seed touched no Phial any more: MEASURED Dec 6, 2026, 11:21 AM MT). A case's rides are of ITS WINDOW'S OWN
 * SHAPE: the page plays a stored ride in the view it was made in alone (dev.ts, startReplay: "this window is another
 * shape, and the ride in it is not the stored ride"; MEASURED 11:46 AM MT with the sideways phone's ride in the
 * upright window), so the sideways phone's fuller Freeze is no ride of the upright phone's case. Of the stand-in: the
 * first ride, at the step of its fullest view.
 */
const CASES = {
  wide: { window: 'wide', rides: ['replays/la1-1-none-seed-0.json'], standIn: false },
  phoneUpright: { window: 'phoneUpright', rides: [judgedRide('la1-1', 'phone-upright')], standIn: false },
  // the heaviest Freeze by a Phial any stored ride gives (the scan of every ride, alone, Dec 6, 2026, 1:13 PM MT): the
  // lead's row of 1:10 PM MT, what the game's way of today costs at its worst
  // THE MEASURE'S OWN RIDE (the lead's ruling of Dec 7, 2026, 5:54 AM MT: "the ride is YOUR MEASURES OWN, no judged view
  // moves"): since the rides of round T56 neither judged ride of the sideways phone bears a Phial, so the capture builder
  // made one for this measure by his --ride (LA1.1, rider none, the sideways phone, seed 20261203, on the joined head
  // c7b52d26 of round T57) and the bodies builder commits it in dev/rides/. It is no ride of the gate and no judged view.
  // SINCE ROUND B2 OF T62 (main 817cc4b7, Dec 10, 2026): every stored ride was recorded anew; the own ride was made anew
  // by the capture builder too and bears three Phials (phial-scan.mjs, 1:31 AM MT Dec 10); the judged ride of LA1.5 on
  // this window is now of seed 20261203 and bears none.
  phoneSideways: { window: 'phoneSideways', rides: [judgedRide('la1-1', 'phone-sideways'), judgedRide('la1-5', 'phone-sideways'), 'src/world/bodies/dev/rides/la1-1-none-seed-20261203-phone-sideways.json'], standIn: false },
  cap: { window: 'wide', rides: [judgedRide('la1-1', 'wide')], standIn: true },
  // THE STAND-IN AT EACH WINDOW'S CAP (the keeper's row O1216; work/manager/BUILD-53.md point 6 (d): "And MEASURED: the
  // frame's time with a whole pack frozen at each window's cap"; Dec 10, 2026): as `cap`, on the judged ride of the same
  // level and seed in each other window's own shape (its own cap row: rows.mjs, pageRowOf). Timed, not shown.
  capIpad: { window: 'ipad', rides: [judgedRide('la1-1', 'ipad')], standIn: true },
  capPhoneUpright: { window: 'phoneUpright', rides: [judgedRide('la1-1', 'phone-upright')], standIn: true },
  capPhoneSideways: { window: 'phoneSideways', rides: [judgedRide('la1-1', 'phone-sideways')], standIn: true },
};
const NAMES = typeof a.cases === 'string' ? a.cases.split(',') : Object.keys(CASES);
const INTO = num(a.into, 12), PICTURES = num(a.pictures, 120);
/** How many pictures of one way are timed before the next way's turn. The page's own, no number of the game. */
const TURN = 10;
const WAYS = ['game', 'built', 'tint', 'all', 'shape'];

// THE STEPS, FOUND (the rules alone, before any page is opened)
for (const name of NAMES) if (!CASES[name]) throw new Error(`there is no case "${name}" (${Object.keys(CASES).join(', ')})`);
{
  const rules = await openRules();
  try {
    for (const name of NAMES) {
      const c = CASES[name];
      if (c.standIn) {
        c.ride = c.rides[0];
        const scan = scanRide(rules, c.ride);
        c.step = scan.most.step;
        console.log(`bodies ice phial: ${name}: FOUND by the rules alone in ${c.ride}: step ${c.step}, the ride's fullest view, ${scan.most.n} bodies`);
        continue;
      }
      let best = null;
      for (const ride of c.rides) {
        const f = fullestFreeze(scanRide(rules, ride));
        console.log(`bodies ice phial: ${name}: ${ride}: ${f === null ? 'touches no Stillwater Phial' : `its fullest Freeze by a Phial at step ${f.step}, ${f.heldInView} held in view of ${f.inView}`}`);
        if (f !== null && (best === null || f.heldInView > best.f.heldInView)) best = { ride, f };
      }
      // A CASE NOT HAD (Dec 7, 2026, 4:53 AM MT; MEASURED on the joined head 86ef8dca, whose two rides of the sideways
      // phone bear no Phial at all): the builder records no ride, so the case is left out of the stills and the times
      // and SAID in the facts (`notHad`), which the record and its test carry by name.
      if (best === null) {
        c.notHad = `no stored ride of this window touches a Stillwater Phial (played with the rules alone: ${c.rides.join(', ')})`;
        console.log(`bodies ice phial: ${name}: NOT HAD: ${c.notHad}`);
        continue;
      }
      c.ride = best.ride;
      c.step = best.f.step;
      // a Freeze cut short (the level ends on it) is drawn at its last step with a body held in view
      c.into = Math.min(INTO, best.f.lasts);
      console.log(`bodies ice phial: ${name}: FOUND by the rules alone in ${c.ride}: step ${c.step}, the fullest Freeze by a Phial of the case's rides, ${best.f.heldInView} held in view of ${best.f.inView}; a body is held in view for ${best.f.lasts} steps after it, drawn ${c.into} steps into it${c.into < INTO ? ` (NOT the ${INTO} at which the ice stands whole: the Freeze is cut short)` : ''}`);
    }
  } finally { await rules.close(); }
}
const HAD = NAMES.filter((name) => CASES[name].notHad === undefined);
if (!HAD.some((name) => !CASES[name].standIn)) throw new Error(`no case of ${NAMES.join(', ')} touches a Stillwater Phial: there is nothing to measure (node src/world/bodies/dev/phial-scan.mjs)`);

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const ms = (from) => Number(process.hrtime.bigint() - from) / 1e6;
const sorted = (list) => [...list].sort((x, y) => x - y);
const mid = (list) => sorted(list)[Math.floor(list.length / 2)];
const round = (n) => Math.round(n * 1000) / 1000;
const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const facts = { tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`, into: INTO, browser: version, drawing, page: 'Vite\'s dev server, not the built site', picturesTimed: PICTURES, cases: {}, notHad: Object.fromEntries(NAMES.filter((name) => CASES[name].notHad !== undefined).map((name) => [name, CASES[name].notHad])) };
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of HAD) {
    const c = CASES[name];
    if (!c) throw new Error(`there is no case "${name}" (${Object.keys(CASES).join(', ')})`);
    const { width, height } = cfg.windows[c.window];
    const file = JSON.parse(readFileSync(at(c.ride), 'utf8'));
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
    // the game's own floor, marks, effects, knight and great bodies, as the app's `install` names them; the bodies'
    // painters are the game's own lines (load: installBodies), not the page's counted ones (no paint('on'))
    const marks = await page.evaluate(() => { window.bodiesDev.floorOn(); return window.bodiesDev.marksOn(); });
    const game = await page.evaluate(() => window.bodiesDev.gameOn());
    const t0 = process.hrtime.bigint();
    await page.evaluate((f) => window.bodiesDev.startReplay(f), file);
    const before = await page.evaluate((n) => { window.bodiesDev.replayTo(n); return window.bodiesDev.heldNow(); }, c.step - 1);
    const touch = await page.evaluate((n) => { window.bodiesDev.replayTo(n); return window.bodiesDev.heldNow(); }, c.step);
    const found = await page.evaluate(([n, all]) => { window.bodiesDev.replayTo(n); window.bodiesDev.standInAll(all); return window.bodiesDev.heldNow(); }, [c.step + (c.standIn ? 0 : c.into), c.standIn]);
    const heldInView = found.held.filter((h) => h.inView);
    const w = { window: c.window, width, height, ride: c.ride, seed: file.seed, capRow: file.capRow, step: c.step + (c.standIn ? 0 : c.into), into: c.standIn ? 0 : c.into, freeze: c.standIn ? 'A STAND-IN OF THE PAGE: every living body shown frozen in a copy of the state' : `the rules' own: the Stillwater Phial touched at step ${c.step} (held ${before.held.length} before the step, ${touch.held.length} after; Phials on the field ${before.phials} and ${touch.phials})`,
      marks, game, rideMs: round(ms(t0)), tick: found.tick, clockS: found.clockS, pxPerL: found.pxPerL, enemies: found.enemies, inView: found.inView,
      held: { all: found.held.length, inView: heldInView.length, bakedInView: heldInView.filter((h) => h.baked).length, bodies: found.held } };
    facts.cases[name] = w;
    console.log(`bodies ice phial: ${name}: ${c.ride} to step ${w.step} (tick ${found.tick}; ${(w.rideMs / 1000).toFixed(0)} s): ${w.freeze}; ${heldInView.length} held in view (${w.held.bakedInView} of baked parts) of ${found.inView} bodies in view; ${found.pxPerL.toFixed(2)} px a L`);
    if (!c.standIn && !(touch.held.length > before.held.length && touch.phials < before.phials)) { failed = true; console.error(`bodies ice phial: ${name}: step ${c.step} of ${c.ride} is no touch of a Phial on this tree (held ${before.held.length} to ${touch.held.length}, Phials ${before.phials} to ${touch.phials})`); await context.close(); continue; }
    if (heldInView.length === 0) { failed = true; console.error(`bodies ice phial: ${name}: no body is held in view`); await context.close(); continue; }
    // THE STILLS
    w.stills = {};
    for (const [what, way, held] of c.standIn ? [] : [['built', 'built', []], ['tint', 'tint', []], ['all', 'all', []], ['shape', 'shape', []], ['floor', 'game', ['bodies', 'ice', 'health', 'danger']]]) {
      const shot = await page.evaluate(([wy, h]) => { window.bodiesDev.hold([]); const wrapped = window.bodiesDev.veilWay(wy); const off = window.bodiesDev.hold(h); window.bodiesDev.glCalls(true); const url = window.bodiesDev.png(0); const calls = window.bodiesDev.glCalls(true); window.bodiesDev.hold([]); return { url, off, wrapped, calls }; }, [way, held]);
      const bytes = pngBytes(shot.url);
      const file = `${OUT}/phial-${name}-${what}.png`;
      writeFileSync(at(file), bytes);
      w.stills[what] = { file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), heldBack: shot.off, wrapped: shot.wrapped.wrapped, addedPictures: shot.calls.frost, drawCalls: shot.calls.draws };
    }
    // THE DRAW CALLS of one picture a way (the second of two: the first warms the pool)
    w.drawCalls = {};
    for (const way of WAYS) {
      w.drawCalls[way] = await page.evaluate((wy) => { const b = window.bodiesDev; b.veilWay(wy); b.pictures(1, 0); b.glCalls(true); b.pictures(1, 0); return b.glCalls(true); }, way);
    }
    // THE TIMES
    const times = Object.fromEntries(WAYS.map((m) => [m, []]));
    const empty = [];
    for (let done = 0; done < PICTURES; done += TURN) {
      for (const way of WAYS) {
        await page.evaluate((wy) => { window.bodiesDev.veilWay(wy); window.bodiesDev.pictures(2, 0); }, way);
        for (let i = 0; i < TURN; i++) {
          const t = process.hrtime.bigint();
          await page.evaluate(() => window.bodiesDev.pictures(1, 0));
          times[way].push(ms(t));
        }
      }
      for (let i = 0; i < TURN; i++) {
        const t = process.hrtime.bigint();
        await page.evaluate(() => window.bodiesDev.pictures(0, 0));
        empty.push(ms(t));
      }
    }
    await page.evaluate(() => window.bodiesDev.veilWay('game'));
    const call = mid(empty);
    w.timeMs = { aCallIntoThePage: round(call) };
    for (const way of WAYS) {
      const s = sorted(times[way]);
      w.timeMs[way] = { pictures: s.length, median: round(mid(s) - call), ninetyFifth: round(s[Math.floor(s.length * 0.95)] - call), worst: round(s[s.length - 1] - call) };
    }
    for (const way of ['built', 'all', 'shape']) w.timeMs[`${way}OverTint`] = { median: round(w.timeMs[way].median / w.timeMs.tint.median), ninetyFifth: round(w.timeMs[way].ninetyFifth / w.timeMs.tint.ninetyFifth) };
    console.log(`bodies ice phial: ${name}: draw calls a picture: ${WAYS.map((m) => `${m} ${w.drawCalls[m].draws} (${w.drawCalls[m].frost} added pictures)`).join(', ')}`);
    console.log(`bodies ice phial: ${name}: a picture, median / 95th ms: ${WAYS.map((m) => `${m} ${w.timeMs[m].median} / ${w.timeMs[m].ninetyFifth}`).join(', ')}; built over tint ${w.timeMs.builtOverTint.median} / ${w.timeMs.builtOverTint.ninetyFifth}; all over tint ${w.timeMs.allOverTint.median} / ${w.timeMs.allOverTint.ninetyFifth}; shape over tint ${w.timeMs.shapeOverTint.median} / ${w.timeMs.shapeOverTint.ninetyFifth}`);
    if (errors.length) { failed = true; console.error(`bodies ice phial: the page said: ${errors.join(' | ')}`); }
    await context.close();
    // after each case, so that a case that stops loses no other's facts
    writeFileSync(at(`${OUT}/PHIAL.json`), JSON.stringify(facts, null, 1) + '\n');
  }
  console.log(`bodies ice phial: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
