// THE WORST STEP OF A REAL RIDE, the flash made at the draw beside the pack's stored flash frames (the lead's
// order of Dec 4, 2026, 9:17 PM MT: "the worst step of a real ride with the made flash, at each window's cap,
// beside the same ride with the stored frames: two numbers"), from the flash's dev page (dev/flash.html), BUILT
// by the pinned Vite as the site is (the same target, minified) into out/work/scene/flash/site (git ignores it)
// and served from there, the packs from public/assets.
//   node src/scenes/level/dev/flash-ride.mjs [--windows wide,ipad] [--seed 1] [--steps 600] [--scout 20] [--from S] [--kept] [--gpu]
// In each window named (all four where none is), a run of the real rules of the first level at the window's
// own cap row, ridden by the dev page's rider (dev/ride.ts), the game's packs entered so that the painters of
// src/world/ answer:
//  - THE SCOUT: the run ridden whole with no picture, the bodies counted every `scout` seconds; the stretch
//    of `steps` ticks about the fullest count is the one timed (`from` names its first second instead).
//  - THE RIDE AGAIN, the same seed (the rules read no clock: it is the same ride), to that stretch. Then tick
//    by tick: one step of the rules with the scene's tick, timed; then ONE picture of that state the stored
//    way (the game as built: the scene's sink as the scene made it) and ONE the made way (the stored flash
//    frame of a whole key made from the key's own frame by sink.shapeOf), each drawn, put on the canvas and
//    waited for, each timed, the two in turns (the stored first on an even tick, the made first on an odd).
//    A step of a way is the rules' step and the scene's tick and that way's picture.
// Every time is taken from outside the page (the page reads no clock); what a call into the page costs is
// measured and said, and is in every number alike. Facts to out/work/scene/flash/RIDE.json.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { build } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';
import { windowStart } from '../../../../tools/lib/judged-ride.mjs';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
const SEED = typeof a.seed === 'string' ? Number(a.seed) : 1;
const STEPS = typeof a.steps === 'string' ? Number(a.steps) : 600;
const SCOUT_S = typeof a.scout === 'string' ? Number(a.scout) : 20;
const FROM_S = typeof a.from === 'string' ? Number(a.from) : -1;
// The contract's switch of a test (RunStart.keptAlive: the knight's health never falls under 1): the dev rider
// dies early in the level without it. Asked by --kept; the facts say so.
const KEPT = Boolean(a.kept);
const level = 'LA1.1';
const OUT = 'out/work/scene/flash';
const SITE = at(`${OUT}/site`);
const PAGE = '/src/scenes/level/dev/flash.html';
// The packs the level holds: the shared one and its land's (their lists are read here, from the files the page is served).
const PACKS = ['common', 'la1'];
const frameNames = PACKS.flatMap((p) => Object.keys(JSON.parse(readFileSync(at(`public/assets/${p}/pack.json`), 'utf8')).frames));

const rules = await openRules();
const rows = {};
try {
  for (const n of names) rows[n] = (await windowStart(rules, cfg, n)).capRow;
} finally {
  await rules.close();
}

