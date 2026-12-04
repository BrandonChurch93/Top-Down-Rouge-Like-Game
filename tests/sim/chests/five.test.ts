// The chest of five and its Redraw, whole, on the REAL rules under the loop (the manager's point 6, the lead's
// mail of Dec 2, 2026, 9:45 PM MT; game-plan/GAME-PLAN-exact-rules.md D6, l.57): the cost, the once-only, what
// is drawn anew and what is not. And the overflow as the screen needs it (game-plan/SCREENS-run.md l.590): which
// positions rank, and what the note's amount is made of. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settings } from '../../../src/data/index';
import { checkReplay } from '../../../src/sim/index';
import type { ChestPlace, SimEvent, State } from '../../../src/sim/index';
import { landGoldFactor } from '../../../src/sim/field/index';
import { chestGoldOf, chestOfFive, fiveWithOverflow, noRankChest, overflowChest, waitGuard } from './fixtures';
import type { ChestRide } from './fixtures';
import { REAL_RIDE_MS } from '../cards/helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const FIRST = 1;
const COUNTS = Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
const MOST = Math.max(...COUNTS);
const CHARGES = settingNumber('chest_redraw_charges');
const OVERFLOW = settingNumber('chest_overflow_gold');

const slots = (state: State) => [...state.build.weapons, ...state.build.relics];
const ranksOf = (state: State): Record<string, number> => Object.fromEntries(slots(state).map((s) => [s.item, s.rank]));
/** How many places each item takes: the distribution of rank totals by item (D6). */
const totals = (places: ChestPlace[]): Record<string, number> => {
  const by: Record<string, number> = {};
  for (const p of places) if (p.kind === 'rank') by[p.item!] = (by[p.item!] ?? 0) + FIRST;
  return by;
};
const of = <T extends SimEvent['type']>(events: SimEvent[], type: T) => events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
const redrawsOf = (ride: ChestRide) => ride.sim.state.draws.redraw.filter((d) => d.object === ride.chest.id);
/** Every place gives the rank one above the place before it of the same item, or above the rank carried: the copy the places are drawn against is the build as it stands, not the places shown before. */
function fromTheBuild(state: State, places: ChestPlace[]): void {
  const at: Record<string, number> = { ...ranksOf(state) };
  for (const p of places) {
    expect(p.kind).toBe('rank');
    expect(at[p.item!]).toBeDefined();
    at[p.item!]! += FIRST;
    expect(p).toEqual({ kind: 'rank', item: p.item, rank: at[p.item!], gold: 0 });
    expect(p.rank).toBeLessThanOrEqual(settingNumber('rank_cap'));
  }
}

