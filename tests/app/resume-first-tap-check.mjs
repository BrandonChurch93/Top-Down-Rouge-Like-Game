// THE FIRST TAP OF RESUME AFTER A PAUSE THE RIDE LAID ITSELF, ON THE BUILT PAGE, BY A FINGER (the keeper's row
// O3089: "on the upright phone by touch, after a Pause the ride laid itself every second tap of Resume is not
// taken: no change of screen and no step in four seconds, and the tap after it is taken"; the cause, by that
// row: "the deaf moment of row O1365 ...: the first landing of a finger in the zone of the touch stick after a
// Pause the page laid itself is dropped, however late"; the row "stays open as the narrowing of that moment").
// THE RULING the narrowing is built to (the lead's sa90 of Dec 11, 2026, 4:32 AM MT, as
// tests/app/deaf-moment-timed.test.ts of the app's builder's head a6257c84 states it): "a landing in the stick
// zone is dropped from the opening of an unasked Pause until 0.4 s after the first picture of that Pause is
// drawn; after that the first tap is taken".
// WHAT THIS FILE IS: that test steps the core in Node (it says of itself: "NOT HELD: the page's own line in
// src/app/game.ts (a browser's event: the page checks')"). This is the page's: the built page of a visitor
// (mode=live, a fresh save), the window as its device opens it, a finger of the browser on the glass.
//   node tests/app/resume-first-tap-check.mjs [--window=<name>] [--pauses=<n>]      (after a build)
// The window is the row's own, the upright phone, unless another of touch is named.
//  A. A PAUSE THE RIDE LAID ITSELF (a stalled picture: the seat's own under software drawing, else one this
//     check makes by a busy loop of twice the plan's stall line, read of src/data/views.json). The check then
//     WAITS: PICTURES pictures of the page and WAITS times the moment's length (the data's `card_input_delay_s`,
//     the length the cure's head reads; no number of the game is typed here), both counted from the first
//     picture the Pause was seen standing at, so the tap comes well after the ruled moment. Then ONE tap of
//     RESUME by a finger: the Pause is gone within WATCH_MS. RED where the moment is one press long.
//     Where the first tap is not taken a second is sent and said (the row's "the tap after it is taken").
//  B. THE PLAYER'S OWN PAUSE (the keeper's order of Dec 11, 2026, 9:14 PM MT: "the Pause button tapped by a
//     finger on the upright phone, then RESUME: is the first tap dropped there too?"): the Pause button of the
//     ride tapped by a finger, the same wait, ONE tap of RESUME by a finger: taken. Two ways, each said:
//     B1 with the player's switch `pause_on_focus_loss` as a first launch has it (on a software-drawn seat the
//        ride lays its own Pause at the first picture after each Resume, so the finger gets to the button only
//        now and then: a Pause is counted the finger's own only where the ride went, with no Pause and nothing
//        over it, as the finger landed on the button);
//     B2 with that switch turned off by the store's own door for these Pauses alone (no Pause is laid for a
//        stall then, so every Pause is the finger's) and turned back after.
//  C. THE CONTROL: a Pause the ride laid itself, the same wait, ONE click of RESUME by the mouse in that window:
//     taken (the moment is deaf to a finger alone). Green before the cure and after it.
// A window where RESUME lies above the stick's zone (the data's `touch_stick_zone_pct`) is said by a NOTE: the
// moment drops nothing there and A holds nothing of the row in it.
// NOT HELD: that a tap WITHIN the moment is dropped (a seat's pictures are too slow to place a tap in it; the
// Node test holds it); a turned window and a focus lost as the cause of the Pause; a real device.
// Last line: `resume-first-tap: PASS` or `resume-first-tap: FAIL`; exit code 0 only on PASS.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { STALL_LINE_S } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience and measures (no number of the game).
const PATIENCE_MS = 240000;
/** How long one tap is watched for its answer. */
const WATCH_MS = 6000;
/** The pictures of a Pause waited before the tap, and the lengths of the moment waited. */
const PICTURES = 8;
const WAITS = 3;
/** The stalls made by the check are this many stall lines long. */
const STALL_LINES = 2;
/** The Pauses asked of each part unless `--pauses` says another count. */
const PAUSES = 4;
/** The times the finger tries for the Pause button between two Pauses of the seat's own (B1). */
const TRIES = 12;
const MS_PER_S = 1000;
const PER_CENT = 100;
const WINDOW = 'phoneUpright';
const RIDE = 'menu.title.ride', PAUSE = 'pause', RESUME = 'run.pause.resume';
const SWITCH = 'pause_on_focus_loss', LENGTH = 'card_input_delay_s', ZONE = 'touch_stick_zone_pct';

