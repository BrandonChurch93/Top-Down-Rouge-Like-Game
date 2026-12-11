// THE EDGES OF THE STAT ORDER THAT NO FAST TEST HELD (the lead's wh33 of Dec 10, 2026, 10:39 PM MT: the sweep
// goes on, four weapon files a lot; the weapons' builder's word of Dec 11, 12:01 AM: stats.ts, his pick "by
// what a player feels").
//
// HOW THEY WERE FOUND: 40 small changes of src/sim/weapons/stats.ts, drawn by the seed 20261210 from the 62
// places where one sign may be turned, each ridden alone against 109 files of tests/sim/weapons (every file
// that rides no long loop bed, iron_snares_ring.test.ts and stormward_snares_ring.test.ts). A change that
// stood is held here by a clause that is red on the change and green on the rule as it stands. Each clause
// names its place (the line of stats.ts at main caf5e0f3) and the sign that stood.
//
// WHAT STOOD: the worked test of the plan (tests/sim/weapons/stats.test.ts) holds the weapon stats, the mount's
// speed, the health and the armour; the lines of the stat order no weapon reads stood: the regeneration, the
// pickup radius, the experience, the gold and the chance of a critical hit. They are held here by the plan's
// own rows (game-plan/BALANCE-build.md l.40, l.42, l.43 and l.59), at every rank the forge sells of the
// permanent upgrade and every rank of the relic, the bare knight too. Ten changes stood: nine are held by the
// five clauses below (two of l.90, three of l.92, one of l.93, two of l.94, one of l.95), one is named as read.
//
// NAMED AS READ, no clause:
//  - l.75, `quiverRank > 0 ?` turned to `>= 0`: with no Quiver the other arm reads the list of shares one
//    place before its first, which holds nothing, and gives nought over a hundred: nought, as the arm it
//    replaced. The change can change nothing.
//
// No number of the game is typed: every rank, share and cap is read from the data.
import { describe, expect, it } from 'vitest';
import { dataTableNumbers, settingNumber, settings } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Derived } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { BED_VIEW } from '../weapons/helper';

type Upgrade = 'up_healing' | 'up_pickup' | 'up_xp' | 'up_gold';
type Relic = 'relic_trolls_heart' | 'relic_lodestone' | 'relic_scholars_crown' | 'relic_gamblers_bones';

/** The ranks of a permanent upgrade, from none to the last the forge sells (its table's prices, one a rank). */
const forgeRanks = (u: Upgrade): number[] => Array.from({ length: dataTableNumbers('upgrades', u, 'Rank 1 to 5 prices').length + 1 }, (_, i) => i);
/** A relic's row of the data: its total bonus at each rank, the parts of a cell in the plan's order. */
function relicRanks(relic: Relic): { rank: number; parts: number[] }[] {
  const row = (settings as Record<string, { value: unknown } | undefined>)[relic]?.value as Record<string, number | number[]>;
  return Object.keys(row).map((name) => ({ rank: Number(/^Rank (\d+)$/.exec(name)?.[1]), parts: [row[name]!].flat() }));
}
/** A loadout: a rank of a permanent upgrade and a relic at a rank, or neither. */
interface Loadout { told: string; p: number; parts: number[]; derived: Derived }
/** Every loadout of an upgrade and a relic: each forge rank with no relic and with the relic at each of its ranks. */
function loadouts(upgrade: Upgrade | undefined, relic: Relic | undefined): Loadout[] {
  const out: Loadout[] = [];
  const none = { rank: [].length, parts: [] as number[] };
  for (const bought of upgrade ? forgeRanks(upgrade) : [[].length]) {
    for (const carried of relic ? [none, ...relicRanks(relic)] : [none]) {
      const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
      if (upgrade) fx.state.meta.start.permanentRanks[upgrade] = bought;
      if (relic && carried !== none) fx.state.build.relics = [{ item: relic, rank: carried.rank, form: 'base', since: fx.state.clock.tick, own: {} }];
      weapons.rebuild(fx.state, fx.ctx);
      out.push({
        told: `${upgrade ?? 'no upgrade'} at rank ${bought}, ${relic ?? 'no relic'} at rank ${carried.rank}`,
        p: upgrade ? bought * settingNumber(upgrade as SettingName) : [].length,
        parts: carried.parts,
        derived: fx.state.build.derived,
      });
    }
  }
  return out;
}
/** A part of a relic's cell in the plan's order; nought where the relic is not carried. */
const part = (l: Loadout, i: number): number => l.parts[i] ?? [].length;
const FIRST = [].length;
const SECOND = FIRST + 1;
/** How many of the loadouts stand under the cap, and how many reach it. */
const under = (list: number[], cap: number): number => list.filter((x) => x < cap).length;

