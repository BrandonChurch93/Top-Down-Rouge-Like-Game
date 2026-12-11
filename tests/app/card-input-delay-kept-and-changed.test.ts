// THE CARD INPUT DELAY OF A RIDE KEPT BEFORE THE KEY WAS, AND OF A ROW CHANGED INSIDE A RIDE
// (fault 46, the keeper's row O3146; the two things the screens app builder named NOT MEASURED on his head
// 09993de1, by his mail of Dec 11, 2026, 12:29 PM MT; the first is the scaffold builder's care of 12:18 PM).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md, the row `Card input delay` (`card_input_delay_s`): "Guard delay
// after a hand opens, rerolls or refills before a card commit is accepted". kit/addenda/037, rule 10: a press
// of the hand is heard when the entrance's own length has gone and the rules' guard has run out
// (src/app/hand-moment/index.ts, THE GATE). kit/addenda/030, rule 7: the summary a chest's show draws by its
// own end arms only after the guard, counted by the app (src/app/chest-show/index.ts, `arm`). The contract
// (src/sim/contract/README.md, THE PLAYER'S NUMBER; state.ts `optionNumber`): "the player's number where he
// gave one, else the data's start value". The lead's sa98: "the three counts read the players value".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS.
//   (a) He saved and left a ride on a build before this key was, and takes it up on this build. The ride's
//       stored start and its stored options hold no Card input delay. His first hand drops his press for
//       longer or shorter than the delay the game says, or takes it inside the entrance; or the summary of
//       his chest takes Collect too early or too late: the app's two counts read something else than the
//       rules' one reader gives for a ride that names no number.
//   (b) In a ride he opens the Pause, sets Card input delay to another choice and rides on. His next hand, or
//       the summary of his next chest, still counts the delay of before.
//
// WHAT IS HELD, under Node, on the road of src/app/core.ts over the save's own door of memory:
//   (a) 1. THE HAND, on every window, the account at the row's start value: a ride whose record holds the
//          key in neither place is taken up by a page opened again; by the rules' own reader it counts the
//          data's start value; a press of its first hand is first taken on the same step of the hand as on
//          a page that never left the ride.
//       2. THE CHEST, on the wide window, the same making: after Not now, Collect is dead on the summary the
//          show's own end draws for the steps of the data's start value.
//       3. THE HEAD'S OWN ROAD, one test of its own so that it can be dropped alone: where the account holds
//          another choice of the row and the kept ride names none, the ride taken up counts the account's
//          choice from its first step (src/app/core.ts, the step's `changed`: what the rules hold is asked
//          of their one reader and the difference is sent), on the hand and on the chest alike. No line of
//          the plan speaks of a ride kept before the key was: this is what is built, held as built.
//   (b) 4. THE HAND, on every window, for each choice of the row that is not the start value: the row set
//          under the Pause after the first hand; a press of the second hand is first taken later than on a
//          ride where the row was left alone by as many steps as the longer of the entrance and the guard
//          is longer, and the rules hold the choice.
//       5. THE CHEST, on the wide window, for each such choice: the row set under the Pause; after Not now,
//          Collect is dead on the summary the show's own end draws for the steps of the choice.
//       6. THE WALK, on every window, the longest choice: from the Pause of a ride the Settings are opened,
//          the group that shows the row is found, the row is stepped by its arrows with the keys, and Escape
//          leads back to the Pause; the view shows the choice, the second hand counts it and the rules hold
//          it; on the wide window Collect is dead on the next chest's summary for the steps of the choice.
//       7. UNDER REDUCE MOTION, on every window, for each choice of the row: Reduce Motion and the row set
//          under the Pause; the entrance is the shorter one then, and a press of the next hand is first
//          taken when the longer of that entrance and what is left of the rules' own guard at the hand's
//          first picture has gone, and the rules hold the choice. THE CONTROL: the shorter entrance is
//          shorter than the longest choice, so the choice is what the player waits for there.
// THE CONTROLS of the making, held in the same tests: this head writes the key into the ride's options and
// into its stored start (else nothing would be taken out); the store takes the record without it; the page
// opened again reads a ride that names the key in neither place.
// NOT HELD HERE: a record written by a build of before in that build's own bytes (the ride here is this
// build's, with the key taken out by hand and kept through the save's own door, `checkpoint`); a reroll, a
// refill and a chain's swap; the walk of the Settings' row by a pointer or a controller, and for the choices
// other than the longest (4 and 5 set those through the store the row's arrows write to, as
// tests/app/card-input-delay-app-counts.test.ts sets it); the Revive prompt's
// guard, which keeps the data's number (src/sim/contract/state.ts, NOT EVERY READER); a kept ride taken up
// under Reduce Motion; the device's own word for calm (`auto`); a built page; real keys.
// No number of the game is typed: the choices are the plan's row read by src/ui/settings-rows.ts, the steps
// of a choice the rules' own `ticksOf`, the entrance's length the moment's own reader's, the XP of a hand the
// cards' own need of the next level. What is typed is the keyboard's own name of a key (W3C UI Events,
// KeyboardEvent.code), the names of controls, screens and of the Pause's reason, and the option's own name.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { PAUSE_SETTINGS, SETTINGS, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { momentData } from '../../src/app/hand-moment/data';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { fusions } from '../../src/data/index';
import { SKIP_SOURCE } from '../../src/sim/cards/index';
import { ALWAYS_OPEN } from '../../src/sim/cards/pool';
import { optionNumber, ticksOf } from '../../src/sim/index';
import type { Ctx, Modules, Recipe, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { lessControl, moreControl } from '../../src/ui/binders/settings';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { choiceAt, choiceValue, settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, handLimit, quietField, windowOf } from './helpers';

/** This file's own time limit of a test: each rides the app's real loop, to a hand or to a chest's summary, several times over. */
const KEPT_AND_CHANGED_MS = RIDES_REAL_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const WIDE = 'wide';
const SETTING = 'card_input_delay_s';
/** The option's own name in the contract (src/sim/contract/state.ts, `OPTION_NUMBERS`). */
const KEY = 'cardInputDelayS';
const HAND_SCREEN = 'level_up';
const CHOICE_SCREEN = 'evolve_fuse_choice';
const HUD = 'hud';
const MAIN = 'main_menu';
const PANEL = 'resume_panel';
const SUMMARY = 'summary';
const ENTER = 'Enter';
const TAB = 'Tab';
const ESC = 'Escape';
const PAGE: KeyGround = 'page';
const TAB_ROLE = 'tab';
const ON_HAND: KeyGround = 'hand';
const NOT_TAKEN = 'none';
/** The Pause: its control, its screen and the reason the rules give its checkpoint (src/app/core.ts, `PAUSED`). */
const PAUSE = 'pause';
const PAUSE_RESUME = 'run.pause.resume';
const COLLECT = 'run.chest.collect';
const NOT_NOW = 'run.chest.not_now';

function planRow(): ChoiceRow {
  const row = settingRow(SETTING);
  if (row === null || row.kind !== 'choice') throw new Error(`The plan's table of settings holds no row of choices "${SETTING}".`);
  return row;
}
const ROW = planRow();
const START = ROW.choices[choiceAt(ROW, ROW.default)]!;
const stepsOf = (choice: string): number => ticksOf(Number(choiceValue(choice)));
/** The choices of the row whose steps are not the start value's. */
const OTHERS = ROW.choices.filter((choice) => stepsOf(choice) !== stepsOf(START));
/** The entrance's own length in steps, as the moment's reader reads it; the page of a test is not calm. */
const ENTRANCE = ticksOf(momentData().inputOpensS);
/** The entrance's length in steps under Reduce Motion, by the same reader. */
const CALM_ENTRANCE = ticksOf(momentData().reduceMotionInputOpensS);
/** The plan's row of Reduce Motion and its choice that says it is on (game-plan/GAME-PLAN-settings.md, the row `reduce_motion`). */
const MOTION = 'reduce_motion';
const MOTION_ON = 'on';
const HAND_KIND = 'hand';
/** The steps the longer of the entrance and a guard takes: where a press of a hand is first heard. */
const heardAt = (guard: number): number => Math.max(ENTRANCE, guard);

/** What a test asks of the field next: a hand, a chest. */
interface Asked { hand: boolean; chest: boolean }
const asks = (): Asked => ({ hand: false, chest: false });
/** A fusion whose parents every ride may hold: a change to stand ready, as tests/app/chest-show/wiring.test.ts finds its own. */
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const READY: Recipe = { into: FUSION, kind: 'fuse', from: [...fusions[FUSION]!.parents] as Recipe['from'] };
/**
 * The rules of the game with no foe on the field and one change ready; where the test asks it, the XP of the
 * next level is given once (a hand) and a chest is dropped under the rider once.
 */
const field = (asked: Asked) => (): Modules => {
  const quiet = quietField();
  return {
    ...quiet,
    weapons: { ...quiet.weapons, readyRecipes: () => [structuredClone(READY)] },
    enemies: {
      ...quiet.enemies,
      move(state: State, ctx: Ctx) {
        if (asked.hand) {
          asked.hand = false;
          ctx.modules.cards.gainXp(state, ctx, ctx.modules.cards.xpForNextLevel(state, ctx), SKIP_SOURCE);
        }
        if (asked.chest) {
          asked.chest = false;
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        }
      },
    },
  };
};

interface Page { saves: Saves; core: Core; map: Map<string, string>; asked: Asked }
/** A page on a store: the save opened, and the app's core over it with its keyboard; `moments`: a core that counts the hand's moment. */
async function page(window: string, moments: boolean, map: Map<string, string> = new Map()): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const asked = asks();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: field(asked), ...(moments ? { handMoment: true } : {}) });
  core.setAttached({ keyboard: true });
  return { saves, core, map, asked };
}
/** Everything asked of the store so far has been answered (tests/app/resume-road.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

function stepUntil(core: Core, what: string, there: () => boolean): void {
  for (let n = 0; !there(); n += 1) {
    if (n >= handLimit()) throw new Error(`${what} did not come in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
    core.step();
  }
}
/** From the Title of a first launch: a ride, under Pause on its first step. */
function ridePaused(core: Core): void {
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  pauseOf(core);
}
function pauseOf(core: Core): void {
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
}
function rideOn(core: Core): void {
  expect(core.act(PAUSE_RESUME)).toBe('input');
  stepUntil(core, 'the ride after the Pause', () => core.screen().id === HUD);
}
/** A hand asked of the field; then after how many steps on it a press of Enter is first taken. */
function handTaken(at: Page, where: string): number {
  handOpen(at, where);
  return pressTaken(at.core, where);
}
/** A hand asked of the field, stepped to its first picture. */
function handOpen(at: Page, where: string): void {
  at.asked.hand = true;
  stepUntil(at.core, `${where}: a hand`, () => at.core.screen().id === HAND_SCREEN);
}
/** On a hand that stands: after how many steps a press of Enter is first taken. */
function pressTaken(core: Core, where: string): number {
  const focus = new Focus();
  for (let n = 0; n <= handLimit(); n += 1) {
    const controls = composed(core).controls;
    focus.on(core.screen(), controls);
    const intent = keyIntent(ENTER, ON_HAND, false, core.bindings());
    if (intent !== null && takeIntent(core, focus, controls, intent) !== NOT_TAKEN) return n;
    core.step();
  }
  throw new Error(`${where}: no press of the hand is taken in ${handLimit()} steps.`);
}
const showStands = (core: Core): boolean => ((core.ui() as { chestShow?: unknown }).chestShow ?? null) !== null;
/** A chest asked of the field, a change ready: after Not now the show plays out by itself; for how many steps Collect is then dead on the summary it drew. */
function collectDead(at: Page, where: string): number {
  const { core } = at;
  at.asked.chest = true;
  stepUntil(core, `${where}: the choice of the change`, () => core.screen().id === CHOICE_SCREEN);
  // Not now is pressed at every step until the rules take it: their own guard of the choice is the player's too.
  stepUntil(core, `${where}: Not now taken`, () => core.act(NOT_NOW) !== NOT_TAKEN);
  stepUntil(core, `${where}: the summary under the show`, () => chestOf(core.state()!)?.stage === SUMMARY && showStands(core));
  stepUntil(core, `${where}: the show's own end`, () => !showStands(core));
  for (let n = 0; n <= handLimit(); n += 1) {
    if (core.act(COLLECT) !== NOT_TAKEN) return n;
    core.step();
  }
  throw new Error(`${where}: Collect is not taken in ${handLimit()} steps.`);
}
/** The steps of the guard the rules hold for the ride that stands, by their one reader. */
const rulesGuard = (core: Core): number => ticksOf(optionNumber(core.state()!, core.data, KEY));
/** The steps of the data's start value of the guard. */
const dataGuard = (core: Core): number => ticksOf(core.data.number(SETTING));
const namesKey = (state: State): boolean[] => [KEY in (state.options ?? {}), KEY in (state.meta.start.options ?? {})];

