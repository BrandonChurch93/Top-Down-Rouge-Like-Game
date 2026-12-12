// node tests/app/window-throw-check.mjs [window=<name>] [case=<a word of a case's name>]      (after `npm run build`)
// A THROW INSIDE A LISTENER OF THE WINDOW'S OWN, AND INSIDE A TOOL'S DRIVEN STEP, IN A RIDE, ON A PAGE
// (work/OWED.md O1748, what its cure 1f1688a7 named NOT DONE: "blur, visibilitychange, resize, pointerleave and a
// controller gone stay bare ... a throw inside a tool's driven `advance` (the row's second clause) is not
// touched"; the builder's own words at the plate's hand-in: "A throw inside an event handler (a press) and inside
// a driven `advance` of a tool is not caught: the catch is the frame's.").
//
// THE RULE. The manager's BUILD-55, point 2, and the lead's order of Dec 4, 2026, 9:11 PM MT (src/app/
// ride-fault.ts): a throw in a ride is told in the console, the page is halted, and the plate of the stopped
// ride stands with its one action; "from the throw on the page writes no record of the ride and none of the
// account". The frame runs under that catch, and a press's listener (tests/app/press-throw-check.mjs).
//
// WHY A PAGE AND NO FILE OF VITEST: as press-throw-check says, the listeners are src/app/game.ts's, which no
// test of Node loads.
//
// THE TEST DOORS are the core's own, each the one door a listener of the window ends in, laid by the page's own
// `window.game.core` once the ride is ridden (as press-throw-check lays `act`); each counts its calls and throws.
// No file of src is changed.
//   the window loses the focus (`blur`)                    -> core.focusLost
//   the page is put away whole (`pagehide`)                -> core.away        (the stores' watch, by game.ts's call)
//   the device asks for less motion (the query's `change`) -> core.setDeviceReduceMotion
//   the page's window is resized (`resize`)                -> core.setWindow   (a page that follows its own size)
//   a tool's driven step (`game.advance`)                  -> core.onStep      (page-check's door of the frame)
// NOT HELD HERE, and why: `pointerleave` and a controller gone reach no door of the core (the one sets a mark of
// the mouse, the other is empty), so no door can make them throw; `visibilitychange` on a page playwright
// drives is never a hidden page (tests/app/hidden-page-check.mjs says so and rides the bare protocol): the
// stores' watch is reached here by `pagehide`, which asks the same `pause` of game.ts.
//
// WHAT IS HELD of each listener, in each reference window (the page by the clock, `?mode=live`, laid in points
// as press-throw-check lays it; the resize alone on a page of its own size, which is the only page that hears it):
//  1. the event reaches the door once (a guard: the throw is the listener's own);
//  2. THE PAGE STANDS ON THE FAULT PLATE as after a throw in the frame: halted, the screen `ride_stopped` with its
//     one action, and the tick stands while it is watched;
//  3. the fault's words are told in the console once and are no fault of the page (no uncaught error).
// AND OF THE DRIVEN STEP, in each reference window (`?mode=capture&scene=game`), the door laid on a ride ridden:
//  1. the step reaches the door once and THE TOOL HEARS THE THROW (the call throws on: a tool that drives must
//     not ride on over a fault; this is the cure's PICK, said in game.ts with its undo);
//  2. the page is halted and its next picture is the fault plate with its one action; a step asked after it
//     steps nothing (the tick stands);
//  3. the fault's words are told in the console once.
// The patience and the sizes below are this check's own; no number of the game is typed.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const NAME = 'window-throw-check';
const arg = (name) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? null;
const wantWindow = arg('window');
const wantCase = arg('case');
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (wantWindow === null || name === wantWindow));
const site = await serveDist();
const { browser } = await launch();

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const DOOR = 'window-throw-check: the throw of the test door';
const RIDE = 'menu.title.ride';
const PLATE = 'ride_stopped';
const ACTION = 'fault.back_title';
/** The check's own patience and sizes, no number of the game (the first as tests/app/press-throw-check.mjs). */
const RIDDEN_TICKS = 90;
const WATCH_MS = 700;
const HALT_MS = 5000;
const TITLE_MS = 30000;
const RIDE_MS = 90000;
const VIEW = { width: 1280, height: 720 };
const RESIZED = { width: 1100, height: 700 };
const DRIVEN_STEPS = 60;

