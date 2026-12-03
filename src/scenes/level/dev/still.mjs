// The stills and the draw time of a level's scene, from its dev page (dev/index.html).
//   node src/scenes/level/dev/still.mjs                  the demo state at the three windows of Phase 1, plain and in the standins view
//   node src/scenes/level/dev/still.mjs --time           also the time of draw() at the Computer cap row
//   node src/scenes/level/dev/still.mjs --windows wide   only the windows named (comma separated)
//   node src/scenes/level/dev/still.mjs --run [--seed 2] a run of the real rules ridden by the dev rider (ride.ts), stilled at
//                                                        0:30, at 2:00 and in the first boss's locked ring, at the four windows
//   node src/scenes/level/dev/still.mjs --cleared        the solid props a lord's ring cleared, six stills in each window (addendum 009)
//   node src/scenes/level/dev/still.mjs --going          the elites' going at a boss's warning, five stills in each window, in a view that stands and in one that eases out
//   --time --row computer --window wide [--small]        the row and the window timed; --small: a tenth of the window's sides
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The PNGs go to out/work/scene/ (git ignores it).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
/** The three windows of Phase 1 (work/PHASE-1-MAP.md): read by name from config/showcase.json `windows`. */
const PHASE_1_WINDOWS = ['wide', 'ipad', 'phoneUpright'];
/** The four windows a real run is stilled at: every window of config/showcase.json. */
const RUN_WINDOWS = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : a.run ? RUN_WINDOWS : PHASE_1_WINDOWS;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`scene still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const OUT = 'out/work/scene';
const PAGE = '/src/scenes/level/dev/index.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  // Only the dev page is read for what to bundle ahead; the cache lies where git ignores it.
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const address = server.httpServer.address();
const base = `http://127.0.0.1:${address.port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;

async function open(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [];
  const errors = [];
  // Nothing is asked of another site: a request that is not to this server is refused and counted.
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
  return { page, outside, errors, close: () => context.close() };
}

const ms = (from) => Number(process.hrtime.bigint() - from) / 1e6;

