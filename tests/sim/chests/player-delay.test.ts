// FAULT 46 (row O3146 of work/OWED.md, found by floor reader 7): the row Card input delay of the Settings shows
// and keeps the player's value and nothing reads it. On main 567ee9a4 a chest's guard was the data's number
// (src/sim/chests/index.ts l.128, `ctx.data.number('card_input_delay_s')`), whatever the player chose; these
// tests were red there, and the guard reads the player's number through the contract's `optionNumber` since.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.58 (the row: default 0.35, choices "0.00, 0.20, 0.35, 0.50"); l.18
// ("Every setting takes effect immediately without restarting a run"); game-plan/GAME-PLAN-exact-rules.md l.59,
// D7 (the reveal, and the decision it comes to); game-plan/LEAD-RULINGS.md l.482, LR359 (the evolve or fuse
// choice: a press inside the delay is ignored and starts the delay again).
//
// HELD HERE, at each value of the plan's row (../cards/player-delay.ts, planValues), in the fixture where the
// chests are real: a chest's choice opens its guard by the player's value, whether it is come to from the
// reveal or at once under Quick Chests, and a press inside it starts it anew by the same value; so do the
// chest's opening, the summary a choice goes on to, and a Redraw, which stand on the same one line of the
// rules. A run that gave no value rides on the data's number. A value changed inside a run holds from the next
// guard that opens.
//
// The lead's order of Dec 11, 2026, 10:27 AM MT (cch193): "YOUR FAILING TESTS FIRST". No number of the game is
// typed: the values are the plan's row, the default the data's, the ticks the context's own `ticks`.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settingNumber, settings } from '../../../src/data/index';
import { setOptions } from '../../../src/sim/contract/index';
import type { ChestOverlay, DataId, GroundChest, InputEvent, Recipe, State } from '../../../src/sim/contract/index';
import { RELIC_IDS, WEAPON_IDS, baseOf, partnerRelic } from '../../../src/sim/cards/pool';
import { CARRIED_FILE_MS, carry, chestOf, firstRank, rig } from '../cards/helpers';
import type { Rig } from '../cards/helpers';
import { BY_DATA, chosen, planValues } from '../cards/player-delay';

/** Every test of this file reads the plan's carried table: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const VALUES = planValues();
const ORIGIN = { x: 0, y: 0 };
const relicA = RELIC_IDS[0]!;
const odds = Object.entries(settings.chest_odds.value as Record<string, number>).map(([count, points]) => ({ count: Number(count), points }));
/** The least count a chest rolls: the one with the most room for another allocation, so that a Redraw is live. */
const LEAST = Math.min(...odds.map((o) => o.count));
const rolled = (state: State, id: number) => (state.draws.chestDrop.find((d) => d.object === id)!.outcome as { count: number }).count;

/** A rig of a later run with two things to rank and a Redraw to spend, whose player chose the value (none: the run gave no value). */
function rigOf(seconds: number | null, quickChests?: boolean): Rig {
  const options = { ...(seconds === null ? {} : chosen(seconds)), ...(quickChests === undefined ? {} : { quickChests }) };
  const r = rig({ start: { firstRun: false, options } });
  carry(r.state, r.state.meta.start.loadout.starter, firstRank());
  carry(r.state, relicA, firstRank());
  r.state.charges.redraw = settingNumber('chest_redraw_charges');
  return r;
}
/** One transformation the recording weapons module names ready: the starter's evolution, by the catalogue's own ids. */
function recipe(r: Rig): Recipe {
  const starter = r.state.meta.start.loadout.starter;
  const evolved = WEAPON_IDS.map((id): DataId => catalogue['Armoury and build IDs']!.items[id]!['Evolved ID']!.raw).find((id) => baseOf(id) === starter);
  if (evolved === undefined) throw new Error(`No evolved id for ${starter}`);
  return { into: evolved, kind: 'evolve', from: [starter, partnerRelic(starter)] };
}
/** Drop elite chests until one rolled the least count (the draws are the run's own, by the chest's id). */
function dropLeast(r: Rig): GroundChest {
  for (let i = 0; i < odds.reduce((sum, o) => sum + o.points, 0) * odds.length; i++) {
    const chest = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite');
    if (rolled(r.state, chest.id) === LEAST) return chest;
  }
  throw new Error(`No chest rolled ${LEAST}`);
}
/** Touch a chest and open it. */
function touch(r: Rig, chest: GroundChest): ChestOverlay {
  r.state.field.touchedChests.push(chest.id);
  r.ctx.modules.chests.open(r.state, r.ctx, chest.id);
  return chestOf(r.state);
}
const press = (r: Rig, input: Record<string, unknown>) => r.ctx.modules.chests.overlayInput(r.state, r.ctx, { ...input, tick: r.state.clock.tick } as unknown as InputEvent);
/** The gate's clock runs the guard out and goes on a while, as it does while a player reads: a count of the test. */
function read(r: Rig): void {
  r.state.run.gateTick = Math.max(r.state.run.gateTick, chestOf(r.state).inputFrom) + VALUES.length;
}
const NOT_NOW = { type: 'prompt', prompt: 'chestChoice', choice: null };

