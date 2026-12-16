// The stills of A PACK HALF FROZEN IN THE REAL LEVEL (the keeper's row O1216; work/manager/BUILD-53.md point 6 (d):
// "OWED with the build, on one sheet: a pack of a level's own size, half of it frozen, in the upright phone and the wide
// window on the palest and the darkest floor at 100 percent"; BUILD-56 point 2: "It is measured on the sheet BUILD-53
// 6 (d) owes, the pack half frozen, with a mark laid under it").
//   node src/world/bodies/dev/ice-half-still.mjs [--windows wide,phoneUpright] [--out out/work/bodies/half]
// THE LEVEL IS THE GAME'S: land 1's first level as the game draws it (its painted floor, marks, effects, knight and
// bodies), the judged ride of the repo in each window's own shape played step for step. NEITHER THE RIDE'S STEP NOR A
// BODY IS TYPED AS FOUND: two steps a window are found by the rules alone at each run (`found` below): `full`, the
// ride's fullest view (as phial-scan.mjs's scanRide counts it), and `mark`, the step at which the most living bodies in
// view stand inside a round danger mark that is in view (BUILD-56 point 2: "with a mark laid under it"). THE FREEZE IS A STAND-IN OF THE PAGE, and the sheet says so: every second living body, in the order of the
// rules' ids, is shown frozen in a copy of the state (dev.ts, standInHalf); the run's state is not touched.
// Of each of the two ticks, for each window: `free` the game with no body held; `half` the same with the half held; `marks`
// the floor with its danger marks and no body; `floor` the floor alone; and PACK-HALF.json: every living body in view
// with its place on the canvas, its part and whether the picture shows it held (dev.ts, packNow).
// assets-src/body-ice/half-proof.py makes the sheet and the record of them.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/half';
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
/** A window and the judged ride of land 1's first level in its own shape (the lowest seed the folder holds: judgedRide). */
const RIDES = {
  wide: judgedRide('la1-1', 'wide'),
  phoneUpright: judgedRide('la1-1', 'phone-upright'),
};
const NAMES = typeof a.windows === 'string' ? a.windows.split(',') : Object.keys(RIDES);
for (const name of NAMES) if (!RIDES[name]) throw new Error(`there is no ride for the window "${name}" (${Object.keys(RIDES).join(', ')})`);

/**
 * One stored ride played with the rules alone: `full`, the step after which the most living bodies stand in view; and
 * `mark`, the step after which the most living bodies in view stand inside a round danger mark (a circle, a ring or a
 * sector that warns or strikes, its middle in view), with that mark's id, attack and phase; null where the ride has none.
 */
function scan(rules, path) {
  const { sim, data } = rules;
  const file = readReplay(path).replay;
  const inputs = new Map();
  for (const i of file.inputs) { const { tick, ...body } = i; if (!inputs.has(tick)) inputs.set(tick, []); inputs.get(tick).push(body); }
  const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
  let full = { n: 0, step: 0 }, mark = null;
  for (let s = 0; s < file.steps; s++) {
    run.step(inputs.get(s) ?? []);
    const st = run.state, v = st.view;
    const inView = (p) => Math.abs(p.x - v.x) < v.w / 2 && Math.abs(p.y - v.y) < v.h / 2;
    const live = st.enemies.filter((e) => !e.gone && e.hp > 0 && inView(e.pos));
    if (live.length > full.n) full = { n: live.length, step: s + 1 };
    for (const h of st.hazards) {
      if (h.phase === 'spent') continue;
      const sh = h.shape;
      if (sh.kind !== 'circle' && sh.kind !== 'ring' && sh.kind !== 'sector') continue;
      if (!inView(sh)) continue;
      const r = sh.kind === 'circle' ? sh.r : sh.rOuter;
      const inside = live.filter((e) => Math.hypot(e.pos.x - sh.x, e.pos.y - sh.y) < r).length;
      if (mark === null || inside > mark.inside) mark = { inside, step: s + 1, id: h.id, attack: h.attack, phase: h.phase, shape: sh.kind, inView: live.length };
    }
  }
  return { full, mark };
}

