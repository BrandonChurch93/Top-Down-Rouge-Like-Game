// THE FRAME'S TIME ON THE TICK OF THE THAW, A WHOLE PACK AT EACH WINDOW'S CAP (the keeper's row O1216;
// work/manager/BUILD-56.md l.12, point 1 (e): "THE FRAME'S TIME HOLDS WHERE EVERY HELD BODY ON SCREEN THAWS ON ONE
// TICK."; "The measure BUILD-53 6 (d) owes, the frame's time with a whole pack frozen at each window's cap, takes the
// tick of the thaw with it."). The real level of land 1 on the page of the bodies (dev.ts): the game's own painted
// floor, marks, effects, knight and great bodies, the real rules, a STORED RIDE of the repo played step for step.
//   node src/world/bodies/dev/ice-thaw-time.mjs [--cases wide,ipad,phoneUpright,phoneSideways] [--pictures 60] [--out out/work/bodies/thawtime] [--record]
// `--record`: where every case is had and nothing failed, the facts are also written to
// assets-src/body-ice/proof/thaw-time-measures.json with the sha256 of the files the measure stands on
// (tests/world/bodies/ice-thaw-time.test.ts holds it).
// NO STORED RIDE HOLDS A WINDOW'S CAP FROZEN (ice-phial.mjs, its head: the fullest Freeze a ride gives is 103 held on
// the computer), so THE FREEZE IS A STAND-IN OF THE PAGE and is said so wherever its figures stand: the judged ride of
// each window at the step of its fullest view (FOUND at each run by the rules alone, phial-scan.mjs, scanRide), every
// living body shown frozen in a COPY of the state (dev.ts, standInAll), as ice-phial.mjs times the held pack. THE THAW
// IS DATED BY THE SCENE: the scene's own `tick` is told that copy once (dev.ts, standInSeen), the stand-in is lifted
// and the ride goes on one step, so the scene sees `frozen` gone from every body on one tick and hands its painter
// the item `status`, `thawed` of each (src/scenes/level/model.ts, thawAtOf); how many it handed is COUNTED (dev.ts,
// thawSeen) on a page of its own, since the counting painter wraps the game's own and the ride cannot go back.
// Of each case, in this order (the ride goes forward alone, so the states are timed one after another and NOT in
// turns; a call that draws nothing is timed beside each state and taken off):
//   `free`       the step of the fullest view as the game draws it, nobody held;
//   `held`       the same step, every living body shown frozen (the stand-in);
//   `thawFirst`  one step on, the stand-in lifted: THE TICK OF THE THAW, every body's ice breaking at once;
//   `thawMiddle` the thaw's middle tick;
//   `thawAfter`  the first tick after the thaw's last.
// and under Reduce Motion (dev.ts, reduceMotionIs) `thawFirstReduced`, on a page loaded anew.
// Of each state: the draw calls of one picture (counted on the canvas' own context) and the time of one picture, each
// one call timed from outside the page (the page reads no clock). Facts to <out>/THAW-TIME.json.
// No step, tick, count or time of the game is typed here: the thaw's ticks are read from the page (iceCost().thaw).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';
import { scanRide } from './phial-scan.mjs';

const a = args();
const cfg = config();
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/thawtime';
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
/** The cases: a window and its judged ride (ice-phial.mjs's stand-ins at each window's cap). */
const CASES = {
  wide: { window: 'wide', ride: judgedRide('la1-1', 'wide') },
  ipad: { window: 'ipad', ride: judgedRide('la1-1', 'ipad') },
  phoneUpright: { window: 'phoneUpright', ride: judgedRide('la1-1', 'phone-upright') },
  phoneSideways: { window: 'phoneSideways', ride: judgedRide('la1-1', 'phone-sideways') },
};
/** The record and the files the measure stands on. */
const RECORD = 'assets-src/body-ice/proof/thaw-time-measures.json';
const SOURCES = ['src/world/bodies/clip.ts', 'src/world/bodies/ice.ts', 'src/world/bodies/regular.ts'];
const NAMES = typeof a.cases === 'string' ? a.cases.split(',') : Object.keys(CASES);
/** The page's own, no number of the game: pictures timed of each state, and how many before a turn of empty calls. */
const PICTURES = num(a.pictures, 60), TURN = 10;

