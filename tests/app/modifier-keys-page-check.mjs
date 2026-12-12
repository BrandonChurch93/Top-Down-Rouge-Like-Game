// node tests/app/modifier-keys-page-check.mjs [window=<name>]      (after `npm run build`)
// A KEY PRESSED WITH CTRL, CMD OR ALT HELD IS THE BROWSER'S, ON THE PAGE (the keeper's row O3104, floor reader
// 7's fault 38, the page's half; the lead's ruling sa92 of Dec 11, 2026, 5:37 AM MT: "a key pressed with Ctrl,
// Cmd or Alt held gives no intent of the game and its default is not prevented, on every ground; steering keys
// already held on a ride stay held ... The pages half is yours (the event tells keyIntent of the three; nothing
// is prevented for a key that gave no intent)").
//
// WHAT A PLAYER MEETS WHERE THIS CHECK FAILS. On the Title he presses Ctrl and Enter, or Alt and the down arrow
// (his browser's own commands, or a hand resting on Ctrl): the game takes the key as its own, a ride begins or
// the focus moves, and the browser is kept from its command. On a ride Ctrl and the Pause's key pause the ride.
//
// WHY A PAGE AND NO FILE OF VITEST: the listener is src/app/game.ts `onKeyDown`, which no test of Node loads (it
// is the page: a canvas, a window, the card). The keys' half is held under Node:
// tests/app/modifier-keys-are-the-browsers.test.ts (`keyIntent`, its word `held`); the figure's turn on the
// Loadout under Node: tests/app/plinth-turn-modifier.test.ts.
//
// WHAT IS HELD, in each reference window (the page by the clock, `?mode=live`, laid for the window as
// tests/app/press-throw-check.mjs lays it). A key is a `keydown` of the page's own making, handed to the window
// as the browser hands one, and its `keyup` after it; the page is read in the same task, so no picture and no
// step of the rules stands between the key and the reading.
//  ON THE TITLE:
//  1. a guard: the bare down arrow is the game's (its default is prevented), so the keys of this check reach
//     the listener;
//  2. with each of the three held, the down arrow and Enter are not the game's: no default is prevented and
//     the screen stands; and a key that repeats with one of the three held is not prevented either;
//  3. a guard: bare Enter after them is the game's still (prevented).
//  ON A RIDE (a new page, the ride begun by the pointer):
//  4. with each of the three held, Escape is not the game's: no default is prevented, the screen stands and
//     the ride is paused no more and no less than it was;
//  5. a guard: bare Escape after them is the game's (prevented, and the ride's Pause turns).
// NOT HELD HERE: a real chord of a real keyboard (the browser's own command then runs and may leave the page);
// the keys that steer (the ruling keeps a steering key held as it was; src/app/inputs/keyboard.ts `KeySteer`).
// The patience below is this check's own; no number of the game is typed.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const NAME = 'modifier-keys-page-check';
const arg = (name) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? null;
const wantWindow = arg('window');
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (wantWindow === null || name === wantWindow));
const site = await serveDist();
const { browser } = await launch();

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const RIDE = 'menu.title.ride';
/** The three, by the word a key's event says each with. */
const THREE = ['ctrlKey', 'metaKey', 'altKey'];
/** The check's own patience, no number of the game (as tests/app/press-throw-check.mjs). */
const RIDDEN_TICKS = 90;
const TITLE_MS = 30000;
const RIDE_MS = 90000;

/** In the page: a key handed to the window, read in the same task. */
const pressIn = ([code, held, repeat]) => {
  const g = window.game;
  // The screen is told by its id and its moment; what must STAND is its id, the ride and the ride's Pause: the
  // moment of a screen may follow the device used last (a key heard says the keys are in hand: the caps turn),
  // which is no intent of the game.
  const seen = () => { const on = g.screen(); const s = g.state(); return { screen: `${on.id}/${on.moment}`, id: on.id, riding: s !== null, paused: s === null ? null : s.run.pause !== null }; };
  const kept = (at) => JSON.stringify([at.id, at.riding, at.paused]);
  const before = seen();
  const down = new KeyboardEvent('keydown', { code, key: code, bubbles: true, cancelable: true, repeat: repeat === true, ...(held === null ? {} : { [held]: true }) });
  window.dispatchEvent(down);
  const after = seen();
  window.dispatchEvent(new KeyboardEvent('keyup', { code, key: code, bubbles: true, cancelable: true, ...(held === null ? {} : { [held]: true }) }));
  return { code, held, repeat: repeat === true, prevented: down.defaultPrevented, before, after, stands: kept(before) === kept(after) };
};