describe('a Redraw on a chest of five (exact-rules D6)', () => {
  it('without Chest redraw owned the ride has no charge and a Redraw does nothing', () => {
    const ride = chestOfFive('summary', false);
    const { sim, overlay } = ride;
    expect(sim.state.meta.start.purchases.chestRedraw).toBe(false);
    expect(sim.state.charges.redraw).toBe(CHARGES - CHARGES);
    const places = structuredClone(overlay.places);
    const from = overlay.inputFrom;
    expect(of(sim.step([{ type: 'prompt', prompt: 'chestRedraw' }]).events, 'chestRedrawn')).toEqual([]);
    expect(overlay).toMatchObject({ stage: 'summary', places, redraws: 0, inputFrom: from });
    expect(redrawsOf(ride)).toEqual([]);
  });

  it('the cost is one charge and nothing else; the places are drawn anew against the build as it stands, with other rank totals by item; the count, the gold and the build stay; then no charge is left and the chest stands', () => {
    const ride = chestOfFive('summary', true);
    const { sim, overlay, chest } = ride;
    expect(sim.state.meta.start.purchases.chestRedraw).toBe(true);
    expect(CHARGES).toBeGreaterThan(0);
    expect(sim.state.charges.redraw).toBe(CHARGES);
    expect(overlay).toMatchObject({ stage: 'summary', count: MOST, choices: [], redraws: 0 });
    expect(overlay.places.length).toBe(MOST);
    fromTheBuild(sim.state, overlay.places);
    const build = ranksOf(sim.state);
    const gold = structuredClone(sim.state.gold);
    const base = chest.baseGold;
    expect(base).toBe(chestGoldOf(MOST));
    const seen = [JSON.stringify(totals(overlay.places))];
    // Every charge of the ride buys one Redraw of this chest.
    for (let n = FIRST; n <= CHARGES; n++) {
      const tick = sim.state.clock.tick;
      const gate = sim.state.run.gateTick;
      const events = sim.step([{ type: 'prompt', prompt: 'chestRedraw' }]).events;
      // The cost: one charge. The world stands, no gold moves, no rank is given, the chest's gold is the same.
      expect(sim.state.charges.redraw).toBe(CHARGES - n);
      expect(sim.state.clock.tick).toBe(tick);
      expect(sim.state.gold).toEqual(gold);
      expect(ranksOf(sim.state)).toEqual(build);
      expect(chest.baseGold).toBe(base);
      // What is drawn anew: which items get the positions. Not the count, not the stage, no recipe.
      expect(sim.state.run.overlay).toBe(overlay);
      expect(overlay).toMatchObject({ stage: 'summary', count: MOST, choices: [], redraws: n });
      expect(overlay.places.length).toBe(MOST);
      fromTheBuild(sim.state, overlay.places);
      // Another distribution of rank totals by item than the one that stood.
      expect(JSON.stringify(totals(overlay.places))).not.toBe(seen[seen.length - FIRST]);
      seen.push(JSON.stringify(totals(overlay.places)));
      // Drawn by the chest and the redraw's number, said once, and the summary arms after the whole delay again.
      expect(redrawsOf(ride).map((d) => d.op)).toEqual(Array.from({ length: n }, (_, i) => i));
      expect(of(events, 'chestRedrawn')).toEqual([expect.objectContaining({ id: chest.id, redraw: n })]);
      expect(overlay.inputFrom).toBe(gate + sim.ctx.ticks(settingNumber('card_input_delay_s')));
      waitGuard(sim);
    }
    // The once-only: with no charge left a Redraw changes nothing, draws nothing and says nothing.
    const places = structuredClone(overlay.places);
    const from = overlay.inputFrom;
    expect(of(sim.step([{ type: 'prompt', prompt: 'chestRedraw' }]).events, 'chestRedrawn')).toEqual([]);
    expect(sim.state.charges.redraw).toBe(CHARGES - CHARGES);
    expect(overlay).toMatchObject({ stage: 'summary', places, redraws: CHARGES, inputFrom: from });
    expect(redrawsOf(ride).length).toBe(CHARGES);
    // Collect gives the places that stand, the redrawn ones, and the chest's gold once through the field.
    const given = totals(overlay.places);
    const factor = landGoldFactor(sim.state, sim.ctx) * sim.state.build.derived.goldMult;
    const events = sim.step([{ type: 'prompt', prompt: 'chestCollect' }]).events;
    expect(sim.state.run.overlay).toBeNull();
    for (const [item, rank] of Object.entries(build)) expect(ranksOf(sim.state)[item]).toBe(rank + (given[item] ?? 0));
    expect(of(events, 'chestCollected')).toEqual([expect.objectContaining({ id: chest.id, gold: base })]);
    expect((sim.state.gold.lines['chest_gold'] ?? 0) - (gold.lines['chest_gold'] ?? 0)).toBe(base * factor);
    expect(sim.state.gold.lines['chest_overflow_gold']).toBe(gold.lines['chest_overflow_gold']);
    // The charge is the ride's, not the chest's: it does not come back with the chest closed.
    expect(sim.state.charges.redraw).toBe(CHARGES - CHARGES);
  });

  it('the same seed redraws the same places, and the ride with its Redraw is equal on replay', () => {
    const rides = [chestOfFive('summary', true), chestOfFive('summary', true)];
    expect(rides[0]!.seed).toBe(rides[FIRST]!.seed);
    for (const ride of rides) ride.sim.step([{ type: 'prompt', prompt: 'chestRedraw' }]);
    expect(rides[0]!.overlay.redraws).toBe(FIRST);
    expect(rides[0]!.overlay.places).toEqual(rides[FIRST]!.overlay.places);
    const { sim } = rides[0]!;
    waitGuard(sim);
    sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    const file = sim.replay();
    expect(file.inputs.map((input) => input.type === 'prompt' && input.prompt).filter(Boolean)).toEqual(['chestRedraw', 'chestCollect']);
    // The replay rides on the rules alone: the fixture's enemies only made the build and let the chest fall.
    const check = checkReplay(file, rides[0]!.modules());
    expect(check.equal).toBe(true);
    expect(check.checkpoints).toBeGreaterThan(0);
  });
});

