// node tests/app/pause-keys-page-check.mjs [--window=<name>]
//
// THE PAUSE'S BUILD LIST IS PAGED BY THE PLAN'S KEYS, ON THE BUILT PAGE (the keeper's row O3238; the lead's
// ruling sa124 of Dec 12, 2026, 6:20 AM MT: "It rides in no round before the built page is ridden by you on the
// Pause by keys in the four windows"; game-plan/GAME-PLAN-settings.md l.264, l.265: "Turn plinth left / Page
// up", "Turn plinth right / Page down"; l.272: "operable by ... keyboard alone").
//
// WHAT THIS HOLDS THAT NO TEST UNDER NODE REACHES. The rule lives whole in src/app/inputs/lists.ts (`pagedAt`),
// held by the scaffold builder's tests/app/pause-build-rows-by-keys.test.ts. That the PAGE hears the key, asks
// the rule after its taker and lays the list where the rule says is src/app/game.ts (`intent`), reached on a
// page alone: this check.
//
// THE ROAD: the built page as a player's (mode=live), the Title, Ride; the build is filled to its slots (the
// check's own hand on the run's state, as tests/app/hand-worst-check.mjs lays a build: a full build is the
// longest list the Pause shows); the Pause is opened by Esc; the keys are pressed by the browser's keyboard.
//
// THE PROOF HOLDS, IN EACH OF THE FOUR JUDGED WINDOWS, WHEN:
//   1. the page has the doors read here (`controls`, `lists`, `pressControl`, `screen`, `state`);
//   2. THE BED: the Pause stands at its Build tab and its build list is longer than its window;
//   3. PAGE DOWN: the plan's key of "Turn plinth right / Page down" moves the list further at every press until
//      its end, and stands at the end;
//   4. PAGE UP: the plan's key of "Turn plinth left / Page up" moves it back at every press to its top;
//   5. the keys never leave the Pause;
//   6. THE KEYBOARD'S OWN PageDown AND PageUp MOVE NOTHING HERE (the ruling's (i): they "stay with the Codex
//      alone as l.296 has them"; the gap is an open offer in the record and is not built);
//   7. the page threw nothing.
// NOT HELD HERE: the length of a page (whole rows and one cut row, LR363: the test under node holds it); the
// second keys of l.295 and the controller's buttons (under node); a screen other than the Pause.
// No number of the game is typed: the slots and the items are the data's, the keys are the plan's cells.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config, readJson } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit.
const PATIENCE_MS = 240000;
/** The bed's own road (no number of the game): how often Esc is tried for the Pause, and the wait after each try, in ms. */
const BED_TRIES = 5;
const BED_WAIT_MS = 20000;
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const BUILD = 'pause_build';
const LIST = 'build list';
const OWN_KEYS = ['PageDown', 'PageUp'];

const [WEAPON_SLOTS, RELIC_SLOTS] = readJson('src/data/settings.json').slot_counts.value;
const ITEMS = {
  weapons: Object.values(readJson('src/data/weapons.json').weapons).map((w) => w.armoury['Base ID']),
  relics: Object.keys(readJson('src/data/relics.json').items),
};
/** The plan's key of a logical action, as the code a browser gives it. */
const planKey = (action) => {
  const table = readJson('src/data/plan-tables/GAME-PLAN-settings.json').tables.find((t) => t.header[0] === 'Logical action');
  const cell = table?.rows.find((r) => r[0].startsWith(action))?.[table.header.indexOf('Keyboard default')] ?? '';
  const cap = /`([^`]+)`/.exec(cell)?.[1] ?? null;
  const code = cap === '[' ? 'BracketLeft' : cap === ']' ? 'BracketRight' : cap !== null && /^[A-Za-z]$/.test(cap) ? `Key${cap.toUpperCase()}` : null;
  if (code === null) throw new Error(`The plan's table names no key this check knows for "${action}" (its cell: ${cell}).`);
  return { cap, code };
};
const DOWN = planKey('Turn plinth right');
const UP = planKey('Turn plinth left');

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? Object.entries(config().windows).filter(([, win]) => typeof win === 'object').map(([name]) => name) : [arg('window')];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`pause-keys: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`pause-keys: drawing with ${drawing}; Page down is \`${DOWN.cap}\`, Page up is \`${UP.cap}\`; the build holds ${WEAPON_SLOTS} weapons and ${RELIC_SLOTS} relics`);

