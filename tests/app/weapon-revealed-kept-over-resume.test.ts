// OWED O3189: THE FIRST REVEALING RUN, LEFT AND TAKEN UP AGAIN, STILL LISTS THE WEAPON REVEALED ON ITS RESULTS
// (floor reader 7's walk of Dec 11, 2026, on the lead's order fr7zy of that day: "Go on with your next lines"; the keeper's
// number of 3:35 PM MT that day).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.71, E3: "The moment the first loan card is presented to the
// player, write the reveal flag and add the weapon to the Armoury and Store and Loadout sale regardless of the
// next action. The first reveal is a permanent fact, not gated by Results. ... The first revealing run's
// results list `Weapon revealed: {weapon}`." game-plan/GAME-PLAN-text.md l.313, l.314: the line and the line of
// its price under it. l.103, G6: "Save and leave writes the current paused checkpoint and opens Main without
// banking or ending anything. Resume then shows on Title and Main."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On the level that lends a found weapon he sees the loan's card on
// his first hand. He saves and leaves, or the phone takes the page away, and he takes the ride up later. It is
// the same run, the one that revealed the weapon; at its end the results do not say `Weapon revealed`, nor what
// the weapon costs in the Store. The reveal itself is kept: the save holds it from the hand on.
//
// WHY, by reading. Which weapon the ride revealed is kept in the page's memory of the ride alone
// (src/app/core.ts `revealLoan`: `ui.revealedNow`; src/ui/flow.ts `RunUi.revealedNow`), and the results read it
// there (src/ui/binders/results.ts). A ride taken up begins with that memory empty, and `revealLoan` gives it no
// second word, the account holding the weapon revealed already. THE CURE IS NOT THIS FILE'S AND NOT ITS WRITER'S.
//
// WHAT IS HELD, under Node, on every window, on the first land's lending level, the save holding every level
// before it won and the weapon not revealed:
//   THE CONTROL, green today: one sitting, the loan's hand shown, a card picked, a fall: the results list the
//     weapon and its price (as tests/app/reveal-flag.test.ts holds it on the wide window);
//   1. the page goes out of sight after the pick and its checkpoint is given to the save; a second page over the
//      same bytes, Main's card, the panel's RESUME, Pause's RESUME, a fall: the results list them;
//   2. the same page: Pause, Leave, SAVE AND LEAVE, Main's card, the panel's RESUME, Pause's RESUME, a fall: the
//      results list them.
// NOT HELD: a page gone while the loan's hand still stands open (measured lost alike, walk 246; one cure serves);
// a Victory; a built page; the name of the results' moment, which is the cure's to keep or change.
// No number of the game is typed: the schedule, the level, the weapon, its name and its price are the data's.
// What is typed: the controls of the road to the level and of the Pause, as tests/app/reveal-flag.test.ts and
// tests/app/resume-road.test.ts type them.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/index';
import { count } from '../../src/ui/bind';
import { LANDS_KEPT, levelName } from '../../src/ui/binders/g2/account';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { ITEMS } from '../../src/ui/binders/store';
import { MAIN_MENU as TO_MAIN } from '../../src/ui/binders/title';
import { nameOf, words } from '../../src/ui/words';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, handLimit, stepTo, toDefeat, windowOf } from './helpers';