const found = {};
{
  const rules = await openRules();
  try {
    for (const name of NAMES) {
      found[name] = scan(rules, RIDES[name]);
      const { full, mark } = found[name];
      console.log(`bodies ice half: ${name}: FOUND by the rules alone in ${RIDES[name]}: step ${full.step}, the ride's fullest view, ${full.n} bodies; ${mark === null ? 'NO round danger mark in view in the whole ride' : `step ${mark.step}, ${mark.inside} living bodies inside the ${mark.shape} of "${mark.attack}" (${mark.phase}), ${mark.inView} in view`}`);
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
const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const facts = { tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`, browser: version, drawing, page: 'Vite\'s dev server, not the built site', freeze: 'A STAND-IN OF THE PAGE: every second living body, in the order of the rules\' ids, shown frozen in a copy of the state', windows: {} };
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of NAMES) {
    const { width, height } = cfg.windows[name];
    const file = JSON.parse(readFileSync(at(RIDES[name]), 'utf8'));
    if (file.capRow !== pageRowOf(name)) throw new Error(`${RIDES[name]} is of the cap row ${file.capRow}, the window ${name} of ${pageRowOf(name)}`);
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
    const game = await page.evaluate(() => window.bodiesDev.gameOn());
    await page.evaluate((f) => window.bodiesDev.startReplay(f), file);
    const w = { window: name, width, height, ride: RIDES[name], seed: file.seed, capRow: file.capRow, marks, game, cases: {} };
    const cases = [['full', found[name].full], ...(found[name].mark === null ? [] : [['mark', found[name].mark]])].sort((x, y) => x[1].step - y[1].step);
    for (const [which, at0] of cases) {
      await page.evaluate((n) => { window.bodiesDev.replayTo(n); }, at0.step);
      const c = { ...at0, stills: {} };
      // the four stills of the one tick: [name, half held, what is held back]
      for (const [what, half, back] of [['free', false, []], ['half', true, []], ['marks', false, ['bodies', 'ice', 'health']], ['floor', false, ['bodies', 'ice', 'health', 'danger']]]) {
        const shot = await page.evaluate(([h, b]) => { const d = window.bodiesDev; d.standInHalf(h); const off = d.hold(b); const url = d.png(0); const pack = d.packNow(); d.hold([]); d.standInHalf(false); return { url, off, pack }; }, [half, back]);
        const bytes = pngBytes(shot.url);
        const path = `${OUT}/half-${name}-${which}-${what}.png`;
        writeFileSync(at(path), bytes);
        c.stills[what] = { file: path, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), heldBack: shot.off };
        if (what === 'half') { c.tick = shot.pack.tick; c.pxPerL = shot.pack.pxPerL; c.pack = shot.pack.inView; }
        if (what === 'free') c.heldByTheRules = shot.pack.inView.filter((b) => b.held).length;
      }
      const held = c.pack.filter((b) => b.held).length;
      console.log(`bodies ice half: ${name}, ${which}: ${RIDES[name]} to step ${c.step} (tick ${c.tick}): ${c.pack.length} living bodies in view, ${held} shown held by the stand-in, ${c.heldByTheRules} held by the rules; ${c.pxPerL.toFixed(2)} px a L`);
      if (held === 0 || held === c.pack.length) { failed = true; console.error(`bodies ice half: ${name}, ${which}: the pack in view is not half held (${held} of ${c.pack.length})`); }
      w.cases[which] = c;
    }
    if (errors.length) { failed = true; console.error(`bodies ice half: the page said: ${errors.join(' | ')}`); }
    facts.windows[name] = w;
    await context.close();
    writeFileSync(at(`${OUT}/PACK-HALF.json`), JSON.stringify(facts, null, 1) + '\n');
  }
  console.log(`bodies ice half: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