/**
 * A ride kept under Pause whose record names the key in neither place, as a build of before would have kept
 * it: this build's own ride, the key taken out of its options and of its stored start, kept through the
 * save's own door. With `set`, the account holds that choice of the row before the ride begins. The store
 * as it then stands, copied: what a page opened again reads.
 */
async function keptLacking(window: string, moments: boolean, set?: string): Promise<Map<string, string>> {
  const at = await page(window, moments);
  if (set !== undefined) at.core.store.setSetting(SETTING, choiceValue(set));
  ridePaused(at.core);
  await settled(at.saves);
  const state = structuredClone(at.core.state()!);
  expect(namesKey(state), `${window}: THE CONTROL: this head writes the key into the ride's options and into its stored start`).toEqual([true, true]);
  delete state.options![KEY];
  delete state.meta.start.options![KEY];
  expect((await at.saves.checkpoint(state, PAUSE)).saved, `${window}: the store takes the record without the key`).toBe(true);
  await settled(at.saves);
  return new Map(at.map);
}
/** A page opened again on a store that holds a ride: the ride taken up from Main's card, standing under its Pause. */
async function takenUp(window: string, moments: boolean, map: Map<string, string>): Promise<Page> {
  const again = await page(window, moments, map);
  const read = again.saves.run();
  expect(read.kind, `${window}: the store offers the ride`).toBe('ready');
  if (read.kind === 'ready') expect(namesKey(read.state), `${window}: THE CONTROL: the ride read back names the key in neither place`).toEqual([false, false]);
  expect(again.core.act(TO_MAIN)).toBe('screen');
  expect(again.core.screen().id).toBe(MAIN);
  expect(again.core.act(RESUME_CARD)).toBe('screen');
  expect(again.core.screen().id).toBe(PANEL);
  expect(again.core.act(RESUME)).toBe('screen');
  expect(again.core.screen().id).toBe(PAUSE);
  return again;
}
/** A page that never left its ride: paused on its first step and ridden on, the row left alone. */
async function neverLeft(window: string, moments: boolean): Promise<Page> {
  const at = await page(window, moments);
  ridePaused(at.core);
  rideOn(at.core);
  return at;
}

