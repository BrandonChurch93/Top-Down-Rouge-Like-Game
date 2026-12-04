// The cost of the drawing with the packs that stand in dist/ (the lead's order of Dec 4, 2026, 2:32 PM MT, with
// the sheets of 2048 px): on the BUILT page, in one judged window, a stored ride is played by the page's own
// loop (its `autopilot` with the replay named in the address, as tools/rates.mjs plays it) to a step, and the
// next pictures are counted: the draw calls of each picture and the time each took.
//
// Nothing of the engine is touched: the count is laid under the page before its own scripts, on the browser's
// own WebGL 2 (every drawElements, drawArrays and their kin of the context's prototype is counted), and the
// time of a picture is the page's picture callbacks and then `finish()` of the context that drew, so that what
// the graphics side still owes is in it. The pictures are given by hand, each 1/rate of a second after the
// last, so two measures of two packs see the same states.
//
//   node pipeline/art/dev/draws.mjs --replay judged/<file>.json --from <step> --label before
//   --pictures 100        the pictures measured (default 100)
//   --rate 60             pictures a second while measured (default: the rules' steps a second)
//   --window ipad         the window of config/showcase.json (default ipad)
//   --stride 20           steps a picture on the way to --from (the way is not measured; a picture longer
//                         than the plan's stall, BALANCE-feel.md l.412, pauses the ride, so it stays well under)
//   --blind               on the way (not in the last steps before --from, nor in the measure) the draw calls are
//                         counted and not handed to the card: the way takes minutes less in software drawing
//   --gpu                 draw on the graphics card, not in software
//   --out out/work/draws  where <label>.json is kept
// With --against <label>: the two records side by side, and exit 1 where this one is worse than that one by
// more than --tenth (default 0.1) in the draw calls' mean or in the time at the 95th of a hundred.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { args, at, config } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, serveDist } from '../../../tools/browser.mjs';
import { openRules, readReplay } from '../../../tools/lib/replay-run.mjs';

const a = args();
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const label = typeof a.label === 'string' ? a.label : 'now';
const out = typeof a.out === 'string' ? a.out : 'out/work/draws';
const cfg = config();
const windowName = typeof a.window === 'string' ? a.window : 'ipad';
const win = cfg.windows[windowName];
if (!win || typeof win !== 'object') { console.error(`draws: there is no window "${windowName}" in config/showcase.json`); process.exit(1); }
if (typeof a.replay !== 'string') { console.error('Usage: node pipeline/art/dev/draws.mjs --replay <file> --from <step> [--label name] [--against name]'); process.exit(1); }
const REPLAY_NAME = '__draws-replay.json';
/** The command's own patience with a page that takes no step, and its rest between two askings (the machine's clock, no number of the game). */
const PATIENCE_MS = 120000;
const REST_MS = 250;
/** The last steps of the way, a picture each and always drawn: the warming before the measure (the measure's own number). */
const WARM = 120;
/** The share of a hundred the lead's order names for the time: the 95th. A number of the measure, not of the game. */
const SHARE = 0.95;

