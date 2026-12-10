// The measure of the ground effects' cap on the pixels (the lead's order of Dec 3, 2026, 2:51 PM MT;
// game-plan/BALANCE-weapons.md l.1211, `weapon_ground_alpha_max`: ground effects "never draw above this
// opacity anywhere"), from the dev page (dev/index.html) with the game's packs entered:
//   node src/scenes/level/dev/ground-cap.mjs [--level LA1.1] [--seed 20261202] [--rider all] [--ticks 6000]
//                                            [--windows wide,ipad] [--time] [--ride-only]
// 1. A ride of the real rules in node (a rider of the bots, kept alive) is searched for the tick where the
//    most ground kinds of the knight's weapons (kinds.ts, GROUND_SHAPE_LOOKS) stand at once and lie over
//    each other; its ground shapes are the measure's.
// 2. In each window the dev page lays those shapes about the demo state's knight, as they lay about the
//    ride's, with the painters of src/world/ answering (the shared pack and the level's land entered), and
//    reads on every pixel of the canvas how strongly the ground looks lie over the ground: the ground
//    looks alone drawn over black and over white, opacity = 1 - (white - black) / the whole of a channel.
//    The greatest is to be at or under the cap, read from the data, with no allowance: by the letter of the
//    plan no pixel reads over it (the lead's order of Dec 3, 2026, 4:28 PM MT; before it one step of an
//    8-bit channel was allowed, and the layer shown at the cap itself read one step over on some pixels).
//    Where a listed smoke of the Censer is among the shapes the cap is the smoke's own, outside a mark
//    (kit/addenda/022 and 049; dev.ts, loadGroundCap, `smoke`); what holds under it is dev/smoke-cap.mjs's.
// 3. RED CONTROL: the same with the layer's cap switched off (view.ts, setGroundCapped: the looks laid
//    plainly, as a view with no such layer lays them) is to read over the cap.
// 4. --time: the time of a picture on the crowd of the cap row (dev.ts, load 'cap') with the same shapes,
//    the cap on and off, timed from outside the page as still.mjs times it.
// Exit 1 where the cap is passed, where the control is not over it, where a ground look's part lies
// outside the layer, where a pack did not stand, or on an error of the page.
// The stills and FACTS.json go to out/work/scene/ground-cap/ (git ignores it).
// The page is served by the pinned Vite from the source, with no build; the browser is the machine's own
// Chromium through playwright-core, headless.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';
import { windowStart } from '../../../../tools/lib/judged-ride.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const ALL_WINDOWS = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL_WINDOWS;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`ground cap: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const riderAsk = typeof a.rider === 'string' ? a.rider : 'all';
// The script's own patience: how many ticks of the ride are searched, and the cap row of the crowd timed.
const maxTicks = typeof a.ticks === 'string' ? Number(a.ticks) : 6000;
const ROW = 'computer';
// One step of an 8-bit channel: what two pictures rounded to whole steps can differ by.
const WHOLE = 255;
const STEP = 1 / WHOLE;
const OUT = 'out/work/scene/ground-cap';
const PAGE = '/src/scenes/level/dev/index.html';

