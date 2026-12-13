// NO CLIFF AT THE STALL LENGTH WHILE A MOMENT OF THE APP STANDS OVER THE RIDE (the keeper's row O3473 of
// work/OWED.md; the lead's sp3 and sp4 A, Dec 12, 2026).
//
// THE RULING (sp3): "while a hand, a chest's show or a prompt stands over the ride, a picture over the stall
// length runs the cap of steps ... NOTHING ELSE MOVES". sp4 A: ALL FIVE moments that the app counts in the
// steps of its loop (the hand's moment, the chest's show, the reveal of a change, the death moment, the rest
// after a window change), ONE RULE in ONE place, the failing test first: ONE file, a clause a moment on
// `core.frame()` just under and just over the stall length.
// THE RULE IS FOR FOUR OF THEM. The fifth, the rest after a window change, is OUT of the row (the lead's pr273
// of Dec 13, 2026, 2:50 AM MT, way (c), which corrects sp4 A in this one point: "It goes OUT of the row and
// stays wholly as built on main: a picture over the stall length in that rest runs one step and is told as a
// stall, the Pause by the players switch"; game-plan/BALANCE-feel.md l.412 and l.536 name no exception, and
// after a small change the ride goes on by itself, so a Pause at a stall there still guards the player). The
// fifth clause of this file PINS that rest as built: green before the cure and after it.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a seat that draws a picture in a little under half a second
// the cards of a hand rise, the chest's show plays and the death moment passes at the loop's capped pace. On
// a seat a little slower, a little OVER the stall length, each picture takes ONE step: the same hand rises
// many times slower, the chest's show crawls, and the knight lies many times longer before Defeat opens. The
// pace falls off a cliff at the stall length (floor reader 1's probe v3 of the built page, Dec 12, 2026,
// 8:51 to 9:04 PM MT).
//
// WHY, by reading src/app/core.ts `frame`: a stalled frame "runs no tick; its Pause is taken by one step so
// that the screen shows it" (one step, whatever stands). Under a hand, a chest or a prompt no Pause is raised
// (the lead's row of Dec 5, 2026), and the one step stayed.
//
// HOW IT IS HELD. Each clause brings two rides to the same step of the same moment, hands one a picture just
// under the stall length and the other one just over it, and counts the steps the app took by the moment's own
// count. Just over must take what just under takes; and no Pause stands after either.
// THE COUNTS: the hand's moment by its own step (`RunFacts.handMoment.step`: the rules' gate stands while the
// cards rise); the chest's show and the reveal by the rules' gate, which the app steps once a step of its
// loop; the death moment by the steps it has left.
// NOT HELD HERE: a Pause or the lost controller's prompt over any of them (the rule is not theirs).
// No number of the game is typed: the stall length is the data's, "just" is one step of the rules' clock.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { frameStallPauseS, fusions, settingNumber, weapons } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules, stepHz } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { SKIP } from '../../src/ui/binders/fusion';
import { RIDE } from '../../src/ui/binders/title';
import { flagWords } from '../../src/ui/settings-rows';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, handLimit, makeCore, stepTo, windowOf } from './helpers';

/** The limit of a test of this file: two rides on the real loop to one moment. */
const TEST_MS = RIDES_REAL_LOOP_MS;
/** "Just": one step of the rules' clock, in seconds. */
const just = (): number => 1 / stepHz();
const UNDER = (): number => frameStallPauseS() - just();
const OVER = (): number => frameStallPauseS() + just();
const ONE = 1;
/** The player's switch (game-plan/BALANCE-feel.md l.536), and its words for on and off. */
const SWITCH = 'pause_on_focus_loss';
const [ON, OFF] = flagWords();
/** How many times the ride was told its focus was lost. */
const lost = (core: Core): number => core.replay()!.inputs.filter((i) => i.type === 'focusLost').length;