/** Put in the page before its own code: the pictures counted, the picture and the time a Pause was first seen standing at, and how the ride stood as the last pointer landed. */
const WATCH_SCRIPT = `(() => {
  const W = (window.__resumeTap = { pictures: 0, pauseAtPicture: null, pauseAtMs: null, down: null });
  // Whether the ride went (no Pause, nothing over it) as the last pointer landed: read before the page's own listener.
  window.addEventListener('pointerdown', () => {
    try { const s = window.game.state(); W.down = { went: s !== null && s.run.pause === null && s.run.overlay === null && s.run.end === null }; } catch { W.down = null; }
  }, true);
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
const name = arg('window') ?? WINDOW;
const asked = Number(arg('pauses') ?? PAUSES);
if (typeof config().windows[name] !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
if (!Number.isInteger(asked) || asked < 1) throw new Error('--pauses takes a whole count of one or more.');
const opened = trueWindow(name);
if (opened.context.hasTouch !== true) throw new Error(`--window=${name}: a window of no touch has no finger and no stick's zone.`);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`resume-first-tap: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`resume-first-tap: NOTE  ${text}`);
console.log(`resume-first-tap: drawing with ${drawing}`);

const context = await browser.newContext(opened.context);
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
const reads = () => run(() => {
  const g = window.game;
  const s = g.state();
  return {
    screen: g.screen().id, tick: s?.clock.tick ?? null, paused: s === null ? null : s.run.pause !== null, self: (g.core.ui().selfPause ?? null) !== null, end: s?.run.end ?? null,
    // The ride goes: no Pause, nothing over it, and its Pause button takes a press (the ride's own screen, with a lesson's caption or without).
    goes: s !== null && s.run.pause === null && s.run.overlay === null && s.run.end === null && g.controls().some((c) => c.id === 'pause' && c.enabled && !c.unseen),
  };
});
const gone = () => until(() => { const g = window.game; const s = g.state(); return g.screen().id !== 'pause' || s === null || s.run.pause === null; }, WATCH_MS);
const stands = (own) => until((own) => {
  const g = window.game;
  return g.screen().id === 'pause' && ((g.core.ui().selfPause ?? null) === null) === own && g.controls().some((c) => c.id === 'run.pause.resume' && c.enabled && !c.unseen);
}, WATCH_MS + WATCH_MS, own);
/** The Pause has stood PICTURES pictures and WAITS lengths of the moment since the first picture it was seen at. */
const outlasted = () => until(({ pictures, waits, length, perS }) => {
  const W = window.__resumeTap;
  return W.pauseAtPicture !== null && W.pictures - W.pauseAtPicture >= pictures && performance.now() - W.pauseAtMs >= waits * window.game.core.data.number(length) * perS;
}, PATIENCE_MS, { pictures: PICTURES, waits: WAITS, length: LENGTH, perS: MS_PER_S });
const waited = () => run(() => { const W = window.__resumeTap; return W.pauseAtPicture === null ? null : { pictures: W.pictures - W.pauseAtPicture, ms: Math.round(performance.now() - W.pauseAtMs) }; });
/** The place of the ride's Pause button, read while the ride's own screen stands. */
let pauseAt = null;
/**
 * The ride is there: 'hud' where it goes with no Pause and nothing over it, 'pause' where a Pause stands (on a
 * software-drawn seat the ride lays one at the first picture after each Resume, so the ride that goes is seldom
 * seen from here); null where the ride is over or not up. A hand or a chest in the way is answered by the door
 * (not the thing asked).
 */
const rides = async () => {
  for (let i = 0; i < TRIES * TRIES; i++) {
    const r = await reads();
    if (r.fault || r.tick === null || r.end !== null) return null;
    if (r.goes) { const at = await box(PAUSE); if (at !== null && !at.fault) pauseAt = at; return 'hud'; }
    if (r.screen === 'pause' && r.paused === true) return 'pause';
    // Never the Pause button by the door: a Pause so asked for is the player's own and no Pause the ride laid itself.
    await run((pause) => { const g = window.game; const s = g.state(); if (s === null || s.run.pause !== null || s.run.overlay === null) return; const c = g.controls().find((k) => k.enabled && !k.unseen && k.id !== pause); if (c) g.pressControl(c.id); }, PAUSE);
    await page.waitForTimeout(WATCH_MS / TRIES / TRIES);
  }
  return null;
};
const resumeByTheDoor = () => run((resume) => window.game.pressControl(resume), RESUME);
/** A Pause the ride laid itself stands: the seat's own stall, else one made here. */
const selfPause = async () => {
  for (let t = 0; t < TRIES; t++) {
    const st = await rides();
    if (st === null) return null;
    const r = await reads();
    if (r.screen === 'pause' && r.self === true) return (await stands(false)) ? 'the seat\'s own stall' : null;
    // A Pause that is not the ride's own (the finger's, left over): ended by the door, and asked again.
    if (r.screen === 'pause') { await resumeByTheDoor(); await page.waitForTimeout(WATCH_MS / TRIES); continue; }
    if (await until(() => window.game.screen().id === 'pause' && (window.game.core.ui().selfPause ?? null) !== null, WATCH_MS / WAITS)) return (await stands(false)) ? 'the seat\'s own stall' : null;
    await run((ms) => { const from = performance.now(); while (performance.now() - from < ms) { /* a stalled picture */ } }, STALL_LINES * STALL_LINE_S * MS_PER_S);
    if (await stands(false)) return 'a stall made by the check';
  }
  return null;
};