/** The listeners of the window's own that end in a door of the core: the door's name, and how the check makes the event. */
const LISTENERS = [
  { name: 'the window loses the focus (blur)', door: 'focusLost', own: false, fire: (page) => page.evaluate(() => { window.dispatchEvent(new Event('blur')); }) },
  { name: 'the page is put away whole (pagehide)', door: 'away', own: false, fire: (page) => page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); }) },
  { name: 'the device asks for less motion (change)', door: 'setDeviceReduceMotion', own: false, fire: (page) => page.emulateMedia({ reducedMotion: 'reduce' }) },
  { name: 'the page\'s window is resized (resize)', door: 'setWindow', own: true, fire: (page) => page.setViewportSize(RESIZED) },
].filter((c) => wantCase === null || c.name.includes(wantCase));
const DRIVEN = 'a tool\'s driven step (advance)';

const watch = (page) => {
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  const told = [];
  page.on('console', (m) => { if (m.type() === 'error') told.push(m.text()); });
  const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
  const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
  const read = () => run(() => {
    const g = window.game;
    return { screen: g.screen().id, controls: g.controls().map((c) => [c.id, c.enabled]), tick: g.state()?.clock.tick ?? null, door: window.__door ?? null, halted: g.core.halted() };
  });
  return { faults, told, run, until, read };
};

// THE LISTENERS, on the page by the clock.
for (const [name, size] of windows) {
  for (const listener of LISTENERS) {
    // The resize is heard by a page that follows its own size alone: it rides once, at the page's own size.
    if (listener.own && name !== windows[0][0]) continue;
    const tag = listener.own ? `the page's own size: ${listener.name}` : `${name}: ${listener.name}`;
    const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const { faults, told, run, until, read } = watch(page);
    await page.goto(`${site.url}?mode=live`);
    // Laid for the reference window by its name and then IN POINTS, as press-throw-check lays it (tests/app/
    // page-check.mjs, HOW THE PAGES OF THIS PART RIDE); the resize's page is left to follow its own size.
    const laid = await run(async ([name, own]) => {
      await window.showcase.ready;
      const g = window.game;
      if (own) { const now = g.layout(); return { own: true, family: now.family, widthPx: now.widthPx, heightPx: now.heightPx }; }
      g.setWindow(name);
      const whole = g.layout();
      const w = g.core.window();
      const points = w.deviceScale !== 1;
      const k = w.deviceScale;
      const asked = points
        ? { width: w.width / k, height: w.height / k, deviceScale: 1, touch: w.touch, insets: Object.fromEntries(Object.entries(w.insets).map(([side, px]) => [side, px / k])) }
        : { width: window.innerWidth, height: window.innerHeight, deviceScale: 1, touch: w.touch, insets: { ...w.insets } };
      g.setWindow(asked);
      const now = g.layout();
      return { own: false, family: now.family, widthPx: now.widthPx, heightPx: now.heightPx, whole: { family: whole.family, widthPx: whole.widthPx, heightPx: whole.heightPx }, points, pixelsAPoint: k };
    }, [name, listener.own]);
    const windowHeld = !laid.fault && (laid.own ? laid.widthPx === VIEW.width && laid.heightPx === VIEW.height : laid.whole.widthPx === size.width && laid.whole.heightPx === size.height && laid.family === laid.whole.family);
    await until((id) => window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE);
    const ride = await run((id) => {
      const c = document.getElementById('stage');
      const r = c.getBoundingClientRect();
      const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
      return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
    }, RIDE);
    if (ride !== null && !ride.fault) await page.mouse.click(ride.x, ride.y);
    // The ride is ridden RIDDEN_TICKS, or to the Pause the game itself takes at a stalled frame (a paused ride is
    // a ride). THE DOOR IS LAID IN THE SAME TASK that reads the ride; it counts its own calls.
    const riding = await until(([ticks, words, door]) => {
      const g = window.game;
      const s = g.state();
      if (s === null || s.run.end !== null || s.clock.tick === 0 || (s.clock.tick < ticks && s.run.pause === null)) return false;
      const was = g.core[door];
      window.__door = 0;
      g.core[door] = () => { window.__door += 1; throw new Error(words); };
      window.__before = { screen: g.screen().id, tick: s.clock.tick, paused: s.run.pause !== null, doorLaid: typeof was === 'function' && g.core[door] !== was };
      return true;
    }, RIDE_MS, [RIDDEN_TICKS, DOOR, listener.door]);
    const before = await run(() => window.__before ?? { screen: window.game.screen().id, tick: null, paused: null, doorLaid: false });
    // The event, made as the line of LISTENERS says.
    let fired = riding;
    if (riding) await listener.fire(page).catch(() => { fired = false; });
    const halted = fired && await until(() => window.game.core.halted() === true, HALT_MS);
    const now = await read();
    await page.waitForTimeout(WATCH_MS);
    const later = await read();
    const doorTold = told.filter((line) => line.includes(DOOR)).length;
    const rode = `the window laid ${laid.fault ? `NOT (${laid.fault})` : laid.own ? `at the page's own size (${laid.widthPx} by ${laid.heightPx}, ${laid.family})` : laid.points ? `in points, one pixel a point of its ${laid.pixelsAPoint}` : `at the page's own size in its family (${laid.family})`}, the door core.${listener.door} at tick ${before.tick}${before.paused ? ' (the ride paused itself first)' : ''}`;
    say(windowHeld && riding && before.doorLaid === true && fired && now.door === 1 && later.door === 1,
      `${tag}: 1. the event reaches the door once: ${JSON.stringify({ rode, windowHeld, riding, doorLaid: before.doorLaid, fired, door: [now.door, later.door] })}`);
    say(halted === true && now.screen === PLATE && later.screen === PLATE && JSON.stringify(now.controls) === JSON.stringify([[ACTION, true]]) && now.tick !== null && before.tick !== null && now.tick >= before.tick && later.tick === now.tick,
      `${tag}: 2. after a listener of the window that throws the page stands on the fault plate as after a throw in the frame: halted, the screen ${PLATE} with its one action, the tick stands (${WATCH_MS} ms watched): ${JSON.stringify({ halted, screen: [before.screen, now.screen, later.screen], controls: now.controls, tick: [before.tick, now.tick, later.tick] })}`);
    say(doorTold === 1 && faults.length === 0,
      `${tag}: 3. the fault's words are told in the console once and are no fault of the page: ${JSON.stringify({ toldInConsole: doorTold, pageFaults: faults.length, first: faults[0]?.slice(0, 120) ?? null })}`);
    await context.close();
  }
}

