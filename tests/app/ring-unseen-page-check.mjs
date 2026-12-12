// NO RING OF THE FOCUS IS DRAWN ROUND A CONTROL ITS LIST HIDES, ON THE BUILT PAGE (the capture builder's finding
// of Dec 12, 2026, 4:25 PM MT: the focus on a land of the World Map that lay outside the map's window, and the
// ring's gold drawn over the panel beside the map).
//
// WHAT THIS HOLDS THAT NO TEST UNDER NODE REACHES. The word is src/app/focus-ring.ts `ringOn`, held by
// tests/app/ring-not-on-unseen.test.ts. That the PAGE draws by that word is src/app/game.ts (`showScreen`),
// reached on a page alone: this check, by the page's door `ring` (the ring given to the painter at the last
// picture).
//
// THE ROAD, a player's (mode=live): the Title, the Settings by the gear, the first group whose list of rows is
// longer than its window, then the keyboard alone: an arrow until the focus stands on a row of that list. Then
// the list is moved with no press of a pointer, two ways:
//   BY A KEY, in every window: the plan's page key (game-plan/GAME-PLAN-settings.md l.265, "Turn plinth right /
//     Page down", `]`), pressed until the row in focus is out of sight or the list is at its foot;
//   BY THE WHEEL, in the computer's window (a mouse is its own): wheel events given to the canvas over the list,
//     after the wheel's rest, until the row in focus is out of sight or the list is at its foot.
//
// THE PROOF HOLDS WHEN, for each way that put the row out of sight:
//   1. the page has the doors read here;
//   2. THE BED: the focus stands on a row of the list, in sight, and the page gave the painter a ring;
//   3. OUT OF SIGHT: the focus still names that row, the row is out of sight (`placed().unseen`), and the page
//      gave the painter NO ring;
//   4. BACK: an arrow, and the page gives a ring again, round a control that is in sight;
//   5. the page threw nothing.
// A way that could not put the row out of sight in a window (the page was shorter than half a row) is said as
// NOT REACHED and counts as no failure; a window in which NEITHER way reached it fails: the check held nothing.
// NOT HELD HERE: a wheel turned by a hand; a screen other than the Settings; the World Map of the finding itself
// (its map moves by its file's own word and no key pages it).
// No number of the game is typed: the rest is read by its name from src/app/inputs/lists.ts; the notch and the
// far limits are the check's own.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit.
const PATIENCE_MS = 240000;
/** A notch of the wheel, in px of the page (the check's own). */
const NOTCH_PX = 24;
/** The rests the wheel is left still before it is turned (the check's own size). */
const STILL_RESTS = 2;
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
/** The window with a mouse. */
const MOUSE = 'wide';
const GEAR = 'settings';
const TAB = 'menu.settings.group_';
const ARROW = 'ArrowDown';
const PAGE_KEY = 'BracketRight';
const MS_IN_S = 1000;
const DOORS = ['controls', 'lists', 'pressControl', 'screen', 'focus', 'placed', 'ring'];