await page.goto(`${site.url}?mode=live&window=${name}`);
const laid = await run(async ({ length, zone, name, perCent }) => {
  await window.showcase.ready;
  const g = window.game;
  return { family: g.layout().family, touch: g.core.window().touch, lengthS: g.core.data.number(length), zoneTopShare: 1 - g.core.data.number(zone) / perCent, flag: String(g.core.store.setting(name)) };
}, { length: LENGTH, zone: ZONE, name: SWITCH, perCent: PER_CENT });
note(`${name}: laid as ${laid.family}, touch ${laid.touch}; the moment's length by the data ${laid.lengthS} s; the stick's zone begins at ${laid.zoneTopShare.toFixed(3)} of the height; the switch ${SWITCH} of a first launch: ${laid.flag}`);
say(laid.touch === true && laid.lengthS > 0, `${name}: the page is laid for a finger and the data names the moment's length`);
await until((id) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id && c.enabled), PATIENCE_MS, RIDE);
const ride = await box(RIDE);
if (ride !== null && !ride.fault) await page.touchscreen.tap(ride.x, ride.y);
const riding = await until(() => { const s = window.game.state(); return s !== null && s.clock.tick > 0 && !window.game.world().entering; }, PATIENCE_MS);
say(riding, `${name}: RIDE tapped by a finger on the Title of a fresh save begins the ride`);

/** One Pause that stands, the wait, ONE press of RESUME by `press`; said: whether it was taken, and what a second press did where it was not. */
async function resumed(press) {
  const out = await outlasted();
  const w = await waited();
  const at = await box(RESUME);
  if (!out || w === null || at === null || at.fault) return { measured: false };
  await press(at);
  const first = await gone();
  let second = null;
  if (!first) { await press(at); second = await gone(); }
  return { measured: true, first, second, inZone: at.middleShare >= laid.zoneTopShare, middleShare: at.middleShare, w };
}
const finger = (at) => page.touchscreen.tap(at.x, at.y);
const mouse = (at) => page.mouse.click(at.x, at.y);
const told = (list) => list.map((r) => `${r.how}, waited ${r.w.pictures} pictures and ${r.w.ms} ms: first ${r.first ? 'TAKEN' : 'NOT TAKEN'}${r.second === null ? '' : `, second ${r.second ? 'taken' : 'NOT TAKEN'}`}`).join('; ');