// THE DRIVEN STEP, on the page a tool drives.
if (wantCase === null || DRIVEN.includes(wantCase)) {
  for (const [name] of windows) {
    const tag = `${name}: ${DRIVEN}`;
    const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const { faults, told, run } = watch(page);
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    const rode = await run(async ([rideId, steps, words]) => {
      await window.showcase.ready;
      const g = window.game;
      g.openScreen('title', 'first_ride');
      await g.draw();
      if (!g.controls().some((c) => c.id === rideId && c.enabled)) return { fault: 'The Title has no Ride that takes a press.' };
      g.pressControl(rideId);
      if (g.state() === null) return { fault: 'Ride started no run.' };
      g.advance(steps);
      await g.draw();
      const s = g.state();
      const before = { screen: g.screen().id, tick: s.clock.tick, riding: s.run.end === null };
      window.__door = 0;
      g.core.onStep = () => { window.__door += 1; throw new Error(words); };
      // The tool's step: what the call does is read here, so that its throw is the tool's to hear and no fault of the page.
      let heard = null;
      try { g.advance(1); } catch (e) { heard = String(e?.message ?? e); }
      const haltedAtOnce = g.core.halted();
      await g.draw();
      const now = { screen: g.screen().id, controls: g.controls().map((c) => [c.id, c.enabled]), tick: g.state()?.clock.tick ?? null, halted: g.core.halted(), door: window.__door };
      let heardAgain = null;
      try { g.advance(steps); } catch (e) { heardAgain = String(e?.message ?? e); }
      await g.draw();
      const later = { screen: g.screen().id, tick: g.state()?.clock.tick ?? null, door: window.__door };
      return { before, heard, haltedAtOnce, now, heardAgain, later };
    }, [RIDE, DRIVEN_STEPS, DOOR]);
    const ok = !rode.fault;
    const doorTold = told.filter((line) => line.includes(DOOR)).length;
    say(ok && rode.before.riding === true && rode.now.door === 1 && typeof rode.heard === 'string' && rode.heard.includes(DOOR),
      `${tag}: 1. the step reaches the door once and the tool hears the throw: ${JSON.stringify(ok ? { before: rode.before, door: rode.now.door, heard: rode.heard } : rode).slice(0, 400)}`);
    say(ok && rode.haltedAtOnce === true && rode.now.halted === true && rode.now.screen === PLATE && JSON.stringify(rode.now.controls) === JSON.stringify([[ACTION, true]]) && rode.later.screen === PLATE && rode.later.tick === rode.now.tick && rode.later.door === 1 && rode.heardAgain === null,
      `${tag}: 2. the page is halted, its next picture is the fault plate with its one action, and ${DRIVEN_STEPS} steps asked after it step nothing: ${JSON.stringify(ok ? { haltedAtOnce: rode.haltedAtOnce, now: rode.now, later: rode.later, heardAgain: rode.heardAgain } : rode).slice(0, 500)}`);
    say(ok && doorTold === 1 && faults.length === 0,
      `${tag}: 3. the fault's words are told in the console once and are no fault of the page: ${JSON.stringify({ toldInConsole: doorTold, pageFaults: faults.length, first: faults[0]?.slice(0, 120) ?? null })}`);
    await context.close();
  }
}
await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