describe('the overflow as the screen reads it (exact-rules D5; SCREENS-run.md l.590)', () => {
  it('the positions that rank come first, in the positions\' order; each position with no rank to give is a place of gold with no item, paying chest_overflow_gold raw; the note\'s amount is their sum', () => {
    for (const ride of [overflowChest(), fiveWithOverflow(), overflowChest('reveal'), fiveWithOverflow('reveal')]) {
      const places = ride.overlay.places;
      expect(places.length).toBe(ride.overlay.count);
      const ranking = places.filter((p) => p.kind === 'rank').length;
      expect(ranking).toBeGreaterThan(0);
      expect(ranking).toBeLessThan(places.length);
      // No position ranks after one that could not: the cards are the first `ranking` places.
      expect(places.map((p) => p.kind)).toEqual([...Array.from({ length: ranking }, () => 'rank'), ...Array.from({ length: places.length - ranking }, () => 'gold')]);
      for (const p of places.slice(ranking)) expect(p).toEqual({ kind: 'gold', item: null, rank: 0, gold: OVERFLOW });
      for (const p of places.slice(0, ranking)) expect(p.gold).toBe(0);
      // The note's amount, raw: the sum over the positions that gave no rank. It is not in the chest's stored gold.
      const note = places.reduce((sum, p) => sum + p.gold, 0);
      expect(note).toBe((places.length - ranking) * OVERFLOW);
      expect(ride.chest.baseGold).toBe(chestGoldOf(ride.overlay.count));
    }
  });

  it('where no position ranks every place is gold, the note stands for all of them, and a Redraw has nothing to draw: the charge stays; Collect pays the chest\'s gold and the overflow apart, raw to the field', () => {
    for (const at of ['reveal', 'summary'] as const) {
      const places = noRankChest(at).overlay.places;
      expect(places).toEqual(Array.from({ length: MOST }, () => ({ kind: 'gold', item: null, rank: 0, gold: OVERFLOW })));
    }
    const ride = noRankChest('summary', true);
    const { sim, overlay, chest } = ride;
    expect(sim.state.charges.redraw).toBe(CHARGES);
    const places = structuredClone(overlay.places);
    expect(of(sim.step([{ type: 'prompt', prompt: 'chestRedraw' }]).events, 'chestRedrawn')).toEqual([]);
    expect(sim.state.charges.redraw).toBe(CHARGES);
    expect(overlay).toMatchObject({ stage: 'summary', places, redraws: 0 });
    expect(redrawsOf(ride)).toEqual([]);
    const build = ranksOf(sim.state);
    const lines = { ...sim.state.gold.lines };
    const factor = landGoldFactor(sim.state, sim.ctx) * sim.state.build.derived.goldMult;
    sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    expect(sim.state.run.overlay).toBeNull();
    expect(ranksOf(sim.state)).toEqual(build);
    expect((sim.state.gold.lines['chest_gold'] ?? 0) - (lines['chest_gold'] ?? 0)).toBe(chest.baseGold * factor);
    expect((sim.state.gold.lines['chest_overflow_gold'] ?? 0) - (lines['chest_overflow_gold'] ?? 0)).toBe(MOST * OVERFLOW * factor);
  });
});