// A chest with one change ready, dropped under the rider at the first tick (as tests/app/reveal.test.ts lays it).
const FIRST = 1;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const EVOLVE: Recipe = { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] };
function withChest(): Modules {
  const base = buildModules();
  return {
    ...base,
    weapons: { ...base.weapons, readyRecipes: () => [structuredClone(EVOLVE)] },
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        if (state.clock.tick !== FIRST) return;
        for (const parent of [PARENT_A, PARENT_B]) {
          for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
          ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
        }
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}

const gate = (core: Core): number => core.state()!.run.gateTick;
/** The steps the app took in one picture of `frameS`, by the count `of`; no Pause may stand after it. */
function taken(core: Core, frameS: number, of: (core: Core) => number): number {
  const before = of(core);
  const screen = core.screen().id;
  expect(core.state()!.run.pause, 'no Pause stands before the picture').toBeNull();
  core.frame(frameS);
  expect(core.state()!.run.pause, 'the picture raises no Pause').toBeNull();
  expect(core.ui().selfPause ?? null).toBeNull();
  expect(core.screen().id, 'the screen stands').toBe(screen);
  return Math.abs(of(core) - before);
}
/** The clause: two rides at the same moment; just over the stall length takes the steps just under takes. */
function noCliff(at: () => Core, of: (core: Core) => number): void {
  const under = taken(at(), UNDER(), of);
  const over = taken(at(), OVER(), of);
  expect(under, 'a picture just under the stall length takes the loop\'s capped steps').toBeGreaterThan(ONE);
  expect(over, `a picture just over the stall length takes the steps one just under it takes (${under})`).toBe(under);
}

describe('no cliff at the stall length while a moment of the app stands over the ride (O3473)', () => {
  it('1. the hand\'s moment: the cards of a Level up hand rise at the same pace', () => {
    noCliff(() => {
      const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
      core.act(RIDE);
      stepTo(core, 'level_up');
      expect(core.ui().handMoment ?? null, 'the hand\'s moment is counted').not.toBeNull();
      return core;
    }, (core) => core.ui().handMoment?.step ?? NaN);
  }, TEST_MS);

  it('2. the chest\'s show: it plays at the same pace', () => {
    noCliff(() => {
      const core = makeCore(undefined, undefined, withChest);
      core.act(RIDE);
      stepTo(core, 'chest');
      expect(core.ui().chestShow ?? null, 'the chest\'s show stands').not.toBeNull();
      return core;
    }, gate);
  }, TEST_MS);

  it('3. the reveal of a change: its moments pass at the same pace', () => {
    noCliff(() => {
      const core = makeCore(undefined, undefined, withChest);
      core.act(RIDE);
      for (let n = 0; n < handLimit() && core.screen().id !== 'evolve_fuse_choice'; n++) {
        if (core.screen().id === 'chest') core.act(SKIP);
        core.step();
      }
      expect(core.screen().id).toBe('evolve_fuse_choice');
      for (let n = 0; n < handLimit() && gate(core) < core.state()!.run.overlay!.inputFrom; n++) core.step();
      expect(core.act('card:0')).toBe('input');
      core.step();
      expect(chestOf(core.state()!)!.stage).toBe('summary');
      expect(core.ui().reveal ?? null, 'the reveal of the change stands').not.toBeNull();
      return core;
    }, gate);
  }, TEST_MS);

  it('4. the death moment: the knight lies as long before Defeat opens', () => {
    noCliff(() => {
      const core = makeCore();
      core.act(RIDE);
      core.step();
      const state = core.state()!;
      state.rider.reviveLeft = 0;
      state.rider.hp = 0;
      for (let n = 0; n < handLimit() && core.state()!.run.end === null; n++) core.step();
      expect(core.state()!.run.end?.route).toBe('death');
      expect(core.ui().deathMomentLeft ?? 0).toBeGreaterThan(0);
      return core;
    }, (core) => core.ui().deathMomentLeft ?? 0);
  }, TEST_MS);

  it('5. PINNED AS BUILT (pr273, way (c)): in the rest after a window change a picture over the stall length is a stall: one step, told once, and the Pause by the player\'s switch', () => {
    /**
     * A ride of the plain field with the player's switch as said, resting after a window change (`changed`) or
     * not: whether the rules' freeze stands as the picture of `frameS` is handed to it, and what stands after:
     * a Pause, the tellings of a focus lost, and the steps the app took by the rules' gate.
     */
    const rest = (frameS: number, on: boolean, changed = true): { frozen: boolean; pause: boolean; told: number; steps: number } => {
      const core = makeCore();
      core.store.setSetting(SWITCH, on ? ON! : OFF!);
      core.act(RIDE);
      for (let n = 0; n < stepHz(); n++) core.step();
      if (changed) {
        core.setWindow(windowOf('wide'));
        // The step that takes the freeze.
        core.step();
      }
      const frozen = core.state()!.run.frozen;
      expect(core.state()!.run.pause, 'no Pause stands before the picture').toBeNull();
      const before = lost(core);
      const from = gate(core);
      core.frame(frameS);
      return { frozen, pause: core.state()!.run.pause !== null, told: lost(core) - before, steps: gate(core) - from };
    };
    // THE REST STANDS as the picture is handed, and only where the window was changed (the control).
    expect(rest(UNDER(), true, false).frozen, 'a ride whose window was not changed does not rest').toBe(false);
    const under = rest(UNDER(), true);
    expect(under.steps, 'a picture just under the stall length takes the loop\'s capped steps in the rest').toBeGreaterThan(ONE);
    expect(under, 'just under: the rest stands, no stall is told and no Pause stands').toEqual({ frozen: true, pause: false, told: 0, steps: under.steps });
    expect(rest(OVER(), true), 'just over, the switch on: one step, the stall told once, and the Pause stands').toEqual({ frozen: true, pause: true, told: ONE, steps: ONE });
    expect(rest(OVER(), false), 'just over, the switch off: one step, nothing told and no Pause').toEqual({ frozen: true, pause: false, told: 0, steps: ONE });
  }, TEST_MS);
});
