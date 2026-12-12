// WHAT THE EDGES OF THE DANGER MARKS OVER THE WEAPONS' LOOKS COST, on the heaviest stretch of a real ride (the
// lead's order of Dec 7, 2026, 1:13 AM MT, row O1895: "the cost measured on the heaviest moment of a ride (draw
// calls and thousandths of a second, before and after)"), from the dev page (dev/index.html), BUILT by the
// pinned Vite as the site is (the same target, minified) into out/work/scene/edges/site (git ignores it) and
// served from there, the packs from public/assets.
//   node src/scenes/level/dev/mark-edges-cost.mjs [--ride replays/la1-5-all-seed-0.json] [--window wide] [--steps 600] [--scout 30] [--from TICK] [--look 20] [--gpu]
// A STORED RIDE of the repo (replays/), played again on the page by the real rules with the file's own start,
// seed, row and inputs (dev.ts, startReplay), in the window the ride was recorded in, the game's packs entered
// so that the painters of src/world/ answer. The dev page's own rider meets too few marks to weigh them (a
// ride of his of land 1's first level held 0 to 2 hazards at every stop), so the ride is the stored one of
// land 1's fifth level by default, the one of the repo with a boss in it.
//  - THE SCOUT: the ride played whole; every `scout` ticks the scene draws the state twice with nothing sent
//    to the canvas, the edges' switch of the page's view off and on (kinds.ts, MARK_EDGES_LISTED), and the
//    parts the view laid are counted (LevelView.counts): the parts more with the switch on are the edges'
//    own. THE HEAVIEST MOMENT is the stop with the most parts of the edges (the earliest of even stops); the
//    stretch of `steps` ticks about it, half before and half after, is the one timed (`from` names its first
//    tick instead).
//  - THE RIDE AGAIN (the rules read no clock: it is the same ride), to that stretch. Then tick by tick: one
//    step of the rules with the scene's tick, timed; then ONE picture of that state BEFORE (the switch off:
//    the list as it was before the flip) and ONE AFTER (the switch on, as the game has it), each drawn, put
//    on the canvas and waited for, each timed, the two in turns (before first on an even step, after first on
//    an odd). The calls the engine made of the card for each picture are counted on the page's own WebGL 2
//    context from this script, and the parts the view laid.
//  - Every `look`th step is not timed: the canvas of each picture is read back and the pixels that differ
//    are counted. The script FAILS where the edges laid no part in the stretch, or where before and after
//    differ in no pixel on every step read (the two states would be one picture).
// Every time is taken from outside the page (the page reads no clock); what a call into the page costs is
// measured and said, and is in every number alike. Facts to out/work/scene/edges/COST.json.
// WITH `--of line` THE SWITCH WEIGHED IS THE PALE LINE OF A DANGER MARK (kinds.ts, MARK_LINE_LISTED;
// kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 10: "the batches and the frame's time at each
// window's cap with marks live, beside the same without the line"; the keeper's row O1282): the same ride,
// scout, stretch and counts, before the line off and after it on, the edges on in both as the game has them.
// A window's cap is the ride's own row (`capRow` of the file), so each window is weighed on a ride recorded
// in it (`--ride judged/...`). The words `edge` and `edges` in the facts then name the line's parts. Facts to
// out/work/scene/line/COST-<window>.json.
// WITH `--of light` THE SWITCH WEIGHED IS A LIGHT PASS THAT CHANGES NOTHING (kit/REQUESTS.md R2; dev.ts,
// sceneDev.whiteLight: two nodes it never fills, white for every item; the lead's order of Dec 10, 2026,
// 4:40 PM MT: "the layers alone move no picture of the game: measure that on your own piece"): before, no
// light is set; after, that one. The script then FAILS where a pixel differs on any step read, where a part
// more or fewer is laid, or where the light was asked of no item. `--from TICK` names the stretch (no scout).
// Facts to out/work/scene/light/COST-<window>.json.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { build } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const windowName = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[windowName] || typeof cfg.windows[windowName] !== 'object') { console.error(`mark edges cost: there is no window "${windowName}" in config/showcase.json`); process.exit(1); }
const names = [windowName];
const RIDE = typeof a.ride === 'string' ? a.ride : 'replays/la1-5-all-seed-0.json';
const STEPS = typeof a.steps === 'string' ? Number(a.steps) : 600;
const SCOUT = typeof a.scout === 'string' ? Number(a.scout) : 30;
const FROM = typeof a.from === 'string' ? Number(a.from) : -1;
const LOOK = typeof a.look === 'string' ? Number(a.look) : 20;
const OF = a.of === 'line' ? 'line' : a.of === 'light' ? 'light' : 'edges';
const SWITCH = OF === 'line' ? 'markLine' : OF === 'light' ? 'whiteLight' : 'markEdges';
const SAYS = OF === 'line' ? 'mark line cost' : OF === 'light' ? 'white light cost' : 'mark edges cost';
if (OF === 'light' && FROM < 0) { console.error(`${SAYS}: --of light goes with --from TICK`); process.exit(1); }
const OUT = `out/work/scene/${OF}`;
const SITE = at(`${OUT}/site`);
const PAGE = '/src/scenes/level/dev/index.html';
const file = JSON.parse(readFileSync(at(RIDE), 'utf8'));
const level = file.start.level;