await build({
  configFile: false, root: ROOT, base: './', logLevel: 'error', publicDir: false,
  build: { target: 'es2022', outDir: SITE, emptyOutDir: true, assetsDir: 'js', sourcemap: false, modulePreload: { polyfill: false }, chunkSizeWarningLimit: 4000, rollupOptions: { input: at('src/scenes/level/dev/flash.html') } },
});
// What the server says a file is, by the end of its name (the packs' sheets are the one kind of picture it serves).
const TYPES = Object.fromEntries([['html', 'text/html; charset=utf-8'], ['js', 'text/javascript; charset=utf-8'], ['json', 'application/json'], ['webp', 'image/webp']].map(([end, type]) => [`.${end}`, type]));
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1/').pathname);
  const dir = path.startsWith('/assets/') ? at('public') : SITE;
  let file = normalize(join(dir, path));
  if (!file.startsWith(dir + sep)) { res.writeHead(403).end(); return; }
  if (!existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const ms = (from) => Number(process.hrtime.bigint() - from) / 1e6;
const sorted = (list) => [...list].sort((x, y) => x - y);
const mid = (list) => sorted(list)[Math.floor(list.length / 2)];
const round = (n) => Math.round(n * 1000) / 1000;
const facts = { level, seed: SEED, keptAlive: KEPT, steps: STEPS, browser: version, drawing, page: 'built (vite build, target es2022, minified), served from out/work/scene/flash/site', windows: {} };
let failed = false;
const fail = (line) => { failed = true; console.error(`flash ride: FAULT ${line}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const row = rows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    const outside = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
    context.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url().replace(base, '')}`); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev) && Boolean(window.flashDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the flash page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || !world.land || world.faults.length) fail(`${name}: the world did not load: ${JSON.stringify(world.faults)}`);
    const pairs = await page.evaluate((list) => window.flashDev.pairs(list), frameNames);
    const wrapped = await page.evaluate(() => window.flashDev.wrap());
    if (wrapped.some((w) => w.startsWith('NO PAINTER'))) fail(`${name}: ${wrapped.filter((w) => w.startsWith('NO PAINTER')).join(', ')}`);
    const w = { width, height, capRow: row, pack: pairs };

    // THE SCOUT: the whole ride with no picture, the bodies counted every SCOUT_S seconds.
    let fromS = FROM_S;
    if (fromS < 0) {
      await page.evaluate(([r, seed, kept]) => window.sceneDev.startRun(r, seed, 0, kept), [row, SEED, KEPT]);
      const scout = [];
      for (let s = SCOUT_S; ; s += SCOUT_S) {
        const got = await page.evaluate((to) => window.sceneDev.rideTo('clock', to), s);
        scout.push({ s: got.clockS, bodies: got.enemies, end: got.end, overlay: got.overlay });
        if (got.end !== 'reached') break;
      }
      const best = scout.reduce((p, q) => (q.bodies > p.bodies ? q : p));
      w.scout = { everyS: SCOUT_S, stops: scout.length, rodeToS: scout[scout.length - 1].s, endedBy: scout[scout.length - 1].end, fullest: best, counts: scout.map((x) => x.bodies) };
      fromS = best.s;
    }

    // THE RIDE AGAIN, to the stretch; then tick by tick.
    await page.evaluate(([r, seed, kept]) => window.sceneDev.startRun(r, seed, 0, kept), [row, SEED, KEPT]);
    const start = await page.evaluate((to) => window.sceneDev.rideTo('clock', to), fromS);
    if (start.end !== 'reached') fail(`${name}: the ride ended (${start.end}) before the stretch at ${fromS} s`);
    w.stretch = { fromS: start.clockS, fromTick: start.tick, bodiesAtItsStart: start.enemies };
    for (let i = 0; i < 4; i++) await page.evaluate((made) => window.flashDev.picture(made, !made, 1), i % 2 === 1);
    const rule = [], stored = [], made = [], empty = [], rows_ = [];
    for (let i = 0; i < STEPS; i++) {
      let t = process.hrtime.bigint();
      const st = await page.evaluate(() => window.sceneDev.rideSteps(1));
      const stepMs = ms(t);
      if (st.end !== 'stepCap') { w.stretch.endedEarly = { at: i, end: st.end }; break; }
      const order = i % 2 === 0 ? [false, true] : [true, false];
      const got = {};
      for (const m of order) {
        t = process.hrtime.bigint();
        const p = await page.evaluate((mk) => window.flashDev.picture(mk, !mk, 1), m);
        got[m ? 'made' : 'stored'] = { ms: ms(t), ...p };
      }
      t = process.hrtime.bigint();
      await page.evaluate(() => window.sceneDev.nothing(1));
      empty.push(ms(t));
      rule.push(stepMs); stored.push(got.stored.ms); made.push(got.made.ms);
      rows_.push({ tick: st.tick, bodies: st.enemies, hazards: st.hazards, overlay: st.overlay, bodiesPainted: got.made.bodies, flashShapes: got.made.made, flashPartFramesKept: got.made.keptPart, storedLeftWhenMade: got.made.stored,
        drawsStored: got.stored.draws, drawsMade: got.made.draws, stepMs, storedMs: got.stored.ms, madeMs: got.made.ms });
    }
    await page.evaluate(() => window.flashDev.set(false, false));
    const n = rows_.length;
    if (n === 0) fail(`${name}: no step was timed`);
    else {
      const call = mid(empty);
      const whole = (way) => rows_.map((r) => r.stepMs + r[way]);
      const sum = (list) => { const s = sorted(list); return { median: round(mid(s)), ninetyFifth: round(s[Math.floor(s.length * 0.95)]), worst: round(s[s.length - 1]) }; };
      const worstOf = (way) => rows_.reduce((p, q) => (q.stepMs + q[way] > p.stepMs + p[way] ? q : p));
      const ws = worstOf('storedMs'), wm = worstOf('madeMs');
      const flashed = rows_.filter((r) => r.flashShapes > 0);
      w.steps = n;
      w.timeMs = {
        aCallIntoThePage: round(call), callsInAStep: 2,
        theRulesStepAndTheScenesTick: sum(rule), pictureStored: sum(stored), pictureMade: sum(made),
        stepStored: sum(whole('storedMs')), stepMade: sum(whole('madeMs')),
        worstStepStored: { ms: round(ws.stepMs + ws.storedMs), tick: ws.tick, bodies: ws.bodies, flashShapes: ws.flashShapes, ofWhichRules: round(ws.stepMs) },
        worstStepMade: { ms: round(wm.stepMs + wm.madeMs), tick: wm.tick, bodies: wm.bodies, flashShapes: wm.flashShapes, ofWhichRules: round(wm.stepMs) },
        madeOverStored: { worstStep: round(sum(whole('madeMs')).worst / sum(whole('storedMs')).worst), medianStep: round(sum(whole('madeMs')).median / sum(whole('storedMs')).median), medianPicture: round(sum(made).median / sum(stored).median) },
      };
      // The steps on which a body was struck, alone: where the two ways part.
      if (flashed.length) {
        const fs = flashed.map((r) => r.stepMs + r.storedMs), fm = flashed.map((r) => r.stepMs + r.madeMs);
        w.timeMs.stepsWithAFlash = { steps: flashed.length, stored: sum(fs), made: sum(fm) };
      }
      w.ride = {
        bodies: { least: Math.min(...rows_.map((r) => r.bodies)), most: Math.max(...rows_.map((r) => r.bodies)) },
        bodiesPainted: { least: Math.min(...rows_.map((r) => r.bodiesPainted)), most: Math.max(...rows_.map((r) => r.bodiesPainted)) },
        flashShapesAPicture: { most: Math.max(...rows_.map((r) => r.flashShapes)), stepsWithAny: flashed.length, sum: rows_.reduce((p, r) => p + r.flashShapes, 0) },
        flashPartFramesKept: rows_.reduce((p, r) => p + r.flashPartFramesKept, 0),
        storedLeftWhenMade: rows_.reduce((p, r) => p + r.storedLeftWhenMade, 0),
        drawCalls: { storedMost: Math.max(...rows_.map((r) => r.drawsStored)), madeMost: Math.max(...rows_.map((r) => r.drawsMade)), stepsWhereTheyDiffer: rows_.filter((r) => r.drawsStored !== r.drawsMade).length },
        overlays: rows_.filter((r) => r.overlay !== 'none').length,
      };
      if (w.ride.flashShapesAPicture.sum === 0) fail(`${name}: no body was struck in the stretch: the two ways were the same picture`);
      w.rows = rows_;
      console.log(`flash ride: ${name} ${width}x${height}, cap row ${row}, from ${w.stretch.fromS} s, ${n} steps, ${w.ride.bodies.least} to ${w.ride.bodies.most} bodies, a flash on ${flashed.length} steps (most ${w.ride.flashShapesAPicture.most} shapes a picture): WORST STEP stored ${w.timeMs.worstStepStored.ms} ms, made ${w.timeMs.worstStepMade.ms} ms; median step ${w.timeMs.stepStored.median} / ${w.timeMs.stepMade.median}; draw calls most ${w.ride.drawCalls.storedMost} / ${w.ride.drawCalls.madeMost}; a call ${round(call)} ms`);
    }
    w.errors = errors;
    w.outside = outside;
    if (errors.length) fail(`${name}: the page said: ${errors.join(' | ')}`);
    if (outside.length) fail(`${name}: asked of another site: ${outside.join(', ')}`);
    facts.windows[name] = w;
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
facts.failed = failed;
writeFileSync(at(`${OUT}/RIDE${typeof a.windows === 'string' ? `-${names.join('-')}` : ''}.json`), JSON.stringify(facts, null, 1));
process.exit(failed ? 1 : 0);
