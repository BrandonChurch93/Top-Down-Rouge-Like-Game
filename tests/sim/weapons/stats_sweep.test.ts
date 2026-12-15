// THE LINES OF src/sim/weapons/stats.ts THAT A ONE-LINE CHANGE LEFT GREEN (the keeper's LOT PV, the sweep).
// Found by one-line changes of stats.ts l.12 to l.108, each ridden against the test files that ask
// `derive`, `relicHeld` or `rebuild`, or read a figure of build.derived (the counts and the files stand in the
// builder's record, work/reports/weapons_builder.md). The changes held here, by their line of stats.ts:
//   l.21  the names of a relic row's columns are read whole (`^Rank <n>$`);
//   l.42  a relic carried under the first rank of its row gives nothing, and throws nothing;
//   l.45  a cell of a relic's row that holds a thing that is no number is a fault said aloud;
//   l.55  `relicRank` of a relic not carried;
//   l.75  the share of Quiver's bonus rounds with no Quiver carried;
//   l.77, l.78  the two chest shifts of Gambler's Bones, each from its own place of the row;
//   l.81 to l.95  every cap is the cap of its own figure (game-plan/BALANCE-build.md l.34 to l.43, l.59);
//   l.90  `knight_regen_per_s` is a part of the regeneration (BALANCE-build.md l.40).
// The changes that move no answer are named in the record, not here.
// No number of the game is typed: every one is read from the data. A setting moved in a test is moved in
// memory only, to a value made from the data, and put back.
import { describe, expect, it, vi } from 'vitest';
import { dataTableIds, dataTableNumbers, relics, settingNumber, settings } from '../../../src/data/index';
import type { Setting, SettingName } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Derived, State } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { relicRank } from '../../../src/sim/weapons/stats';
import { BED_VIEW } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** Nothing: no rank, no share, no bonus (stats.ts l.39, "Zero when not held"; l.53, "0 when not carried"). */
const NONE = 0;
const HALF = 0.5;
const BONES = 'relic_gamblers_bones';
const QUIVER = 'relic_quiver';

type Row = Record<string, unknown>;
const settingOf = (name: string): Setting => {
  const s = (settings as Record<string, Setting | undefined>)[name];
  if (!s) throw new Error(`The data holds no setting ${name}`);
  return s;
};
const rowOf = (relic: string, from: Record<string, Setting | undefined> = settings as Record<string, Setting | undefined>): Row => {
  const s = from[relic];
  if (!s || s.kind !== 'columns') throw new Error(`The data holds no relic row ${relic}`);
  return s.value as Row;
};
/** The ranks a relic's row of the data has a column for, as the row names them ("Rank <n>"), rising. */
const ranksOf = (relic: string): number[] =>
  Object.keys(rowOf(relic)).map((name) => Number(/^Rank (\d+)$/.exec(name)?.[1])).filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
/** The nearest rank BELOW a row's first: its first rank less the step between its first two columns. */
const below = (ranks: number[]): number => ranks[0]! - (ranks[1]! - ranks[0]!);

/** build.derived of a bed at view 1 by name (BED_VIEW), made by the game's own `rebuild` after `lay`. */
function derived(lay: (state: State) => void = () => undefined): Derived {
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
  lay(fx.state);
  weapons.rebuild(fx.state, fx.ctx);
  return fx.state.build.derived;
}
const carry = (state: State, relic: string, rank: number): void => {
  state.build.relics.push({ item: relic, rank, form: 'base', since: state.clock.tick, own: {} });
};
/**
 * The fullest bed, laid by hand: every rank the forge sells of every permanent upgrade (the table's prices, one
 * a rank) and every relic of the data at its last rank (rank_cap). More than a ride can carry at once: a bed
 * for the caps, not a build of play.
 */
