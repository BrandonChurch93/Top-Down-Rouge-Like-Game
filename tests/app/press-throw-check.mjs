// node tests/app/press-throw-check.mjs [window=<name>] [input=<Escape|a click|a tap>]      (after `npm run build`)
// A THROW INSIDE A PRESS'S HANDLER, IN A RIDE, ON A PAGE (work/OWED.md O1748, first clause, the builder's own
// words at the plate's hand-in: "A throw inside an event handler (a press) and inside a driven `advance` of a
// tool is not caught: the catch is the frame's.").
//
// THE RULE. The manager's BUILD-55, point 2, and the lead's order of Dec 4, 2026, 9:11 PM MT (src/app/
// ride-fault.ts): a throw in a ride is told in the console, the page is halted, and the plate of the stopped
// ride stands with its one action. The frame's callback runs under that catch (src/app/game.ts `loop`,
// `underCatch`); the page's listeners of a press (keydown, pointerdown, pointerup) do not.
//
// WHY A PAGE AND NO FILE OF VITEST: the catch and the listeners are src/app/game.ts's, which no test of Node
// loads (it is the page: a canvas, a window, the card); a test of Node could only wrap a press of its own making.
// The frame's half is held the same way, on a page: tests/app/page-check.mjs `only=fault` (the test door there is
// `core.onStep`, called in the frame's step). Node's half of the catch itself: tests/app/ride-fault.test.ts.
//
// THE TEST DOOR HERE is the core's `act`, the one door every press of the page ends in (a key's by src/app/
// inputs/intents.ts `takeIntent`, a pointer's by game.ts `core.act(hit.id, along)`): once the ride is ridden it
// is laid to count its calls and throw. No file of src is changed; the door is laid by the page's own
// `window.game.core`, as page-check lays `onStep`.
//
// WHAT IS HELD, in each reference window (the page by the clock, `?mode=live`, laid for the window in points as
// page-check's fault part rides its later inputs), by each input of a player's own (Escape; a click of the mouse
// and a tap of a finger on the ride's live control, Pause, or Resume where the ride paused itself first):
//  1. the press reaches the door once (a guard: the throw is the press's own, in the handler);
//  2. THE PAGE STANDS ON THE FAULT PLATE as after a throw in the frame: halted, the screen `ride_stopped` with its
//     one action, and the tick stands while it is watched;
//  3. the fault's words are told in the console once and are no fault of the page (no uncaught error).
// ON MAIN 57b00891 BY THE LINES (runner 4, Dec 10, 2026): 1 holds; the throw leaves the listener uncaught, so
// nothing is halted, the ride goes on under no plate, and the words are a fault of the page.
// How it is cured is the builder's (the listeners under the same catch, or another road): nothing here asks which.
// The patience below is this check's own; no number of the game is typed.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const NAME = 'press-throw-check';
const arg = (name) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? null;
const wantWindow = arg('window');
const wantInput = arg('input');
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (wantWindow === null || name === wantWindow));
const site = await serveDist();
const { browser } = await launch();

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const DOOR = 'press-throw-check: the throw of the test door in a press';
const RIDE = 'menu.title.ride';
const PLATE = 'ride_stopped';
const ACTION = 'fault.back_title';
/** The ride's live control a pointer presses: Pause, or Resume where the ride paused itself before the door was laid; else the first that is live. */
const PRESSED = ['pause', 'run.pause.resume'];
const INPUTS = ['Escape', 'a click', 'a tap'].filter((input) => wantInput === null || input === wantInput);
/** The check's own patience, no number of the game (the first two as tests/app/page-check.mjs `only=fault`): how far the ride is ridden before the door is laid, how long the page is watched after the press, the waits. */
const RIDDEN_TICKS = 90;
const WATCH_MS = 700;
const HALT_MS = 5000;
const TITLE_MS = 30000;
const RIDE_MS = 90000;