/** The limit of a test of this file: it rides the real loop to a hand and to a fall on one window, once or twice. */
const REVEAL_KEPT_MS = RIDES_REAL_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const LAND = LANDS_KEPT[0]!.code;
/** The first level of the first land that lends a found weapon, by the reveal schedule. */
const LENT = REVEAL_SCHEDULE.find((row) => String(row.level).startsWith(`${LAND}.`))!;
const LENT_LEVEL = LANDS_KEPT[0]!.levels.map((l) => l.level).find((n) => levelName(LAND, n) === String(LENT.level))!;
const WEAPON = String(LENT.weapon);
/** The two lines of the results of a first reveal (game-plan/GAME-PLAN-text.md l.313, l.314). */
const REVEALED_LINE = words('run.result.weapon_revealed', { weapon: nameOf(WEAPON) });
const PRICE_LINE = words('run.result.weapon_price', { price: count(ITEMS.find((i) => i.id === WEAPON)!.price!) });
/** The road from the Title of a returning profile to the Loadout of the level to win next, and Ride out. */
const ROAD = [TO_MAIN, 'level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT];
const HAND = 'level_up';
const HUD = 'hud';
const PAUSE_SCREEN = 'pause';
const LEAVE_PROMPT = 'leave_prompt';
const MAIN = 'main_menu';
const DEFEAT = 'defeat';
const FIRST_CARD = 'card:0';
const PAUSE = 'pause';
const PAUSE_RESUME = 'run.pause.resume';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';

interface Page { saves: Saves; core: Core; map: Map<string, string> }
const at = (core: Core): string => `${core.screen().id}/${core.screen().moment}`;
function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control?.enabled, `${at(core)}: "${id}" is live`).toBe(true);
  expect(core.act(id), `${at(core)}: "${id}" is taken`).not.toBe('none');
}
/** A page over the bytes of a save. */
async function pageOver(window: string, map: Map<string, string>): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf(window), seed: SEED, saves }) };
}
/** A save that has won every level of the first land before the lending one, its page, and the ride of that level begun. */
async function riding(window: string): Promise<Page> {
  const page = await pageOver(window, new Map());
  await page.saves.changeAccount((draft) => { draft.clears[LAND] = LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL); });
  page.core.openScreen('title', 'returning_main');
  for (const id of ROAD) press(page.core, id);
  expect(String(page.core.state()!.meta.start.level)).toBe(String(LENT.level));
  expect(page.saves.account().revealed, 'before the hand the weapon is not revealed').not.toContain(WEAPON);
  return page;
}
/** The loan's hand shown and its first card taken; the ride goes on. */
function showAndPick(core: Core): void {
  stepTo(core, HAND);
  const hand = core.state()!.run.overlay!;
  expect(hand.kind === 'hand' && hand.cards.some((card) => card.item === LENT.weapon), 'the hand shows the loan').toBe(true);
  while (core.state()!.run.gateTick < hand.inputFrom) core.step();
  press(core, FIRST_CARD);
  stepTo(core, HUD);
}
/** A real death, and the results. */
function fall(core: Core): void {
  toDefeat(core);
  expect(core.state()!.run.end?.route).toBe('death');
  stepTo(core, DEFEAT);
}
/** Main's card, the panel's RESUME, Pause, its RESUME: the ride goes on. */
function takeUp(core: Core): void {
  press(core, RESUME_CARD);
  press(core, RESUME);
  stepTo(core, PAUSE_SCREEN);
  press(core, PAUSE_RESUME);
  stepTo(core, HUD);
}
const says = (core: Core, text: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === text);
function listsTheWeapon(core: Core, how: string): void {
  expect(says(core, REVEALED_LINE), `${how}: ${at(core)} lays "${REVEALED_LINE}"`).toBe(true);
  expect(says(core, PRICE_LINE), `${how}: ${at(core)} lays "${PRICE_LINE}"`).toBe(true);
}

describe.each(WINDOWS)('OWED O3189, %s: the results of the first revealing run list the weapon, however the run was sat (exact-rules l.71, E3)', (window) => {
  it('THE CONTROL: in one sitting the results list the weapon and its price', { timeout: REVEAL_KEPT_MS }, async () => {
    const page = await riding(window);
    showAndPick(page.core);
    fall(page.core);
    listsTheWeapon(page.core, 'one sitting');
  });

  it('the page gone out of sight after the hand and the ride taken up at a second launch: the results list them', { timeout: REVEAL_KEPT_MS }, async () => {
    const first = await riding(window);
    showAndPick(first.core);
    const gone = first.core.away();
    expect(gone, 'the page out of sight gives its checkpoint').not.toBeNull();
    await first.saves.leave(gone!.state, gone!.why);
    await first.saves.retry();
    expect(first.saves.account().revealed, 'the save holds the reveal').toContain(WEAPON);
    const second = await pageOver(window, new Map(first.map));
    press(second.core, TO_MAIN);
    takeUp(second.core);
    fall(second.core);
    listsTheWeapon(second.core, 'taken up at a second launch');
  });

  it('Save and leave after the hand and the ride taken up on the same page: the results list them', { timeout: REVEAL_KEPT_MS }, async () => {
    const page = await riding(window);
    showAndPick(page.core);
    press(page.core, PAUSE);
    stepTo(page.core, PAUSE_SCREEN);
    press(page.core, LEAVE);
    stepTo(page.core, LEAVE_PROMPT);
    press(page.core, SAVE_AND_LEAVE);
    for (let n = 0; page.core.screen().id !== MAIN && n < handLimit(); n += 1) { await page.saves.retry(); page.core.step(); }
    expect(page.core.screen().id, 'Save and leave opens Main').toBe(MAIN);
    takeUp(page.core);
    fall(page.core);
    listsTheWeapon(page.core, 'taken up after Save and leave');
  });
});
