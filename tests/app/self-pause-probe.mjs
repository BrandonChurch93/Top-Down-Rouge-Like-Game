// node tests/app/self-pause-probe.mjs [--gpu] [window=<name>] [minutes=<n>] [dist=<folder>]
// WRITTEN BY floor reader 4 (Dec 12, 2026, by the lead's fr4t9 and floor reader 9's reading, text (d), row O3441); laid in
// the repo and turned to the opener of a live ride by the capture builder, Dec 13, 2026 (the lead's cap102 (4); the apps
// builder's YES BY PATH of 4:53 AM MT for this one file): see THE WINDOW below. What a browser says of this text is in the
// record of the head that brought it, and nowhere here.
// A MEASURE, not a test, in the form of tests/app/stall-measure.mjs: on the BUILT page, by the clock (the live page),
// a new browser context each window (a new save), RIDE pressed from the Title, then the first MINUTES of Level 1
// BY THE PAGE'S CLOCK from the ride's first step (not by the ride's timer, which stands under a Pause and a hand;
// the tick the ride had reached at the end is printed),
// in each of the four windows. It touches no line of the game, cures nothing, judges nothing and fails on nothing:
// it prints lines that begin `self-pause-probe:`, ONE LINE A SELF-PAUSE, and says what it drew with.
// SET BEFORE THE PAGE'S SCRIPTS (an init script): (i) the time of every picture; (ii) the browser's own lists of long
// tasks and of long animation frames with the scripts it names; (iii) a wrapper round the store's setItem (key, length,
// when, how long); (iv) the same round structuredClone; (v) the site's answers with their times and names.
// AT EVERY PICTURE where window.game.core.ui().selfPause is not null (as tests/app/page-check.mjs l.103 reads it):
// its seconds and tick, the last six checkpoints, the count of lessons seen, the screen; then run.pause.resume, and on.
// WHAT IT PRESSES (floor reader 9's answer of 7:45 PM: a player's first minutes, the hands left and the knight moved):
// RIDE, RESUME, and at every hand (screen 'level_up') the FIRST card, pressControl('card:0'), at each picture until it
// takes; the knight is steered in a square by the four ARROW keys, real keys, STEER_MS each (on a hand an arrow moves
// the focus alone; the letter S would skip a hand, so no letter is pressed). Which card is picked changes the ride:
// the first is the probe's own pick. Where the tick stands STAND_MS the window is ended there and not ridden again.
// THE WINDOW (row O3484; the lead's kp108 (5) and cap102 (4)): each window is opened by the ONE opener of a live ride,
// openLivePage of tools/lib/game-page.mjs, as the driver tools/live-ride.mjs opens it: AS ITS DEVICE OPENS IT (the size in
// points, the device's scale, touch: the data's numbers, none typed here), on the PLAIN address, which is the page by the
// clock: the live page drops a window's name (src/app/mode.ts) and lays a family by the window's points and its touch
// alone, so this file names no mode and no window in its address and opens no context of its own. The opener reads the
// family and the scale the page laid after the page says ready and says them in ONE line (laidLine), which stands in this
// probe's log for every window before RIDE. Where that family is not the named window's own, the opener closes what it
// opened, the line carries the word, the window is NOT RIDDEN, and the probe ends with exit 3 after the other windows; a
// page that does not open is said NOT RIDDEN the same way. Every request that would leave this machine is refused by the
// opener and counted in the window's last line. The arrows steer as before: whether a touch family is steered by keys is
// NOT MEASURED by this file; the tick at the end and the stand watch tell if the ride went on.
// dist=<folder>: the built site to serve where it is not this tree's own dist/ (a tree laid without a build may measure
// the page of another: the first line then names the folder and says so).
// WHAT IT DOES NOT DO: it builds nothing. Where the folder holds no index.html it says so and ends (exit 2).
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { NOT_OWN_FAMILY, openLivePage } from '../../tools/lib/game-page.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1) ?? null;
/** The probe's own spans, patience and nearness: no number of the game. STALL_MS only counts; the page's word is selfPause. */
const MINUTES = Number(arg('minutes') ?? 3);
const RIDE_MS = Math.round(MINUTES * 60000);
const [TITLE_MS, START_MS] = [60000, 120000];
const [STALL_MS, NEAR_TICKS, FEW_PICTURES, BEFORE_MS] = [500, 6, 6, 2000];
const [STEER_MS, STAND_MS, KEYS] = [2000, 30000, ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft']];
// THE STAND WATCH (v3; floor reader 3's reading of 8:31 PM MT, Dec 12, and the lead's sp2 (3)): a hand, a chest or a prompt
// over the ride holds the world's tick by rule, so a standing tick counts toward STAND_MS only while none of them stands
// (state().run.overlay is null). Under one of them the probe waits without a limit of its own: the ride's length ends it.
const watch = (grew, now, at) => (now.tick !== grew.tick || now.over !== null ? { tick: now.tick, at } : grew);
const gpu = process.argv.includes('--gpu');
const oneWindow = arg('window');
const say = (s) => console.log(`self-pause-probe: ${s}`);
const DIST = arg('dist') === null ? at('dist') : at(arg('dist'));
const INDEX = join(DIST, 'index.html');
if (!existsSync(INDEX)) { say(`NO BUILT PAGE: ${INDEX} is missing; nothing is built by this file; ended`); process.exit(2); }
say(`${INDEX}${DIST === at('dist') ? '' : ' (NOT this tree\'s own dist/)'} written ${statSync(INDEX).mtime.toISOString()}; of which head the page was built is NOT read by this file`);
const windows = Object.entries(config().windows).filter(([n, w]) => typeof w === 'object' && (oneWindow === null || n === oneWindow));
if (windows.length === 0) { say(`NO SUCH WINDOW: ${oneWindow}; the config has ${Object.keys(config().windows).join(', ')}; ended`); process.exit(2); }
const site = await serveDist(DIST);
const { browser, drawing, version } = await launch({ gpu });
say(`the browser ${version}, asked to draw with ${drawing}; ${MINUTES} minutes a window, ${windows.length} windows; at each hand the first card (card:0); steered in a square by ${KEYS.join(', ')}, ${STEER_MS} ms each`);

/** In the page, before its scripts: the five readings, and the line kept at every self-pause. */
const readings = () => {
  const P = (window.__p = { f: [], s: [], long: [], loaf: [], res: [], set: [], clone: [], clones: 0, lessons: [], pauses: [], hands: [], t0: null, wrapFaults: 0 });
  const now = () => performance.now();
  try { // (iii) the store
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function () { // every argument handed on as it came
      const a = now();
      try { return setItem.apply(this, arguments); } finally { P.set.push([a, now() - a, String(arguments[0]), String(arguments[1]).length]); }
    };
  } catch { P.wrapFaults += 1; }
  try { // (iv) the clone: every call counted, those of 1 ms and more kept
    const clone = window.structuredClone;
    window.structuredClone = function (...args) {
      const a = now();
      try { return clone.apply(window, args); } finally { const d = now() - a; P.clones += 1; if (d >= 1) P.clone.push([a, d]); }
    };
  } catch { P.wrapFaults += 1; }
  const watch = (type, take) => { try { new PerformanceObserver((l) => { for (const e of l.getEntries()) take(e); }).observe({ type, buffered: true }); } catch { /* no such list here */ } };
  watch('longtask', (e) => P.long.push([e.startTime, e.duration])); // (ii)
  watch('long-animation-frame', (e) => P.loaf.push([e.startTime, e.duration, (e.scripts ?? []).slice(0, 4).map((x) => `${x.invoker || x.name || '?'} ${String(x.sourceURL ?? '').split('/').pop()} ${x.sourceFunctionName ?? ''} ${Math.round(x.duration)} ms`), (e.scripts ?? []).reduce((m, x) => m + x.duration, 0), (e.scripts ?? []).reduce((m, x) => Math.max(m, x.duration), 0)]));
  watch('resource', (e) => P.res.push([e.startTime, e.responseEnd, String(e.name).split('/').slice(-2).join('/')])); // (v)
  let last = null;
  let seen = null;
  let lessons = null;
  const look = (t) => { // (i) every picture
    P.f.push(t);
    const g = window.game;
    if (g !== undefined && typeof g.screen === 'function') {
      try {
        const id = g.screen().id;
        const st = g.state();
        const tick = st === null || st === undefined ? null : st.clock.tick;
        if (P.t0 === null && tick !== null && tick > 0) P.t0 = t;
        if (id !== last) { P.s.push([t, id, tick, P.f.length - 1]); last = id; }
        if (id === 'level_up' && g.pressControl('card:0') === true) P.hands.push([t, tick, P.f.length - 1]); // each hand left by its first card
        const ui = g.core.ui();
        const n = (ui.lessonsSeen ?? []).length;
        if (n !== lessons) { P.lessons.push([t, n, tick]); lessons = n; }
        const own = ui.selfPause ?? null;
        if (own === null) seen = null; // a later self-pause at the same tick is kept as its own line
        if (own !== null && st !== null && st !== undefined && id === 'pause') {
          const took = g.pressControl('run.pause.resume');
          if (own.tick !== seen) {
            seen = own.tick;
            const cps = ((st.log ?? {}).checkpoints ?? []).slice(-6).map((c) => [c.tick ?? null, c.why ?? null]);
            P.pauses.push({ at: t, picture: P.f.length - 1, seconds: own.seconds, tick: own.tick, cps, lessons: n, screen: id, resumed: took });
          }
        }
      } catch { /* the page is not up yet */ }
    }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
};

/** In the page, after the ride: one object a self-pause, and the window's counts. Nothing is judged; `fits` is (d) 5 by its words. */
const report = ({ RIDE_MS, STALL_MS, NEAR_TICKS, FEW_PICTURES, BEFORE_MS }) => {
  const P = window.__p;
  const f = P.f;
  const from = P.t0;
  const to = Math.min(from + RIDE_MS, performance.now()); // a window ended early is read to where it ended
  const r1 = (x) => Math.round(x * 10) / 10;
  const meets = (a, b, s, e) => s < b && e > a;
  const total = (rows) => r1(rows.reduce((m, x) => m + x[1], 0));
  const lists = { longtask: PerformanceObserver.supportedEntryTypes.includes('longtask'), longFrame: PerformanceObserver.supportedEntryTypes.includes('long-animation-frame') };
  const lines = P.pauses.filter((p) => p.at > from && p.at <= to).map((p) => {
    // The stalled picture: of the eight pictures up to the one that saw the Pause, the one whose length is nearest the page's own seconds.
    let k = p.picture;
    for (let i = p.picture; i > 0 && i > p.picture - 8; i--) if (Math.abs(f[i] - f[i - 1] - p.seconds * 1000) < Math.abs(f[k] - f[k - 1] - p.seconds * 1000)) k = i;
    const [a, b] = [f[k - 1], f[k]];
    const sets = P.set.filter(([s, d]) => meets(a, b, s, s + d));
    const clones = P.clone.filter(([s, d]) => meets(a, b, s, s + d));
    const tasks = P.long.filter(([s, d]) => meets(a, b, s, s + d));
    const frames = P.loaf.filter(([s, d]) => meets(a, b, s, s + d)).sort((x, y) => y[1] - x[1]);
    const files = P.res.filter(([, e]) => e >= a && e <= b).map((x) => x[2]);
    // The game's own Pause writes a checkpoint 'pause' in its one step: that one is passed over, it is the Pause and not its cause.
    const ix = p.cps.reduce((m, [t, why], i) => (t !== null && t <= p.tick && !(why === 'pause' && t >= p.tick) ? i : m), -1);
    const cp = ix < 0 ? null : p.cps[ix];
    const prev = ix < 1 ? null : p.cps[ix - 1];
    const grew = P.lessons.some(([t], i) => i > 0 && t >= a && t <= p.at);
    const turns = P.s.filter((x) => x[3] < p.picture);
    const turn = turns.length ? turns[turns.length - 1] : null;
    const since = turn === null ? null : { from: turns.length > 1 ? turns[turns.length - 2][1] : null, to: turn[1], pictures: k - turn[3] };
    const scripted = frames.some((x) => x[2].length > 0) || tasks.length > 0;
    const fits = [];
    if (cp !== null && cp[1] === 'livePlay' && p.tick - cp[0] <= NEAR_TICKS) fits.push('C1');
    if (grew) fits.push('C2');
    if (cp !== null && cp[1] === 'afterPick' && since !== null && since.from === 'level_up' && since.pictures <= FEW_PICTURES) fits.push('C3');
    if (files.length > 0) fits.push(scripted ? 'C5 (a file in the gap, a long script)' : 'C4 (a file in the gap, no long script)');
    if (fits.length === 0 && (tasks.length > 0 || frames.length > 0)) fits.push('C6 (a long frame, none of the others)');
    if (fits.length === 0) fits.push(lists.longtask || lists.longFrame ? 'C8 (no long task and no long frame of the page)' : 'UNKNOWN (the browser keeps neither list)');
    return {
      tick: p.tick, seconds: r1(p.seconds * 1000) / 1000, atMs: Math.round(p.at - from), gapMs: r1(b - a), resumed: p.resumed,
      checkpoint: cp === null ? null : { why: cp[1], ticksBefore: p.tick - cp[0], theOneBeforeIt: prev === null ? null : { why: prev[1], ticksBeforeIt: cp[0] - prev[0] } }, lastSix: p.cps,
      setItemMs: total(sets), setItems: sets.map(([, d, key, len]) => `${key} ${len} letters ${r1(d)} ms`),
      setItemsBeforeMs: total(P.set.filter(([s]) => s >= a - BEFORE_MS && s < a)), cloneMs: total(clones), clones: clones.length,
      longestTaskMs: tasks.reduce((m, [, d]) => Math.max(m, Math.round(d)), 0), longestFrame: frames.length ? { ms: Math.round(frames[0][1]), scripts: frames[0][2] } : null,
      files, lessons: p.lessons, lessonsGrew: grew, sinceScreen: since, fits,
    };
  });
  const d = [];
  for (let i = 1; i < f.length; i++) if (f[i] > from && f[i] <= to) d.push([Math.round(f[i] - from), r1(f[i] - f[i - 1])]);
  const sorted = d.map((x) => x[1]).sort((x, y) => x - y);
  const over = d.filter((x) => x[1] > STALL_MS);
  // EVERY LONG PICTURE OF THE RIDE (the browser's own list of long animation frames), not those of the self-pauses alone:
  // their count; the script time of each (all its scripts together), least, middle and most; their lengths the same way.
  const lf = P.loaf.filter((x) => x[0] > from && x[0] <= to);
  const up = (rows) => [...rows].sort((x, y) => x - y);
  const three = (rows) => (rows.length ? [rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]] : null);
  const most = lf.reduce((m, x) => (m === null || x[3] > m[3] ? x : m), null);
  const longPictures = {
    listKept: lists.longFrame, count: lf.length, scriptMsLeastMiddleMost: three(up(lf.map((x) => r1(x[3])))), oneScriptMsMost: lf.length ? r1(Math.max(...lf.map((x) => x[4]))) : null,
    lengthMsLeastMiddleMost: three(up(lf.map((x) => r1(x[1])))), withNoScript: lf.filter((x) => x[3] === 0).length,
    theMostScript: most === null ? null : { atMs: Math.round(most[0] - from), lengthMs: r1(most[1]), scriptMs: r1(most[3]), scripts: most[2] },
  };
  return {
    lines,
    longPictures,
    counts: {
      rodeMs: Math.round(to - from), tickAtEnd: (() => { try { return window.game.state().clock.tick; } catch { return null; } })(), pictures: d.length, middleMs: sorted.length ? sorted[Math.floor(sorted.length / 2)] : null, longestMs: sorted.length ? sorted[sorted.length - 1] : null,
      overStall: over.length, overStallAt: over.slice(0, 12), selfPauses: lines.length, setItems: P.set.length, clonesCalled: P.clones, clonesOf1ms: P.clone.length,
      longTasks: P.long.length, longFrames: P.loaf.length, filesAnswered: P.res.filter(([, e]) => e >= from && e <= to).length, wrapFaults: P.wrapFaults, lists,
    },
    screens: P.s.map(([t, id, tick]) => [Math.round(t - from), id, tick]), // v3: the list is not cut
    lessons: P.lessons.map(([t, n, tick]) => [Math.round(t - from), n, tick]),
    hands: P.hands.map(([t, tick]) => [Math.round(t - from), tick]),
  };
};

try {
  for (const [name, size] of windows) {
    // The opener's own line says how the window was opened, the family and the scale the page laid, and the window's own.
    let opened;
    try { opened = await openLivePage(browser, site.url, name, { say, script: readings }); } catch (e) {
      const why = String(e.message ?? e).split('\n')[0];
      if (!why.includes(NOT_OWN_FAMILY)) say(`${name}: NOT RIDDEN: ${why.slice(0, 300)}`);
      process.exitCode = 3;
      continue;
    }
    const { page, context, faults, outside, laid } = opened;
    const run = (fn, a) => page.evaluate(fn, a).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const until = (fn, ms, a = null) => page.waitForFunction(fn, a, { timeout: ms }).then(() => true, () => false);
    const titled = await until(() => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride' && c.enabled), TITLE_MS);
    if (!titled) { say(`${name}: the Title did not stand with RIDE; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    await run(() => { window.game.pressControl('menu.title.ride'); });
    const riding = await until(() => window.__p.t0 !== null, START_MS);
    if (!riding) { say(`${name}: no ride began; screens ${JSON.stringify(await run(() => window.__p.s)).slice(0, 400)}; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    const began = Date.now();
    let grew = { tick: null, at: began };
    let stood = null;
    let under = 0; // v3: the rounds of the steering in which a hand, a chest or a prompt stood
    for (let k = 0; Date.now() - began < RIDE_MS + 500; k++) {
      const key = KEYS[k % KEYS.length];
      await page.keyboard.down(key);
      await page.waitForTimeout(Math.max(0, Math.min(STEER_MS, RIDE_MS + 500 - (Date.now() - began))));
      await page.keyboard.up(key);
      const now = await run(() => { const st = window.game.state(); return { id: window.game.screen().id, tick: st?.clock.tick ?? null, over: st?.run?.overlay?.kind ?? null }; });
      const at = Date.now();
      if (now.over !== null) under++;
      grew = watch(grew, now, at);
      if (at - grew.at >= STAND_MS) { stood = now; break; }
    }
    if (stood !== null) say(`${name}: THE RIDE STOOD: the tick did not grow in ${STAND_MS} ms: ${JSON.stringify(stood)}; this window is ended there after ${Date.now() - began} ms and not ridden again`);
    say(`${name}: THE STAND WATCH: in ${under} round(s) of ${STEER_MS} ms a hand, a chest or a prompt stood over the ride and the standing tick was not counted`);
    const out = await run(report, { RIDE_MS, STALL_MS, NEAR_TICKS, FEW_PICTURES, BEFORE_MS });
    // What the page drew with, asked of a canvas of the probe's own AFTER the measure (the game's canvas is not touched).
    const card = await run(() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2') ?? document.createElement('canvas').getContext('webgl');
        const x = gl.getExtension('WEBGL_debug_renderer_info');
        return String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      } catch (e) { return `UNKNOWN (${String(e.message ?? e).slice(0, 80)})`; }
    });
    if (out.fault !== undefined) { say(`${name}: the report could not be read: ${out.fault}`); await context.close(); continue; }
    say(`${name} (${size.width} x ${size.height} px, laid ${laid.family} at scale ${laid.scale}): drawn with ${JSON.stringify(card)}; THE FIRST ${MINUTES} MINUTES: ${JSON.stringify(out.counts)}`);
    for (const line of out.lines) say(`${name}: SELF-PAUSE ${JSON.stringify(line)}`);
    if (out.lines.length === 0) say(`${name}: NO SELF-PAUSE in ${MINUTES} minutes`);
    say(`${name}: EVERY LONG PICTURE OF THE RIDE: ${JSON.stringify(out.longPictures)}`);
    say(`${name}: the screens by the clock [ms, id, tick]: ${JSON.stringify(out.screens)}; lessons seen [ms, count, tick]: ${JSON.stringify(out.lessons)}; hands left by the first card [ms, tick]: ${JSON.stringify(out.hands)}; page faults ${faults.length}${faults.length ? ': ' + faults.slice(0, 3).map((f) => f.slice(0, 160)).join(' | ') : ''}; requests that would have left this machine, all refused: ${outside.length}${outside.length ? ': ' + outside.slice(0, 3).join(', ') : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