describe('fault 46, row O3146, (a): a ride kept before the key was, taken up on this build', () => {
  it('the row holds a choice that differs from the start value, and the start value of the row is the data\'s', { timeout: KEPT_AND_CHANGED_MS }, async () => {
    expect(OTHERS.length).toBeGreaterThan(0);
    const at = await page(WIDE, false);
    expect(stepsOf(START), 'the row\'s start value and the data\'s number are one length').toBe(dataGuard(at.core));
    expect(ticksOf(at.core.options()[KEY]), 'a first launch holds the start value').toBe(dataGuard(at.core));
  });

  for (const window of WINDOWS) {
    it(`${window}: (a) 1. THE HAND: the ride taken up counts the data's start value by the rules' own reader, and a press of its first hand is first taken on the step a page that never left it takes one`, { timeout: KEPT_AND_CHANGED_MS }, async () => {
      const plain = handTaken(await neverLeft(window, true), `${window}, never left`);
      const again = await takenUp(window, true, await keptLacking(window, true));
      expect(rulesGuard(again.core), `${window}: at the taking up the rules' reader gives the data's start value`).toBe(dataGuard(again.core));
      rideOn(again.core);
      const taken = handTaken(again, `${window}, taken up`);
      expect(namesKey(again.core.state()!)[0], `${window}: the app told the rules no number: the account's is the start value`).toBe(false);
      expect(rulesGuard(again.core), `${window}: on the hand the rules' reader gives the data's start value`).toBe(dataGuard(again.core));
      expect(taken, `${window}: the entrance is ${ENTRANCE} steps, the data's guard ${dataGuard(again.core)}; a page that never left takes the press after ${plain} steps`).toBe(plain);
    });
  }

  it('(a) 2. THE CHEST: on the ride taken up, after Not now, Collect is dead on the summary the show\'s own end draws for the steps of the data\'s start value', { timeout: KEPT_AND_CHANGED_MS }, async () => {
    const again = await takenUp(WIDE, false, await keptLacking(WIDE, false));
    rideOn(again.core);
    const dead = collectDead(again, 'taken up');
    expect(namesKey(again.core.state()!)[0], 'the app told the rules no number').toBe(false);
    expect(dead).toBe(dataGuard(again.core));
  });

  it('(a) 3. THE HEAD\'S OWN ROAD, held as built: the account holds another choice and the kept ride names none; taken up, the rules hold the account\'s choice, and the hand and the chest count it', { timeout: KEPT_AND_CHANGED_MS }, async () => {
    const plain = handTaken(await neverLeft(WIDE, true), 'never left');
    const wrong: string[] = [];
    for (const choice of OTHERS) {
      const hand = await takenUp(WIDE, true, await keptLacking(WIDE, true, choice));
      expect(rulesGuard(hand.core), `${choice} s in the account: at the taking up, before a step, the rules' reader gives the data's start value`).toBe(dataGuard(hand.core));
      rideOn(hand.core);
      const taken = handTaken(hand, `${choice} s in the account, taken up`);
      const owed = plain + heardAt(stepsOf(choice)) - heardAt(stepsOf(START));
      if (rulesGuard(hand.core) !== stepsOf(choice)) wrong.push(`${choice} s in the account: on the hand the rules hold a guard of ${rulesGuard(hand.core)} steps, the choice is ${stepsOf(choice)}`);
      if (taken !== owed) wrong.push(`${choice} s in the account: a press of the hand is first taken after ${taken} steps, owed ${owed}`);
      const chest = await takenUp(WIDE, false, await keptLacking(WIDE, false, choice));
      rideOn(chest.core);
      const dead = collectDead(chest, `${choice} s in the account, taken up`);
      if (dead !== stepsOf(choice)) wrong.push(`${choice} s in the account: Collect is dead for ${dead} steps, owed ${stepsOf(choice)}`);
    }
    expect(wrong, `a page that never left takes the press after ${plain} steps; the entrance is ${ENTRANCE} steps`).toEqual([]);
  });
});