for (const name of NAMES) if (!CASES[name]) throw new Error(`there is no case "${name}" (${Object.keys(CASES).join(', ')})`);
{
  const rules = await openRules();
  try {
    for (const name of NAMES) {
      const c = CASES[name];
      const scan = scanRide(rules, c.ride);
      c.step = scan.most.step;
      c.steps = scan.steps;
      console.log(`bodies thaw time: ${name}: FOUND by the rules alone in ${c.ride}: step ${c.step}, the ride's fullest view, ${scan.most.n} bodies`);
    }
  } finally { await rules.close(); }
}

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
const facts = { tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`, browser: version, drawing, page: 'Vite\'s dev server, not the built site', picturesTimed: PICTURES,
  freeze: 'A STAND-IN OF THE PAGE: every living body shown frozen in a copy of the state; the thaw is the scene\'s own, of the stand-in lifted', cases: {} };
let failed = false;
const fail = (line) => { failed = true; console.error(`bodies thaw time: ${line}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of NAMES) {
    const c = CASES[name];
    const { width, height } = cfg.windows[c.window];
    const file = JSON.parse(readFileSync(at(c.ride), 'utf8'));
    const w = { window: c.window, width, height, ride: c.ride, seed: file.seed, capRow: file.capRow, step: c.step, states: {} };
    facts.cases[name] = w;
    /** A page of the game's own level at the step, with the pack shown held once (so that the scene has seen it held). */
    const open = async (reduce) => {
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
      await page.evaluate(() => { window.bodiesDev.floorOn(); return window.bodiesDev.marksOn(); });
      await page.evaluate(() => window.bodiesDev.gameOn());
      if (reduce) await page.evaluate(() => window.bodiesDev.reduceMotionIs(true));
      await page.evaluate((f) => window.bodiesDev.startReplay(f), file);
      await page.evaluate((n) => { window.bodiesDev.replayTo(n); }, c.step);
      return { context, page, errors };
    };
    /** One state as it stands: its draw calls (the second of two pictures: the first warms the pool) and its time. */
    const measure = async (page, state, more) => {
      const calls = await page.evaluate(() => { const b = window.bodiesDev; b.pictures(1, 0); b.glCalls(true); b.pictures(1, 0); return b.glCalls(true); });
      const times = [], empty = [];
      for (let done = 0; done < PICTURES; done += TURN) {
        for (let i = 0; i < TURN; i++) { const t = process.hrtime.bigint(); await page.evaluate(() => window.bodiesDev.pictures(1, 0)); times.push(ms(t)); }
        for (let i = 0; i < TURN; i++) { const t = process.hrtime.bigint(); await page.evaluate(() => window.bodiesDev.pictures(0, 0)); empty.push(ms(t)); }
      }
      const call = mid(empty), s = sorted(times);
      w.states[state] = { ...more, drawCalls: calls.draws, pictures: s.length, aCallIntoThePage: round(call), median: round(mid(s) - call), ninetyFifth: round(s[Math.floor(s.length * 0.95)] - call), worst: round(s[s.length - 1] - call) };
      console.log(`bodies thaw time: ${name}: ${state}: ${calls.draws} draw calls a picture; a picture, median / 95th ms: ${w.states[state].median} / ${w.states[state].ninetyFifth}${more.thawedItems !== undefined ? `; ${more.thawedItems} items thawed handed` : ''}`);
    };
    {
      const { context, page, errors } = await open(false);
      const cost = await page.evaluate(() => { const c = window.bodiesDev.iceCost(); return { ticks: c.thaw.ticks, most: c.thaw.pictures, caps: c.caps }; });
      const life = cost.ticks;
      w.thawTicks = life;
      // the most ordinary bodies on the field at once in this window's cap row, and the most pictures the thaw of one body is (the plan's and ice.ts's, read from the page)
      w.cap = cost.caps[file.capRow];
      w.mostPicturesABody = cost.most;
      if (!(c.step + life + 2 <= c.steps)) { fail(`${name}: the ride ${c.ride} ends before the thaw of step ${c.step + 1} is over (its ${c.steps} steps)`); await context.close(); continue; }
      const free = await page.evaluate(() => window.bodiesDev.heldNow());
      await measure(page, 'free', { tick: free.tick, inView: free.inView, heldInView: free.held.filter((h) => h.inView).length });
      const held = await page.evaluate(() => { window.bodiesDev.standInAll(true); window.bodiesDev.standInSeen(); return window.bodiesDev.heldNow(); });
      w.pxPerL = held.pxPerL;
      await measure(page, 'held', { tick: held.tick, inView: held.inView, heldInView: held.held.filter((h) => h.inView).length, heldAll: held.held.length });
      // THE THAW: the stand-in lifted, one step on; then the thaw's middle tick; then the first tick after its last
      for (const [state, on] of [['thawFirst', 1], ['thawMiddle', 1 + Math.floor(life / 2)], ['thawAfter', 1 + life]]) {
        const now = await page.evaluate((n) => { window.bodiesDev.standInAll(false); window.bodiesDev.replayTo(n); return window.bodiesDev.heldNow(); }, c.step + on);
        await measure(page, state, { tick: now.tick, inView: now.inView, heldInView: now.held.filter((h) => h.inView).length });
        w.states[state].stepsOn = on;
      }
      if (errors.length) fail(`${name}: the page said: ${errors.join(' | ')}`);
      await context.close();
    }
    // THE SAME TICK WITH NO THAW, on a page of its own that never saw the stand-in: what that tick's picture is
    // without the ice breaking (the tick moves other things than the thaw; MEASURED Dec 10, 2026, the sideways phone:
    // 9 draw calls on the thaw's tick beside 7 of the held pack a tick before)
    {
      const { context, page, errors } = await open(false);
      const now = await page.evaluate((n) => { window.bodiesDev.replayTo(n); return window.bodiesDev.heldNow(); }, c.step + 1);
      await measure(page, 'freeFirst', { tick: now.tick, inView: now.inView, heldInView: now.held.filter((h) => h.inView).length });
      if (errors.length) fail(`${name}: the page said: ${errors.join(' | ')}`);
      await context.close();
    }
    // THE COUNT of the thaw's first tick, on a page of its own (the counting painter wraps the game's own from its
    // first asking, so no time is taken on that page after it); and the same tick under Reduce Motion, timed first
    for (const [state, reduce] of [['thawFirstCounted', false], ['thawFirstReduced', true]]) {
      const { context, page, errors } = await open(reduce);
      await page.evaluate(() => { window.bodiesDev.standInAll(true); window.bodiesDev.standInSeen(); window.bodiesDev.pictures(1, 0); });
      const now = await page.evaluate((n) => { window.bodiesDev.standInAll(false); window.bodiesDev.replayTo(n); return window.bodiesDev.heldNow(); }, c.step + 1);
      if (reduce) await measure(page, state, { tick: now.tick, inView: now.inView, heldInView: now.held.filter((h) => h.inView).length });
      const count = await page.evaluate(() => { const b = window.bodiesDev; b.thawSeen(); b.pictures(1, 0); return b.thawSeen(); });
      if (reduce) Object.assign(w.states[state], { thawedItems: count.items, thawPictures: count.pictures, thawShapes: count.shapes });
      else Object.assign(w.states.thawFirst, { thawedItems: count.items, thawPictures: count.pictures, thawShapes: count.shapes });
      console.log(`bodies thaw time: ${name}: ${reduce ? 'under Reduce Motion' : 'with motion'}: the scene handed ${count.items} items thawed on the thaw's tick; their painter laid ${count.pictures} pictures and ${count.shapes} shapes`);
      if (count.items === 0) fail(`${name}: the scene handed no item thawed on the tick after the stand-in was lifted${reduce ? ' (Reduce Motion)' : ''}: this is no thaw`);
      if (errors.length) fail(`${name}: the page said: ${errors.join(' | ')}`);
      await context.close();
    }
    const s = w.states;
    if (s.thawFirst && s.held && s.free) {
      w.thawOverHeld = { median: round(s.thawFirst.median / s.held.median), ninetyFifth: round(s.thawFirst.ninetyFifth / s.held.ninetyFifth) };
      w.thawOverFree = { median: round(s.thawFirst.median / s.free.median), ninetyFifth: round(s.thawFirst.ninetyFifth / s.free.ninetyFifth) };
      if (s.freeFirst) w.thawOverSameTick = { median: round(s.thawFirst.median / s.freeFirst.median), ninetyFifth: round(s.thawFirst.ninetyFifth / s.freeFirst.ninetyFifth) };
      console.log(`bodies thaw time: ${name}: the thaw's tick over the held pack ${w.thawOverHeld.median} / ${w.thawOverHeld.ninetyFifth} (median / 95th); over the free pack ${w.thawOverFree.median} / ${w.thawOverFree.ninetyFifth}`);
    }
    // after each case, so that a case that stops loses no other's facts
    writeFileSync(at(`${OUT}/THAW-TIME.json`), JSON.stringify(facts, null, 1) + '\n');
  }
  console.log(`bodies thaw time: ${version}, ${drawing}`);
  if (a.record) {
    if (failed || NAMES.length !== Object.keys(CASES).length || dirty) console.error(`bodies thaw time: NO RECORD WRITTEN: ${failed ? 'a case failed' : dirty ? 'the tree holds an uncommitted file' : 'not every case was asked'}`), failed = true;
    else {
      const sources = Object.fromEntries(SOURCES.map((f) => [f, createHash('sha256').update(readFileSync(at(f))).digest('hex')]));
      writeFileSync(at(RECORD), JSON.stringify({ ...facts, sources }, null, 1) + '\n');
      console.log(`bodies thaw time: record written: ${RECORD}`);
    }
  }
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