try {
  for (const name of windows) {
    const context = await browser.newContext(trueWindow(name).context);
    const page = await context.newPage();
    const thrown = [];
    page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
    await page.goto(`${site.url}?mode=live&window=${name}`);
    await page.evaluate(async () => { await window.showcase.ready; });
    const wait = (test, given) => page.waitForFunction(test, given, { timeout: PATIENCE_MS }).then(() => true, () => false);

    const doors = await page.evaluate(() => ['controls', 'lists', 'pressControl', 'screen', 'state'].filter((door) => typeof window.game[door] !== 'function'));
    say(doors.length === 0, `${name}: the page has its doors${doors.length ? ` (missing: ${doors.join(', ')})` : ''}`);
    if (doors.length > 0) { await context.close(); continue; }

    // The road: the Title, Ride, the build filled to its slots, the Pause by Esc.
    const title = await wait((ride) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === ride && c.enabled), RIDE);
    if (title) await page.evaluate((ride) => { window.game.pressControl(ride); }, RIDE);
    // The ride stands under whatever it shows first (the HUD, or the first ride's lesson over it).
    const riding = title && await wait(() => window.game.state() !== null && window.game.screen().id !== 'title');
    const rows = !riding ? 0 : await page.evaluate(({ items, most }) => {
      const state = window.game.state();
      const since = state.clock.tick;
      for (const [row, ids, room] of [[state.build.weapons, items.weapons, most[0]], [state.build.relics, items.relics, most[1]]]) {
        for (const item of ids) {
          if (row.length >= room) break;
          if (!row.some((slot) => slot.item === item)) row.push({ item, rank: 1, form: 'base', since, own: {} });
        }
      }
      return state.build.weapons.length + state.build.relics.length;
    }, { items: ITEMS, most: [WEAPON_SLOTS, RELIC_SLOTS] });
    /** The Pause as it stands: the screen, and the build list where one is laid. */
    const read = () => page.evaluate(async (list) => {
      // Two pictures: the page lays what a key moved at its next picture.
      for (let i = 0; i < 2; i += 1) await new Promise((next) => requestAnimationFrame(next));
      const g = window.game;
      const l = g.lists().find((b) => b.name === list) ?? null;
      return { screen: g.screen().id, moment: g.screen().moment ?? null, at: l?.at ?? null, over: l?.over ?? null };
    }, LIST);
    const paused = (within) => page.waitForFunction(([pause, build, list]) => window.game.screen().id === pause && window.game.screen().moment === build && window.game.lists().some((b) => b.name === list), [PAUSE, BUILD, LIST], { timeout: within }).then(() => true, () => false);
    // A page that paused itself (a window out of focus, a stall) stands on the Pause already: Esc there would ride
    // on. The page may also pause itself between the reading and the key, and the key then rides on (MEASURED once,
    // Dec 12, 2026, on the first window of a ride of this check after a whole page check: the bed was not reached;
    // alone it was). So the key is pressed again where the Pause does not stand after it, a few times, each with
    // its own short wait, and the bed's line says how many presses it took. The check's own road, no rule held by it.
    let stood = false;
    let escapes = 0;
    for (let n = 0; riding && !stood && n < BED_TRIES; n += 1) {
      if ((await read()).screen !== PAUSE) { await page.keyboard.press('Escape'); escapes += 1; }
      stood = await paused(BED_WAIT_MS);
    }
    const bed = stood ? await read() : null;
    say(bed !== null && rows === WEAPON_SLOTS + RELIC_SLOTS && bed.over > 0 && bed.at === 0,
      `${name}: THE BED: the Pause stands at its Build tab with a full build of ${rows} rows, its list longer than its window and at its top: ${JSON.stringify(bed)} (Esc pressed ${escapes} time${escapes === 1 ? '' : 's'})${stood ? '' : ` (NOT REACHED: the Title ${title ? 'stood' : 'did not stand'}, the ride ${riding ? 'began' : 'did not begin'})`}`);
    if (bed === null || !(bed.over > 0)) { await context.close(); continue; }

    /** A key pressed until the list stands where `end` says, or a press moves it nothing: every place it stood, and the screens. */
    const press = async (code, end) => {
      const places = [(await read()).at];
      const screens = new Set();
      // No more presses than the list has rows: a page moves a row at least.
      for (let n = 0; n < rows && places.at(-1) !== end; n += 1) {
        await page.keyboard.press(code);
        const now = await read();
        screens.add(`${now.screen}/${now.moment}`);
        if (now.at === null || now.at === places.at(-1)) { places.push(now.at); break; }
        places.push(now.at);
      }
      return { places, screens: [...screens] };
    };
    const rising = (places) => places.every((at, i) => i === 0 || (at !== null && at > places[i - 1]));
    const falling = (places) => places.every((at, i) => i === 0 || (at !== null && at < places[i - 1]));
    const here = (screens) => screens.every((s) => s === `${PAUSE}/${BUILD}`);

    const down = await press(DOWN.code, bed.over);
    say(down.places.length > 1 && rising(down.places) && down.places.at(-1) === bed.over,
      `${name}: PAGE DOWN: \`${DOWN.cap}\` moved the list further at each of ${down.places.length - 1} presses and it stands at its end (${bed.over}): ${JSON.stringify(down.places)}`);
    const up = await press(UP.code, 0);
    say(up.places.length > 1 && falling(up.places) && up.places.at(-1) === 0,
      `${name}: PAGE UP: \`${UP.cap}\` moved the list back at each of ${up.places.length - 1} presses and it stands at its top: ${JSON.stringify(up.places)}`);
    say(here(down.screens) && here(up.screens), `${name}: the keys never left the Pause's Build tab: ${JSON.stringify([...new Set([...down.screens, ...up.screens])])}`);

    // 6. The keyboard's own PageDown and PageUp: at the top, and one page down from it.
    const own = [];
    for (const from of ['the top', 'a page down']) {
      if (from !== 'the top') await page.keyboard.press(DOWN.code);
      const before = await read();
      for (const code of OWN_KEYS) { await page.keyboard.press(code); own.push({ from, code, before: before.at, after: (await read()).at, screen: (await read()).screen }); }
    }
    say(own.every((o) => o.after === o.before && o.screen === PAUSE) && own.some((o) => o.before > 0),
      `${name}: THE KEYBOARD'S OWN ${OWN_KEYS.join(' AND ')} move nothing on the Pause (the ruling's (i); an open offer, not built): ${JSON.stringify(own)}`);
    say(thrown.length === 0, `${name}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`pause-keys: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
