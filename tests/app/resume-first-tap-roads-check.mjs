// THE FIRST TAP OF RESUME AFTER A PAUSE THE PLAYER DID NOT ASK FOR, BY ITS OTHER TWO ROADS, ON THE BUILT PAGE, BY
// A FINGER (the keeper's row O3089: "on the upright phone by touch, after a Pause the ride laid itself every
// second tap of Resume is not taken: no change of screen and no step in four seconds, and the tap after it is
// taken"; the cause, by that row: "the deaf moment of row O1365 ...: the first landing of a finger in the zone of
// the touch stick after a Pause the page laid itself is dropped, however late"; the row "stays open as the
// narrowing of that moment"; the keeper's order of Dec 11, 2026, 9:41 PM MT: "THE OTHER TWO ROADS to a Pause the
// ride lays itself, on the upright phone by touch: a turned window, and a lost focus with pause_on_focus_loss on
// as a first launch has it: is the first tap of RESUME dropped there too").
// THE RULING the narrowing is built to (the lead's sa90 of Dec 11, 2026, 4:32 AM MT, as
// tests/app/deaf-moment-timed.test.ts of the app's builder's head a6257c84 states it): "a landing in the stick
// zone is dropped from the opening of an unasked Pause until 0.4 s after the first picture of that Pause is
// drawn; after that the first tap is taken".
// WHAT THIS FILE IS: that test steps the core in Node (it says of itself: "NOT HELD: the page's own line in
// src/app/game.ts (a browser's event: the page checks')"). This is the page's: the built page of a visitor
// (mode=live, a fresh save, the player's switch `pause_on_focus_loss` as a first launch has it), the upright
// phone, a finger of the browser on the glass.
//   node tests/app/resume-first-tap-roads-check.mjs [--pauses=<n>]      (after a build)
// Each Pause is laid in ONE task of the page, by steps of the page's own core, so that no stalled picture of a
// slow seat lays a Pause of its own first: the ride is made to go (a Pause that stands is ended by the door and
// stepped away), then the road, then steps until the Pause stands. The check then WAITS: PICTURES pictures of
// the page and WAITS times the moment's length (the data's `card_input_delay_s`, the length the cure's head
// reads; no number of the game is typed here), both counted from the first picture that Pause was seen at, so
// the tap comes well after the ruled moment. Then ONE tap of RESUME by a finger: the Pause is gone within
// WATCH_MS. Where the first tap is not taken a second is sent and said (the row's "the tap after it is taken").
//  D1. A LOST FOCUS: the window's `blur` event sent to the page's own listener (src/app/game.ts `onBlur`).
//      RED where the moment is one press long.
//  D2. A TURNED WINDOW, BACK UPRIGHT: the phone on its side is turned upright by the page's door `setWindow`
//      (a page opened with `?window=` does not follow the browser's own size; the browser's size is set to the
//      window's after it). RED where the moment is one press long.
//  D3. THE CONTROL, A TURNED WINDOW, TO ITS SIDE: the same road the other way. RESUME lies above the stick's
//      zone there (read, and said by a NOTE; the data's `touch_stick_zone_pct`), where the moment drops nothing:
//      taken before the cure and after it. Were RESUME in the zone there, D3 holds what D2 holds.
// A try that lays no Pause is NOT MEASURED and is no green one: each part needs its whole count measured.
// HOW THE ROADS ARE LAID, said plainly: the blur is SENT to the page (an event of this check's making), and the
// turn goes by the page's door `setWindow`. A browser's true loss of focus and a device's true turn: NOT MEASURED.
// NOT HELD: a Pause for a stalled picture and the player's own Pause (tests/app/resume-first-tap-check.mjs of
// the head 723f2d98 holds those); that a tap WITHIN the moment is dropped (the Node test holds it); a real device.
// Last line: `resume-first-tap-roads: PASS` or `resume-first-tap-roads: FAIL`; exit code 0 only on PASS.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience and measures (no number of the game).
const PATIENCE_MS = 240000;
/** How long one tap is watched for its answer. */
const WATCH_MS = 6000;
/** The pictures of a Pause waited before the tap, and the lengths of the moment waited. */
const PICTURES = 8;
const WAITS = 3;
/** The Pauses asked of each part unless `--pauses` says another count. */
const PAUSES = 4;
/** The steps of the core one try may take to see the window turned, and the steps after it for the Pause. */
const TURN_STEPS = 960;
const PAUSE_STEPS = 4;
/** The presses of the door one try may take to make the ride go. */
const GO_PRESSES = 60;
const MS_PER_S = 1000;
const PER_CENT = 100;
const UPRIGHT = 'phoneUpright', SIDE = 'phoneSideways';
const RIDE = 'menu.title.ride', PAUSE = 'pause', RESUME = 'run.pause.resume';
/** The switch's value where a lost focus pauses the ride (the store's own word). */
const ON = 'on';
const SWITCH = 'pause_on_focus_loss', LENGTH = 'card_input_delay_s', ZONE = 'touch_stick_zone_pct';

