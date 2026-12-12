// THE WHEEL COMES TO REST AFTER A SCREEN OPENS BEFORE IT SCROLLS, ON THE BUILT PAGE (the keeper's row O3168;
// game-plan/GAME-PLAN-settings.md l.318: "menu analog sticks and mouse wheels must return to neutral after a
// screen transition before scrolling"; the lead's working pick, fr7zy and sa101 (2) of Dec 11, 2026: "neutral
// is 0.15 s without a wheel event; a wheel that was at rest when the screen opened scrolls at once").
//
// WHAT THIS HOLDS THAT NO TEST UNDER NODE REACHES. The rule lives whole in src/app/inputs/lists.ts
// (`wheelReader`), held by floor reader 7's tests/app/wheel-rests-after-a-screen-opens.test.ts. That the PAGE
// asks the reader before it scrolls, and tells it every screen that opens, is src/app/game.ts (`onWheel`,
// `showScreen`), reached on a page alone: this check.
//
// THE ROAD: the built page as a player's (mode=live), the Title, then the Settings by the gear. The wheel is
// turned by wheel events given to the canvas inside the page. A wheel in a player's hand is stamped by the
// machine as it turns, and a page whose picture took long is handed the turns of that time together, each with
// its own stamp. The check's wheel does the same: it gives the turns of the time since the last
// one, an eighth of the rest apart, each stamped with its own time (the event's `timeStamp`, the page's clock,
// performance.now), so the wheel keeps turning by the clock however slow the machine draws. The turns are
// given between the pictures (a timer), as a browser hands a wheel's turns to a page before its next picture.
//
// THE PROOF HOLDS WHEN:
//   1. the page has the doors read here (`controls`, `lists`, `pressControl`, `screen`);
//   2. THE CONTROL, AT REST: the Settings opened with no turn before them, the first turn over a list that
//      moves scrolls it (the check is not blind: the list moves under this wheel);
//   3. TURNING THROUGH THE OPENING: with a turn given in the task of the press that opens the Settings and
//      the wheel turning on, an eighth of the rest apart by its stamps, the list never moves, for four rests
//      and more by the page's clock after the list first stood (and some turn was given over it);
//   4. AFTER THE REST: two rests with no turn, and the next turn scrolls the list;
//   5. the page threw nothing.
// NOT HELD HERE: a wheel turned by a hand; the three touched windows (a mouse is the wide window's); a screen
// other than the Settings; the driven page, which keeps no rest (src/app/game.ts `wheelRest`).
// No number of the game is typed: the rest is read by its name from src/app/inputs/lists.ts; the parts of it
// played here (two, four) and the notch are the check's own.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit.
const PATIENCE_MS = 240000;
/** A notch of the wheel, in px of the page (the check's own). */
const NOTCH_PX = 24;
/** The rests the wheel is turned through after the list stands, and the rests it is left still (the check's own sizes). */
const THROUGH_RESTS = 4;
const STILL_RESTS = 2;
const WINDOWS = ['wide'];
const GEAR = 'settings';
const TAB = 'menu.settings.group_';
const BACK = 'back';
const MS_IN_S = 1000;