// 1. The ride.
const rules = await openRules();
let found = null;
const seen = {};
let rideTo = 0;
try {
  const ws = await windowStart(rules, cfg, 'wide');
  const bots = await rules.load('bots/index.ts');
  const kinds = await rules.load('src/scenes/level/kinds.ts');
  const { sim, data } = rules;
  const read = (f) => readFileSync(at(f), 'utf8');
  const score = bots.readCardScore(read(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(read(bots.SYSTEMS_FILE), read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  const start = bots.riderStart(riderAsk, { level, view: ws.view, modelWay: false, data });
  start.keptAlive = true;
  const run = sim.createSim(structuredClone(start), seed, ws.capRow, sim.buildModules(), { data, buildCommit: '' });
  // The rider takes the fight's boss body as solid, as every rider the tables are made by (bots/policy.ts,
  // RIDES_WITH; the riders' builder's line of Dec 7, 2026, 5:56 AM MT): this page needs him nowhere at her body.
  // Before RIDERS-BB joins the name is absent and the spread lays nothing.
  const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: bots.levelFactsOf(level, data).lord });
  const st = run.state;
  // A shape's middle and its reach, for "lie over each other": two whose middles are nearer than their reaches' sum.
  const round = (s) => (s.kind === 'capsule' ? { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2, r: Math.hypot(s.x1 - s.x0, s.y1 - s.y0) / 2 + s.r }
    : s.kind === 'box' ? { x: s.x, y: s.y, r: Math.hypot(s.hx, s.hy) + s.w } : { x: s.x, y: s.y, r: s.r ?? s.rOuter });
  while (st.run.end === null && st.clock.tick < maxTicks) {
    run.step(bots.decide(st, mind));
    const ground = st.shapes.filter((w) => kinds.isGroundShape(w.weapon));
    for (const w of ground) seen[w.weapon] = (seen[w.weapon] ?? 0) + 1;
    if (ground.length < 2) continue;
    let over = 0;
    for (let i = 0; i < ground.length; i++) for (let j = i + 1; j < ground.length; j++) {
      const p = round(ground[i].shape), q = round(ground[j].shape);
      if (Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r) over++;
    }
    const looks = new Set(ground.map((w) => w.weapon)).size;
    // The most kinds first, then the most pairs over each other, then the most shapes; the first such tick.
    const better = !found || looks > found.looks || (looks === found.looks && (over > found.over || (over === found.over && ground.length > found.shapes.length)));
    if (looks > 1 && over > 0 && better) found = { tick: st.clock.tick, looks, over, rider: { x: st.rider.pos.x, y: st.rider.pos.y }, shapes: structuredClone(ground) };
  }
  rideTo = st.clock.tick;
} finally {
  await rules.close();
}
console.log(`ground cap: ride ${level} seed ${seed} rider ${riderAsk} to tick ${rideTo}; ticks a ground look stood: ${JSON.stringify(seen)}`);
if (!found) { console.error('ground cap: the ride held no tick with two ground kinds over each other: nothing is measured'); process.exit(1); }
console.log(`ground cap: tick ${found.tick}: ${found.shapes.length} ground shapes of ${found.looks} kinds, ${found.over} pairs over each other: ${found.shapes.map((w) => `${w.weapon}.${w.form}.${w.shape.kind}.${w.phase}`).join(', ')}`);
// --ride-only: the search alone, to find a ride that holds the kinds wanted.
if (a['ride-only']) process.exit(0);

// 2. to 4. The page.
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const ms = (from) => Number(process.hrtime.bigint() - from) / 1e6;
const mid = (list) => [...list].sort((x, y) => x - y)[Math.floor(list.length / 2)];
let failed = false;
const fail = (why) => { failed = true; console.error(`ground cap: FAILED: ${why}`); };
const facts = { level, seed, rider: riderAsk, rideTo, seen, tick: found.tick, kinds: found.looks, pairsOver: found.over, shapes: found.shapes.map((w) => ({ weapon: w.weapon, form: w.form, kind: w.shape.kind, phase: w.phase })), browser: version, drawing, step: STEP, windows: [] };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || world.faults.length) fail(`${name}: the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
    const row = { window: name, width, height, world, measures: [] };
    for (const capped of [true, false]) {
      const m = await page.evaluate(([shapes, rider, tick, on, r, step]) => {
        const loaded = window.sceneDev.loadGroundCap('demo', r, shapes, rider, tick, on, true);
        const opacity = window.sceneDev.groundOpacity(on ? loaded.most : loaded.most + step);
        return { loaded, opacity, url: window.sceneDev.png(0, 'none') };
      }, [found.shapes, found.rider, found.tick, capped, ROW, STEP]);
      const bytes = pngBytes(m.url);
      const file = `${OUT}/ground-cap-${name}-${capped ? 'capped' : 'control-cap-off'}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      const most = m.loaded.most;
      const inLayer = m.loaded.partsWith - m.loaded.partsWithout;
      row.measures.push({ capped, file, sha256: createHash('sha256').update(bytes).digest('hex'), most, ...m.loaded, ...m.opacity, partsOfTheGroundLooks: inLayer });
      console.log(`ground cap: ${name} ${width}x${height} ${capped ? 'CAPPED ' : 'CONTROL (cap off)'}: greatest opacity on a pixel ${m.opacity.greatest.toFixed(4)} (mean of its three channels at most ${m.opacity.greatestMean.toFixed(4)}) at (${m.opacity.x}, ${m.opacity.y}); the cap ${most}; pixels the looks lie on ${m.opacity.covered}, ${capped ? 'over the cap' : 'over the cap and a step'} ${m.opacity.overCount}; parts in the layer ${m.opacity.layerParts}, parts the ground looks laid ${inLayer}; painted looks ${world.painted.join(', ') || 'none'}  ${file}`);
      if (m.opacity.covered === 0) fail(`${name}: the ground looks lie on no pixel`);
      if (m.opacity.layerParts !== inLayer) fail(`${name}: ${inLayer} parts were laid for the ground looks and ${m.opacity.layerParts} lie in their layer`);
      // By the letter (game-plan/BALANCE-weapons.md l.1211, "never draw above this opacity anywhere"; the lead's order of Dec 3, 2026, 4:28 PM MT): no allowance, no pixel over the cap by any part of a step.
      if (capped && (m.opacity.greatest > most || m.opacity.overCount > 0)) fail(`${name}: the greatest opacity ${m.opacity.greatest} (${Math.round(m.opacity.greatest * WHOLE)} of ${WHOLE}) is over the cap ${most} (${most * WHOLE} of ${WHOLE}) on ${m.opacity.overCount} pixels`);
      if (!capped && !(m.opacity.greatest > most + STEP)) fail(`${name}: the control with the cap off reads ${m.opacity.greatest}, not over the cap ${most}: the measure does not bite`);
    }
    if (a.time) {
      // The crowd of the cap row with the same shapes, the cap on and off: draw() alone, and draw and render.
      const N = 400;
      const BOTH = 60;
      row.times = [];
      for (const capped of [true, false]) {
        const loaded = await page.evaluate(([shapes, rider, tick, on, r]) => window.sceneDev.loadGroundCap('cap', r, shapes, rider, tick, on, false), [found.shapes, found.rider, found.tick, capped, ROW]);
        await page.evaluate((n) => window.sceneDev.drawOnly(n), N);
        await page.evaluate((n) => window.sceneDev.drawAndRender(n), 20);
        const runs = { call: [], draw: [], both: [] };
        for (let i = 0; i < 5; i++) {
          let t = process.hrtime.bigint();
          await page.evaluate((n) => window.sceneDev.nothing(n), N);
          runs.call.push(ms(t));
          t = process.hrtime.bigint();
          await page.evaluate((n) => window.sceneDev.drawOnly(n), N);
          runs.draw.push(ms(t));
          t = process.hrtime.bigint();
          await page.evaluate((n) => window.sceneDev.drawAndRender(n), BOTH);
          runs.both.push(ms(t));
        }
        const call = mid(runs.call);
        const time = { capped, parts: loaded.partsWith, drawMs: Number(((mid(runs.draw) - call) / N).toFixed(4)), drawAndRenderMs: Number(((mid(runs.both) - call) / BOTH).toFixed(3)), drawsTimed: N, picturesTimed: BOTH, runs: 5 };
        row.times.push(time);
        console.log(`ground cap: ${name} time on the crowd of the row ${ROW} (${time.parts} parts), cap ${capped ? 'ON ' : 'OFF'}: draw() alone ${time.drawMs} ms a picture; draw and render ${time.drawAndRenderMs} ms a picture (medians of 5 runs; drawn in ${drawing})`);
      }
    }
    await page.evaluate(() => window.sceneDev.setGroundCapped(true));
    if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; asked of another site ${outside.join(' ') || 'nothing'}`);
    facts.windows.push(row);
    await context.close();
  }
  facts.passed = !failed;
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
console.log(`ground cap: ${failed ? 'FAILED' : 'passed'}; facts ${OUT}/FACTS.json`);
process.exit(failed ? 1 : 0);
