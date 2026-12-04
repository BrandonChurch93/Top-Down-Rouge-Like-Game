// The fixtures of an open chest give what they say, from the rules alone: the count, the places, the gold, the
// source; and Collect on each gives the ranks and credits the gold through the field.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settings } from '../../../src/data/index';
import type { DataId, State } from '../../../src/sim/index';
import { chestGoldOf, chestOfFive, dreadLevel, fiveWithOverflow, overflowChest, waitGuard, warChest } from './fixtures';
import type { ChestRide } from './fixtures';
import { REAL_RIDE_MS } from '../cards/helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const FIRST = 1;
const COUNTS = Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
const MOST = Math.max(...COUNTS);
const rankOf = (state: State, item: DataId) => [...state.build.weapons, ...state.build.relics].find((s) => s.item === item)!.rank;
const kinds = (ride: ChestRide) => ride.overlay.places.map((p) => p.kind);

/** Collect: every rank place raised its item by one, in order; the gold is on its lines; the overlay is closed. */
function collects(ride: ChestRide): void {
  const { sim, overlay, chest } = ride;
  const before = new Map<DataId, number>();
  for (const p of overlay.places) if (p.kind === 'rank' && !before.has(p.item!)) before.set(p.item!, rankOf(sim.state, p.item!));
  // The rank a place gives is one above the place before it of the same item, or above the rank carried.
  const at = new Map(before);
  for (const p of overlay.places) if (p.kind === 'rank') { expect(p.rank).toBe(at.get(p.item!)! + FIRST); at.set(p.item!, p.rank); }
  const overflow = overlay.places.filter((p) => p.kind === 'gold').reduce((sum, p) => sum + p.gold, 0);
  const lines = { ...sim.state.gold.lines };
  sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
  expect(sim.state.run.overlay).toBeNull();
  for (const [item, rank] of at) expect(rankOf(sim.state, item)).toBe(rank);
  const paid = (line: string) => (sim.state.gold.lines[line] ?? 0) - (lines[line] ?? 0);
  expect(paid('chest_gold')).toBeGreaterThanOrEqual(chest.baseGold);
  expect(paid('chest_overflow_gold') > 0).toBe(overflow > 0);
  if (overflow > 0) expect(paid('chest_overflow_gold') / paid('chest_gold')).toBeCloseTo(overflow / chest.baseGold);
}

describe('the fixtures of an open chest', () => {
  it('a chest of five: the most places of the data, every place a rank, at its summary; under its reveal the same places stand', () => {
    const ride = chestOfFive();
    expect(ride.overlay).toMatchObject({ stage: 'summary', count: MOST, choices: [], redraws: 0 });
    expect(kinds(ride)).toEqual(Array.from({ length: MOST }, () => 'rank'));
    expect(ride.chest).toMatchObject({ source: 'elite', baseGold: chestGoldOf(MOST), opened: true });
    const under = chestOfFive('reveal');
    expect(under.overlay.stage).toBe('reveal');
    expect(under.seed).toBe(ride.seed);
    expect(under.overlay.places).toEqual(ride.overlay.places);
    collects(ride);
  });

  it('a war chest: the stronger Runner\'s count, its gold the chest\'s and the war chest\'s together', () => {
    const ride = warChest();
    const count = settingNumber('runner.dread_chest');
    expect(ride.sim.state.meta.level).toMatchObject(dreadLevel());
    expect(ride.overlay).toMatchObject({ stage: 'summary', count });
    expect(ride.overlay.places.length).toBe(count);
    expect(ride.chest).toMatchObject({ source: 'war', baseGold: chestGoldOf(count) + settingNumber('war_chest_gold') });
    collects(ride);
  });

  it('an overflow: every place a rank but the last, which pays chest_overflow_gold; and four ranks with one overflow in a chest of five', () => {
    for (const ride of [overflowChest(), fiveWithOverflow()]) {
      const places = ride.overlay.places;
      expect(places.length).toBe(ride.overlay.count);
      expect(kinds(ride)).toEqual([...places.slice(FIRST).map(() => 'rank'), 'gold']);
      expect(places[places.length - FIRST]).toEqual({ kind: 'gold', item: null, rank: 0, gold: settingNumber('chest_overflow_gold') });
      expect(ride.chest.baseGold).toBe(chestGoldOf(ride.overlay.count));
      collects(ride);
    }
    expect(fiveWithOverflow().overlay.count).toBe(MOST);
    expect(overflowChest().overlay.count).toBeLessThan(MOST);
  });

  it('with Redraw bought, a chest of five takes a Redraw and stands at its summary with other places', () => {
    const ride = chestOfFive('summary', true);
    const before = structuredClone(ride.overlay.places);
    const charges = ride.sim.state.charges.redraw;
    expect(charges).toBeGreaterThan(0);
    ride.sim.step([{ type: 'prompt', prompt: 'chestRedraw' }]);
    waitGuard(ride.sim);
    expect(ride.overlay.redraws).toBe(FIRST);
    expect(ride.sim.state.charges.redraw).toBe(charges - FIRST);
    expect(ride.overlay.places).not.toEqual(before);
    expect(ride.overlay.places.length).toBe(MOST);
  });
});