/** Put in the page before its own code: the pictures counted, and the picture and the time a Pause was first seen standing at. */
const WATCH_SCRIPT = `(() => {
  const W = (window.__resumeRoads = { pictures: 0, pauseAtPicture: null, pauseAtMs: null });
  const look = () => {
    W.pictures += 1;
    try {
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      const stands = state !== null && state.run.pause !== null && g.screen().id === 'pause';
      if (!stands) { W.pauseAtPicture = null; W.pauseAtMs = null; }
      else if (W.pauseAtPicture === null) { W.pauseAtPicture = W.pictures; W.pauseAtMs = performance.now(); }
    } catch { /* the page is not up yet */ }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
})()`;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const asked = Number(arg('pauses') ?? PAUSES);
if (!Number.isInteger(asked) || asked < 1) throw new Error('--pauses takes a whole count of one or more.');
for (const w of [UPRIGHT, SIDE]) if (typeof config().windows[w] !== 'object') throw new Error(`No window named ${w} in config/showcase.json.`);
const upright = trueWindow(UPRIGHT), side = trueWindow(SIDE);
if (upright.context.hasTouch !== true || side.context.hasTouch !== true) throw new Error('A window of no touch has no finger and no stick\'s zone.');

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`resume-first-tap-roads: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`resume-first-tap-roads: NOTE  ${text}`);
console.log(`resume-first-tap-roads: drawing with ${drawing}`);

const context = await browser.newContext(upright.context);
await context.addInitScript(WATCH_SCRIPT);
const page = await context.newPage();
const faults = [];
page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
const run = (fn, a) => page.evaluate(fn, a).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
const until = (fn, ms, a = null) => page.waitForFunction(fn, a, { timeout: ms }).then(() => true, () => false);
/** The middle of a live control in the page's own px, and its share of the window's height. */
const box = (id) => run((id) => {
  const c = document.getElementById('stage');
  const r = c.getBoundingClientRect();
  const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
  return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height, middleShare: (k.y + k.height / 2) / c.height } : null;
}, id);
const gone = () => until(() => { const g = window.game; const s = g.state(); return g.screen().id !== 'pause' || s === null || s.run.pause === null; }, WATCH_MS);
const resumeStands = () => until((id) => window.game.screen().id === 'pause' && window.game.controls().some((c) => c.id === id && c.enabled && !c.unseen), WATCH_MS + WATCH_MS, RESUME);
/** The Pause has stood PICTURES pictures and WAITS lengths of the moment since the first picture it was seen at. */
const outlasted = () => until(({ pictures, waits, length, perS }) => {
  const W = window.__resumeRoads;
  return W.pauseAtPicture !== null && W.pictures - W.pauseAtPicture >= pictures && performance.now() - W.pauseAtMs >= waits * window.game.core.data.number(length) * perS;
}, PATIENCE_MS, { pictures: PICTURES, waits: WAITS, length: LENGTH, perS: MS_PER_S });
const waited = () => run(() => { const W = window.__resumeRoads; return W.pauseAtPicture === null ? null : { pictures: W.pictures - W.pauseAtPicture, ms: Math.round(performance.now() - W.pauseAtMs) }; });

await page.goto(`${site.url}?mode=live&window=${UPRIGHT}`);
const laid = await run(async ({ length, zone, name, perCent }) => {
  await window.showcase.ready;
  const g = window.game;
  return { family: g.layout().family, touch: g.core.window().touch, lengthS: g.core.data.number(length), zoneTopShare: 1 - g.core.data.number(zone) / perCent, flag: String(g.core.store.setting(name)) };
}, { length: LENGTH, zone: ZONE, name: SWITCH, perCent: PER_CENT });
note(`${UPRIGHT}: laid as ${laid.family}, touch ${laid.touch}; the moment's length by the data ${laid.lengthS} s; the stick's zone begins at ${laid.zoneTopShare.toFixed(3)} of the height; the switch ${SWITCH} of a first launch: ${laid.flag}`);
say(laid.touch === true && laid.lengthS > 0 && laid.flag === ON, `${UPRIGHT}: the page is laid for a finger, the data names the moment's length, and the switch ${SWITCH} of a first launch is on`);
await until((id) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id && c.enabled), PATIENCE_MS, RIDE);
const ride = await box(RIDE);
if (ride !== null && !ride.fault) await page.touchscreen.tap(ride.x, ride.y);
const riding = await until(() => { const s = window.game.state(); return s !== null && s.clock.tick > 0 && !window.game.world().entering; }, PATIENCE_MS);
say(riding, `${UPRIGHT}: RIDE tapped by a finger on the Title of a fresh save begins the ride`);

/**
 * One Pause the player did not ask for, laid in ONE task of the page: the ride is made to go, then the road
 * (`blur`: the window's event to the page's own listener; `turn`: the page's door `setWindow` to the window
 * `to`), then steps of the page's own core until the Pause stands. The watch is told to count that Pause's
 * pictures anew.
 */