const rest = /export const WHEEL_REST_S = ([0-9.]+);/.exec(readFileSync(new URL('../../src/app/inputs/lists.ts', import.meta.url), 'utf8'));
if (rest === null) throw new Error('src/app/inputs/lists.ts names no WHEEL_REST_S.');
const REST_MS = Number(rest[1]) * MS_IN_S;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? WINDOWS : [arg('window')];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`wheel-rest: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`wheel-rest: drawing with ${drawing}; the rest read from lists.ts is ${REST_MS} ms`);

try {
  for (const name of windows) {
    const win = config().windows[name];
    if (typeof win !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
    const context = await browser.newContext(trueWindow(name).context);
    const page = await context.newPage();
    const thrown = [];
    page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
    await page.goto(`${site.url}?mode=live&window=${name}`);
    await page.evaluate(async () => { await window.showcase.ready; });

    const doors = await page.evaluate(() => ['controls', 'lists', 'pressControl', 'screen'].filter((door) => typeof window.game[door] !== 'function'));
    say(doors.length === 0, `${name}: the page has its doors${doors.length ? ` (missing: ${doors.join(', ')})` : ''}`);
    if (doors.length > 0) { await context.close(); continue; }

    // The page's own hands, laid in it once: a turn of the wheel over a place of the canvas, the list that moves, a picture.
    await page.evaluate(({ notch, tab }) => {
      const canvas = document.querySelector('canvas');
      const picture = () => new Promise((next) => requestAnimationFrame(next));
      /** The list that moves up and down and has somewhere to go, if one stands. */
      const list = () => window.game.lists().find((l) => l.axis !== 'x' && l.over > 0) ?? null;
      /** A turn of the wheel over the list's middle, or the canvas's where no list stands, stamped `stamp` (now, where none is given). */
      const turn = (stamp) => {
        const r = canvas.getBoundingClientRect();
        const l = list();
        const at = l === null ? { x: canvas.width / 2, y: canvas.height / 2 } : { x: l.x + l.width / 2, y: l.y + l.height / 2 };
        const event = new WheelEvent('wheel', { deltaY: notch, clientX: r.x + (at.x * r.width) / canvas.width, clientY: r.y + (at.y * r.height) / canvas.height, bubbles: true, cancelable: true });
        if (stamp !== undefined) Object.defineProperty(event, 'timeStamp', { value: stamp });
        canvas.dispatchEvent(event);
        return l !== null;
      };
      /**
       * A wheel that keeps turning from the stamp `from`, a turn each `gap` ms by its stamps, given to the page
       * between its pictures as the machine hands a wheel's turns over (a timer of the check: the turns of the
       * time gone by, each with its own stamp). `over()`: how many turns were given over a list so far; `stop()`.
       */
      const turning = (from, gap) => {
        let last = from, over = 0;
        const give = () => { for (let stamp = last + gap; stamp <= performance.now(); stamp += gap) { if (turn(stamp)) over += 1; last = stamp; } };
        const timer = setInterval(give, 1);
        return { over: () => over, stop: () => { clearInterval(timer); } };
      };
      /** The tabs of the Settings not yet pressed by `nextTab`. */
      let pressed = 0;
      const nextTab = () => {
        const tabs = window.game.controls().filter((c) => c.id.startsWith(tab)).map((c) => c.id);
        if (pressed >= tabs.length) return false;
        window.game.pressControl(tabs[pressed]);
        pressed += 1;
        return true;
      };
      window.wheelCheck = { picture, list, turn, turning, nextTab, fresh: () => { pressed = 0; } };
    }, { notch: NOTCH_PX, tab: TAB });

    const settings = () => page.waitForFunction((tab) => window.game.screen().id === 'settings' && window.game.controls().some((c) => c.id.startsWith(tab)), TAB, { timeout: PATIENCE_MS }).then(() => true, () => false);
    /** A group whose list moves, found by the tabs, with no turn of the wheel: its tab's place among the tabs, or -1. */
    const groupThatMoves = () => page.evaluate(async (limit) => {
      const w = window.wheelCheck;
      w.fresh();
      const began = performance.now();
      for (let tab = -1; performance.now() - began < limit; ) {
        for (let i = 0; i < 30 && w.list() === null; i += 1) await w.picture();
        if (w.list() !== null) return tab;
        if (!w.nextTab()) return -2;
        tab += 1;
      }
      return -2;
    }, PATIENCE_MS);

    // 2. THE CONTROL, AT REST: the Settings opened with no turn before them.
    await page.evaluate((gear) => { window.game.pressControl(gear); }, GEAR);
    const stood = await settings();
    const found = stood ? await groupThatMoves() : -2;
    const atRest = found === -2 ? null : await page.evaluate(async () => {
      const w = window.wheelCheck;
      const before = w.list().at;
      w.turn();
      for (let i = 0; i < 4; i += 1) await w.picture();
      return { before, after: w.list()?.at ?? null };
    });
    say(stood && atRest !== null && atRest.after !== null && atRest.after > atRest.before,
      `${name}: THE CONTROL, AT REST: the Settings opened with no turn before them and the first turn over a list that moves scrolled it (${atRest === null ? `no list that moves was found by the tabs; the Settings ${stood ? 'stood' : 'did not stand'}` : `from ${atRest.before} to ${atRest.after}`})`);
    if (atRest === null) { await context.close(); continue; }

    // Back to the Title, the wheel still for two rests and more.
    await page.evaluate((back) => { window.game.pressControl(back); }, BACK);
    const left = await page.waitForFunction(() => window.game.screen().id !== 'settings', undefined, { timeout: PATIENCE_MS }).then(() => true, () => false);
    await page.evaluate(async (ms) => { const began = performance.now(); while (performance.now() - began < ms) await window.wheelCheck.picture(); }, STILL_RESTS * REST_MS);

    // 3. TURNING THROUGH THE OPENING, and 4. AFTER THE REST.
    const through = !left ? null : await page.evaluate(async ({ gear, restMs, throughMs, stillMs, limit }) => {
      const w = window.wheelCheck;
      w.fresh();
      const began = performance.now();
      // A turn, and the press that opens the Settings, in one task.
      const gap = restMs / 8;
      const wheel = performance.now();
      w.turn(wheel);
      window.game.pressControl(gear);
      const hand = w.turning(wheel, gap);
      let first = null, since = 0, overAtFirst = 0, moved = 0, waited = 0;
      while (performance.now() - began < limit) {
        await w.picture();
        const now = performance.now();
        const l = w.list();
        if (l !== null) {
          if (first === null) { first = l.at; since = now; overAtFirst = hand.over(); }
          else if (l.at !== first) moved += 1;
        } else if (window.game.screen().id === 'settings' && first === null) {
          // No list that moves in the group shown: the next tab, the wheel still turning (a tab is no opening).
          waited += 1;
          if (waited % 30 === 0 && !w.nextTab()) break;
        }
        if (first !== null && now - since >= throughMs) break;
      }
      hand.stop();
      const turnsOver = hand.over() - overAtFirst;
      if (first === null) return null;
      const held = { first, at: w.list()?.at ?? null, turnsOver, moved, gap, spanMs: performance.now() - since };
      const still = performance.now();
      while (performance.now() - still < stillMs) await w.picture();
      const before = w.list()?.at ?? null;
      w.turn();
      for (let i = 0; i < 4; i += 1) await w.picture();
      return { ...held, restMs, before, after: w.list()?.at ?? null };
    }, { gear: GEAR, restMs: REST_MS, throughMs: THROUGH_RESTS * REST_MS, stillMs: STILL_RESTS * REST_MS, limit: PATIENCE_MS });
    say(through !== null && through.turnsOver > 0 && through.moved === 0 && through.at === through.first,
      `${name}: TURNING THROUGH THE OPENING: a turn in the task of the press that opened the Settings and the wheel turning on, a turn each ${through === null ? '?' : through.gap} ms by its stamps: the list never moved${through === null ? ' (NOT REACHED: no list that moves stood)' : ` (${through.turnsOver} turns over it in ${Math.round(through.spanMs)} ms, ${THROUGH_RESTS} rests asked; it stood at ${through.first} and stands at ${through.at}; pictures at which it stood elsewhere: ${through.moved})`}`);
    say(through !== null && through.before !== null && through.after !== null && through.after > through.before,
      `${name}: AFTER THE REST: ${STILL_RESTS} rests with no turn, and the next turn scrolled the list${through === null ? ' (NOT REACHED)' : ` (from ${through.before} to ${through.after})`}`);
    say(thrown.length === 0, `${name}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`wheel-rest: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
