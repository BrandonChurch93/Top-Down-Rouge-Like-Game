// node tests/app/text-size-row-page-check.mjs [--window=<name>]
// THE TEXT SIZE ROW STAYS IN ITS LIST'S SIGHT WHEN ITS OWN ARROW IS PRESSED, ON THE BUILT PAGE (the keeper's row
// O65, the Settings' NOT DONE of the app's builder: "the Text size row at 125 % and 150 % stands out of the
// list's sight on the wide window").
//
// THE PLAN'S LINES:
//   game-plan/GAME-PLAN-settings.md l.18: "Every setting takes effect immediately without restart".
//   game-plan/GAME-PLAN-settings.md l.40, the Text size (`text_size_pct`): "Scales live UI body and card text
//     while preserving 48 x 48 pt touch targets and screen reflow".
//   game-plan/GAME-PLAN-settings.md l.272: "Every screen ... is operable by touch alone, keyboard alone, mouse
//     alone".
//   game-plan/GAME-PLAN-settings.md l.297, the Settings: "tap a stepper's arrow".
//
// WHY A CHECK OF THE PAGE AND NO TEST UNDER NODE: the row can be reached today (tests/app/settings-rows.test.ts:
// its list moves so far, and the keys' focus brings it whole at each size in each window), so the row as it was
// written is overtaken. What stands is what the PAGE does after the press: the screen is laid again from the
// file of the larger size, the rows above grow, and the list is left where it stood (src/app/game.ts: a list's
// place is put back to its top only when the screen or its moment changes; the keys' focus is followed once, as
// it comes to a control). Where a list stands is the page's own (`scrollAt`), and no word under Node holds it:
// a test under Node would be green by a word the page need not call.
//
// THE ROAD: the built page by its own clock (mode=live, a fresh save), in the window as its device opens it
// (tests/app/true-window.mjs). The Settings are opened from the Title and the group that holds the Text size
// is shown (the door's own press of a control, as the other checks of this folder open a screen). Then the
// MOUSE alone: the wheel over that group's list, a notch at a time, from the list's top to its end. At every
// place of the list at which the row's `more` arrow takes a press, the arrow is clicked where it stands; the
// page is read; where the arrow still takes a press it is clicked again; and the size is put back by the door
// (`setTextSize`), so the next place begins from the first size.
//
// THE PROOF HOLDS WHEN:
//   1. the page has the doors read here (`controls`, `lists`, `setTextSize`) and the Settings show the row;
//   2. REACHED: the wheel brings the row's `more` arrow to where it takes a press, at some place of its list;
//   3. STEPPED: every click on the arrow steps the size the store holds to a larger one;
//   4. STAYS, THE FIRST STEP: at every place the arrow was clicked from, after the click both arrows of the row
//      take a press (they stand in the list's sight), the size no longer the first;
//   5. STAYS, THE NEXT STEP: at every place a second click was made from, after it the row's `less` arrow takes
//      a press (the `more` arrow is spent at the last size and takes none);
//   6. the page threw nothing.
// SAID AND HELD BY NO LINE: whether the arrow clicked still stands under the pointer after the click (so that a
// second click without a move of the mouse steps again), and how far the row went.
//
// PICKS of this check (its own, no number of the game):
//   PICK (the row names "the wide window"; the plan's l.272, "mouse alone"): the mouse on the wide window is
//     the road held. The keys' and the pad's road is not held here: no door of the page tells where their focus
//     stands. The fingers' road on the three touched windows is not held here.
//   PICK (the plan names no rule for where a list stands after a press that lays its rows anew): what is held
//     is the least a player needs, that the row he pressed still takes a press in sight. Whether the list moves
//     the least that shows the row whole, or keeps the arrow under the pointer, is the cure's builder's.
//   The notch of the wheel and the bounds below are the check's own.
// THE VIEW: no ride is opened here (the Title and the Settings alone), so the field's first view
// (`field_zoom_start`) is read by nothing of this check and it holds the same at each.
// No number of the game is typed: the sizes are read from the store before and after each click, the boxes from
// the page's doors.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit.
const PATIENCE_MS = 240000;
/** A notch of the wheel, in px of the page (the check's own: under the height of a row, so that no place at which the row shows is stepped over). */
const NOTCH_PX = 24;
/** The most notches walked down a list, and the most pictures waited for a list to come to rest (the check's own bounds). */
const NOTCHES = 400;
const RESTS = 120;
/** How many places a red line shows of all it found. */
const SHOWN = 4;
const WINDOWS = ['wide'];
/** The gear of the Title, and the beginning of a group's tab (src/ui/layouts/settings). */
const GEAR = 'settings';
const TAB = 'menu.settings.group_';
/** The two arrows of the Text size's stepper (src/ui/binders/settings.ts `lessControl`, `moreControl`; the setting's name is the plan's, GAME-PLAN-settings.md l.40). */
const LESS = 'setting:text_size_pct:less';
const MORE = 'setting:text_size_pct:more';
const HALF = 2;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? WINDOWS : [arg('window')];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`text-size-row: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`text-size-row: NOTE  ${text}`);
console.log(`text-size-row: drawing with ${drawing}`);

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

    const doors = await page.evaluate(() => ['controls', 'lists', 'setTextSize', 'pressControl'].filter((door) => typeof window.game[door] !== 'function'));
    const control = (id) => page.evaluate((id) => { const c = window.game.controls().find((k) => k.id === id); return c === undefined ? null : { x: c.x, y: c.y, width: c.width, height: c.height, enabled: c.enabled }; }, id);
    const size = () => page.evaluate(() => window.game.core.store.textSizePct());
    const pictures = (count) => page.evaluate(async (count) => { for (let i = 0; i < count; i += 1) await new Promise((next) => requestAnimationFrame(next)); }, count);

    // The Settings, and the group that holds the Text size.
    await page.evaluate((gear) => { window.game.pressControl(gear); }, GEAR);
    // The screen stands when its layout has come and its tabs are laid.
    await page.waitForFunction((tab) => window.game.screen().id === 'settings' && window.game.controls().some((c) => c.id.startsWith(tab)), TAB, { timeout: PATIENCE_MS }).catch(() => undefined);
    const tabs = await page.evaluate((tab) => window.game.controls().filter((c) => c.id.startsWith(tab)).map((c) => c.id), TAB);
    let shown = false;
    for (const tab of tabs) {
      await page.evaluate((tab) => { window.game.pressControl(tab); }, tab);
      // The group stands when its own rows are laid: a control of the Settings that is no tab.
      await page.waitForFunction((tab) => window.game.controls().some((c) => c.id.startsWith('setting:') && !c.id.startsWith(tab)), TAB, { timeout: PATIENCE_MS }).catch(() => undefined);
      await pictures(HALF);
      if ((await control(MORE)) !== null) { shown = true; break; }
    }
    say(doors.length === 0 && shown, `${name}: the page has its doors${doors.length ? ` (missing: ${doors.join(', ')})` : ''} and a group of the Settings shows the Text size row (${tabs.length} tabs)`);
    if (doors.length > 0 || !shown) { await context.close(); continue; }

    // The list the row lies in: the one that moves up and down whose box holds the arrow's column.
    const first = await size();
    const arrow = await control(MORE);
    const listOf = () => page.evaluate((x) => { const l = window.game.lists().find((l) => l.axis === 'y' && x >= l.x && x < l.x + l.width); return l === undefined ? null : { name: l.name, x: l.x, y: l.y, width: l.width, height: l.height, at: l.at, over: l.over }; }, arrow.x + arrow.width / HALF);
    const canvas = await page.evaluate(() => { const c = document.querySelector('canvas'); const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height }; });
    /** A place of the canvas, in its own dots, as a place of the page. */
    const onPage = (p) => ({ x: canvas.x + (p.x * canvas.width) / canvas.dotsWide, y: canvas.y + (p.y * canvas.height) / canvas.dotsHigh });
    const middle = (r) => ({ x: r.x + r.width / HALF, y: r.y + r.height / HALF });
    /** The list at rest: read until two pictures running tell the same place. */
    const rested = async () => {
      let was = await listOf();
      for (let i = 0; i < RESTS; i += 1) {
        await pictures(HALF);
        const now = await listOf();
        if (now === null || was === null || now.at === was.at) return now;
        was = now;
      }
      return was;
    };

    const places = [];
    let pointer = null;
    let reached = 0;
    let list = await rested();
    if (list === null) { say(false, `${name}: no list that moves up and down holds the Text size row's arrow`); await context.close(); continue; }
    for (let notch = 0; notch < NOTCHES; notch += 1) {
      const here = await control(MORE);
      if (here !== null && here.enabled) {
        reached += 1;
        const from = { at: list.at, over: list.over };
        pointer = onPage(middle(here));
        await page.mouse.click(pointer.x, pointer.y);
        const stepped = await page.waitForFunction((was) => window.game.core.store.textSizePct() !== was, first, { timeout: PATIENCE_MS }).then(() => true, () => false);
        await pictures(HALF);
        const one = { size: await size(), less: await control(LESS), more: await control(MORE), list: await rested() };
        const under = (c) => c !== null && c.enabled && here.x + here.width / HALF >= c.x && here.x + here.width / HALF < c.x + c.width && here.y + here.height / HALF >= c.y && here.y + here.height / HALF < c.y + c.height;
        const place = { from, stepped, one, pointerOn: under(one.more), two: null };
        if (one.more !== null && one.more.enabled) {
          const again = onPage(middle(one.more));
          await page.mouse.click(again.x, again.y);
          const more = await page.waitForFunction((was) => window.game.core.store.textSizePct() !== was, one.size, { timeout: PATIENCE_MS }).then(() => true, () => false);
          await pictures(HALF);
          place.two = { stepped: more, size: await size(), less: await control(LESS), list: await rested() };
        }
        places.push(place);
        // The first size again, by the door: the next place begins as this one did.
        await page.evaluate((pct) => { window.game.setTextSize(pct); }, first);
        await page.waitForFunction((pct) => window.game.core.store.textSizePct() === pct, first, { timeout: PATIENCE_MS });
        list = await rested();
      }
      // A notch on, with the pointer over the list; the list's end is where a notch moves it no further.
      const over = onPage({ x: list.x + list.width / HALF, y: list.y + list.height / HALF });
      await page.mouse.move(over.x, over.y);
      const before = list.at;
      await page.mouse.wheel(0, NOTCH_PX);
      list = await rested();
      if (list === null || list.at === before) break;
    }

    const told = (c) => (c === null ? 'gone' : `${c.enabled ? 'takes a press' : 'takes none'} at y ${c.y} to ${c.y + c.height}`);
    const listTold = (l) => (l === null ? 'no list' : `the list ${l.y} to ${l.y + l.height}, at ${l.at} of ${l.over}`);
    say(reached > 0, `${name}: REACHED: the wheel brought the row's arrow to where it takes a press at ${reached} places of its list (the list's end ${list === null ? 'unread' : `${list.at} of ${list.over}`}; the first size ${first})`);
    const unstepped = places.filter((p) => !p.stepped || !(p.one.size > first) || (p.two !== null && (!p.two.stepped || !(p.two.size > p.one.size))));
    say(reached > 0 && unstepped.length === 0, `${name}: STEPPED: every click on the arrow stepped the size to a larger one (${places.length} places, ${places.filter((p) => p.two !== null).length} with a second click)${unstepped.length ? `; ${unstepped.length} did not` : ''}`);
    const lostOne = places.filter((p) => !(p.one.less !== null && p.one.less.enabled && p.one.more !== null && p.one.more.enabled));
    say(reached > 0 && lostOne.length === 0,
      `${name}: STAYS, THE FIRST STEP: after the click both arrows of the row take a press at ${places.length - lostOne.length} of ${places.length} places${lostOne.length ? `; the row left its list's sight at ${lostOne.length}: ${lostOne.slice(0, SHOWN).map((p) => `clicked with the list at ${p.from.at} of ${p.from.over}, size ${p.one.size}: less ${told(p.one.less)}, more ${told(p.one.more)}, ${listTold(p.one.list)}`).join(' | ')}` : ''}`);
    const second = places.filter((p) => p.two !== null);
    const lostTwo = second.filter((p) => !(p.two.less !== null && p.two.less.enabled));
    say(reached > 0 && lostTwo.length === 0,
      `${name}: STAYS, THE NEXT STEP: after a second click the row's less arrow takes a press at ${second.length - lostTwo.length} of ${second.length} places a second click was made from${lostTwo.length ? `; the row left its list's sight at ${lostTwo.length}: ${lostTwo.slice(0, SHOWN).map((p) => `first clicked with the list at ${p.from.at} of ${p.from.over}, size ${p.two.size}: less ${told(p.two.less)}, ${listTold(p.two.list)}`).join(' | ')}` : ''}`);
    note(`${name}: after the first click the arrow clicked still stood under the pointer at ${places.filter((p) => p.pointerOn).length} of ${places.length} places (held by no line)`);
    note(`${name}: the places clicked from, the list's place then and after the first click: ${places.map((p) => `${p.from.at}>${p.one.list === null ? '?' : p.one.list.at}`).join(' ')}`);
    say(thrown.length === 0, `${name}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`text-size-row: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