// `--built`: the site of an earlier run of this script is served as it stands (one build for several windows).
if (!(a.built !== undefined && existsSync(join(SITE, 'src/scenes/level/dev/index.html')))) await build({
  configFile: false, root: ROOT, base: './', logLevel: 'error', publicDir: false,
  build: { target: 'es2022', outDir: SITE, emptyOutDir: true, assetsDir: 'js', sourcemap: false, modulePreload: { polyfill: false }, chunkSizeWarningLimit: 4000, rollupOptions: { input: at('src/scenes/level/dev/index.html') } },
});
// What the server says a file is, by the end of its name (the packs' sheets are the one kind of picture it serves).
const TYPES = Object.fromEntries([['html', 'text/html; charset=utf-8'], ['js', 'text/javascript; charset=utf-8'], ['json', 'application/json'], ['webp', 'image/webp']].map(([end, type]) => [`.${end}`, type]));
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1/').pathname);
  const dir = path.startsWith('/assets/') ? at('public') : SITE;
  const file = normalize(join(dir, path));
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
const sum = (list) => { const s = sorted(list); return { median: round(mid(s)), ninetyFifth: round(s[Math.floor(s.length * 0.95)]), worst: round(s[s.length - 1]) }; };
const facts = { ride: RIDE, level, seed: file.seed, capRow: file.capRow, rideSteps: file.steps, steps: STEPS, browser: version, drawing, of: OF, page: `built (vite build, target es2022, minified), served from ${OUT}/site`, windows: {} };
let failed = false;
const fail = (line) => { failed = true; console.error(`${SAYS}: FAULT ${line}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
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
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    context.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url().replace(base, '')}`); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || !world.land || world.faults.length) fail(`${name}: the world did not load: ${JSON.stringify(world.faults)}`);
    // The card's calls, counted on the page's own context; and one picture of a way, drawn and waited for.
    await page.evaluate((sw) => {
      const g = document.querySelector('canvas').getContext('webgl2');
      // The ride as it stands and, where `drawn`, the parts with the weighed switch off and on. The edges'
      // own are the page's count (dev.ts, edgesNow); the line's are that count taken twice, the line off
      // and on, the edges on in both.
      window.costNow = (drawn) => {
        if (!drawn || sw !== 'markLine') return window.sceneDev.edgesNow(drawn);
        window.sceneDev.markLine(false);
        const off = window.sceneDev.edgesNow(true);
        window.sceneDev.markLine(true);
        const on = window.sceneDev.edgesNow(true);
        return { ...on, partsBefore: off.partsAfter };
      };
      window.calls = { draws: 0 };
      for (const word of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
        const real = g[word].bind(g);
        g[word] = (...list) => { window.calls.draws++; return real(...list); };
      }
      window.edgesPicture = (on, read) => {
        window.sceneDev[sw](on);
        window.calls.draws = 0;
        const counts = window.sceneDev.show(1, 'none');
        const out = { draws: window.calls.draws, parts: counts.parts };
        // The white light: how many items this picture asked it of (dev.ts, whiteLight gives the count and sets it anew).
        if (sw === 'whiteLight' && on) out.asked = window.sceneDev.whiteLight(true);
        if (read) {
          const data = new Uint8Array(g.drawingBufferWidth * g.drawingBufferHeight * 4);
          g.bindFramebuffer(g.FRAMEBUFFER, null);
          g.readPixels(0, 0, g.drawingBufferWidth, g.drawingBufferHeight, g.RGBA, g.UNSIGNED_BYTE, data);
          if (on) { let c = 0; const p = window.edgesBefore; for (let i = 0; i < data.length; i += 4) if (p[i] !== data[i] || p[i + 1] !== data[i + 1] || p[i + 2] !== data[i + 2]) c++; out.pxDiffer = c; } else window.edgesBefore = data;
        }
        return out;
      };
    }, SWITCH);
    const w = { width, height };
    const started = await page.evaluate((f) => window.sceneDev.startReplay(f), file);
    // The window must be the ride's: the view of the ride's start has the window's shape.
    const SAME = 1e-6;
    if (Math.abs(started.view.w / started.view.h - width / height) > SAME) fail(`the ride's view is ${started.view.w} by ${started.view.h}, not the shape of ${name} (${width} by ${height})`);

    // THE SCOUT: the whole ride, the edges' parts counted every SCOUT ticks with nothing sent to the canvas.
    let from = FROM;
    if (from < 0) {
      const scout = await page.evaluate((every) => {
        const out = [];
        for (;;) {
          const took = window.sceneDev.replayOn(every);
          const now = window.costNow(true);
          out.push({ tick: now.tick, edgeParts: now.partsAfter - now.partsBefore, parts: now.partsAfter, hazards: now.hazards, bodies: now.bodies, overlay: now.overlay });
          if (took < every || now.ended) break;
        }
        return out;
      }, SCOUT);
      const best = scout.reduce((p, q) => (q.edgeParts > p.edgeParts ? q : p));
      const fullest = scout.reduce((p, q) => (q.parts > p.parts ? q : p));
      w.scout = { everyTicks: SCOUT, stops: scout.length, rodeToTick: scout[scout.length - 1].tick, stopsWithAnEdge: scout.filter((x) => x.edgeParts > 0).length, theMostEdgeParts: best, theMostPartsOfAll: fullest };
      from = Math.max(0, best.tick - Math.floor(STEPS / 2));
    }

    // THE RIDE AGAIN, to the stretch; then tick by tick.
    await page.evaluate((f) => window.sceneDev.startReplay(f), file);
    const start = await page.evaluate((to) => { window.sceneDev.replayTo(to, -1); return window.sceneDev.edgesNow(false); }, from);
    if (start.ended) fail(`${name}: the ride ended before the stretch at the tick ${from}`);
    w.stretch = { fromTick: start.tick, bodiesAtItsStart: start.bodies };
    for (let i = 0; i < 4; i++) await page.evaluate((on) => window.edgesPicture(on, false), i % 2 === 1);
    const empty = [], rows_ = [];
    for (let i = 0; i < STEPS; i++) {
      let t = process.hrtime.bigint();
      const took = await page.evaluate(() => window.sceneDev.replayOn(1));
      const stepMs = ms(t);
      const st = await page.evaluate(() => window.sceneDev.edgesNow(false));
      if (took < 1 || st.ended) { w.stretch.endedEarly = { at: i }; break; }
      const got = {};
      if (i % LOOK === 0) {
        // A step that is looked at is not timed: the canvas is read back, before first.
        got.before = { ms: NaN, ...(await page.evaluate(() => window.edgesPicture(false, true))) };
        got.after = { ms: NaN, ...(await page.evaluate(() => window.edgesPicture(true, true))) };
      } else {
        for (const on of i % 2 === 0 ? [false, true] : [true, false]) {
          t = process.hrtime.bigint();
          const p = await page.evaluate((o) => window.edgesPicture(o, false), on);
          got[on ? 'after' : 'before'] = { ms: ms(t), ...p };
        }
        t = process.hrtime.bigint();
        await page.evaluate(() => window.sceneDev.nothing(1));
        empty.push(ms(t));
      }
      rows_.push({ tick: st.tick, bodies: st.bodies, hazards: st.hazards, overlay: st.overlay, edgeParts: got.after.parts - got.before.parts,
        drawsBefore: got.before.draws, drawsAfter: got.after.draws, partsBefore: got.before.parts, partsAfter: got.after.parts,
        stepMs, beforeMs: got.before.ms, afterMs: got.after.ms, ...(got.after.pxDiffer !== undefined ? { pxDiffer: got.after.pxDiffer } : {}), ...(got.after.asked !== undefined ? { asked: got.after.asked } : {}) });
    }
    await page.evaluate(([sw, on]) => window.sceneDev[sw](on), [SWITCH, OF !== 'light']);
    const timed = rows_.filter((r) => !Number.isNaN(r.beforeMs));
    const looked = rows_.filter((r) => r.pxDiffer !== undefined);
    if (timed.length === 0) fail(`${name}: no step was timed`);
    else {
      const worstOf = (way) => timed.reduce((p, q) => (q.stepMs + q[way] > p.stepMs + p[way] ? q : p));
      const wb = worstOf('beforeMs'), wa = worstOf('afterMs');
      const most = (word) => Math.max(...rows_.map((r) => r[word]));
      const heaviest = rows_.reduce((p, q) => (q.edgeParts > p.edgeParts ? q : p));
      const withEdges = timed.filter((r) => r.edgeParts > 0);
      w.steps = rows_.length;
      w.timeMs = {
        stepsTimed: timed.length, aCallIntoThePage: round(mid(empty)), callsInAStep: 2,
        theRulesStepAndTheScenesTick: sum(timed.map((r) => r.stepMs)), pictureBefore: sum(timed.map((r) => r.beforeMs)), pictureAfter: sum(timed.map((r) => r.afterMs)),
        stepBefore: sum(timed.map((r) => r.stepMs + r.beforeMs)), stepAfter: sum(timed.map((r) => r.stepMs + r.afterMs)),
        worstStepBefore: { ms: round(wb.stepMs + wb.beforeMs), tick: wb.tick, bodies: wb.bodies, hazards: wb.hazards, ofWhichRules: round(wb.stepMs) },
        worstStepAfter: { ms: round(wa.stepMs + wa.afterMs), tick: wa.tick, bodies: wa.bodies, hazards: wa.hazards, edgeParts: wa.edgeParts, ofWhichRules: round(wa.stepMs) },
        ...(withEdges.length ? { stepsWithAnEdge: { steps: withEdges.length, pictureBefore: sum(withEdges.map((r) => r.beforeMs)), pictureAfter: sum(withEdges.map((r) => r.afterMs)) } } : {}),
      };
      w.ride = {
        bodies: { least: Math.min(...rows_.map((r) => r.bodies)), most: most('bodies') },
        hazards: { least: Math.min(...rows_.map((r) => r.hazards)), most: most('hazards') },
        edgePartsAPicture: { most: most('edgeParts'), least: Math.min(...rows_.map((r) => r.edgeParts)), stepsWithAny: rows_.filter((r) => r.edgeParts > 0).length },
        drawCalls: { beforeMost: most('drawsBefore'), afterMost: most('drawsAfter'), mostMore: Math.max(...rows_.map((r) => r.drawsAfter - r.drawsBefore)), stepsWhereTheyDiffer: rows_.filter((r) => r.drawsBefore !== r.drawsAfter).length },
        parts: { beforeMost: most('partsBefore'), afterMost: most('partsAfter') },
        theStepOfTheMostEdgeParts: { tick: heaviest.tick, edgeParts: heaviest.edgeParts, hazards: heaviest.hazards, bodies: heaviest.bodies, drawsBefore: heaviest.drawsBefore, drawsAfter: heaviest.drawsAfter, partsBefore: heaviest.partsBefore, partsAfter: heaviest.partsAfter },
        looked: { steps: looked.length, whereThePictureDiffers: looked.filter((r) => r.pxDiffer > 0).length, mostPxDiffer: looked.length ? Math.max(...looked.map((r) => r.pxDiffer)) : 0 },
        overlays: rows_.filter((r) => r.overlay !== 'none').length,
      };
      if (OF === 'light') {
        const asked = rows_.map((r) => r.asked ?? 0);
        w.ride.itemsAskedAPicture = { least: Math.min(...asked), most: Math.max(...asked) };
        if (w.ride.looked.whereThePictureDiffers > 0) fail(`${name}: with the white light ${w.ride.looked.whereThePictureDiffers} of the ${looked.length} steps read differ, at most in ${w.ride.looked.mostPxDiffer} px`);
        if (looked.length === 0) fail(`${name}: no step was read`);
        if (rows_.some((r) => r.edgeParts !== 0)) fail(`${name}: with the white light a picture laid more or fewer parts`);
        if (w.ride.itemsAskedAPicture.most <= 0) fail(`${name}: the white light was asked of no item: it was not set`);
      } else {
        if (w.ride.edgePartsAPicture.most <= 0) fail(`${name}: the edges laid no part in the stretch: before and after were one picture`);
        if (w.ride.looked.whereThePictureDiffers === 0) fail(`${name}: before and after differ in no pixel on any of the ${looked.length} steps read`);
      }
      w.rows = rows_;
      console.log(`${SAYS}: ${name} ${width}x${height}, ${RIDE}, from the tick ${w.stretch.fromTick}, ${rows_.length} steps (${timed.length} timed), bodies ${w.ride.bodies.least} to ${w.ride.bodies.most}, hazards ${w.ride.hazards.least} to ${w.ride.hazards.most}, the edges' parts most ${w.ride.edgePartsAPicture.most} a picture (on ${w.ride.edgePartsAPicture.stepsWithAny} steps); draw calls most BEFORE ${w.ride.drawCalls.beforeMost} AFTER ${w.ride.drawCalls.afterMost} (most more on a step ${w.ride.drawCalls.mostMore}); a picture ms median BEFORE ${w.timeMs.pictureBefore.median} AFTER ${w.timeMs.pictureAfter.median}, 95th ${w.timeMs.pictureBefore.ninetyFifth} / ${w.timeMs.pictureAfter.ninetyFifth}, worst ${w.timeMs.pictureBefore.worst} / ${w.timeMs.pictureAfter.worst}; worst step ${w.timeMs.worstStepBefore.ms} / ${w.timeMs.worstStepAfter.ms}; px differ on ${w.ride.looked.whereThePictureDiffers} of ${looked.length} steps read (most ${w.ride.looked.mostPxDiffer})`);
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
writeFileSync(at(OF === 'edges' ? `${OUT}/COST.json` : `${OUT}/COST-${windowName}.json`), JSON.stringify(facts, null, 1));
process.exit(failed ? 1 : 0);
