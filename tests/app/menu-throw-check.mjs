// node tests/app/menu-throw-check.mjs [window=<name>] [case=<a word of a case's name>]      (after `npm run build`)
// A THROW WITH NO RIDE ON HAND, ON A PAGE (work/OWED.md O1379: "A throw with no ride on hand (on a menu, in a
// press handler, in a tool's advance) leaves the player a dead page with no word"; asked by its owner: "the same
// panel as the fault plate (O1168) and the same one action").
// The core's half is tests/app/fault-no-ride.test.ts (the weapons' helper's red, carried). THIS IS THE PAGE'S
// HALF: the listeners, the loop and the tool's step are src/app/game.ts's, which no test of Node loads.
//
// THE TEST DOORS are doors the page's own code calls, laid by the page's own `window.game.core` at the Title with
// no ride on hand (as tests/app/press-throw-check.mjs lays `act`). EACH THROWS ONCE and is then the door it was:
// the plate's own action goes through `act`, and the plate is painted by the store's Text size. No file of src is
// changed.
//   a press on a menu (the pointer on the Title's Ride)   -> core.act
//   the frame on a menu (`loop`, the page by the clock)   -> core.store.setting (the frame cap the loop reads)
//   a tool's driven step on a menu (`game.advance`)       -> core.step
//
// WHAT IS HELD of each, in each reference window:
//  1. the call reaches the door once, with no ride on hand (a guard: the throw is the door's own); the driven
//     step's throw is heard by the tool besides (the PICK of row O1748, said in game.ts with its undo);
//  2. THE PAGE IS HALTED AND A PLATE STANDS with one action, the fault plate's own, enabled; no control of the
//     menu is left; it stands while it is watched;
//  3. the fault's words are told in the console once and are no fault of the page (no uncaught error);
//  4. (the press alone) THE ONE ACTION, by the keyboard's Confirm, LOADS THE PAGE AGAIN: a Title of a launch,
//     nothing halted.
// NOT HELD HERE: the plate's words (the word of a fault with no ride is the data's and is not written; what is
// held of the words is in the carried test) and the plate's look (SEEN by its builder on a sheet, or not at all).
// The patience and the sizes below are this check's own; no number of the game is typed.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const NAME = 'menu-throw-check';
const arg = (name) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? null;
const wantWindow = arg('window');
const wantCase = arg('case');
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (wantWindow === null || name === wantWindow));
const site = await serveDist();
const { browser } = await launch();

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const DOOR = 'menu-throw-check: the throw of the test door';
const RIDE = 'menu.title.ride';
const ACTION = 'fault.back_title';
/** The check's own patience and sizes, no number of the game (as tests/app/window-throw-check.mjs). */
const WATCH_MS = 700;
const HALT_MS = 5000;
const TITLE_MS = 30000;
const VIEW = { width: 1280, height: 720 };

const PRESS = 'a press on a menu (the pointer on the Title\'s Ride)';
const FRAME = 'the frame on a menu (the loop by the clock)';
const DRIVEN = 'a tool\'s driven step on a menu (advance)';
const wanted = (name) => wantCase === null || name.includes(wantCase);

const watch = (page) => {
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  const told = [];
  page.on('console', (m) => { if (m.type() === 'error') told.push(m.text()); });
  const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
  const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
  const read = () => run(() => {
    const g = window.game;
    return { screen: g.screen().id, controls: g.controls().map((c) => [c.id, c.enabled]), riding: g.state() !== null, door: window.__door ?? null, halted: g.core.halted() };
  });
  return { faults, told, run, until, read };
};
const plateAlone = (controls) => JSON.stringify(controls) === JSON.stringify([[ACTION, true]]);

/** The page by the clock at the Title, laid for the reference window by its name and then in points (tests/app/press-throw-check.mjs). */
async function live(name) {
  const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const tools = watch(page);
  await page.goto(`${site.url}?mode=live`);
  const laid = await tools.run(async (name) => {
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
    return { family: now.family, whole: { family: whole.family, widthPx: whole.widthPx, heightPx: whole.heightPx } };
  }, name);
  const atTitle = await tools.until((id) => window.game.controls().some((c) => c.id === id && c.enabled) && window.game.state() === null, TITLE_MS, RIDE);
  return { context, page, laid, atTitle, ...tools };
}

