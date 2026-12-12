// THE CHEST LUCK OF A BUILD (row O3227 of the keeper's list): the points the Pause's Stats tab reads for
// `run.pause.stat_chest_luck`, by src/sim/chests/index.ts `chestLuckShift`.
// THE PLAN: game-plan/SCREENS-run.md l.765: "Chest luck bonus (percentage-point shift from eligible one-item
// rolls, not a generic Luck number)". The points are those `dropOdds` moves from the smallest chest of an
// elite's table for the relic that moves a chest; the data's own row of the relic names them rank by rank,
// and its example names the odds at the last rank. Every expected number is read from the data; none is typed (the relic is named by its id).
import { describe, expect, it, vi } from 'vitest';
import { gamblersBonesChestShift, settingNumber, settings } from '../../../src/data/index';
import { RELIC_IDS } from '../../../src/sim/cards/pool';
import { chestLuckShift, dropOdds } from '../../../src/sim/chests/index';
import { CARRIED_FILE_MS, cap, carry, firstRank, rig } from '../cards/helpers';

/** Every test of this file reads the data's carried tables: its time limit is that kind's (../cards/helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

/** The relic that moves a chest's odds, by its id in the data (src/sim/chests/index.ts names it so). */
const BONES = 'relic_gamblers_bones';
const NONE = [].length;
const ODDS = Object.entries(settings.chest_odds.value as Record<string, number>).map(([count, points]) => ({ count: Number(count), points })).sort((a, b) => a.count - b.count);
const sum = (list: number[]): number => list.reduce((a, b) => a + b, NONE);

describe('the chest luck of a build: the points moved from the one-place chest (SCREENS-run.md l.765)', () => {
  it('with no relic that moves a chest, and with any other relic at the last rank, nothing is moved', () => {
    const r = rig();
    expect(chestLuckShift(r.state)).toBe(NONE);
    const other = RELIC_IDS.find((id) => id !== BONES)!;
    carry(r.state, other, cap());
    expect(chestLuckShift(r.state)).toBe(NONE);
  });

  it('at each rank of the relic the points are the sum its own row moves, never over luck_chest_shift_cap, and what the one-place chest lost', () => {
    const rows = Object.values(settings[BONES].value as Record<string, number[]>);
    expect(rows.length).toBe(cap());
    const r = rig();
    const slot = carry(r.state, BONES, firstRank());
    let last = NONE;
    rows.forEach((row, i) => {
      slot.rank = i + firstRank();
      // The row's last columns are the points moved to each larger chest (tests/sim/chests/chests.test.ts reads them so).
      const moved = sum(row.slice(row.length - (ODDS.length - [row].length)));
      const got = chestLuckShift(r.state);
      expect(got).toBe(moved);
      expect(got).toBeLessThanOrEqual(settingNumber('luck_chest_shift_cap'));
      expect(got).toBe(ODDS[NONE]!.points - dropOdds(r.state, 'elite')[NONE]!.points);
      expect(got).toBeGreaterThan(last);
      last = got;
    });
  });

  it('at the rank of the data\'s example the points are what its odds leave of the one-place chest', () => {
    const example = gamblersBonesChestShift.example;
    const r = rig();
    carry(r.state, BONES, example.rank);
    expect(chestLuckShift(r.state)).toBe(ODDS[NONE]!.points - example.odds[NONE]!);
  });

  it('the state is not changed by the reading', () => {
    const r = rig();
    carry(r.state, BONES, cap());
    const before = structuredClone(r.state.build);
    chestLuckShift(r.state);
    expect(r.state.build).toEqual(before);
  });
});