const rest = /export const WHEEL_REST_S = ([0-9.]+);/.exec(readFileSync(new URL('../../src/app/inputs/lists.ts', import.meta.url), 'utf8'));
if (rest === null) throw new Error('src/app/inputs/lists.ts names no WHEEL_REST_S.');
const REST_MS = Number(rest[1]) * MS_IN_S;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? WINDOWS : [arg('window')];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`ring-unseen: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`ring-unseen: drawing with ${drawing}; the rest read from lists.ts is ${REST_MS} ms`);

try {
  for (const name of windows) {
    const win = config().windows[name];
    if (typeof win !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
    const ways = name === MOUSE ? ['key', 'wheel'] : ['key'];
    let reached = 0;
    for (const way of ways) {
      const tag = `${name}, by the ${way}`;
      const context = await browser.newContext(trueWindow(name).context);
      const page = await context.newPage();
      const thrown = [];
      page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
      await page.goto(`${site.url}?mode=live&window=${name}`);
      await page.evaluate(async () => { await window.showcase.ready; });

      const doors = await page.evaluate((asked) => asked.filter((door) => typeof window.game[door] !== 'function'), DOORS);
      say(doors.length === 0, `${tag}: the page has its doors${doors.length ? ` (missing: ${doors.join(', ')})` : ''}`);
      if (doors.length > 0) { await context.close(); continue; }

      /** What stands, two pictures on: the focus, its row as placed, the ring given to the painter, the list that moves. */
      const read = () => page.evaluate(async () => {
        for (let i = 0; i < 2; i += 1) await new Promise((next) => requestAnimationFrame(next));
        const g = window.game;
        const focus = g.focus();
        const list = g.lists().find((l) => l.axis !== 'x' && l.over > 0) ?? null;
        return { screen: g.screen().id, moment: g.screen().moment ?? null, focus, placed: focus === null ? null : g.placed(focus), ring: g.ring(), list: list === null ? null : { name: list.name, at: list.at, over: list.over } };
      });

      // The Settings by the gear, and the first group whose list of rows is longer than its window.
      await page.evaluate((gear) => { window.game.pressControl(gear); }, GEAR);
      const stood = await page.waitForFunction((tab) => window.game.screen().id === 'settings' && window.game.controls().some((c) => c.id.startsWith(tab)), TAB, { timeout: PATIENCE_MS }).then(() => true, () => false);
      const tabs = stood ? await page.evaluate((tab) => window.game.controls().filter((c) => c.id.startsWith(tab)).map((c) => c.id), TAB) : [];
      let at = await read();
      for (let i = 0; i < tabs.length && at.list === null; i += 1) {
        await page.evaluate((id) => { window.game.pressControl(id); }, tabs[i]);
        at = await read();
      }
      // The keyboard alone from here: an arrow until the focus stands on a row of the list. No more presses than the screen has controls.
      const most = await page.evaluate(() => window.game.controls().length);
      const onRow = (r) => r.list !== null && r.placed !== null && r.placed.list === r.list.name;
      for (let n = 0; at.list !== null && n < most && !onRow(at); n += 1) { await page.keyboard.press(ARROW); at = await read(); }
      const bed = at;
      say(stood && onRow(bed) && !bed.placed.unseen && bed.ring !== null,
        `${tag}: THE BED: the focus stands on a row of a list longer than its window, in sight, and the page gave the painter a ring: ${JSON.stringify(bed).slice(0, 420)}`);
      if (!(stood && onRow(bed) && !bed.placed.unseen)) { await context.close(); continue; }

      // The list is moved with no press of a pointer, until the row in focus is out of sight or the list is at its foot.
      const hidden = (r) => r.placed !== null && r.placed.unseen;
      let moves = 0;
      if (way === 'key') {
        for (let before = -1; !hidden(at) && at.list !== null && at.list.at !== before && at.focus === bed.focus; moves += 1) {
          before = at.list.at;
          await page.keyboard.press(PAGE_KEY);
          at = await read();
        }
      } else {
        // The wheel at rest first (game-plan/GAME-PLAN-settings.md l.318), then a notch a picture.
        await page.evaluate(async (ms) => { const began = performance.now(); while (performance.now() - began < ms) await new Promise((next) => requestAnimationFrame(next)); }, STILL_RESTS * REST_MS);
        for (let before = -1; !hidden(at) && at.list !== null && at.list.at !== before && at.focus === bed.focus; moves += 1) {
          before = at.list.at;
          await page.evaluate((notch) => {
            const canvas = document.querySelector('canvas');
            const r = canvas.getBoundingClientRect();
            const l = window.game.lists().find((b) => b.axis !== 'x' && b.over > 0);
            const p = { x: l.x + l.width / 2, y: l.y + l.height / 2 };
            canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: notch, clientX: r.x + (p.x * r.width) / canvas.width, clientY: r.y + (p.y * r.height) / canvas.height, bubbles: true, cancelable: true }));
          }, NOTCH_PX);
          at = await read();
        }
      }
      if (!hidden(at)) {
        console.log(`ring-unseen: NOT REACHED  ${tag}: ${moves} move(s) of the list did not put the row in focus out of sight: ${JSON.stringify(at).slice(0, 420)}`);
        say(thrown.length === 0, `${tag}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
        await context.close();
        continue;
      }
      reached += 1;
      say(at.focus === bed.focus && at.ring === null,
        `${tag}: OUT OF SIGHT: after ${moves} move(s) of the list the focus still names ${bed.focus}, the row is out of sight, and the page gave the painter no ring: ${JSON.stringify(at).slice(0, 420)}`);

      // BACK: an arrow, and a ring again round a control in sight.
      await page.keyboard.press(ARROW);
      const back = await read();
      say(back.focus !== null && back.placed !== null && !back.placed.unseen && back.ring !== null,
        `${tag}: BACK: an arrow, and the page gives a ring again, round a control in sight: ${JSON.stringify(back).slice(0, 420)}`);
      say(thrown.length === 0, `${tag}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
      await context.close();
    }
    say(reached > 0, `${name}: a way put the row in focus out of sight (${reached} of ${ways.length}): the check held something in this window`);
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`ring-unseen: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
