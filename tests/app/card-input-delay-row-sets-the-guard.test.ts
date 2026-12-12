// THE CARD INPUT DELAY A PLAYER SETS IN THE SETTINGS IS THE GUARD OF HIS HAND
// (floor reader 7's fault 46, found Dec 11, 2026, 9:42 AM MT, on the walk of the Settings' Gameplay group).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md, the table of settings, the row `Card input delay`
// (`card_input_delay_s`; choices `0.00`, `0.20`, `0.35`, `0.50`, in seconds; Account save): "Guard delay after
// a hand opens, rerolls or refills before a card commit is accepted (owned by `BALANCE-feel.md`, mirrored in
// `BALANCE.md`; Exact Rules B5, LR91). Focus still moves during the guard." Exact rules B5: "Each new hand,
// reroll and refill resets the `card_input_delay_s` guard and needs release plus a new press. Focus can
// navigate during the guard, not commit."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He opens the Settings, the Gameplay group, and sets Card input
// delay to its longest choice, to be safe from a press made as a hand opens: the row shows it. In his ride
// the hand takes a press as early as before, inside the delay he chose, and a card is picked. Or he sets the
// shortest: the row shows it, and the hand still drops his presses for as long as before. The row is live,
// keeps what he chose, and changes nothing.
//
// WHY, by reading. The row's value is held by the store (src/app/store.ts `setSetting`). The guard is laid
// by the rules from the data's number of the same name, the plan's start value (src/sim/cards/index.ts
// `guard`, src/sim/chests/index.ts, src/sim/rider/index.ts: `ctx.data.number('card_input_delay_s')`), and the
// app waits for the rules' `inputFrom` (src/app/core.ts, "card_input_delay_s: the rules take no press on an
// overlay before its inputFrom"). Nothing carries the store's value to the rules: the options the app sends
// them name Reduce Motion and Quick Chests alone (src/sim/contract/inputs.ts, the input `options`). THE CURE
// LIES IN FILES THAT ARE NOT FLOOR READER 7's (the rules' contract, the core): this file is the failing test
// alone.
//
// WHAT IS HELD, under Node, on every window, by the keys from the Title:
//   1. THE CONTROL, green before and after: the row takes each of its choices by its two arrows, and the
//      view shows the choice; with the plan's start value set, the guard of the first hand is the one this
//      file measures all others against;
//   2. for each choice of the row, the guard of the first hand of the ride (the rules' `inputFrom` less the
//      gate's tick at the step the hand opened) differs from the guard under the start value by as many
//      steps as the two choices differ in seconds;
//   3. with the longest choice set, a press made on the hand at the step where the hand under the start
//      value first takes one is not taken: it lies inside the delay he chose.
// NOT HELD HERE: a reroll and a refill; the chest's guard and the revive prompt's (the rules read the same
// number for them; the plan's row names the hand); the hand's own moment before it rests (the app's gate,
// kit/addenda/037 rule 10), which is why the shortest choice is held by the guard's length (2) and not by a
// press; a save read back; a built page.
// No number of the game is typed: the choices are the plan's row read by src/ui/settings-rows.ts, the steps
// of a choice are the rules' own `ticksOf`, the group is the tab that shows the row. What is typed is the
// keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { ticksOf } from '../../src/sim/contract/index';
import { lessControl, moreControl } from '../../src/ui/binders/settings';
import { RIDE } from '../../src/ui/binders/title';
import { choiceAt, choiceValue, settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { WINDOW_NAMES, composed, handLimit, makeCore } from './helpers';

/** The limit of a test of this file: it rides the real loop from the Title to a first hand, once for each choice of the row, on one window. */
const RIDE_MS = RIDES_REAL_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SETTING = 'card_input_delay_s';
const TITLE = 'title';
const HAND_SCREEN = 'level_up';
const HAND_KIND = 'hand';
const TAB_ROLE = 'tab';
const ENTER = 'Enter';
const TAB = 'Tab';
const ESC = 'Escape';
const PAGE: KeyGround = 'page';
const ON_HAND: KeyGround = 'hand';
const NOT_TAKEN = 'none';

/** The plan's row, which is a row of choices. */
function planRow(): ChoiceRow {
  const row = settingRow(SETTING);
  if (row === null || row.kind !== 'choice') throw new Error(`The plan's table of settings holds no row of choices "${SETTING}".`);
  return row;
}
const ROW = planRow();
/** The choice the plan starts with. */
const START = ROW.choices[choiceAt(ROW, ROW.default)]!;
const stepsOf = (choice: string): number => ticksOf(Number(choiceValue(choice)));
/** The longest choice of the row. */
const LONGEST = ROW.choices.reduce((most, choice) => (stepsOf(choice) > stepsOf(most) ? choice : most));

interface Hands { core: Core; focus: Focus }
const controls = (h: Hands) => composed(h.core).controls;
/** A key pressed once on the ground given; what the taker said, null where the key says nothing there. */
function key(h: Hands, code: string, ground: KeyGround): string | null {
  h.focus.on(h.core.screen(), controls(h));
  const intent = keyIntent(code, ground, false, h.core.bindings());
  return intent === null ? null : takeIntent(h.core, h.focus, controls(h), intent);
}
const shown = (h: Hands): string | number => (h.core.view() as { values: Record<string, string | number> }).values[SETTING]!;

/** From the Title: the Settings, the group that shows the row, the row stepped to `choice` by its arrows, by the keys; back to the Title. What the view showed of the row. */
function setByTheRow(h: Hands, choice: string): string | number {
  h.core.act(SETTINGS);
  const arrows = [lessControl(SETTING), moreControl(SETTING)];
  const group = controls(h).filter((c) => c.role === TAB_ROLE).find((tab) => { h.core.act(tab.id); return controls(h).some((c) => arrows.includes(c.id)); });
  if (group === undefined) throw new Error(`No group of the Settings shows the row "${SETTING}".`);
  const want = ROW.choices.indexOf(choice);
  for (let n = [].length; n < ROW.choices.length && choiceAt(ROW, shown(h)) !== want; n += 1) {
    const arrow = choiceAt(ROW, shown(h)) > want ? lessControl(SETTING) : moreControl(SETTING);
    for (let t = [].length; t <= controls(h).length && h.focus.on(h.core.screen(), controls(h)) !== arrow; t += 1) key(h, TAB, PAGE);
    if (h.focus.on(h.core.screen(), controls(h)) !== arrow) throw new Error(`The focus does not reach "${arrow}" by Tab.`);
    key(h, ENTER, PAGE);
  }
  const showed = shown(h);
  for (let n = [].length; n <= controls(h).length && h.core.screen().id !== TITLE; n += 1) key(h, ESC, PAGE);
  if (h.core.screen().id !== TITLE) throw new Error(`Esc does not lead back to the Title; the screen is ${JSON.stringify(h.core.screen())}.`);
  return showed;
}

interface Measured { choice: string; showed: string | number; guard: number; firstTaken: number }
/** The ride to the first hand with `choice` set by the row: the guard's length in steps, and after how many steps on the hand a press of Enter is first taken. */
function measure(window: string, choice: string, pressAt: number | null = null): Measured & { said: string | null } {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  const h: Hands = { core, focus: new Focus() };
  const showed = setByTheRow(h, choice);
  core.act(RIDE);
  let before = [].length;
  for (let n = [].length; core.screen().id !== HAND_SCREEN; n += 1) {
    if (n >= handLimit()) throw new Error(`${window}: no hand in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
    before = core.state()?.run.gateTick ?? before;
    if (!core.step()) throw new Error(`${window}: the ride ended before a hand.`);
  }
  const open = core.state()!.run.overlay;
  if (open === null || open.kind !== HAND_KIND) throw new Error(`${window}: the screen is the hand's and no hand is open.`);
  const guard = open.inputFrom - before;
  // One press alone, at the step asked (3 of the header).
  if (pressAt !== null) {
    for (let n = [].length; n < pressAt; n += 1) core.step();
    return { choice, showed, guard, firstTaken: pressAt, said: key(h, ENTER, ON_HAND) };
  }
  // A press at every step, until one is taken: a press not taken is dropped, not kept (exact rules B5).
  let firstTaken = [].length;
  for (; firstTaken <= handLimit(); firstTaken += 1) {
    if (key(h, ENTER, ON_HAND) !== NOT_TAKEN) break;
    core.step();
  }
  return { choice, showed, guard, firstTaken, said: null };
}
const cache = new Map<string, Measured[]>();
/** Each choice of the row measured once on a window. */
function measured(window: string): Measured[] {
  let all = cache.get(window);
  if (all === undefined) { all = ROW.choices.map((choice) => measure(window, choice)); cache.set(window, all); }
  return all;
}

describe('the Card input delay set by its row of the Settings is the guard of the hand (GAME-PLAN-settings.md, the row `card_input_delay_s`; exact rules B5)', () => {
  it('the row holds the plan\'s start value among its choices, and a longest that is longer than the start', { timeout: RIDE_MS }, () => {
    expect(ROW.choices).toContain(START);
    expect(stepsOf(LONGEST)).toBeGreaterThan(stepsOf(START));
  });

  for (const window of WINDOWS) {
    it(`${window}: THE CONTROL: the row takes each of its choices by its arrows and the view shows it`, { timeout: RIDE_MS }, () => {
      expect(measured(window).map((m) => m.showed)).toEqual(ROW.choices.map((choice) => choiceValue(choice)));
    });

    it(`${window}: the guard of the first hand is longer or shorter than under the start value by the steps the choice differs from it`, { timeout: RIDE_MS }, () => {
      const all = measured(window);
      const start = all.find((m) => m.choice === START)!;
      const wrong = all
        .map((m) => ({ choice: m.choice, guard: m.guard, owed: start.guard + stepsOf(m.choice) - stepsOf(START) }))
        .filter((m) => m.guard !== m.owed)
        .map((m) => `${m.choice} s set: the guard is ${m.guard} steps, owed ${m.owed}`);
      expect(wrong, `${window}: the start value ${START} s gives a guard of ${start.guard} steps`).toEqual([]);
    });

    it(`${window}: with the longest choice set, a press at the step where the hand under the start value first takes one is not taken`, { timeout: RIDE_MS }, () => {
      const start = measured(window).find((m) => m.choice === START)!;
      // The control of this case: under the start value a press is taken there (it is how the step was found).
      expect(measure(window, START, start.firstTaken).said, `${window}: under ${START} s`).not.toBe(NOT_TAKEN);
      expect(start.firstTaken, `${window}: the step lies inside the longest choice`).toBeLessThan(stepsOf(LONGEST));
      expect(measure(window, LONGEST, start.firstTaken).said, `${window}: under ${LONGEST} s, a press ${start.firstTaken} steps after the hand opened`).toBe(NOT_TAKEN);
    });
  }
});