for (const [name, size] of windows) {
  // THE PRESS and THE FRAME, on the page by the clock.
  for (const kind of [PRESS, FRAME].filter(wanted)) {
    const tag = `${name}: ${kind}`;
    const { context, page, laid, atTitle, faults, told, run, until, read } = await live(name);
    const windowHeld = !laid.fault && laid.whole.widthPx === size.width && laid.whole.heightPx === size.height && laid.family === laid.whole.family;
    // The door is laid with no ride on hand; it throws once and is then the door it was.
    const before = await run(([words, press]) => {
      const g = window.game;
      window.__door = 0;
      const host = press ? g.core : g.core.store;
      const door = press ? 'act' : 'setting';
      const was = host[door];
      host[door] = (...given) => {
        // The frame's door: the loop's own reading of the frame cap, and no other reading of the store.
        if (window.__door === 0 && (press || given[0] === 'frame_cap')) { window.__door += 1; throw new Error(words); }
        return was.apply(host, given);
      };
      window.__mark = true;
      return { screen: g.screen().id, riding: g.state() !== null, halted: g.core.halted(), doorLaid: typeof was === 'function' && host[door] !== was };
    }, [DOOR, kind === PRESS]);
    let fired = atTitle && !before.fault;
    if (fired && kind === PRESS) {
      const ride = await run((id) => {
        const c = document.getElementById('stage');
        const r = c.getBoundingClientRect();
        const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
        return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
      }, RIDE);
      if (ride === null || ride.fault) fired = false;
      else await page.mouse.click(ride.x, ride.y);
    }
    const reached = fired && await until(() => window.__door === 1, HALT_MS);
    const halted = reached && await until(() => window.game.core.halted() === true, HALT_MS);
    const now = await read();
    await page.waitForTimeout(WATCH_MS);
    const later = await read();
    const doorTold = told.filter((line) => line.includes(DOOR)).length;
    say(windowHeld && atTitle && before.doorLaid === true && before.riding === false && before.halted === false && reached && now.door === 1 && later.door === 1 && now.riding === false,
      `${tag}: 1. the call reaches the door once, with no ride on hand: ${JSON.stringify({ windowHeld, atTitle, before, reached, door: [now.door, later.door], riding: now.riding })}`);
    say(halted === true && now.halted === true && later.halted === true && plateAlone(now.controls) && plateAlone(later.controls),
      `${tag}: 2. the page is halted and a plate stands with the fault plate's one action alone, enabled (${WATCH_MS} ms watched): ${JSON.stringify({ halted, screen: [before.screen, now.screen, later.screen], controls: now.controls, later: later.controls }).slice(0, 500)}`);
    say(doorTold === 1 && faults.length === 0,
      `${tag}: 3. the fault's words are told in the console once and are no fault of the page: ${JSON.stringify({ toldInConsole: doorTold, pageFaults: faults.length, first: faults[0]?.slice(0, 120) ?? null })}`);
    if (kind === PRESS) {
      // The one action by the keyboard's Confirm: the page is loaded again (the mark laid on the thrown page is gone).
      await page.keyboard.press('Enter');
      const anew = await until((id) => window.__mark === undefined && window.game !== undefined && window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE);
      const fresh = anew ? await read() : { fault: 'no page loaded again' };
      say(anew && fresh.halted === false && fresh.riding === false && fresh.screen === before.screen,
        `${tag}: 4. the one action by the keyboard's Confirm loads the page again: a Title of a launch, nothing halted: ${JSON.stringify({ anew, fresh }).slice(0, 400)}`);
    }
    await context.close();
  }

  // THE DRIVEN STEP, on the page a tool drives.
  if (wanted(DRIVEN)) {
    const tag = `${name}: ${DRIVEN}`;
    const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const { faults, told, run } = watch(page);
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    const rode = await run(async ([rideId, words]) => {
      await window.showcase.ready;
      const g = window.game;
      g.openScreen('title', 'first_ride');
      await g.draw();
      if (!g.controls().some((c) => c.id === rideId && c.enabled)) return { fault: 'The Title has no Ride that takes a press.' };
      const before = { screen: g.screen().id, riding: g.state() !== null, halted: g.core.halted() };
      window.__door = 0;
      const was = g.core.step;
      g.core.step = (...given) => { if (window.__door === 0) { window.__door += 1; throw new Error(words); } return was.apply(g.core, given); };
      let heard = null;
      try { g.advance(1); } catch (e) { heard = String(e?.message ?? e); }
      const haltedAtOnce = g.core.halted();
      await g.draw();
      const now = { screen: g.screen().id, controls: g.controls().map((c) => [c.id, c.enabled]), riding: g.state() !== null, halted: g.core.halted(), door: window.__door };
      let heardAgain = null;
      try { g.advance(1); } catch (e) { heardAgain = String(e?.message ?? e); }
      await g.draw();
      const later = { screen: g.screen().id, controls: g.controls().map((c) => [c.id, c.enabled]), halted: g.core.halted(), door: window.__door };
      return { before, heard, haltedAtOnce, now, heardAgain, later };
    }, [RIDE, DOOR]);
    const ok = !rode.fault;
    const doorTold = told.filter((line) => line.includes(DOOR)).length;
    say(ok && rode.before.riding === false && rode.before.halted === false && rode.now.door === 1 && rode.now.riding === false && typeof rode.heard === 'string' && rode.heard.includes(DOOR),
      `${tag}: 1. the step reaches the door once, with no ride on hand, and the tool hears the throw: ${JSON.stringify(ok ? { before: rode.before, door: rode.now.door, heard: rode.heard } : rode).slice(0, 400)}`);
    say(ok && rode.haltedAtOnce === true && rode.now.halted === true && plateAlone(rode.now.controls) && rode.later.halted === true && plateAlone(rode.later.controls) && rode.later.door === 1 && rode.heardAgain === null,
      `${tag}: 2. the page is halted, its next picture is a plate with the fault plate's one action alone, and a step asked after it throws nothing: ${JSON.stringify(ok ? { haltedAtOnce: rode.haltedAtOnce, now: rode.now, later: rode.later, heardAgain: rode.heardAgain } : rode).slice(0, 500)}`);
    say(ok && doorTold === 1 && faults.length === 0,
      `${tag}: 3. the fault's words are told in the console once and are no fault of the page: ${JSON.stringify({ toldInConsole: doorTold, pageFaults: faults.length, first: faults[0]?.slice(0, 120) ?? null })}`);
    await context.close();
  }
}
await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