function fullest(state: State): void {
  for (const up of dataTableIds('upgrades')) state.meta.start.permanentRanks[up] = dataTableNumbers('upgrades', up, 'Rank 1 to 5 prices').length;
  for (const id of relics.order) carry(state, id, settingNumber('rank_cap'));
}
/** A setting that is one number, moved in memory for one asking and put back. */
function moved<T>(name: string, to: number, ask: () => T): T {
  const s = settingOf(name);
  const kept = s.value;
  s.value = to;
  try {
    return ask();
  } finally {
    s.value = kept;
  }
}

describe('stats.ts l.16 to l.26: the first rank of a relic\'s row', () => {
  it('l.21: a column whose name only HOLDS the words "Rank <n>" is no rank of the row', async () => {
    // The first rank is read once and kept (l.17): a copy of the module that has read nothing, with the data it reads.
    vi.resetModules();
    const data = await import('../../../src/data/index');
    const fresh = await import('../../../src/sim/weapons/stats');
    const id = relics.order[0]!;
    const row = rowOf(id, data.settings as Record<string, Setting | undefined>);
    const under = below(ranksOf(id));
    expect(under, 'the rank below the first is a figure a name can hold').toBeGreaterThanOrEqual(NONE);
    const stray = `Before Rank ${under} and after`;
    row[stray] = row[`Rank ${ranksOf(id)[0]}`];
    try {
      expect(fresh.relicHeld({ item: id, rank: under })).toBe(false);
      for (const rank of ranksOf(id)) expect(fresh.relicHeld({ item: id, rank }), `rank ${rank}`).toBe(true);
    } finally {
      delete row[stray];
    }
  });
});

describe('stats.ts l.39 to l.47: the bonus of one carried relic (BALANCE-build.md l.7, "A rank not owned gives zero")', () => {
  for (const id of relics.order) {
    it(`l.42: ${id} carried under the first rank of its row gives what no relic gives, and throws nothing`, () => {
      expect(derived((s) => carry(s, id, below(ranksOf(id))))).toEqual(derived());
    });
  }
  it('l.45: a cell that holds a thing that is no number beside its numbers is a fault said aloud', () => {
    const last = settingNumber('rank_cap');
    const id = relics.order.find((r) => Array.isArray(rowOf(r)[`Rank ${last}`]));
    expect(id, 'a relic whose cell is a list').toBeDefined();
    const row = rowOf(id!);
    const kept = row[`Rank ${last}`] as number[];
    expect(kept.length, 'the list holds more than one number').toBeGreaterThan(1);
    row[`Rank ${last}`] = [...kept.slice(0, -1), String(kept[kept.length - 1])];
    try {
      expect(() => derived((s) => carry(s, id!, last))).toThrow(id!);
    } finally {
      row[`Rank ${last}`] = kept;
    }
    expect(() => derived((s) => carry(s, id!, last))).not.toThrow();
  });
});

describe('stats.ts l.53 to l.56, l.75: a relic not carried', () => {
  it('l.55: relicRank of a relic not carried is none, and of a carried one its rank', () => {
    const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
    for (const id of relics.order) expect(relicRank(fx.state, id), id).toBe(NONE);
    for (const id of relics.order) carry(fx.state, id, ranksOf(id)[0]!);
    for (const id of relics.order) expect(relicRank(fx.state, id), id).toBe(ranksOf(id)[0]);
  });
  it('l.75: with no Quiver carried the share of its bonus rounds is none', () => {
    expect(derived().more['quiverHitShare']).toBe(NONE);
    // The premise: carried at the first rank of its row the share is more than none.
    expect(derived((s) => carry(s, QUIVER, ranksOf(QUIVER)[0]!)).more['quiverHitShare']).toBeGreaterThan(NONE);
  });
});

