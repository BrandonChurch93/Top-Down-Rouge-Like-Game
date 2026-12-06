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
//   --still <file>        the window after the measure is written there as a PNG (not committed)
// With --against <label>: the two records side by side, and exit 1 where this one is worse than that one by
// more than --tenth (default 0.1) in the draw calls' mean or in the time at the 95th of a hundred.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
  // What goes to the card, the whole ride long: every upload of a picture, every picture let go and every
  // program made, with the step it fell on, its time and the picture's size (`toTheCard` of the record). And
  // in the measure, for each picture longer than SLOW_MS: the time and the count of every call of the context
  // by name (`slow` of the record), so that a stall is named by the call that held it, or by none of them.
  const loads = [];
  const detail = { on: false, by: {} };
  const stepNow = () => { try { const r = window.showcase.run(); return r === null ? null : r.step; } catch { return null; } };
  const LOGGED = new Set(['texImage2D', 'texSubImage2D', 'texStorage2D', 'compressedTexImage2D', 'generateMipmap', 'deleteTexture', 'linkProgram']);
  for (const proto of [window.WebGL2RenderingContext?.prototype, window.WebGLRenderingContext?.prototype]) {
    if (!proto) continue;
    for (const name of Object.getOwnPropertyNames(proto)) {
      const d = Object.getOwnPropertyDescriptor(proto, name);
      if (!d || typeof d.value !== 'function' || name === 'constructor' || name === 'finish') continue;
      const own = d.value;
      proto[name] = function timed(...given) {
        if (!detail.on && !LOGGED.has(name)) return own.apply(this, given);
        const from = performance.now();
        const back = own.apply(this, given);
        const ms = performance.now() - from;
        if (detail.on) { const e = detail.by[name] ?? (detail.by[name] = [0, 0]); e[0] += 1; e[1] += ms; }
        if (LOGGED.has(name)) {
          const src = given[given.length - 1];
          const sized = src !== null && typeof src === 'object' && typeof src.width === 'number';
          loads.push({ name, step: stepNow(), ms, w: sized ? src.width : (name === 'texStorage2D' ? given[3] : null), h: sized ? src.height : (name === 'texStorage2D' ? given[4] : null), of: src !== null && typeof src === 'object' ? Object.prototype.toString.call(src).slice(8, -1) : null });
        }
        return back;
      };
    }
  }
  // The clock is a running sum: a picture's length changes on the way (long, then of one step) and the
  // page's clock never goes back.
  let clock = 0;
  const picture = (ms) => { given += 1; clock += ms; const time = clock; for (const [, f] of waiting.splice(0)) f(time); };
  // The end of a picture: the context's finish, and one pixel of the window read back, which waits for the card
  // itself (on a software card finish alone returned before the picture was drawn, and the wait fell on a later call).
  const one = new Uint8Array(4);
  // `--finish-only` is the clock as it was first built (finish alone): kept so that the wait can be shown to move.
  let hard = true;
  const settle = (always = false) => { const gl = count.gl; if (!gl) return; gl.finish(); if (hard || always) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); };
  const SLOW_MS = 50;
  const onTheWay = { pictures: 0, longest: { step: null, ms: 0, blind: false }, over: [] };
  window.__draws = {
    /** Pictures of `ms` each until the run stands at `toStep` or `most` pictures were given; the step it stands at. */
    way(toStep, ms, most, blind, finishOnly) {
      hard = finishOnly !== true;
      count.blind = blind === true;
      for (let i = 0; i < most; i++) {
        const run = window.showcase.run();
        if (run === null || run.end !== null || run.step >= toStep) break;
        // The way is timed too, each picture with the context's finish: its longest and every one over SLOW_MS
        // (`way` of the record), so that the whole ride's longest picture is named and not only the measure's.
        detail.by = {}; detail.on = true;
        const from = performance.now();
        picture(ms);
        detail.on = false;
        settle();
        const took = performance.now() - from;
        onTheWay.pictures += 1;
        if (took > onTheWay.longest.ms) onTheWay.longest = { step: stepNow(), ms: took, blind: count.blind };
        if (took > SLOW_MS) onTheWay.over.push({ step: stepNow(), ms: took, blind: count.blind, calls: Object.fromEntries(Object.entries(detail.by).filter(([, e]) => e[1] >= 0.5).map(([k, e]) => [k, { count: e[0], ms: e[1] }])) });
      }
      count.blind = false;
      const run = window.showcase.run();
      return run === null ? null : { step: run.step, end: run.end === null ? null : run.end.route };
    },
    /** `pictures` pictures of `ms` each: of each the draw calls, the time of the callbacks and the time with the context's finish. */
    measure(pictures, ms, finishOnly) {
      hard = finishOnly !== true;
      const read = [];
      const slow = [];
      for (let i = 0; i < pictures; i++) {
        const calls = count.calls;
        detail.by = {}; detail.on = true;
        const from = performance.now();
        picture(ms);
        const drawn = performance.now();
        detail.on = false;
        settle();
        const done = performance.now();
        read.push([count.calls - calls, drawn - from, done - from]);
        if (done - from > SLOW_MS) slow.push({ picture: i, step: stepNow(), ms: done - from, msOfTheCallbacks: drawn - from, calls: Object.fromEntries(Object.entries(detail.by).filter(([, e]) => e[1] >= 0.5).map(([k, e]) => [k, { count: e[0], ms: e[1] }])), msInTheContext: Object.values(detail.by).reduce((s, e) => s + e[1], 0) });
      }
      // The window as drawn, read in the same task as its last picture (a later task finds the buffer given away).
      // What the card still owed when the last picture's clock stopped: the wait for it, read after the measure.
      const owedFrom = performance.now();
      settle(true);
      const owedMs = performance.now() - owedFrom;
      const still = count.gl && count.gl.canvas && typeof count.gl.canvas.toDataURL === 'function' ? count.gl.canvas.toDataURL('image/png') : null;
      const run = window.showcase.run();
      return { read, still, slow, loads, onTheWay, owedMs, step: run === null ? null : run.step, end: run === null || run.end === null ? null : run.end.route };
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
    // --packs <folder>: the packs common and la1 are answered from that folder (another lay under the same build).
    if (typeof a.packs === 'string') {
      const m = /\/assets\/(common|la1)\/([^/?#]+)$/.exec(new URL(url).pathname);
      if (m) { const f = join(a.packs, m[1], m[2]); return existsSync(f) ? route.fulfill({ path: f }) : route.fulfill({ status: 404, body: '' }); }
    }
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
    const next = await page.evaluate(([to, ms, most, blind, only]) => window.__draws.way(to, ms, most, blind, only), [far ? from - Math.max(stride, WARM) : from, (steps * 1000) / hz, 60, far && Boolean(a.blind), Boolean(a['finish-only'])]);
    if (next === null) throw new Error('the page holds no run');
    if (a.say) console.error(`draws: step ${next.step} after ${((Date.now() - started) / 1000).toFixed(1)} s`);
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
  const got = await page.evaluate(([n, ms, only]) => window.__draws.measure(n, ms, only), [pictures, 1000 / rate, Boolean(a['finish-only'])]);
  const after = await page.evaluate(() => { const s = window.showcase.gameState(); return { bodies: s.enemies.length, tick: s.clock.tick }; });
  const still = got.still === null ? null : createHash('sha256').update(got.still).digest('hex');
  // --still <file>: the window after the measure, as a PNG (two lays' windows are set pixel against pixel by it; never committed).
  if (typeof a.still === 'string' && got.still !== null) writeFileSync(a.still, Buffer.from(got.still.slice(got.still.indexOf(',') + 1), 'base64'));
  const sorted = (k) => got.read.map((r) => r[k]).sort((x, y) => x - y);
  const atShare = (list) => list[Math.min(list.length - 1, Math.ceil(SHARE * list.length) - 1)];
  const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;
  const calls = sorted(0), drawn = sorted(1), done = sorted(2);
  const packs = Object.fromEntries(['common', 'la1'].map((p) => { const j = JSON.parse(readFileSync(typeof a.packs === 'string' ? join(a.packs, p, 'pack.json') : at('dist', 'assets', p, 'pack.json'), 'utf8')); return [p, { sheets: j.sheets.map((s) => `${s.width}x${s.height}`), memoryBytes: j.memoryBytes ?? j.sheets.reduce((n, s) => n + s.width * s.height * 4, 0) }]; }));
  record = {
    label, replay: a.replay, window: windowName, blindWay: Boolean(a.blind), warmSteps: WARM, width: win.width, height: win.height, gpu: Boolean(a.gpu), build: state.build,
    fromStep: stands.step, toStep: got.step, pictures: got.read.length, rate, waySeconds,
    bodiesAtStart: state.bodies, bodiesAtEnd: after.bodies, tickAtStart: state.tick, tickAtEnd: after.tick,
    drawCalls: { mean: mean(calls), least: calls[0], middle: calls[calls.length >> 1], most: calls[calls.length - 1] },
    msWithFinish: { mean: mean(done), middle: done[done.length >> 1], at95: atShare(done), most: done[done.length - 1] },
    msOfTheCallbacks: { mean: mean(drawn), middle: drawn[drawn.length >> 1], at95: atShare(drawn), most: drawn[drawn.length - 1] },
    packs, windowSha256: still, faults, waitForTheCard: a['finish-only'] ? 'finish alone (the page runs ahead of a software card)' : 'finish and one pixel read back', msOwedAfterTheLast: got.owedMs, slow: got.slow, way: got.onTheWay, toTheCard: got.loads, read: got.read,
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