describe('the regeneration (stats.ts, `derive`, l.90; BALANCE-build.md l.40, "regen = knight_regen_per_s + p_healing + Heart regen", under regen_cap_per_s)', () => {
  const cap = settingNumber('regen_cap_per_s');
  const all = loadouts('up_healing', 'relic_trolls_heart');
  const sum = (l: Loadout): number => settingNumber('knight_regen_per_s') + l.p + part(l, SECOND);

  it('the data reaches the case: loadouts stand under the cap, and the Heart gives a regeneration at every rank', () => {
    expect(under(all.map(sum), cap)).toBeGreaterThan([].length);
    for (const r of relicRanks('relic_trolls_heart')) expect(r.parts[SECOND]).toBeGreaterThan([].length);
  });
  it('l.90, `Math.min(num(\'regen_cap_per_s\'), ...` turned to `max`, and `+ relic(state, \'relic_trolls_heart\', 1)` turned to `-`: the knight\'s own, the upgrade and the Heart add, and the sum stops at the cap', () => {
    for (const l of all) expect(l.derived.regenPerS, l.told).toBeCloseTo(Math.min(cap, sum(l)));
  });
});

describe('the pickup radius (stats.ts, `derive`, l.92; BALANCE-build.md l.42, "pickup_radius = pickup_reach_L x min(pickup_range_mult_cap, 1 + p_pickup + Lodestone)")', () => {
  const cap = settingNumber('pickup_range_mult_cap');
  const reach = settingNumber('pickup_reach_L');
  const all = loadouts('up_pickup', 'relic_lodestone');
  const sum = (l: Loadout): number => 1 + l.p + part(l, FIRST) / PERCENT;

  it('the data reaches the case: loadouts stand under the cap, the reach is no length of one, and the upgrade and the Lodestone each give more', () => {
    expect(under(all.map(sum), cap)).toBeGreaterThan([].length);
    expect(reach).not.toBe(1);
    expect(settingNumber('up_pickup')).toBeGreaterThan([].length);
    for (const r of relicRanks('relic_lodestone')) expect(r.parts[FIRST]).toBeGreaterThan([].length);
  });
  it('l.92, `num(\'pickup_reach_L\') *` turned to `/`, `1 + permanent(state, \'pickup\')` to `-` and `+ pct(\'relic_lodestone\')` to `-`: the reach times the sum of the upgrade and the Lodestone, the sum stopped at the cap', () => {
    for (const l of all) expect(l.derived.pickupRadius, l.told).toBeCloseTo(reach * Math.min(cap, sum(l)));
  });
});

describe('the experience (stats.ts, `derive`, l.93; BALANCE-build.md l.43, "XP = raw_gem_xp x (1 + p_xp + Crown)", under xp_mult_cap)', () => {
  const cap = settingNumber('xp_mult_cap');
  const all = loadouts('up_xp', 'relic_scholars_crown');
  const sum = (l: Loadout): number => 1 + l.p + part(l, FIRST) / PERCENT;

  it('the data reaches the case: loadouts stand under the cap, and the Crown gives more at every rank', () => {
    expect(under(all.map(sum), cap)).toBeGreaterThan([].length);
    for (const r of relicRanks('relic_scholars_crown')) expect(r.parts[FIRST]).toBeGreaterThan([].length);
  });
  it('l.93, `+ pct(\'relic_scholars_crown\')` turned to `-`: the upgrade and the Crown add, and the sum stops at the cap', () => {
    for (const l of all) expect(l.derived.xpMult, l.told).toBeCloseTo(Math.min(cap, sum(l)));
  });
});

describe('the gold (stats.ts, `derive`, l.94; BALANCE-build.md l.43, "gold = raw_gold x ... x (1 + p_gold)", under gold_gain_mult_cap)', () => {
  const cap = settingNumber('gold_gain_mult_cap');
  const all = loadouts('up_gold', undefined);
  const sum = (l: Loadout): number => 1 + l.p;

  it('the data reaches the case: loadouts stand under the cap, and the upgrade gives more', () => {
    expect(under(all.map(sum), cap)).toBeGreaterThan([].length);
    expect(settingNumber('up_gold')).toBeGreaterThan([].length);
  });
  it('l.94, `Math.min(num(\'gold_gain_mult_cap\'), ...` turned to `max`, and `1 + permanent(state, \'gold\')` turned to `-`: one and the upgrade, stopped at the cap', () => {
    for (const l of all) expect(l.derived.goldMult, l.told).toBeCloseTo(Math.min(cap, sum(l)));
  });
});

describe('the chance of a critical hit (stats.ts, `derive`, l.95; BALANCE-build.md l.59, "Base 5% plus up to +10 points from Gambler\'s Bones")', () => {
  const cap = settingNumber('crit_chance_cap');
  const all = loadouts(undefined, 'relic_gamblers_bones');
  const sum = (l: Loadout): number => settingNumber('crit_base_chance') + part(l, FIRST);

  it('the data reaches the case: the bare knight stands under the cap', () => {
    expect(settingNumber('crit_base_chance')).toBeLessThan(cap);
    expect(under(all.map(sum), cap)).toBeGreaterThan([].length);
  });
  it('l.95, `Math.min(num(\'crit_chance_cap\'), ...` turned to `max`: the base chance and the Bones\' points, stopped at the cap', () => {
    for (const l of all) expect(l.derived.critChancePct, l.told).toBeCloseTo(Math.min(cap, sum(l)));
  });
});
