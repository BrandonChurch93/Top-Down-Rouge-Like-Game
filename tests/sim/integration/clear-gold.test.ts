// The bed's question of the contract's revision 1 (16): at the Clear, is the gold of a chest never opened
// credited ONCE? No whole run of the bed reaches a Clear yet, so this ride is brought to one: every module is
// the real one of src/sim/index.ts, but the enemies' move, which here drops an elite's chest off camera and
// then says the last boss died. The chests give the raw sum (payUnopened), the field credits it through the
// land's factor and the Gold gain. No number of the game is typed: the Gold gain comes from ranks of the
// permanent upgrade in the start and is read back from build.derived.
import { describe, expect, it } from 'vitest';
import { landGoldFactor } from '../../../src/sim/field/index';
import { buildModules, checkReplay, createSim, ticksOf } from '../../../src/sim/index';
import type { Modules, RunStart, Sim, SimEvent } from '../../../src/sim/index';
import { BED_SEEDS, data, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

const DROP = 1;
const CLEAR = DROP + 1;
/** As many ranks of the Gold upgrade as a hand has cards: a number of the data, enough to stand above one. */
const goldStart: RunStart = { ...start, permanentRanks: { ...start.permanentRanks, up_gold: data.number('hand_size') } };
/** Long enough for the settlement and the last overlay's guard, twice over. */
const STEPS = 2 * (ticksOf(data.number('victory_settle_s')) + ticksOf(data.number('card_input_delay_s'))) + CLEAR;

function modules(): Modules {
  const real = buildModules();
  return {
    ...real,
    enemies: {
      ...real.enemies,
      move(state, ctx) {
        if (state.clock.tick === DROP) ctx.modules.chests.drop(state, ctx, { x: state.rider.pos.x + state.meta.start.view.w, y: state.rider.pos.y }, 'elite');
        if (state.clock.tick === CLEAR) state.clock.held = 'cleared';
      },
    },
  };
}

function ride(seed: number): { sim: Sim; events: SimEvent[]; equal: boolean } {
  const sim = createSim(goldStart, seed, 'computer', modules());
  const events: SimEvent[] = [];
  for (let i = 0; i < STEPS && sim.state.run.end === null; i++) events.push(...sim.step([]).events);
  return { sim, events, equal: checkReplay(sim.replay(), modules()).equal };
}

describe('the bed: the gold of a chest never opened, at the Clear, on the real modules', () => {
  for (const seed of BED_SEEDS) {
    it(`is credited once, through the land's factor and the Gold gain once, seed ${seed}`, () => {
      const { sim, events, equal } = ride(seed);
      const { state, ctx } = sim;
      expect(state.run.end?.route).toBe('clear');
      const dropped = events.filter((e) => e.type === 'chestDropped');
      expect(dropped.length).toBe(DROP);
      expect(events.some((e) => e.type === 'chestOpened')).toBe(false);
      const chest = state.field.chests[0]!;
      const raw = chest.baseGold;
      const mult = state.build.derived.goldMult;
      expect(raw).toBeGreaterThan(0);
      expect(mult).toBeGreaterThan(1);
      const once = raw * landGoldFactor(state, ctx) * mult;
      console.log(`BED the clear's gold, seed ${seed}: the chest's raw base ${raw}, the Gold gain ${mult}, the land's factor ${once / raw / mult}; chest_gold_at_end ${String(state.gold.lines['chest_gold_at_end'])}, gold.chestGoldAtEnd ${state.gold.chestGoldAtEnd}, collected ${state.gold.collected}, banked ${state.gold.banked}`);
      // Neither the raw sum (never multiplied), nor twice multiplied, nor paid twice.
      expect(state.gold.lines['chest_gold_at_end']).toBe(once);
      expect(state.gold.chestGoldAtEnd).toBe(once);
      // The chest is closed, and asked again the chests give nothing.
      expect(chest.opened).toBe(true);
      expect(ctx.modules.chests.payUnopened(state, ctx)).toBe(raw - raw);
      // The rider stood still and no body came: the chest's gold is all the gold of the run, in it once.
      expect(state.gold.collected).toBe(once);
      expect(equal).toBe(true);
    });
  }
});