/** The longest choice of the row. */
const LONGEST = ROW.choices.reduce((most, choice) => (stepsOf(choice) > stepsOf(most) ? choice : most));
/** A key pressed once on the page's ground; what the taker said, null where the key says nothing there. */
function key(core: Core, focus: Focus, code: string): string | null {
  const controls = composed(core).controls;
  focus.on(core.screen(), controls);
  const intent = keyIntent(code, PAGE, false, core.bindings());
  return intent === null ? null : takeIntent(core, focus, controls, intent);
}
/**
 * Under the Pause of a ride: the Settings, the group that shows the row, the row stepped to `choice` by its
 * arrows with the keys, Escape back to the Pause (the walk of tests/app/card-input-delay-row-sets-the-guard.test.ts,
 * which goes from the Title). What the view showed of the row before the way back.
 */
function setByTheWalk(core: Core, choice: string, where: string): string | number {
  expect(core.act(PAUSE_SETTINGS), `${where}: the Pause opens the Settings`).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const shown = (): string | number => (core.view() as { values: Record<string, string | number> }).values[SETTING]!;
  const arrows = [lessControl(SETTING), moreControl(SETTING)];
  const group = controls().filter((c) => c.role === TAB_ROLE).find((tab) => { core.act(tab.id); return controls().some((c) => arrows.includes(c.id)); });
  if (group === undefined) throw new Error(`${where}: no group of the Settings over the Pause shows the row "${SETTING}".`);
  const want = ROW.choices.indexOf(choice);
  for (let n = 0; n < ROW.choices.length && choiceAt(ROW, shown()) !== want; n += 1) {
    const arrow = choiceAt(ROW, shown()) > want ? lessControl(SETTING) : moreControl(SETTING);
    for (let t = 0; t <= controls().length && focus.on(core.screen(), controls()) !== arrow; t += 1) key(core, focus, TAB);
    if (focus.on(core.screen(), controls()) !== arrow) throw new Error(`${where}: the focus does not reach "${arrow}" by Tab.`);
    key(core, focus, ENTER);
  }
  const showed = shown();
  for (let n = 0; n <= controls().length && core.screen().id !== PAUSE; n += 1) key(core, focus, ESC);
  if (core.screen().id !== PAUSE) throw new Error(`${where}: Escape does not lead back to the Pause; the screen is ${JSON.stringify(core.screen())}.`);
  return showed;
}