/** Laid under the page: the picture clock given by hand, and the count of the draw calls of WebGL 2. */
function under() {
  const waiting = [];
  let id = 0;
  let given = 0;
  window.requestAnimationFrame = (f) => { id += 1; waiting.push([id, f]); return id; };
  window.cancelAnimationFrame = (n) => { const k = waiting.findIndex((e) => e[0] === n); if (k >= 0) waiting.splice(k, 1); };
  // `blind`: a draw call to the page's own canvas is counted and not handed on (the way to the step, --blind:
  // the window is not drawn, so the software card is not waited for). A draw into a picture the page keeps (a
  // framebuffer of its own) is always handed on, so what the page holds is what it would hold; the record keeps
  // the sha256 of the window after the measure, and the same step reached blind and seen gives the same picture.
  const count = { calls: 0, gl: null, blind: false };
  for (const proto of [window.WebGL2RenderingContext?.prototype, window.WebGLRenderingContext?.prototype]) {
    if (!proto) continue;
    for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) {
      const own = proto[name];
      if (typeof own !== 'function') continue;
      proto[name] = function counted(...given) { count.calls += 1; count.gl = this; return count.blind && this.getParameter(this.DRAW_FRAMEBUFFER_BINDING ?? this.FRAMEBUFFER_BINDING) === null ? undefined : own.apply(this, given); };
    }
  }
  // The clock is a running sum: a picture's length changes on the way (long, then of one step) and the
  // page's clock never goes back.
  let clock = 0;
  const picture = (ms) => { given += 1; clock += ms; const time = clock; for (const [, f] of waiting.splice(0)) f(time); };
  window.__draws = {
    /** Pictures of `ms` each until the run stands at `toStep` or `most` pictures were given; the step it stands at. */
    way(toStep, ms, most, blind) {
      count.blind = blind === true;
      for (let i = 0; i < most; i++) {
        const run = window.showcase.run();
        if (run === null || run.end !== null || run.step >= toStep) break;
        picture(ms);
      }
      count.blind = false;
      const run = window.showcase.run();
      return run === null ? null : { step: run.step, end: run.end === null ? null : run.end.route };
    },
    /** `pictures` pictures of `ms` each: of each the draw calls, the time of the callbacks and the time with the context's finish. */
    measure(pictures, ms) {
      const read = [];
      for (let i = 0; i < pictures; i++) {
        const calls = count.calls;
        const from = performance.now();
        picture(ms);
        const drawn = performance.now();
        if (count.gl) count.gl.finish();
        const done = performance.now();
        read.push([count.calls - calls, drawn - from, done - from]);
      }
      // The window as drawn, read in the same task as its last picture (a later task finds the buffer given away).
      const still = count.gl && count.gl.canvas && typeof count.gl.canvas.toDataURL === 'function' ? count.gl.canvas.toDataURL('image/png') : null;
      const run = window.showcase.run();
      return { read, still, step: run === null ? null : run.step, end: run === null || run.end === null ? null : run.end.route };
    },
  };
}