describe('stats.ts l.76 to l.78: the chest shifts of Gambler\'s Bones (BALANCE-build.md l.21)', () => {
  // The row's own word of its places: "Percentage points to crit chance / single-to-three / single-to-five chest shifts".
  const places = String(settingOf(BONES).unit).split(' / ');
  const place = (word: string): number => places.findIndex((p) => p.includes(word));
  const three = place('single-to-three');
  const five = place('single-to-five');

  it('the row names both places, and they are two', () => {
    expect(three).toBeGreaterThanOrEqual(NONE);
    expect(five).toBeGreaterThanOrEqual(NONE);
    expect(three).not.toBe(five);
  });
  for (const rank of ranksOf(BONES)) {
    it(`rank ${rank}: chestShift3Pct is the row's single-to-three, chestShift5Pct its single-to-five`, () => {
      const cell = rowOf(BONES)[`Rank ${rank}`] as number[];
      expect(cell[three], 'the two shifts differ, so a swap would show').not.toBe(cell[five]);
      const more = derived((s) => carry(s, BONES, rank)).more;
      expect(more['chestShift3Pct']).toBe(cell[three]);
      expect(more['chestShift5Pct']).toBe(cell[five]);
    });
  }
  it('with no Gambler\'s Bones carried both shifts are none', () => {
    expect(derived().more['chestShift3Pct']).toBe(NONE);
    expect(derived().more['chestShift5Pct']).toBe(NONE);
  });
});

/**
 * Each capped figure of build.derived with its cap (BALANCE-build.md l.34, l.36 to l.43, the column "Cap setting
 * and start value"; l.59, crit_chance_cap), and the setting the capped part is a multiple of where the plan's
 * formula has one outside the cap (l.40, knight_health; l.42, pickup_reach_L).
 */
const CAPPED: { figure: Exclude<keyof Derived, 'more'>; cap: SettingName; of?: SettingName }[] = [
  { figure: 'damageMult', cap: 'damage_mult_cap' },
  { figure: 'areaMult', cap: 'area_mult_cap' },
  { figure: 'flightSpeedMult', cap: 'projectile_speed_mult_cap' },
  { figure: 'durationMult', cap: 'weapon_duration_mult_cap' },
  { figure: 'extraCount', cap: 'extra_projectile_cap' },
  { figure: 'extraPierce', cap: 'extra_pierce_cap' },
  { figure: 'mountSpeed', cap: 'mount_speed_cap_L_s' },
  { figure: 'maxHp', cap: 'max_health_mult_cap', of: 'knight_health' },
  { figure: 'regenPerS', cap: 'regen_cap_per_s' },
  { figure: 'armour', cap: 'armour_cap' },
  { figure: 'pickupRadius', cap: 'pickup_range_mult_cap', of: 'pickup_reach_L' },
  { figure: 'xpMult', cap: 'xp_mult_cap' },
  { figure: 'goldMult', cap: 'gold_gain_mult_cap' },
  { figure: 'critChancePct', cap: 'crit_chance_cap' },
];

describe('stats.ts l.81 to l.95: every cap is the cap of its own figure, and of no other', () => {
  const plain = derived(fullest);
  for (const { figure, cap, of } of CAPPED) {
    it(`${cap} halved in memory: ${figure} of the fullest bed stands at the half, every other figure as it stood`, () => {
      const half = settingNumber(cap) * HALF;
      const want = of === undefined ? half : settingNumber(of) * half;
      expect(plain[figure], 'the fullest bed stands over the half cap, so the cap is what cuts').toBeGreaterThan(want);
      const got = moved(cap, half, () => derived(fullest));
      expect(got[figure]).toBe(want);
      expect({ ...got, [figure]: plain[figure] }).toEqual(plain);
    });
  }
});

describe('stats.ts l.90: regeneration (BALANCE-build.md l.40, "regen = knight_regen_per_s + p_healing + Heart regen")', () => {
  it('knight_regen_per_s moved in memory is the regeneration of a bed with no rank and no relic', () => {
    const to = settingNumber('regen_cap_per_s') * HALF;
    expect(to, 'the moved value is not the value the data holds').not.toBe(settingNumber('knight_regen_per_s'));
    expect(moved('knight_regen_per_s', to, () => derived()).regenPerS).toBe(to);
    expect(derived().regenPerS).toBe(settingNumber('knight_regen_per_s'));
  });
});