describe('a chest\'s guard by the player\'s value (exact-rules D7; LR359; GAME-PLAN-settings.md l.58)', () => {
  for (const value of VALUES) {
    it(`${value} s: the choice the reveal comes to opens its guard by the player's value, and so did the reveal; a press inside it starts it anew by the same value; the first press at it is taken`, () => {
      const r = rigOf(value, false);
      const delay = r.ctx.ticks(value);
      r.ready.push(recipe(r));
      const overlay = touch(r, dropLeast(r));
      expect(overlay.stage).toBe('reveal');
      expect(overlay.inputFrom).toBe(r.state.run.gateTick + delay);
      read(r);
      press(r, { type: 'skip' });
      expect(overlay.stage).toBe('choice');
      expect(overlay.inputFrom).toBe(r.state.run.gateTick + delay);
      if (delay > 0) {
        r.state.run.gateTick = overlay.inputFrom - 1;
        press(r, NOT_NOW);
        expect(overlay.stage).toBe('choice');
        expect(overlay.inputFrom).toBe(r.state.run.gateTick + delay);
      }
      r.state.run.gateTick = overlay.inputFrom;
      press(r, NOT_NOW);
      expect(overlay.stage).toBe('summary');
    });

    it(`${value} s: under Quick Chests the chest opens at its choice, under the guard of the player's value`, () => {
      const r = rigOf(value, true);
      r.ready.push(recipe(r));
      const overlay = touch(r, dropLeast(r));
      expect(overlay.stage).toBe('choice');
      expect(overlay.inputFrom).toBe(r.state.run.gateTick + r.ctx.ticks(value));
    });

    it(`${value} s: the summary a choice goes on to, and a Redraw on it, each start the guard anew by the player's value`, () => {
      const r = rigOf(value, true);
      const delay = r.ctx.ticks(value);
      r.ready.push(recipe(r));
      const overlay = touch(r, dropLeast(r));
      read(r);
      press(r, NOT_NOW);
      expect(overlay.stage).toBe('summary');
      expect(overlay.inputFrom).toBe(r.state.run.gateTick + delay);
      read(r);
      const redraws = overlay.redraws;
      press(r, { type: 'prompt', prompt: 'chestRedraw' });
      expect(overlay.redraws).toBeGreaterThan(redraws);
      expect(chestOf(r.state)).toBe(overlay);
      expect(overlay.inputFrom).toBe(r.state.run.gateTick + delay);
    });
  }

  it('a run whose player gave no value rides on the data\'s number', () => {
    const r = rigOf(null, true);
    r.ready.push(recipe(r));
    const overlay = touch(r, dropLeast(r));
    expect(overlay.inputFrom).toBe(r.state.run.gateTick + r.ctx.ticks(BY_DATA));
  });

  it('a value changed inside a run holds from the next guard that opens: the choice that stands keeps its tick, the summary after it opens by the new value', () => {
    for (const from of VALUES) {
      for (const to of VALUES.filter((v) => v !== from)) {
        const r = rigOf(from, true);
        r.ready.push(recipe(r));
        const overlay = touch(r, dropLeast(r));
        const stood = overlay.inputFrom;
        expect(stood).toBe(r.state.run.gateTick + r.ctx.ticks(from));
        setOptions(r.state, chosen(to));
        expect(overlay.inputFrom).toBe(stood);
        read(r);
        press(r, NOT_NOW);
        expect(overlay.stage).toBe('summary');
        expect(overlay.inputFrom).toBe(r.state.run.gateTick + r.ctx.ticks(to));
      }
    }
  });
});