const rules = await openRules();
let replay, hz;
try {
  ({ replay } = readReplay(a.replay));
  rules.sim.refuseReplay(replay, rules.data);
  hz = rules.data.stepHz;
} finally { await rules.close(); }
const from = num(a.from, 0), pictures = num(a.pictures, 100), rate = num(a.rate, hz), stride = num(a.stride, 20);
if (!(from >= 0 && from < replay.steps)) { console.error(`draws: --from is a step of the ride (0 to ${replay.steps - 1})`); process.exit(1); }

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({ gpu: Boolean(a.gpu) });
let record;
try {
  const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1, hasTouch: win.touch === true, colorScheme: 'dark', reducedMotion: 'no-preference' });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.endsWith(`/${REPLAY_NAME}`)) return route.fulfill({ json: replay });
    if (url.startsWith(site.url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    return route.abort();
  });
  await context.addInitScript(under);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  await page.goto(`${site.url}?mode=autopilot&window=${encodeURIComponent(windowName)}&replay=${REPLAY_NAME}`, { waitUntil: 'load' });
  await page.evaluate(() => window.showcase.ready);
  await page.waitForFunction(() => typeof window.showcase.run === 'function' && window.showcase.run() !== null, null, { timeout: 120000 });
  // The way to the step: long pictures, `stride` steps each, then pictures of one step for the last of it.
  const started = Date.now();
  let stands = { step: 0, end: null };
  let moved = Date.now();
  for (;;) {
    const left = from - stands.step;
    if (left <= 0 || stands.end !== null) break;
    // Blind on the long way where --blind is given, and seen again for the last WARM steps, so that every
    // program is made and every sheet is on the card before a picture is measured.
    const far = left > Math.max(2 * stride, WARM);
    const steps = far ? stride : 1;
    const next = await page.evaluate(([to, ms, most, blind]) => window.__draws.way(to, ms, most, blind), [far ? from - Math.max(stride, WARM) : from, (steps * 1000) / hz, 60, far && Boolean(a.blind)]);
    if (next === null) throw new Error('the page holds no run');
    // No step yet: the land's packs are still on their way (the ride takes its first tick when the land has
    // answered, src/app/frame-clock.ts); the page is given a rest and asked again, to the limit of PATIENCE_MS.
    if (next.step === stands.step && next.end === null) {
      if (Date.now() - moved > PATIENCE_MS) throw new Error(`the run stands at step ${next.step} and goes no further`);
      await page.waitForTimeout(REST_MS);
    } else moved = Date.now();
    stands = next;
  }
  const waySeconds = (Date.now() - started) / 1000;
  if (stands.end !== null) throw new Error(`the ride ended (${stands.end}) at step ${stands.step}, before step ${from}`);
  const state = await page.evaluate(() => { const s = window.showcase.gameState(); return { bodies: s.enemies.length, tick: s.clock.tick, build: s.meta.buildCommit }; });
  const got = await page.evaluate(([n, ms]) => window.__draws.measure(n, ms), [pictures, 1000 / rate]);
  const after = await page.evaluate(() => { const s = window.showcase.gameState(); return { bodies: s.enemies.length, tick: s.clock.tick }; });
  const still = got.still === null ? null : createHash('sha256').update(got.still).digest('hex');
  const sorted = (k) => got.read.map((r) => r[k]).sort((x, y) => x - y);
  const atShare = (list) => list[Math.min(list.length - 1, Math.ceil(SHARE * list.length) - 1)];
  const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;
  const calls = sorted(0), drawn = sorted(1), done = sorted(2);
  const packs = Object.fromEntries(['common', 'la1'].map((p) => { const j = JSON.parse(readFileSync(at('dist', 'assets', p, 'pack.json'), 'utf8')); return [p, { sheets: j.sheets.map((s) => `${s.width}x${s.height}`), memoryBytes: j.memoryBytes ?? j.sheets.reduce((n, s) => n + s.width * s.height * 4, 0) }]; }));
  record = {
    label, replay: a.replay, window: windowName, blindWay: Boolean(a.blind), warmSteps: WARM, width: win.width, height: win.height, gpu: Boolean(a.gpu), build: state.build,
    fromStep: stands.step, toStep: got.step, pictures: got.read.length, rate, waySeconds,
    bodiesAtStart: state.bodies, bodiesAtEnd: after.bodies, tickAtStart: state.tick, tickAtEnd: after.tick,
    drawCalls: { mean: mean(calls), least: calls[0], middle: calls[calls.length >> 1], most: calls[calls.length - 1] },
    msWithFinish: { mean: mean(done), middle: done[done.length >> 1], at95: atShare(done), most: done[done.length - 1] },
    msOfTheCallbacks: { mean: mean(drawn), middle: drawn[drawn.length >> 1], at95: atShare(drawn), most: drawn[drawn.length - 1] },
    packs, windowSha256: still, faults, read: got.read,
  };
  await context.close();
} finally {
  await browser.close();
  await site.close();
}
mkdirSync(at(out), { recursive: true });
writeFileSync(at(join(out, `${label}.json`)), `${JSON.stringify(record)}\n`);
const f1 = (v) => v.toFixed(1);
const line = (r) => `${r.label}: ${r.pictures} pictures from step ${r.fromStep} to ${r.toStep} (${r.bodiesAtStart} to ${r.bodiesAtEnd} living bodies) in ${r.window} ${r.width}x${r.height}${r.gpu ? '' : ', drawn in software'}; draw calls a picture: mean ${f1(r.drawCalls.mean)}, least ${r.drawCalls.least}, most ${r.drawCalls.most}; a picture's time with finish: middle ${f1(r.msWithFinish.middle)} ms, the 95th of a hundred ${f1(r.msWithFinish.at95)} ms; sheets common ${r.packs.common.sheets.length}, la1 ${r.packs.la1.sheets.length}; the window after ${r.windowSha256 ? r.windowSha256.slice(0, 12) : 'not kept'}`;
console.log(`draws: ${line(record)}`);
if (record.faults.length) { console.error(`draws: FAIL  the page threw: ${record.faults.join('; ')}`); process.exit(1); }
if (typeof a.against === 'string') {
  const other = JSON.parse(readFileSync(at(join(out, `${a.against}.json`)), 'utf8'));
  const tenth = num(a.tenth, 0.1);
  console.log(`draws: ${line(other)}`);
  const same = other.fromStep === record.fromStep && other.toStep === record.toStep && other.pictures === record.pictures && other.replay === record.replay && other.window === record.window;
  const more = (now, then) => (then > 0 ? now / then - 1 : 0);
  const callsMore = more(record.drawCalls.mean, other.drawCalls.mean), timeMore = more(record.msWithFinish.at95, other.msWithFinish.at95);
  const worse = callsMore > tenth || timeMore > tenth;
  console.log(`draws: ${same && !worse ? 'PASS' : 'FAIL'}  ${label} against ${a.against}: draw calls ${(callsMore * 100).toFixed(1)} percent, the time at the 95th ${(timeMore * 100).toFixed(1)} percent (worse by more than ${tenth * 100} percent fails)${same ? '' : '; the two measures are not of the same pictures'}`);
  process.exit(same && !worse ? 0 : 1);
}