for (const [name, size] of windows) {
  for (const input of INPUTS) {
    const tag = `${name}: ${input}`;
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: input === 'a tap' });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    const told = [];
    page.on('console', (m) => { if (m.type() === 'error') told.push(m.text()); });
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
    const middle = (id) => run((id) => {
      const c = document.getElementById('stage');
      const r = c.getBoundingClientRect();
      const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
      return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
    }, id);
    const read = () => run(() => {
      const g = window.game;
      return { screen: g.screen().id, controls: g.controls().map((c) => [c.id, c.enabled]), tick: g.state()?.clock.tick ?? null, door: window.__door ?? null, halted: g.core.halted() };
    });
    await page.goto(`${site.url}?mode=live`);
    // The page by the clock, laid for the reference window by its name and then IN POINTS, one pixel a point (the
    // window the page itself reads for the name, divided by its own deviceScale: the same family and scale); a
    // window that is one pixel a point already rides at the page's own size with that window's touch and insets
    // (tests/app/page-check.mjs, HOW THE PAGES OF THIS PART RIDE).
    const laid = await run(async (name) => {
      await window.showcase.ready;
      const g = window.game;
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
      return { family: now.family, widthPx: now.widthPx, heightPx: now.heightPx, whole: { family: whole.family, widthPx: whole.widthPx, heightPx: whole.heightPx }, points, pixelsAPoint: k };
    }, name);
    const windowHeld = !laid.fault && laid.whole.widthPx === size.width && laid.whole.heightPx === size.height && laid.family === laid.whole.family;
    await until((id) => window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE);
    const ride = await middle(RIDE);
    if (ride !== null && !ride.fault) await page.mouse.click(ride.x, ride.y);
    // The ride is ridden RIDDEN_TICKS, or to the Pause the game itself takes at a stalled frame (a paused ride is a
    // ride). THE DOOR IS LAID IN THE SAME TASK that reads the ride, so that nothing steps between the reading and
    // the door; it counts its own calls.
    const riding = await until(([ticks, words]) => {
      const g = window.game;
      const s = g.state();
      if (s === null || s.run.end !== null || s.clock.tick === 0 || (s.clock.tick < ticks && s.run.pause === null)) return false;
      const was = g.core.act;
      window.__door = 0;
      g.core.act = () => { window.__door += 1; throw new Error(words); };
      window.__before = { screen: g.screen().id, tick: s.clock.tick, paused: s.run.pause !== null, doorLaid: g.core.act !== was };
      return true;
    }, RIDE_MS, [RIDDEN_TICKS, DOOR]);
    const before = await run(() => window.__before ?? { screen: window.game.screen().id, tick: null, paused: null, doorLaid: false });
    // The press, by this input.
    let pressed = riding;
    let on = null;
    if (riding && input === 'Escape') await page.keyboard.press('Escape');
    else if (riding) {
      on = await run((ids) => {
        const live = window.game.controls().filter((c) => c.enabled && !c.unseen);
        return (ids.map((id) => live.find((c) => c.id === id)).find((c) => c !== undefined) ?? live[0])?.id ?? null;
      }, PRESSED);
      const spot = typeof on === 'string' ? await middle(on) : null;
      pressed = spot !== null && !spot.fault;
      if (pressed && input === 'a click') await page.mouse.click(spot.x, spot.y);
      if (pressed && input === 'a tap') await page.touchscreen.tap(spot.x, spot.y);
    }
    const halted = pressed && await until(() => window.game.core.halted() === true, HALT_MS);
    const now = await read();
    await page.waitForTimeout(WATCH_MS);
    const later = await read();
    const doorTold = told.filter((line) => line.includes(DOOR)).length;
    const rode = `the window laid ${laid.fault ? `NOT (${laid.fault})` : laid.points ? `in points, one pixel a point of its ${laid.pixelsAPoint}` : `at the page's own size in its family (${laid.family})`}, the door at tick ${before.tick}${before.paused ? ', under the ride\'s own Pause' : ''}`;
    say(windowHeld && riding && before.doorLaid === true && pressed && now.door === 1 && later.door === 1,
      `${tag}: 1. the press reaches the door once: ${JSON.stringify({ rode, windowHeld, riding, doorLaid: before.doorLaid, pressed, on, door: [now.door, later.door] })}`);
    say(halted === true && now.screen === PLATE && later.screen === PLATE && JSON.stringify(now.controls) === JSON.stringify([[ACTION, true]]) && now.tick !== null && before.tick !== null && now.tick >= before.tick && later.tick === now.tick,
      `${tag}: 2. after a press whose handler throws the page stands on the fault plate as after a throw in the frame: halted, the screen ${PLATE} with its one action, the tick stands (${WATCH_MS} ms watched): ${JSON.stringify({ halted, screen: [before.screen, now.screen, later.screen], controls: now.controls?.filter((c) => c[1]).map((c) => c[0]), tick: [before.tick, now.tick, later.tick] })}`);
    say(doorTold === 1 && faults.length === 0,
      `${tag}: 3. the fault's words are told in the console once and are no fault of the page: ${JSON.stringify({ toldInConsole: doorTold, pageFaults: faults.length, first: faults[0]?.slice(0, 120) ?? null })}`);
    await context.close();
  }
}
await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
