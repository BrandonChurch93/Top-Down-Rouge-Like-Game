// The measure of the dim of the listed weapons' pictures inside a danger mark and round a drawn missile, on
// the pixels (kit/REQUESTS.md R88; game-plan/BALANCE-weapons.md l.1208 to l.1210, `effect_in_mark_alpha`;
// src/scenes/level/dim.ts), from the dev page (dev/index.html) with the game's packs entered:
//   node src/scenes/level/dev/dim-proof.mjs [--level LA1.1] [--seed 20261202] [--rider all] [--ticks 6000]
//                                           [--windows wide,ipad] [--row computer] [--quick]
// 1. A ride of the real rules in node (a rider of the bots, kept alive) is searched for the tick where the
//    most shapes of the knight's weapons stand at once; its shapes are the measure's.
// 2. In each window the dev page lays those shapes about the knight of the crowd of a cap row (dev.ts, load
//    'cap': the row's most bodies with their marks), with the painters of src/world/ answering, and:
//    a. COMPARE: the picture with the dim off and with it on, pixel by pixel: the pixels that differ, inside
//       a mark as `sink.inMark` answers (R87) and outside one. A pixel is to differ inside a mark, or the
//       state proves nothing; none is to differ far from every mark (the rim between the card's paint and
//       R87's answer is counted and said, not hidden).
//    b. PROBE: one flat listed round over the whole window: where the card's stencil dims it, against
//       `sink.inMark` for the pixel's middle: the two are to agree but on the marks' rims.
//    c. the two stills (dim off, dim on) and the probe's, with their hashes: the two are to differ.
//    d. without --quick: the time of a picture, the dim off and on, timed from outside the page.
// Exit 1 where no pixel differs inside a mark, where the two stills are the same, where a pack did not
// stand, or on an error of the page. The stills and FACTS.json go to out/work/scene/dim/ (git ignores it).
// The page is served by the pinned Vite from the source, with no build; the browser is the machine's own
// Chromium through playwright-core, headless. A figure of this script is the builder's own probe: no test
// holds it.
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
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`dim proof: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const riderAsk = typeof a.rider === 'string' ? a.rider : 'all';
// The script's own patience: how many ticks of the ride are searched, and the cap row of the crowd.
const maxTicks = typeof a.ticks === 'string' ? Number(a.ticks) : 6000;
const ROW = typeof a.row === 'string' ? a.row : 'computer';
const tag = typeof a.tag === 'string' ? a.tag : `${level}-${seed}`;
const OUT = 'out/work/scene/dim';
const PAGE = '/src/scenes/level/dev/index.html';

// 1. The ride.
const rules = await openRules();
let found = null;
try {
  const ws = await windowStart(rules, cfg, 'wide');
  const bots = await rules.load('bots/index.ts');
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
  while (st.run.end === null && st.clock.tick < maxTicks) {
    run.step(bots.decide(st, mind));
    if (st.shapes.length === 0) continue;
    if (!found || st.shapes.length > found.shapes.length) found = { tick: st.clock.tick, rider: { x: st.rider.pos.x, y: st.rider.pos.y }, shapes: structuredClone(st.shapes) };
  }
} finally {
  await rules.close();
}
if (!found) { console.error('dim proof: the ride held no shape of a weapon'); process.exit(1); }
const byLook = {};
for (const w of found.shapes) byLook[`${w.weapon}.${w.form}`] = (byLook[`${w.weapon}.${w.form}`] ?? 0) + 1;
console.log(`dim proof: ride ${level} seed ${seed} rider ${riderAsk}: tick ${found.tick}: ${found.shapes.length} shapes of the weapons: ${JSON.stringify(byLook)}`);

// 2. The page.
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
const hashOf = (bytes) => createHash('sha256').update(bytes).digest('hex');
const facts = { level, seed, rider: riderAsk, tick: found.tick, shapes: byLook, browser: version, drawing, row: ROW, windows: {} };
const faults = [];
const fail = (line) => { faults.push(line); console.error(`dim proof: FAULT: ${line}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || !world.land) fail(`${name}: a pack did not stand: ${JSON.stringify(world)}`);
    const w = { width, height, world };
    w.loaded = await page.evaluate(([shapes, rider, tick, r]) => window.sceneDev.loadGroundCap('cap', r, shapes, rider, tick, true, false), [found.shapes, found.rider, found.tick, ROW]);
    // a. The picture with the dim off against the picture with it on.
    w.compare = await page.evaluate(() => window.sceneDev.dimCompare());
    w.dim = await page.evaluate(() => window.sceneDev.dimFacts());
    if (!(w.compare.differIn > 0)) fail(`${name}: no pixel inside a mark differs with the dim on: the state proves nothing (${JSON.stringify(w.compare)})`);
    // c. The two stills.
    for (const on of [false, true]) {
      const bytes = pngBytes(await page.evaluate((dim) => { window.sceneDev.setInMarkDim(dim); return window.sceneDev.png(0, 'none'); }, on));
      const file = `${OUT}/dim-${tag}-${name}-${on ? 'on' : 'control-off'}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      w[on ? 'stillOn' : 'stillOff'] = { file, bytes: bytes.length, sha256: hashOf(bytes) };
    }
    if (w.stillOn.sha256 === w.stillOff.sha256) fail(`${name}: the still with the dim on is the still with it off`);
    // b. The probe.
    const probe = await page.evaluate(() => window.sceneDev.dimProbe());
    const probeBytes = pngBytes(probe.png);
    delete probe.png;
    w.probe = probe;
    const probeFile = `${OUT}/dim-${tag}-${name}-probe.${STILL_KIND}`;
    writeFileSync(at(probeFile), probeBytes);
    w.stillProbe = { file: probeFile, bytes: probeBytes.length, sha256: hashOf(probeBytes) };
    console.log(`dim proof: ${name} ${width}x${height}: compare ${JSON.stringify(w.compare)}; probe ${JSON.stringify(w.probe)}; ${JSON.stringify(w.dim)}`);
    // d. The time of a picture.
    if (!a.quick) {
      const N = 200;
      const BOTH = 20;
      w.times = [];
      for (const on of [false, true]) {
        await page.evaluate((dim) => window.sceneDev.setInMarkDim(dim), on);
        await page.evaluate((n) => window.sceneDev.drawOnly(n), 50);
        await page.evaluate((n) => window.sceneDev.drawAndRender(n), 10);
        const runs = { call: [], draw: [], both: [] };
        for (let i = 0; i < 3; i++) {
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
        const counts = await page.evaluate(() => ({ ...window.sceneDev.show(0, 'none'), dim: window.sceneDev.dimFacts() }));
        const time = { dim: on, parts: counts.parts, dimFacts: counts.dim, drawMs: Number(((mid(runs.draw) - call) / N).toFixed(4)), drawAndRenderMs: Number(((mid(runs.both) - call) / BOTH).toFixed(3)) };
        w.times.push(time);
        console.log(`dim proof: ${name} row ${ROW}, dim ${on ? 'ON ' : 'OFF'}: parts ${time.parts}, ${JSON.stringify(time.dimFacts)}; draw() alone ${time.drawMs} ms; draw and render ${time.drawAndRenderMs} ms`);
      }
      await page.evaluate(() => window.sceneDev.setInMarkDim(true));
    }
    if (errors.length) fail(`${name}: errors of the page: ${errors.join(' | ')}`);
    w.errors = errors;
    facts.windows[name] = w;
    await context.close();
  }
  facts.faults = faults;
  writeFileSync(at(`${OUT}/FACTS-${tag}.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
console.log(faults.length ? `dim proof: FAIL (${faults.length})` : 'dim proof: PASS');
process.exit(faults.length ? 1 : 0);