/** A ride with its first hand taken and the ride on again; then the Pause, where `set` is laid in the row, and the ride on: the second hand's first press. */
async function secondHand(window: string, set?: string): Promise<{ taken: number; rules: number }> {
  const at = await page(window, true);
  expect(at.core.act(RIDE)).toBe('screen');
  at.core.step();
  handTaken(at, `${window}, the first hand`);
  stepUntil(at.core, `${window}: the ride after the first hand`, () => at.core.screen().id === HUD);
  pauseOf(at.core);
  if (set !== undefined) at.core.store.setSetting(SETTING, choiceValue(set));
  rideOn(at.core);
  const taken = handTaken(at, `${window}, the second hand${set === undefined ? '' : ` with ${set} s set`}`);
  return { taken, rules: rulesGuard(at.core) };
}

describe('fault 46, row O3146, (b): the row changed inside a ride, under the Pause', () => {
  for (const window of WINDOWS) {
    it(`${window}: (b) 4. THE HAND: the row set between two hands; the second hand counts the choice, and the rules hold it`, { timeout: KEPT_AND_CHANGED_MS }, async () => {
      const plain = await secondHand(window);
      expect(plain.rules, `${window}: THE CONTROL: with the row left alone the rules hold the start value on the second hand`).toBe(stepsOf(START));
      const wrong: string[] = [];
      for (const choice of OTHERS) {
        const now = await secondHand(window, choice);
        const owed = plain.taken + heardAt(stepsOf(choice)) - heardAt(stepsOf(START));
        if (now.rules !== stepsOf(choice)) wrong.push(`${choice} s set: the rules hold a guard of ${now.rules} steps, the choice is ${stepsOf(choice)}`);
        if (now.taken !== owed) wrong.push(`${choice} s set: a press of the second hand is first taken after ${now.taken} steps, owed ${owed}`);
      }
      expect(wrong, `${window}: with the row left alone a press of the second hand is first taken after ${plain.taken} steps; the entrance is ${ENTRANCE} steps`).toEqual([]);
    });
  }

  for (const window of WINDOWS) {
    it(`${window}: (b) 6. THE WALK: the row stepped to its longest choice in the Settings opened from the Pause, by the keys; the view shows it, the second hand counts it and the rules hold it`, { timeout: KEPT_AND_CHANGED_MS }, async () => {
      expect(stepsOf(LONGEST), `${window}: THE CONTROL: the longest choice is not the start value`).not.toBe(stepsOf(START));
      const plain = await secondHand(window);
      const at = await page(window, true);
      expect(at.core.act(RIDE)).toBe('screen');
      at.core.step();
      handTaken(at, `${window}, the first hand`);
      stepUntil(at.core, `${window}: the ride after the first hand`, () => at.core.screen().id === HUD);
      pauseOf(at.core);
      const showed = setByTheWalk(at.core, LONGEST, window);
      expect(choiceAt(ROW, showed), `${window}: the row shows ${JSON.stringify(showed)} after the walk`).toBe(ROW.choices.indexOf(LONGEST));
      rideOn(at.core);
      const taken = handTaken(at, `${window}, the second hand after the walk`);
      expect(rulesGuard(at.core), `${window}: the guard the rules hold on the second hand, in steps`).toBe(stepsOf(LONGEST));
      expect(taken, `${window}: a press of the second hand is first taken after as many steps as the choice owes; with the row left alone after ${plain.taken}`).toBe(plain.taken + heardAt(stepsOf(LONGEST)) - heardAt(stepsOf(START)));
      if (window !== WIDE) return;
      stepUntil(at.core, `${window}: the ride after the second hand`, () => at.core.screen().id === HUD);
      expect(collectDead(at, `${window}, after the walk`), `${window}: the steps Collect is dead on the next chest's summary`).toBe(stepsOf(LONGEST));
    });
  }

  for (const window of WINDOWS) {
    it(`${window}: (b) 7. UNDER REDUCE MOTION: Reduce Motion and the row set under the Pause; a press of the next hand is first taken when the longer of the shorter entrance and what is left of the rules' guard has gone`, { timeout: KEPT_AND_CHANGED_MS }, async () => {
      expect(CALM_ENTRANCE, `${window}: THE CONTROL: the entrance under Reduce Motion is shorter than the longest choice of the row`).toBeLessThan(stepsOf(LONGEST));
      const wrong: string[] = [];
      for (const choice of ROW.choices) {
        const at = await page(window, true);
        ridePaused(at.core);
        at.core.store.setSetting(MOTION, MOTION_ON);
        at.core.store.setSetting(SETTING, choiceValue(choice));
        rideOn(at.core);
        handOpen(at, `${window}, ${choice} s set`);
        expect(at.core.options().reduceMotion, `${window}, ${choice} s set: THE CONTROL: the page rides calm`).toBe(true);
        const open = at.core.state()!.run.overlay;
        if (open === null || open.kind !== HAND_KIND) throw new Error(`${window}, ${choice} s set: the screen is the hand's and no hand is open.`);
        const left = Math.max(0, open.inputFrom - at.core.state()!.run.gateTick);
        const rules = rulesGuard(at.core);
        const taken = pressTaken(at.core, `${window}, ${choice} s set`);
        const owed = Math.max(CALM_ENTRANCE, left);
        if (rules !== stepsOf(choice)) wrong.push(`${choice} s set: the rules hold a guard of ${rules} steps, the choice is ${stepsOf(choice)}`);
        if (taken !== owed) wrong.push(`${choice} s set: a press of the hand is first taken after ${taken} steps, owed ${owed} (the entrance ${CALM_ENTRANCE}, left of the rules' guard ${left})`);
      }
      expect(wrong).toEqual([]);
    });
  }

  it('(b) 5. THE CHEST: the row set under the Pause; after Not now, Collect is dead on the summary the show\'s own end draws for the steps of the choice', { timeout: KEPT_AND_CHANGED_MS }, async () => {
    const wrong: string[] = [];
    for (const choice of [START, ...OTHERS]) {
      const at = await page(WIDE, false);
      ridePaused(at.core);
      if (choice !== START) at.core.store.setSetting(SETTING, choiceValue(choice));
      rideOn(at.core);
      const dead = collectDead(at, `${choice} s set`);
      if (dead !== stepsOf(choice)) wrong.push(`${choice} s set: Collect is dead for ${dead} steps, owed ${stepsOf(choice)}`);
    }
    expect(wrong).toEqual([]);
  });
});
