// node tests/app/press-after-page-page-check.mjs [--window=<name>]
//
// NO PRESS CHANGES A THING THE PLAYER CANNOT SEE, ON THE BUILT PAGE, ON THE ROAD OF O3238 (the lead's term on
// O3110, Dec 12, 2026, 4:09 PM MT: "while the focus stands outside the window, an arrow or a press of confirm
// first turns the list to the focus and changes nothing by that press"; his sa130 (2) of 5:21 PM MT: "so that my
// term holds on every screen and not on the Codex alone"; his sa132 (3): "a press that follows a page first
// turns the list to the focus and changes nothing by that press").
//
// WHAT A PLAYER MEETS WHERE THIS FAILS (MEASURED Dec 12, 2026, 5:50 PM MT on the page built from 7c4fdcd5, the
// computer's window, the Settings' Display rows): with the keys he stands on "Show mount health bar", presses
// the plan's page key, and the row leaves the window; ONE Confirm then turns the list back AND switches the row
// off, a change he did not see himself make.
//
// WHAT THIS HOLDS THAT NO TEST UNDER NODE REACHES. The word is src/app/inputs/intents.ts `shownFirst` (floor
// reader 4's, held by tests/app/codex-page-unseen-focus.test.ts). That the PAGE asks it after a page of THIS
// road (src/app/inputs/lists.ts `pagedAt`, every screen with no plinth) is src/app/game.ts (`intent`), reached
// on a page alone: this check.
//
// THE ROAD, a player's (mode=live): the Title, the Settings by the gear; EACH GROUP whose list of rows is longer
// than its window, on a page of its own; then the keyboard alone: an arrow until the focus stands on a row of
// that list; the plan's page key (game-plan/GAME-PLAN-settings.md l.265, "Turn plinth right / Page down")
// until that row is out of sight or the list is at its foot.
//
// THE PROOF HOLDS WHEN, for each group the page key put the row out of sight in, and for each of the two presses
// the term names (an arrow; Confirm), each on a page of its own:
//   1. the page has the doors read here;
//   2. THE BED: the focus stands on a row of the list, in sight;
//   3. THE PRESS AFTER THE PAGE: the focus names the same row still, the row is in sight again, and nothing of
//      the screen is changed (the screen, its moment, the value of every setting it shows);
//   4. the page threw nothing.
// And in each window: a group was reached (the check held something), and THE PRESS IS NOT DEAD: once at least
// the same press again, the row now in sight, moved the focus or changed the screen or a value (said for each
// press as a note, since a row may be a slider that a Confirm does not move).
// A group the page key could not put the row out of sight in is said as NOT REACHED and is no failure.
// NOT HELD HERE: a controller (under Node, the word's own test); a key a row holds; a list moved by the wheel
// or a finger (the word's pick: after a page alone; LEAD-RULINGS.md LR363, "a wheel or a drag after it moves
// the list freely"); a screen other than the Settings; the Codex (floor reader 4's own road and tests).
// No number of the game is typed: the far limits are the check's own.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit.
const PATIENCE_MS = 240000;
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
const GEAR = 'settings';
const SETTINGS = 'settings';
const TAB = 'menu.settings.group_';
const ROW = 'setting:';
const ARROW = 'ArrowDown';
const PAGE_KEY = 'BracketRight';
/** The presses the term names: an arrow, and Confirm. */
const PRESSES = [{ name: 'an arrow', code: ARROW }, { name: 'Confirm', code: 'Enter' }];
const DOORS = ['controls', 'lists', 'pressControl', 'screen', 'focus', 'placed', 'ring'];

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? WINDOWS : [arg('window')];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`press-after-page: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`press-after-page: drawing with ${drawing}`);

/** A page of the built game at the Settings, by the gear; its doors missing, or the tabs of its groups. */
async function settingsPage(name, thrown) {
  const context = await browser.newContext(trueWindow(name).context);
  const page = await context.newPage();
  page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
  await page.goto(`${site.url}?mode=live&window=${name}`);
  await page.evaluate(async () => { await window.showcase.ready; });
  const missing = await page.evaluate((asked) => asked.filter((door) => typeof window.game[door] !== 'function'), DOORS);
  if (missing.length > 0) return { context, page, missing, tabs: [] };
  await page.evaluate((gear) => { window.game.pressControl(gear); }, GEAR);
  const stood = await page.waitForFunction(({ id, tab }) => window.game.screen().id === id && window.game.controls().some((c) => c.id.startsWith(tab)), { id: SETTINGS, tab: TAB }, { timeout: PATIENCE_MS }).then(() => true, () => false);
  const tabs = stood ? await page.evaluate((tab) => window.game.controls().filter((c) => c.id.startsWith(tab)).map((c) => c.id), TAB) : [];
  return { context, page, missing, tabs };
}

/** What stands, two pictures on: the focus, its row as placed, the ring, the list that moves, and all a press could change. */
const readOn = (page) => page.evaluate(async (row) => {
  for (let i = 0; i < 2; i += 1) await new Promise((next) => requestAnimationFrame(next));
  const g = window.game;
  const focus = g.focus();
  const list = g.lists().find((l) => l.axis !== 'x' && l.over > 0) ?? null;
  const values = {};
  for (const c of g.controls()) {
    if (!c.id.startsWith(row)) continue;
    // A row's two ends (`setting:<name>:less`, `:more`) name one setting.
    const name = c.id.slice(row.length).split(':')[0];
    try { values[name] = JSON.stringify(g.core.store.setting(name)); } catch (e) { values[name] = `threw: ${String(e)}`; }
  }
  const stands = JSON.stringify({ screen: g.screen().id, moment: g.screen().moment ?? null, values });
  return { stands, focus, placed: focus === null ? null : g.placed(focus), ring: g.ring(), list: list === null ? null : { name: list.name, at: list.at, over: list.over } };
}, ROW);

const brief = (r) => JSON.stringify({ focus: r.focus, unseen: r.placed?.unseen ?? null, ring: r.ring !== null, list: r.list }).slice(0, 300);
/** What differs between two tellings of what stands, as words. */
const differs = (a, b) => {
  if (a.stands === b.stands) return 'nothing';
  const [x, y] = [JSON.parse(a.stands), JSON.parse(b.stands)];
  const said = [];
  if (x.screen !== y.screen || x.moment !== y.moment) said.push(`the screen ${x.screen}/${x.moment} > ${y.screen}/${y.moment}`);
  for (const id of new Set([...Object.keys(x.values), ...Object.keys(y.values)])) if (x.values[id] !== y.values[id]) said.push(`${id} ${x.values[id]} > ${y.values[id]}`);
  return said.join('; ').slice(0, 300);
};

try {
  for (const name of windows) {
    const win = config().windows[name];
    if (typeof win !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
    // The groups of the Settings, read on a page of their own.
    const first = await settingsPage(name, []);
    await first.context.close();
    say(first.missing.length === 0 && first.tabs.length > 0, `${name}: the page has its doors and the Settings its groups${first.missing.length ? ` (missing: ${first.missing.join(', ')})` : ` (${first.tabs.length})`}`);
    let reached = 0;
    let live = 0;
    for (const tab of first.tabs) {
      let out = 0;
      for (const press of PRESSES) {
        const tag = `${name}, ${tab.slice(TAB.length)}, ${press.name}`;
        const thrown = [];
        const { context, page } = await settingsPage(name, thrown);
        const read = () => readOn(page);
        // The group's tab pressed, and waited for: the rows are read once the tab is the open one.
        await page.evaluate((id) => { window.game.pressControl(id); }, tab);
        const open = await page.waitForFunction((id) => window.game.screen().id !== null && window.game.placed(id)?.picked === true, tab, { timeout: PATIENCE_MS }).then(() => true, () => false);
        if (!open) { say(false, `${tag}: the group's tab opens`); await context.close(); break; }
        let at = await read();
        if (at.list === null) { console.log(`press-after-page: NO LIST   ${tag}: the group's rows fit its window`); await context.close(); break; }
        // The keyboard alone from here: an arrow until the focus stands on a row of the list. No more presses than the screen has controls.
        const most = await page.evaluate(() => window.game.controls().length);
        const onRow = (r) => r.list !== null && r.placed !== null && r.placed.list === r.list.name;
        for (let n = 0; n < most && !onRow(at); n += 1) { await page.keyboard.press(ARROW); at = await read(); }
        const bed = at;
        say(onRow(bed) && !bed.placed.unseen, `${tag}: THE BED: the focus stands on a row of a list longer than its window, in sight: ${brief(bed)}`);
        if (!(onRow(bed) && !bed.placed.unseen)) { await context.close(); continue; }

        // The page key until the row in focus is out of sight or the list is at its foot.
        const hidden = (r) => r.placed !== null && r.placed.unseen;
        for (let before = -1; !hidden(at) && at.list !== null && at.list.at !== before && at.focus === bed.focus; ) {
          before = at.list.at;
          await page.keyboard.press(PAGE_KEY);
          at = await read();
        }
        if (!hidden(at) || at.focus !== bed.focus) {
          console.log(`press-after-page: NOT REACHED  ${tag}: the page key did not put the row in focus out of sight: ${brief(at)}`);
          say(thrown.length === 0, `${tag}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
          await context.close();
          continue;
        }
        out += 1;

        // THE PRESS AFTER THE PAGE: the list is turned to the focus, and nothing else.
        await page.keyboard.press(press.code);
        const after = await read();
        say(after.focus === bed.focus && after.placed !== null && !after.placed.unseen && after.stands === at.stands,
          `${tag}: AFTER THE PAGE: the focus names ${bed.focus} still, in sight again, and nothing is changed (changed: ${differs(at, after)}): ${brief(after)}`);
        // The same press again, the row in sight: the press is not dead (a note for each group; a clause for the window).
        await page.keyboard.press(press.code);
        const second = await read();
        const moved = second.stands !== after.stands || second.focus !== after.focus;
        if (moved) live += 1;
        console.log(`press-after-page: NOTE  ${tag}: the same press again, the row in sight: the focus ${after.focus} > ${second.focus}; changed: ${differs(after, second)}`);
        say(thrown.length === 0, `${tag}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
        await context.close();
      }
      if (out > 0) reached += 1;
    }
    say(reached > 0, `${name}: the page key put a row in focus out of sight in ${reached} group(s) of ${first.tabs.length}: the check held something in this window`);
    say(live > 0, `${name}: THE PRESS IS NOT DEAD: ${live} time(s) the same press again, the row in sight, moved the focus or changed the screen or a value`);
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`press-after-page: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