for (const [name, size] of windows) {
  const open = async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    const run = (fn, a) => page.evaluate(fn, a).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const until = (fn, ms, a = null) => page.waitForFunction(fn, a, { timeout: ms }).then(() => true, () => false);
    await page.goto(`${site.url}?mode=live`);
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
      return { family: now.family, whole: { family: whole.family, widthPx: whole.widthPx, heightPx: whole.heightPx } };
    }, name);
    const windowHeld = !laid.fault && laid.whole.widthPx === size.width && laid.whole.heightPx === size.height && laid.family === laid.whole.family;
    const title = await until((id) => window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE);
    return { context, page, faults, run, until, windowHeld, title };
  };
  const key = (p, code, held = null, repeat = false) => p.run(pressIn, [code, held, repeat]);
  const short = (r) => (r.fault ? { fault: r.fault } : { key: `${r.held === null ? '' : `${r.held}+`}${r.code}${r.repeat ? ' (repeat)' : ''}`, prevented: r.prevented, stands: r.stands, before: r.before.screen, after: r.after.screen });

  // ON THE TITLE.
  {
    const p = await open();
    const guard = await key(p, 'ArrowDown');
    say(p.windowHeld && p.title && guard.prevented === true,
      `${name}, the Title: 1. the bare down arrow is the game's (its default prevented): ${JSON.stringify({ windowHeld: p.windowHeld, title: p.title, ...short(guard) })}`);
    const held = [];
    for (const three of THREE) {
      held.push(await key(p, 'ArrowDown', three));
      held.push(await key(p, 'Enter', three));
      held.push(await key(p, 'ArrowDown', three, true));
    }
    const taken = held.filter((r) => r.fault || r.prevented !== false || r.stands !== true);
    say(taken.length === 0,
      `${name}, the Title: 2. with Ctrl, Cmd or Alt held the down arrow and Enter are not the game's: no default prevented, the screen stands (${held.length} keys; ${taken.length} taken): ${JSON.stringify(taken.map(short))}`);
    const enter = await key(p, 'Enter');
    say(enter.prevented === true && p.faults.length === 0,
      `${name}, the Title: 3. bare Enter after them is the game's still (prevented); page faults ${p.faults.length}: ${JSON.stringify(short(enter))}`);
    await p.context.close();
  }

  // ON A RIDE.
  {
    const p = await open();
    const spot = await p.run((id) => {
      const c = document.getElementById('stage');
      const r = c.getBoundingClientRect();
      const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
      return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
    }, RIDE);
    if (spot !== null && !spot.fault) await p.page.mouse.click(spot.x, spot.y);
    const riding = await p.until((ticks) => {
      const s = window.game.state();
      return s !== null && s.run.end === null && s.clock.tick !== 0 && (s.clock.tick >= ticks || s.run.pause !== null);
    }, RIDE_MS, RIDDEN_TICKS);
    const held = [];
    for (const three of THREE) held.push(await key(p, 'Escape', three));
    const taken = held.filter((r) => r.fault || r.prevented !== false || r.stands !== true || r.before.riding !== true);
    // The rules take a Pause at their next step, not in the key's own task: the ride is let go on for the
    // check's ticks and read again, so a Pause asked by one of the three would show.
    const from = await p.run(() => window.game.state()?.clock.tick ?? null);
    const rodeOn = typeof from === 'number' && await p.until(([from, ticks]) => { const s = window.game.state(); return s !== null && s.clock.tick >= from + ticks; }, RIDE_MS, [from, RIDDEN_TICKS]);
    const unpaused = await p.run(() => { const s = window.game.state(); return s !== null && s.run.pause === null && s.run.end === null; });
    say(p.windowHeld && riding && taken.length === 0 && rodeOn === true && unpaused === true,
      `${name}, a ride: 4. with Ctrl, Cmd or Alt held Escape is not the game's: no default prevented, the screen and the ride's Pause stand, also ${RIDDEN_TICKS} ticks on (${held.length} keys; ${taken.length} taken): ${JSON.stringify({ windowHeld: p.windowHeld, riding, rodeOn, unpaused, taken: taken.map(short) })}`);
    const bare = await key(p, 'Escape');
    const turned = await p.until(() => { const s = window.game.state(); return s !== null && s.run.pause !== null; }, RIDE_MS);
    say(bare.prevented === true && bare.before.riding === true && bare.before.paused === false && turned === true && p.faults.length === 0,
      `${name}, a ride: 5. bare Escape after them is the game's (prevented, and the ride's Pause turns at the rules' next step); page faults ${p.faults.length}: ${JSON.stringify({ ...short(bare), paused: [bare.before?.paused, turned] })}`);
    await p.context.close();
  }
}
await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