if (riding) {
  // A. A Pause the ride laid itself, a finger.
  const a = [];
  for (let i = 0; i < asked; i++) {
    const how = await selfPause();
    if (how === null) continue;
    const r = await resumed(finger);
    if (r.measured) a.push({ how, ...r });
  }
  const inZone = a.filter((r) => r.inZone).length;
  if (a.length > 0) note(`${name}: RESUME's middle lies at ${a[0].middleShare.toFixed(3)} of the height: ${inZone === a.length ? 'IN the stick\'s zone' : inZone === 0 ? 'ABOVE the stick\'s zone: the moment drops nothing here and A holds nothing of the row in this window' : 'now in and now out of the stick\'s zone'}`);
  say(a.length === asked, `${name}, A: ${a.length} of ${asked} Pauses the ride laid itself stood and were waited out (a Pause not measured is not a green one)`);
  say(a.length > 0 && a.every((r) => r.first), `${name}, A (O3089): after a Pause the ride laid itself and the wait, the FIRST tap of RESUME by a finger is taken: ${a.filter((r) => r.first).length} of ${a.length} [${told(a)}]`);

  // C. The control: the same Pause, the mouse.
  const c = [];
  for (let i = 0; i < asked; i++) {
    const how = await selfPause();
    if (how === null) continue;
    const r = await resumed(mouse);
    if (r.measured) c.push({ how, ...r });
  }
  say(c.length === asked && c.every((r) => r.first), `${name}, C (the control): after a Pause the ride laid itself and the wait, the first click of RESUME by the mouse is taken: ${c.filter((r) => r.first).length} of ${c.length}, ${c.length} of ${asked} measured [${told(c)}]`);

  // B. The player's own Pause: the Pause button tapped by a finger. B2 first: the ride's own screen stands still
  // only with the switch off on a software-drawn seat, and the button's place is read there.
  const was = await run((name) => { const g = window.game; const was = String(g.core.store.setting(name)); g.core.store.setSetting(name, 'off'); return { was, now: String(g.core.store.setting(name)) }; }, SWITCH);
  const b2 = [];
  for (let i = 0; i < asked; i++) {
    let own = false;
    for (let t = 0; t < TRIES && !own; t++) {
      const st = await rides();
      if (st === null) break;
      if (st === 'pause') { await resumeByTheDoor(); await page.waitForTimeout(WATCH_MS / TRIES); continue; }
      await page.touchscreen.tap(pauseAt.x, pauseAt.y);
      await until(() => window.game.screen().id === 'pause', WATCH_MS);
      const r = await reads();
      own = r.screen === 'pause' && r.paused === true && r.self === false && await stands(true);
    }
    if (!own) continue;
    const r = await resumed(finger);
    if (r.measured) b2.push({ how: 'the finger\'s own Pause', ...r });
  }
  await run(({ name, was }) => { window.game.core.store.setSetting(name, was); }, { name: SWITCH, was: was.was });
  note(`${name}, B2 (the switch turned from ${was.was} to ${was.now} by the store's door for these Pauses, and back): ${b2.length} of ${asked} Pauses of the finger's own reached${b2.length === 0 ? '' : `: first tap of RESUME taken ${b2.filter((r) => r.first).length} of ${b2.length} [${told(b2)}]`}`);
  // B1: the switch as it was. The finger gets to the button only in the picture after a Resume; where a control
  // of the Pause's own screen lies at the button's place the tap is not sent (it would press that control).
  const b1 = [];
  let b1Tries = 0, b1Self = 0;
  let inTheWay = null;
  for (let i = 0; i < asked && pauseAt !== null && inTheWay === null; i++) {
    let own = false;
    for (let t = 0; t < TRIES && !own && inTheWay === null; t++) {
      const st = await rides();
      if (st === null) break;
      if (st === 'pause') {
        inTheWay = await run((p) => {
          const c = document.getElementById('stage');
          const r = c.getBoundingClientRect();
          const [x, y] = [((p.x - r.left) / r.width) * c.width, ((p.y - r.top) / r.height) * c.height];
          return window.game.controls().find((k) => k.enabled && !k.unseen && x >= k.x && x < k.x + k.width && y >= k.y && y < k.y + k.height)?.id ?? null;
        }, pauseAt);
        if (inTheWay !== null) break;
        await resumeByTheDoor();
      }
      b1Tries += 1;
      await run(() => { window.__resumeTap.down = null; });
      await page.touchscreen.tap(pauseAt.x, pauseAt.y);
      await until(() => window.game.screen().id === 'pause', WATCH_MS);
      const r = await reads();
      const down = await run(() => window.__resumeTap.down);
      // The finger's own: the ride went as the finger landed on its Pause button, and a Pause stands after it.
      own = r.screen === 'pause' && r.paused === true && down !== null && down.went === true && await until((id) => window.game.controls().some((c) => c.id === id && c.enabled && !c.unseen), WATCH_MS, RESUME);
      if (own && r.self === true) b1Self += 1;
    }
    if (!own) continue;
    const r = await resumed(finger);
    if (r.measured) b1.push({ how: 'the finger\'s own Pause', ...r });
  }
  note(`${name}, B1 (the switch as a first launch has it): ${b1.length} of ${asked} Pauses of the finger's own reached in ${b1Tries} taps of the button (the ride went as the finger landed on it; ${b1Self} of them fell in a stalled picture of the seat and keep a selfPause of it)${inTheWay === null ? '' : `; NOT GONE ON: the control ${inTheWay} of the Pause's screen lies at the button's place`}${pauseAt === null ? '; the button\'s place was never read' : ''}${b1.length === 0 ? '' : `: first tap of RESUME taken ${b1.filter((r) => r.first).length} of ${b1.length} [${told(b1)}]`}`);
  const b = [...b1, ...b2];
  say(b.length > 0 && b.every((r) => r.first), `${name}, B (the player's own Pause): the Pause button tapped by a finger, the wait, the FIRST tap of RESUME by a finger is taken: ${b.filter((r) => r.first).length} of ${b.length} measured (B1 ${b1.length}, B2 ${b2.length})`);
}
say(faults.length === 0, `${name}: no fault of the page${faults.length === 0 ? '' : `: ${faults[0]}`}`);
await context.close();
await browser.close();
await site.close();
console.log(`resume-first-tap: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