try {
  mkdirSync(at(OUT), { recursive: true });
  // A run of the real rules: the stops of the lead's list. The clock is the rules' world clock; the ring's
  // still is taken RING_AFTER_S seconds after the ring locks, so that the fight is under way.
  const RING_AFTER_S = 4;
  // The boss's call: its tell RALLY_BEFORE_S seconds before it strikes (the entry marks on the ring wall), and
  // HELPERS_AFTER_S seconds after its helpers entered. The script's own patience, not numbers of the game.
  const RALLY_BEFORE_S = 0.25;
  const HELPERS_AFTER_S = 1;
  // An event's ground mark (the ring of an event, the ambush's landing mark): MARK_BEFORE_S seconds before its tell ends.
  const MARK_BEFORE_S = 0.5;
  const STOPS = [['0m30', 'clock', 30], ['2m00', 'clock', 120], ['event-ring', 'eventRing', MARK_BEFORE_S], ['ring', 'ring', RING_AFTER_S], ['rally', 'rally', RALLY_BEFORE_S], ['helpers', 'helpers', HELPERS_AFTER_S], ['ambush', 'ambush', MARK_BEFORE_S]];
  // Seed 1 by default: with it the dev rider lives through every stop in all four windows (on main 0d2aa0e2; with seed 2 he dies in the giant's fight, before the ambush).
  const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
  const row = typeof a.row === 'string' ? a.row : 'computer';
  const facts = [];
  for (const name of a.run ? names : []) {
    const { width, height } = cfg.windows[name];
    const p = await open(width, height);
    const started = await p.page.evaluate(([r, s]) => window.sceneDev.startRun(r, s), [row, seed]);
    for (const [label, stop, seconds] of STOPS) {
      const at0 = process.hrtime.bigint();
      const got = await p.page.evaluate(([st, sec]) => window.sceneDev.rideTo(st, sec), [stop, seconds]);
      const counts = await p.page.evaluate(() => window.sceneDev.show(0.5, 'none'));
      const bytes = pngBytes(await p.page.evaluate(() => window.sceneDev.png(0.5, 'none')));
      const file = `${OUT}/run-${name}-${label}.png`;
      writeFileSync(at(file), bytes);
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      facts.push({ file, window: name, width, height, view: started.view, row, seed, stop: label, ...got, parts: counts.parts, sha256 });
      console.log(`scene run: ${file}  ${width}x${height}  ${got.end} at ${got.clockS.toFixed(2)} s of the clock (step ${got.steps}): bodies ${got.enemies}, hazards ${got.hazards} (warnings ${got.warnings}, the boss's ${got.bossHazards}), gems ${got.gems}, helpers ${got.helpers} (radius ${got.helperRadius} L, body ${got.helperBody}), health ${Math.round(got.hp)}, boss ${got.boss}, ring locked ${got.ringLocked}, overlay ${got.overlay}, run end ${got.runEnd}; parts ${counts.parts}; ridden in ${Math.round(ms(at0))} ms  sha256 ${sha256}`);
      if (got.end !== 'reached') { failed = true; console.error(`scene run: ${name}: the stop ${label} was not reached (${got.end})`); break; }
    }
    if (p.errors.length) { failed = true; console.error(`scene run: errors of the page at ${name}: ${p.errors.join(' | ')}`); }
    console.log(`scene run: ${name}: requests to another site: ${p.outside.length}`);
    await p.close();
  }
  if (a.run) writeFileSync(at(`${OUT}/run-stills.json`), JSON.stringify(facts, null, 2) + '\n');

  // The camera at a ring (work/CAMERA.md): the view of the rules grown to the plan's largest zoom by the dev
  // page, at the plan's own windows and pixels of a point (src/scenes/test/plan-values.json), in the boss's
  // warning (the faint ring) and in the fight (the wall). What the floors of the screen come to is written
  // beside the stills.
  if (a.camera) {
    const plan = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8'));
    const settings = JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'));
    const number = (key) => { const v = settings[key]?.value; if (typeof v !== 'number') throw new Error(`src/data/settings.json has no number "${key}"`); return v; };
    const ring = number('boss_arena_radius_L');
    const fodder = number('enemy_fodder_body_radius_L');
    const views = JSON.parse(readFileSync(at('src/data/views.json'), 'utf8'));
    const prose = (key) => { const v = JSON.stringify(views).match(new RegExp(`"${key}":\\{[^}]*"value":([0-9.eE+-]+)`)); if (!v) throw new Error(`src/data/views.json has no number "${key}"`); return Number(v[1]); };
    // Half way up the wall's rise, and half way down the band's fade.
    const RISE_AFTER_S = prose('boss_arena_wall_rises_s') / 2;
    const FADE_AFTER_S = prose('boss_arena_band_fades_s') / 2;
    const facts = [];
    for (const name of typeof a.windows === 'string' ? a.windows.split(',') : Object.keys(plan.windows)) {
      const w = plan.windows[name];
      const cap = number(w.heightPx > w.widthPx ? 'boss_camera_phone_portrait_max_zoom_out' : 'boss_camera_max_zoom_out');
      const p = await open(w.widthPx, w.heightPx);
      await p.page.evaluate(([r, s, d]) => { window.sceneDev.startRun(r, s); window.sceneDev.pointScale(d); }, ['computer', typeof a.seed === 'string' ? Number(a.seed) : 1, w.deviceScale]);
      for (const [label, stop, seconds] of [['warning', 'bossWarning', 1], ['rise', 'locked', RISE_AFTER_S], ['wall', 'ring', 4], ['fade', 'bossDead', FADE_AFTER_S]]) {
        // A stop told from the stop before it is a function of that stop's facts (the rules' clock).
        const got = await p.page.evaluate(([st, sec]) => window.sceneDev.rideTo(st, sec), [stop, typeof seconds === 'function' ? seconds(facts[facts.length - 1]) : seconds]);
        if (got.end !== 'reached') { failed = true; console.error(`scene camera: ${name}: the stop ${label} was not reached (${got.end})`); break; }
        for (const zoom of cap > 1 ? [1, cap] : [1]) {
          const view = await p.page.evaluate((z) => window.sceneDev.zoom(z), zoom);
          const bytes = pngBytes(await p.page.evaluate(() => window.sceneDev.png(0.5, 'none')));
          const floors = await p.page.evaluate(([d, radii]) => window.sceneDev.floors(d, radii), [w.deviceScale, [fodder, ring]]);
          const file = `${OUT}/camera-${name}-${label}-x${zoom}.png`;
          writeFileSync(at(file), bytes);
          facts.push({ file, window: name, widthPx: w.widthPx, heightPx: w.heightPx, pxPerPt: w.deviceScale, zoom, ...view, stop: label, boss: got.boss, ringLocked: got.ringLocked, clockS: got.clockS, floors, sha256: createHash('sha256').update(bytes).digest('hex') });
          console.log(`scene camera: ${file}  ${w.widthPx}x${w.heightPx}  zoom ${zoom}: ${view.pxPerL.toFixed(2)} px a L, view ${view.viewW} x ${view.viewH} L; boss ${got.boss}, ring locked ${got.ringLocked}, at ${got.clockS.toFixed(2)} s`);
        }
        await p.page.evaluate(() => window.sceneDev.zoom(1));
      }
      if (p.errors.length) { failed = true; console.error(`scene camera: errors of the page at ${name}: ${p.errors.join(' | ')}`); }
      console.log(`scene camera: ${name}: requests to another site: ${p.outside.length}`);
      await p.close();
    }
    writeFileSync(at(`${OUT}/camera-floors.json`), JSON.stringify(facts, null, 2) + '\n');
  }

  // The zoom of the rules themselves at a ring (work/CAMERA.md), no dev zoom: a wide window and the sideways
  // phone at the warning's tick WARNING_TICK, at the ease's end and at the locked ring; the upright phone in
  // a fight (its cap holds it at 1). The plan's windows and pixels of a point.
  if (a.zoom) {
    const plan = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8'));
    const settings = JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'));
    const number = (key) => { const v = settings[key]?.value; if (typeof v !== 'number') throw new Error(`src/data/settings.json has no number "${key}"`); return v; };
    const WARNING_TICK = 60;
    // The top HUD strip's share of each window: the plan's own table (BALANCE-feel.md, "Top HUD share"), by the window's shape.
    const feel = JSON.parse(readFileSync(at('src/data/plan-tables/BALANCE-feel.json'), 'utf8'));
    const hudTable = feel.tables.find((t) => t.header.includes('Top HUD share'));
    const hudShare = (shape) => {
      const row = hudTable?.rows.find((r) => r[0].startsWith(shape));
      const cell = row?.[hudTable.header.indexOf('Top HUD share')];
      const pct = Number(String(cell).replace('%', ''));
      if (!row || !Number.isFinite(pct)) throw new Error(`the plan's table has no Top HUD share for "${shape}"`);
      return pct / 100;
    };
    // With --reduce the scene's Reduce motion is on: the last stop is half the ease's length after the boss's death, in the rules' ease back.
    const reduce = Boolean(a.reduce);
    const zoomStops = [['warning-t60', 'bossWarning', WARNING_TICK / number('sim_step_hz')], ['ease-end', 'bossWarning', number('boss_camera_ease_s')], ['locked', 'ring', 4]];
    // With --reduce the option is on in the rules and in the scene: the rules step the zoom at the warning's first
    // tick and back at the tick the ease back would end, and the scene cross-fades each step. The stops are the
    // step's own tick, the middle of the cross-fade, the tick after it, and the middle of the fade of the step back.
    const tickS = 1 / number('sim_step_hz');
    const reduceStops = (fadeS) => [['before-step', 'bossWarning', 0], ['mid-fade', 'bossWarning', fadeS / 2], ['after-fade', 'bossWarning', fadeS + tickS],
      ['before-step-back', 'bossDead', number('boss_camera_ease_s') - 2 * tickS], ['step-back-mid-fade', 'clock', (last) => last.clockS + 2 * tickS + fadeS / 2]];
    const facts = [];
    for (const name of typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneSideways', 'phoneUpright']) {
      const w = plan.windows[name];
      const p = await open(w.widthPx, w.heightPx);
      // The strip is the composed one (the lead's ruling of 9:18 PM MT on Dec 2: the boss's block as the screens
      // lay it, src/ui/hud-top.ts); --planhud takes the plan's table instead, --nohud none.
      const share = a.nohud ? 0 : a.planhud ? hudShare(w.shape)
        : await p.page.evaluate(() => window.sceneDev.composedHudShare());
      await p.page.evaluate(([r, s, d, h, m]) => { window.sceneDev.startRun(r, s, h); window.sceneDev.pointScale(d); window.sceneDev.reduceMotion(m); }, ['computer', typeof a.seed === 'string' ? Number(a.seed) : 1, w.deviceScale, share, reduce]);
      console.log(`scene zoom: ${name}: top HUD share ${share.toFixed(4)} (${a.nohud ? 'none' : a.planhud ? "the plan's table" : 'the composed strip'})`);
      const fadeS = await p.page.evaluate(() => window.sceneDev.cutFadeS());
      for (const [label, stop, seconds] of w.heightPx > w.widthPx ? [['fight', 'ring', 4]] : reduce ? reduceStops(fadeS) : zoomStops) {
        // A stop told from the stop before it is a function of that stop's facts (the rules' clock).
        const got = await p.page.evaluate(([st, sec]) => window.sceneDev.rideTo(st, sec), [stop, typeof seconds === 'function' ? seconds(facts[facts.length - 1]) : seconds]);
        if (got.end !== 'reached') { failed = true; console.error(`scene zoom: ${name}: the stop ${label} was not reached (${got.end})`); break; }
        const bytes = pngBytes(await p.page.evaluate(() => window.sceneDev.png(0.5, 'none')));
        const floors = await p.page.evaluate(([d, radii]) => window.sceneDev.floors(d, radii), [w.deviceScale, [number('enemy_fodder_body_radius_L'), number('boss_arena_radius_L')]]);
        const drawnPxPerL = await p.page.evaluate(() => window.sceneDev.drawnPxPerL());
        const shake = await p.page.evaluate(() => window.sceneDev.shake());
        const cutFade = await p.page.evaluate(() => window.sceneDev.cutFade());
        const file = `${OUT}/zoom-${reduce ? 'reduce-' : ''}${name}-${label}.png`;
        writeFileSync(at(file), bytes);
        facts.push({ file, window: name, widthPx: w.widthPx, heightPx: w.heightPx, pxPerPt: w.deviceScale, hudTopShare: share, reduceMotion: reduce, stop: label, ...got, drawnPxPerL, shake, cutFade, floors, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`scene zoom: cross-fade left ${cutFade}`);
        console.log(`scene zoom: ${file}  ${w.widthPx}x${w.heightPx}  tick ${got.tick} (${got.clockS.toFixed(2)} s): zoom ${got.zoom}, view ${got.viewW.toFixed(3)} x ${got.viewH.toFixed(3)} L, ${got.pxPerL.toFixed(2)} px a L; boss ${got.boss}, ring locked ${got.ringLocked}, ring r ${got.ringR} at ${got.ringDx.toFixed(2)}, ${got.ringDy.toFixed(2)} L from the view's middle; hp ${got.hp}; drawn at ${drawnPxPerL.toFixed(2)} px a L${reduce ? ' with Reduce motion' : ''}; shake ${shake.amplitudeL.toFixed(4)} L, moved ${shake.x.toFixed(4)}, ${shake.y.toFixed(4)} L, rolled ${shake.roll.toFixed(5)} rad`);
      }
      if (p.errors.length) { failed = true; console.error(`scene zoom: errors of the page at ${name}: ${p.errors.join(' | ')}`); }
      console.log(`scene zoom: ${name}: requests to another site: ${p.outside.length}`);
      await p.close();
    }
    writeFileSync(at(`${OUT}/zoom-${reduce ? 'reduce-' : ''}stills.json`), JSON.stringify(facts, null, 2) + '\n');
  }

  if (a.going) {
    // The going of the elites at a boss's warning (model.ts, startGoing): the demo state with its elites
    // taken off, stilled at the tick they are taken, at the halt's end, a third and two thirds of the way
    // through what is left of the warning, and a tick before its end.
    for (const name of names) {
      const { width, height } = cfg.windows[name];
      const p = await open(width, height);
      const first = await p.page.evaluate(() => window.sceneDev.loadGoing('computer', 0));
      const left = first.lastTicks - first.haltTicks;
      const stops = [['0-taken', 0], ['1-halt-end', first.haltTicks], ['2-third', first.haltTicks + Math.round(left / 3)], ['3-two-thirds', first.haltTicks + Math.round((2 * left) / 3)], ['4-last-tick', first.lastTicks - 1]];
      // Twice: in a view that stands, and in a view that eases out to the most this window zooms out for a ring.
      for (const eased of [false, true]) {
        for (const [label, after] of stops) {
          const loaded = await p.page.evaluate(([n, e]) => window.sceneDev.loadGoing('computer', n, e), [after, eased]);
          // The end of the tick (alpha 1): where each stands when the tick is done.
          const counts = await p.page.evaluate(() => window.sceneDev.show(1, 'none'));
          const bytes = pngBytes(await p.page.evaluate(() => window.sceneDev.png(1, 'none')));
          const file = `${OUT}/going-${eased ? 'eased-' : ''}${name}-${label}.png`;
          writeFileSync(at(file), bytes);
          console.log(`scene going: ${file}  ${width}x${height}  elites taken ${loaded.going}, ${after} ticks after (halt ${loaded.haltTicks}, warning ${loaded.lastTicks}), zoom ${loaded.zoom}, parts ${counts.parts}  sha256 ${createHash('sha256').update(bytes).digest('hex')}`);
        }
      }
      if (p.errors.length) { failed = true; console.error(`scene going: errors of the page at ${name}: ${p.errors.join(' | ')}`); }
      console.log(`scene going: ${name}: requests to another site: ${p.outside.length}`);
      await p.close();
    }
  }

  if (a.cleared) {
    // The solid props a lord's ring cleared (kit/addenda/009-a-lords-ring.md, rule 3): the demo state with
    // every solid cleared, stilled before it, at the tick of the clearing, a third and two thirds of the way
    // through the show, at its last tick and a tick after it.
    for (const name of names) {
      const { width, height } = cfg.windows[name];
      const p = await open(width, height);
      const first = await p.page.evaluate(() => window.sceneDev.loadCleared('computer', 0));
      const n = first.showTicks;
      const stops = [['0-standing', -1], ['1-cleared', 0], ['2-third', Math.round(n / 3)], ['3-two-thirds', Math.round((2 * n) / 3)], ['4-last-tick', n - 1], ['5-after', n]];
      for (const [label, after] of stops) {
        const loaded = await p.page.evaluate(([k, c]) => window.sceneDev.loadCleared('computer', k, c), [Math.max(after, 0), after >= 0]);
        const counts = await p.page.evaluate(() => window.sceneDev.show(0, 'none'));
        const bytes = pngBytes(await p.page.evaluate(() => window.sceneDev.png(0, 'none')));
        const file = `${OUT}/cleared-${name}-${label}.png`;
        writeFileSync(at(file), bytes);
        console.log(`scene cleared: ${file}  ${width}x${height}  ${after >= 0 ? `solids cleared ${loaded.cleared}, ${after} ticks after (the show ${n} ticks)` : 'no solid cleared'}, parts ${counts.parts}  sha256 ${createHash('sha256').update(bytes).digest('hex')}`);
      }
      if (p.errors.length) { failed = true; console.error(`scene cleared: errors of the page at ${name}: ${p.errors.join(' | ')}`); }
      console.log(`scene cleared: ${name}: requests to another site: ${p.outside.length}`);
      await p.close();
    }
  }

  for (const name of a.run || a.camera || a.zoom || a.going || a.cleared ? [] : names) {
    const { width, height } = cfg.windows[name];
    const p = await open(width, height);
    const loaded = await p.page.evaluate(() => window.sceneDev.load('demo', 'computer', 8));
    for (const diagnostic of ['none', 'standins']) {
      const counts = await p.page.evaluate((d) => window.sceneDev.show(0.5, d), diagnostic);
      const bytes = pngBytes(await p.page.evaluate((d) => window.sceneDev.png(0.5, d), diagnostic));
      const file = `${OUT}/level-${name}${diagnostic === 'none' ? '' : `-${diagnostic}`}.png`;
      writeFileSync(at(file), bytes);
      console.log(`scene still: ${file}  ${width}x${height}  bodies ${loaded.enemies}, hazards ${loaded.hazards}, parts ${counts.parts}  sha256 ${createHash('sha256').update(bytes).digest('hex')}`);
    }
    if (p.errors.length) { failed = true; console.error(`scene still: errors of the page at ${name}: ${p.errors.join(' | ')}`); }
    console.log(`scene still: ${name}: requests to another site: ${p.outside.length}`);
    await p.close();
  }

  if (a.time) {
    // The draw at the cap: the Computer row at its event cap (the settings cap_computer and cap_event_computer, read by the page from the data).
    const row = typeof a.row === 'string' ? a.row : 'computer';
    const windowName = typeof a.window === 'string' ? a.window : 'wide';
    // --small: the same window at a tenth of its sides, so the card has few pixels to fill and what is left is the work before it.
    const shrink = a.small ? 10 : 1;
    const width = Math.round(cfg.windows[windowName].width / shrink);
    const height = Math.round(cfg.windows[windowName].height / shrink);
    const p = await open(width, height);
    const loaded = await p.page.evaluate((r) => window.sceneDev.load('cap', r, 2), row);
    const counts = await p.page.evaluate(() => window.sceneDev.show(0.5, 'none'));
    const bytes = pngBytes(await p.page.evaluate(() => window.sceneDev.png(0.5, 'none')));
    writeFileSync(at(`${OUT}/level-cap-${row}-${windowName}${a.small ? '-small' : ''}.png`), bytes);
    const N = 400;
    // Warm: the pool grows and the engine compiles the hot paths.
    await p.page.evaluate((n) => window.sceneDev.drawOnly(n), N);
    await p.page.evaluate((n) => window.sceneDev.drawAndRender(n), 20);
    const runs = { call: [], draw: [], both: [] };
    for (let i = 0; i < 5; i++) {
      let t = process.hrtime.bigint();
      await p.page.evaluate((n) => window.sceneDev.nothing(n), N);
      runs.call.push(ms(t));
      t = process.hrtime.bigint();
      await p.page.evaluate((n) => window.sceneDev.drawOnly(n), N);
      runs.draw.push(ms(t));
      t = process.hrtime.bigint();
      await p.page.evaluate((n) => window.sceneDev.drawAndRender(n), 60);
      runs.both.push(ms(t));
    }
    const mid = (list) => [...list].sort((x, y) => x - y)[Math.floor(list.length / 2)];
    const call = mid(runs.call);
    const draw = (mid(runs.draw) - call) / N;
    const both = (mid(runs.both) - call) / 60;

    // Where the time of a picture goes: a CPU profile of the page over draw() and render. The wait for the card
    // (readPixels, finish) is the software drawing of this machine; the rest is the work a real machine does too.
    const P = 120;
    const cdp = await p.page.context().newCDPSession(p.page);
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
    await cdp.send('Profiler.start');
    await p.page.evaluate((n) => window.sceneDev.drawAndRender(n), P);
    const { profile } = await cdp.send('Profiler.stop');
    const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
    const share = { card: 0, scene: 0, pixi: 0, other: 0 };
    profile.samples.forEach((id, i) => {
      const f = nodes.get(id).callFrame;
      const us = profile.timeDeltas[i];
      if (!f.url && (f.functionName === 'readPixels' || f.functionName === 'finish')) share.card += us;
      else if (f.url.includes('/src/scenes/level/')) share.scene += us;
      else if (f.url.includes('/.vite/') || f.url.includes('pixi') || (!f.url && /^(bufferSubData|bufferData|drawElements|drawArrays|uniform|bindBuffer|useProgram)/.test(f.functionName))) share.pixi += us;
      else share.other += us;
    });
    const each = (us) => Number((us / 1000 / P).toFixed(3));
    const report = {
      row, window: windowName, width, height, bodies: loaded.enemies, hazards: loaded.hazards, parts: counts.parts, pool: counts.pool,
      drawMs: Number(draw.toFixed(4)), drawAndRenderMs: Number(both.toFixed(3)), drawsTimed: N, runs: 5,
      profileMsAPicture: { waitingForTheCard: each(share.card), sceneCode: each(share.scene), pixiAndGlCalls: each(share.pixi), other: each(share.other), pictures: P },
      browser: version, drawing,
      note: 'draw() alone is JavaScript; draw and render waits for the picture, and in this sandbox WebGL is drawn in software. "other" in the profile holds the engine\'s own time (idle, garbage collection, the dev page).',
    };
    writeFileSync(at(`${OUT}/draw-time-${row}-${windowName}${a.small ? '-small' : ''}.json`), JSON.stringify(report, null, 2) + '\n');
    console.log(`scene time: row ${row}, window ${windowName} ${width}x${height}: ${loaded.enemies} bodies, ${counts.parts} parts`);
    console.log(`scene time: draw() alone ${report.drawMs} ms a picture (median of 5 runs of ${N}); draw() and render ${report.drawAndRenderMs} ms a picture (median of 5 runs of 60)`);
    console.log(`scene time: profile of ${P} pictures, ms a picture: waiting for the card ${report.profileMsAPicture.waitingForTheCard}; the scene's code ${report.profileMsAPicture.sceneCode}; PixiJS and its GL calls ${report.profileMsAPicture.pixiAndGlCalls}; other ${report.profileMsAPicture.other}`);
    console.log(`scene time: browser ${version}, drawn in ${drawing}`);
    if (p.errors.length) { failed = true; console.error(`scene time: errors of the page: ${p.errors.join(' | ')}`); }
    await p.close();
  }
} catch (e) {
  failed = true;
  console.error(`scene still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
