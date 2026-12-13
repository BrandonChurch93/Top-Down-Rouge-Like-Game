// THE APP'S OWN COUNTS OF THE GUARD FOLLOW THE CARD INPUT DELAY A PLAYER SET
// (fault 46, the keeper's row O3146; the lead's sa98 of Dec 11, 2026: "the three counts read the players
// value"; floor reader 7's word of 10:48 AM MT: the two mirrors "must turn with the rules").
//
// THE PLAN. game-plan/GAME-PLAN-settings.md, the row `Card input delay` (`card_input_delay_s`): "Guard delay
// after a hand opens, rerolls or refills before a card commit is accepted". kit/addenda/037, rule 10: a press
// of the hand is heard when the entrance's own length has gone and the rules' guard has run out; the app holds
// the rules for the entrance's length less the guard, so the two end on one step where the length is the
// longer (src/app/hand-moment/index.ts, THE GATE). kit/addenda/030, rule 7: the summary a chest's show draws
// by its own end arms only after the guard, counted by the app (src/app/chest-show/index.ts, `arm`).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. The rules count the guard he set (the cure of the row, the
// contract's `optionNumber`); the app's two counts still read the data's start value. With a longer delay set
// his first press on a hand is dropped for longer than the entrance and longer than his delay: the app held
// the rules by the old guard and the new one ran after it. With another delay set, the summary of a chest
// after Not now takes Collect earlier or later than the delay he chose.
//
// WHAT IS HELD, under Node:
//   1. THE HAND, on every window, on a core that counts the moment: for each choice of the row, the first
//      press taken on the first hand comes later than under the start value by as many steps as the longer of
//      the entrance and the guard is longer, and by none where the entrance is the longer of both;
//   2. THE CHEST, on the wide window: for each choice of the row, after Not now on a chest with a change ready,
//      Collect is dead on the summary the show's own end draws for as many steps as the choice says.
// NOT HELD HERE: a reroll, a refill and a chain's swap; a change of the row inside a ride; a built page; the
// limit of a hand the page hands a check (src/app/game.ts, `handLimitSteps`).
// No number of the game is typed: the choices are the plan's row read by src/ui/settings-rows.ts, the steps of
// a choice the rules' own `ticksOf`, the entrance's length the moment's own reader's. What is typed is the
// keyboard's own name of a key (W3C UI Events, KeyboardEvent.code) and the names of controls and screens.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { momentData } from '../../src/app/hand-moment/data';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { fusions } from '../../src/data/index';
import { ALWAYS_OPEN } from '../../src/sim/cards/pool';
import { buildModules, ticksOf } from '../../src/sim/index';
import type { Ctx, Modules, Recipe, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { RIDE } from '../../src/ui/binders/title';
import { choiceAt, choiceValue, settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, handLimit, makeCore, windowOf } from './helpers';

const RIDE_MS = RIDES_REAL_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SETTING = 'card_input_delay_s';
const HAND_SCREEN = 'level_up';
const CHOICE_SCREEN = 'evolve_fuse_choice';
const SUMMARY = 'summary';
const ENTER = 'Enter';
const ON_HAND: KeyGround = 'hand';
const NOT_TAKEN = 'none';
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
/** The entrance's own length in steps, as the moment's reader reads it; the page of a test is not calm. */
const ENTRANCE = ticksOf(momentData().inputOpensS);
/** The steps the longer of the entrance and the guard takes: where a press of the first hand is first heard. */
const heardAt = (choice: string): number => Math.max(ENTRANCE, stepsOf(choice));

/** The ride to the first hand with `choice` set, on a core that counts the moment: after how many steps on the hand a press of Enter is first taken. */
function firstTaken(window: string, choice: string): number {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.setAttached({ keyboard: true });
  core.store.setSetting(SETTING, choiceValue(choice));
  const focus = new Focus();
  core.act(RIDE);
  for (let n = 0; core.screen().id !== HAND_SCREEN; n += 1) {
    if (n >= handLimit()) throw new Error(`${window}: no hand in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
    if (!core.step()) throw new Error(`${window}: the ride ended before a hand.`);
  }
  for (let n = 0; n <= handLimit(); n += 1) {
    const controls = composed(core).controls;
    focus.on(core.screen(), controls);
    const intent = keyIntent(ENTER, ON_HAND, false, core.bindings());
    if (intent !== null && takeIntent(core, focus, controls, intent) !== NOT_TAKEN) return n;
    core.step();
  }
  throw new Error(`${window}: no press of the hand is taken in ${handLimit()} steps with ${choice} s set.`);
}

/** A fusion whose parents every ride may hold: a change to stand ready, as tests/app/chest-show/wiring.test.ts finds its own. */
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const READY: Recipe = { into: FUSION, kind: 'fuse', from: [...fusions[FUSION]!.parents] as Recipe['from'] };
/** The rules of the game with a chest dropped under the rider on the first step after the start, and one change ready. */
function withChest(): Modules {
  const base = buildModules();
  let dropped = false;
  return {
    ...base,
    weapons: { ...base.weapons, readyRecipes: () => [structuredClone(READY)] },
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        if (dropped) return;
        dropped = true;
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}
const showStands = (core: Core): boolean => ((core.ui() as { chestShow?: unknown }).chestShow ?? null) !== null;
function stepUntil(core: Core, what: string, there: () => boolean): void {
  for (let n = 0; !there(); n += 1) {
    if (n >= handLimit()) throw new Error(`The chest: ${what} did not come in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
    core.step();
  }
}
/** A chest with a change ready, `choice` set: after Not now the show plays out by itself; for how many steps Collect is then dead on the summary it drew. */
function collectDead(choice: string): number {
  const core = makeCore(undefined, undefined, withChest);
  core.store.setSetting(SETTING, choiceValue(choice));
  core.act(RIDE);
  stepUntil(core, 'the choice of the change', () => core.screen().id === CHOICE_SCREEN);
  // Not now is pressed at every step until the rules take it: their own guard of the choice is the player's too.
  stepUntil(core, 'Not now taken', () => core.act(NOT_NOW) !== NOT_TAKEN);
  stepUntil(core, 'the summary under the show', () => chestOf(core.state()!)?.stage === SUMMARY && showStands(core));
  stepUntil(core, 'the show\'s own end', () => !showStands(core));
  for (let n = 0; n <= handLimit(); n += 1) {
    if (core.act(COLLECT) !== NOT_TAKEN) return n;
    core.step();
  }
  throw new Error(`The chest: Collect is not taken in ${handLimit()} steps with ${choice} s set.`);
}

describe('the app\'s own counts of the guard follow the Card input delay the player set (fault 46, row O3146)', () => {
  it('the row holds a choice that differs from the start value', { timeout: RIDE_MS }, () => {
    expect(ROW.choices.some((choice) => stepsOf(choice) !== stepsOf(START))).toBe(true);
  });

  for (const window of WINDOWS) {
    it(`${window}: THE HAND: a press of the first hand is first taken when the longer of the entrance and the delay set has gone`, { timeout: RIDE_MS }, () => {
      const start = firstTaken(window, START);
      const wrong = ROW.choices
        .map((choice) => ({ choice, taken: firstTaken(window, choice), owed: start + heardAt(choice) - heardAt(START) }))
        .filter((m) => m.taken !== m.owed)
        .map((m) => `${m.choice} s set: first taken after ${m.taken} steps, owed ${m.owed}`);
      expect(wrong, `${window}: under the start value ${START} s a press is first taken after ${start} steps; the entrance is ${ENTRANCE} steps`).toEqual([]);
    });
  }

  it('THE CHEST: after Not now, Collect is dead on the summary the show\'s own end draws for the steps of the delay set', { timeout: RIDE_MS }, () => {
    const wrong = ROW.choices
      .map((choice) => ({ choice, dead: collectDead(choice), owed: stepsOf(choice) }))
      .filter((m) => m.dead !== m.owed)
      .map((m) => `${m.choice} s set: Collect is dead for ${m.dead} steps, owed ${m.owed}`);
    expect(wrong).toEqual([]);
  });
});