const lay = (road, to) => run(({ road, to, resume, pause, presses, limit, after }) => {
  const g = window.game;
  const s = () => g.state();
  for (let n = 0; n < presses && s() !== null && (s().run.pause !== null || s().run.overlay !== null); n++) {
    if (s().run.pause !== null) g.pressControl(resume);
    // Never the Pause button by the door: a Pause so asked for is the player's own.
    else { const c = g.controls().find((k) => k.enabled && !k.unseen && k.id !== pause); if (c) g.pressControl(c.id); }
    g.core.step();
  }
  if (s() === null || s().run.pause !== null || s().run.overlay !== null || s().run.end !== null) return { went: false };
  const tick = s().clock.tick;
  let steps = 0;
  if (road === 'blur') { window.dispatchEvent(new Event('blur')); g.core.step(); steps = 1; }
  else {
    g.setWindow(to);
    for (; steps < limit && g.core.window().name !== to; steps++) g.core.step();
    for (let n = 0; n < after && s().run.pause === null; n++, steps++) g.core.step();
  }
  const W = window.__resumeRoads;
  W.pauseAtPicture = null; W.pauseAtMs = null;
  return { went: true, tick, steps, paused: s().run.pause !== null, window: g.core.window().name ?? null, family: g.layout().family };
}, { road, to, resume: RESUME, pause: PAUSE, presses: GO_PRESSES, limit: TURN_STEPS, after: PAUSE_STEPS });

/** One try: the Pause laid, the wait, ONE tap of RESUME by a finger; a second where the first was not taken. */
async function tried(road, to) {
  const laidNow = await lay(road, to);
  if (laidNow.fault || !laidNow.went || !laidNow.paused) return { measured: false, laidNow };
  if (to !== null) await page.setViewportSize(trueWindow(to).context.viewport);
  if (!(await resumeStands()) || !(await outlasted())) return { measured: false, laidNow };
  const w = await waited();
  const at = await box(RESUME);
  if (w === null || at === null || at.fault) return { measured: false, laidNow };
  await page.touchscreen.tap(at.x, at.y);
  const first = await gone();
  let second = null;
  if (!first) { await page.touchscreen.tap(at.x, at.y); second = await gone(); }
  return { measured: true, first, second, inZone: at.middleShare >= laid.zoneTopShare, middleShare: at.middleShare, w, laidNow };
}
const count = (list, fn) => list.filter(fn).length;
const told = (list) => list.map((r) => (r.measured ? `[Pause laid at tick ${r.laidNow.tick} in ${r.laidNow.steps} steps, RESUME's middle at ${r.middleShare.toFixed(3)} of the height, ${r.inZone ? 'IN' : 'ABOVE'} the zone, waited ${r.w.pictures} pictures and ${r.w.ms} ms: first ${r.first ? 'TAKEN' : 'NOT TAKEN'}${r.second === null ? '' : `, second ${r.second ? 'taken' : 'NOT TAKEN'}`}]` : `[NOT MEASURED ${JSON.stringify(r.laidNow)}]`)).join(' ');
/** A part is green where its whole count was measured and every first tap was taken. */
const part = (word, list) => {
  const measured = count(list, (r) => r.measured);
  say(measured === asked, `${word}: ${measured} of ${asked} Pauses stood and were waited out (a Pause not measured is not a green one)`);
  say(measured > 0 && count(list, (r) => r.measured && !r.first) === 0, `${word} (O3089): after the wait the FIRST tap of RESUME by a finger is taken: ${count(list, (r) => r.measured && r.first)} of ${measured} (where it was not, the second was taken ${count(list, (r) => r.second === true)} of ${count(list, (r) => r.measured && !r.first)}) ${told(list)}`);
};

if (riding) {
  // D1. A lost focus.
  const blur = [];
  for (let i = 0; i < asked; i++) blur.push(await tried('blur', null));
  part('D1, a lost focus on the upright phone', blur);
  // The side's layouts come to the page in a task of their own: asked for and waited on once before the counted turns.
  await run((to) => window.game.setWindow(to), SIDE);
  const came = await until((to) => window.game.core.window().name === to, PATIENCE_MS, SIDE);
  await page.setViewportSize(side.context.viewport);
  await run((to) => window.game.setWindow(to), UPRIGHT);
  const back = await until((to) => window.game.core.window().name === to, PATIENCE_MS, UPRIGHT);
  await page.setViewportSize(upright.context.viewport);
  say(came && back, 'the page lays the phone on its side and upright again when asked by its door (the side\'s layouts have come)');
  // D3 and D2 by turns: to its side, and back upright.
  const toSide = [], toUpright = [];
  for (let i = 0; i < asked; i++) {
    toSide.push(await tried('turn', SIDE));
    toUpright.push(await tried('turn', UPRIGHT));
  }
  const above = count(toSide, (r) => r.measured && !r.inZone);
  note(`D3: on its side RESUME's middle lies ${above === count(toSide, (r) => r.measured) ? 'ABOVE the stick\'s zone: the moment drops nothing there (the control)' : 'IN the stick\'s zone: D3 holds what D2 holds'}`);
  part('D2, a turned window, the phone turned back upright', toUpright);
  part('D3, a turned window, the phone turned to its side', toSide);
}
say(faults.length === 0, `no fault of the page${faults.length === 0 ? '' : `: ${faults[0]}`}`);
await context.close();
await browser.close();
await site.close();
console.log(`resume-first-tap-roads: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
