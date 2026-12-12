// THE STAT ORDER, CLAUSE BY CLAUSE (src/sim/weapons/stats.ts; game-plan/BALANCE-build.md l.7, the relics'
// table of l.9 to l.22, l.24, and the stat order of l.28 to l.43).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "take the next of them in that
// order", and of 8:52 PM, "recipes.ts, stats.ts, shape_hits.ts are yours"): 96 hand-written changes of
// stats.ts, one at a time, were run against the four tests that hold the stat order (stats.test.ts and
// relic_held.test.ts of this folder, relics.test.ts and unread.test.ts of the cards), then against 24 other
// quick files that lay a relic or a permanent rank on their way (the chests', the rider's, the cards' lines,
// the loan, the gold of a cleared land, and 19 of this folder). Each case below holds a clause that every
// one of the 28 left green. What the file does not hold, and why, stands in work/reports/weapons_helper.md.
//
// No number of the game is typed here: every id, every rank, every cell and every cap is read from the data.
// A relic's cell is read here by ANOTHER road than the code's: the plan's own text of the cell (`raw`), cut
// at its strokes, where stats.ts reads the made `value`; which number of a cell is which is read from the
// row's own unit. The test's own numbers (one rank, nothing, a multiplier of nothing added, the digits two
// sums agree to) are named and are no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import { relics, settingNumber, settingNumbers, settings } from '../../../src/data/index';
import type { Setting, SettingName } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Derived, State } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { relicHeld, relicRank } from '../../../src/sim/weapons/stats';
import { BED_VIEW } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The test's own: one rank bought, a count. */
const ONE_RANK = 1;
/** The test's own: nothing added, nothing carried. */
const NOTHING = 0;
/** The test's own: the multiplier that changes nothing, the `1 +` of the plan's formulas (BLD l.32 to l.43). */
const ONE = 1;
/** The test's own: the digits two sums of the same numbers agree to. */
const DIGITS = 9;

const row = (id: string): Setting => {
  const s = (settings as Record<string, Setting | undefined>)[id];
  if (!s || s.kind !== 'columns' || typeof s.raw === 'string') throw new Error(`The data holds no row of columns ${id}`);
  return s;
};
/** The ranks a relic's row has a column for, lowest first. */
function ranksOf(relic: string): number[] {
  return Object.keys(row(relic).raw).map((name) => Number(/^Rank (\d+)$/.exec(name)?.[1])).filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
}
/** The rank below a row's first: its first less the step between its first two (the row's own step). */
function below(relic: string): number {
  const [first, second] = ranksOf(relic);
  return first! - (second! - first!);
}
/** The numbers of a relic's cell at a rank, as the plan wrote them: its text cut at the strokes. */
function cell(relic: string, rank: number): number[] {
  const text = (row(relic).raw as Record<string, string>)[`Rank ${rank}`];
  if (text === undefined) throw new Error(`${relic} holds no rank ${rank}`);
  const parts = text.split('/').map((t) => Number(t.trim()));
  if (parts.some((n) => !Number.isFinite(n))) throw new Error(`${relic}, rank ${rank}: "${text}" is no numbers`);
  return parts;
}
/** The parts of a relic's unit, in the order of its cell's numbers. */
const unitParts = (relic: string): string[] => (row(relic).unit ?? '').split(' / ');
/** Which number of a relic's cell the unit names with this word. */
function partOf(relic: string, word: string): number {
  const at = unitParts(relic).findIndex((part) => part.includes(word));
  if (at < 0) throw new Error(`The unit of ${relic} names no ${word}`);
  return at;
}
/** One number of a relic's cell as the formulas take it: a part the unit writes in % as a share, any other as written. */
function bonus(relic: string, word: string, rank: number): number {
  const at = partOf(relic, word);
  return cell(relic, rank)[at]! / (unitParts(relic)[at]!.startsWith('%') ? PERCENT : ONE);
}

/** A run with these permanent ranks and these relics, built by the stat order. */
function built(ranks: Record<string, number>, carried: Record<string, number> = {}): State {
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
  Object.assign(fx.state.meta.start.permanentRanks, ranks);
  fx.state.build.relics = Object.entries(carried).map(([item, rank]) => ({ item, rank, form: 'base' as const, since: fx.state.clock.tick, own: {} }));
  weapons.rebuild(fx.state, fx.ctx);
  return fx.state;
}
const derived = (ranks: Record<string, number>, carried: Record<string, number> = {}): Derived => built(ranks, carried).build.derived;

/**
 * One line of the stat order (BLD l.32 to l.43): the stat is `scale x min(cap, start + p_x + relic)`. The
 * relic is named with a word of its unit, which says which number of its cell this stat takes.
 */
interface Line {
  name: string;
  read: (d: Derived) => number;
  up: SettingName;
  relic?: readonly [string, string];
  start: number;
  scale: number;
  cap?: number;
}
const ride = settingNumber('knight_ride_speed_L_s');
const LINES: Line[] = [
  { name: 'base outgoing damage', read: (d) => d.damageMult, up: 'up_damage', relic: ['relic_whetstone', 'damage'], start: ONE, scale: ONE, cap: settingNumber('damage_mult_cap') },
  { name: 'attack rate', read: (d) => d.attackRateMult, up: 'up_attack_speed', relic: ['relic_hourglass', 'attack rate'], start: ONE, scale: ONE },
  { name: 'area', read: (d) => d.areaMult, up: 'up_area', relic: ['relic_grimoire', 'radius'], start: ONE, scale: ONE, cap: settingNumber('area_mult_cap') },
  { name: 'mount speed', read: (d) => d.mountSpeed, up: 'up_mount_speed', relic: ['relic_gilded_spurs', 'mount speed'], start: ONE, scale: ride, cap: settingNumber('mount_speed_cap_L_s') / ride },
  { name: 'max health', read: (d) => d.maxHp, up: 'up_health', relic: ['relic_trolls_heart', 'maximum health'], start: ONE, scale: settingNumber('knight_health'), cap: settingNumber('max_health_mult_cap') },
  { name: 'regen', read: (d) => d.regenPerS, up: 'up_healing', relic: ['relic_trolls_heart', 'regenerated'], start: settingNumber('knight_regen_per_s'), scale: ONE, cap: settingNumber('regen_cap_per_s') },
  { name: 'armour', read: (d) => d.armour, up: 'up_armour', relic: ['relic_barding', 'HP'], start: NOTHING, scale: ONE, cap: settingNumber('armour_cap') },
  { name: 'pickup radius', read: (d) => d.pickupRadius, up: 'up_pickup', relic: ['relic_lodestone', 'pickup'], start: ONE, scale: settingNumber('pickup_reach_L'), cap: settingNumber('pickup_range_mult_cap') },
  { name: 'XP', read: (d) => d.xpMult, up: 'up_xp', relic: ['relic_scholars_crown', 'XP'], start: ONE, scale: ONE, cap: settingNumber('xp_mult_cap') },
  { name: 'gold', read: (d) => d.goldMult, up: 'up_gold', start: ONE, scale: ONE, cap: settingNumber('gold_gain_mult_cap') },
];
const capped = LINES.filter((line): line is Line & { cap: number } => line.cap !== undefined);
const withRelic = LINES.filter((line): line is Line & { relic: readonly [string, string] } => line.relic !== undefined);

describe('the stat order: a permanent rank adds its up_x value (BLD l.30, "p_x = permanent rank x its up_x value")', () => {
  for (const line of LINES) {
    it(`${line.name}: with nothing bought the stat stands at its start; one rank of ${line.up} adds its value`, () => {
      const step = settingNumber(line.up);
      expect(step).toBeGreaterThan(NOTHING);
      expect(line.read(derived({}))).toBeCloseTo(line.scale * line.start, DIGITS);
      expect(line.read(derived({ [line.up]: ONE_RANK }))).toBeCloseTo(line.scale * (line.start + ONE_RANK * step), DIGITS);
    });
  }
});

describe('the stat order: a permanent rank and a relic ADD, they do not multiply (BLD l.32 to l.42)', () => {
  it('the list holds lines with a relic', () => {
    expect(withRelic.length).toBeGreaterThan(NOTHING);
  });
  for (const line of withRelic) {
    const [relic, word] = line.relic;
    it(`${line.name}: one rank of ${line.up} and ${relic} at its first rank give the sum of the two`, () => {
      const first = ranksOf(relic)[0]!;
      const sum = line.start + ONE_RANK * settingNumber(line.up) + bonus(relic, word, first);
      // Under the cap, or the case would hold the cap and not the sum.
      if (line.cap !== undefined) expect(sum).toBeLessThan(line.cap);
      expect(line.read(derived({ [line.up]: ONE_RANK }, { [relic]: first }))).toBeCloseTo(line.scale * sum, DIGITS);
    });
  }
});

describe('the stat order: each cap (BLD l.32 to l.43, "Cap setting and start value")', () => {
  it('the list holds capped lines', () => {
    expect(capped.length).toBeGreaterThan(NOTHING);
  });
  for (const line of capped) {
    it(`${line.name}: ranks of ${line.up} that carry the sum over the cap give the cap, and one rank more gives no more`, () => {
      const step = settingNumber(line.up);
      // The least count of ranks that surely passes the cap: a count made of the data. The shop may sell
      // fewer; the plan writes the cap on the sum, whoever makes it.
      const over = Math.ceil((line.cap - line.start) / step) + ONE_RANK;
      expect(line.start + over * step).toBeGreaterThan(line.cap);
      expect(line.read(derived({ [line.up]: over }))).toBeCloseTo(line.scale * line.cap, DIGITS);
      expect(line.read(derived({ [line.up]: over + ONE_RANK }))).toBeCloseTo(line.scale * line.cap, DIGITS);
    });
  }
});

describe('the relics (BLD l.7: "A rank not owned gives zero")', () => {
  it('the data holds relics', () => {
    expect(relics.order.length).toBeGreaterThan(NOTHING);
  });
  for (const id of relics.order) {
    it(`${id}: carried under the first rank of its row it gives nothing, and no fault`, () => {
      expect(derived({}, { [id]: below(id) })).toEqual(derived({}));
    });
    it(`${id}: its rank is the carried slot's; not carried, it has none`, () => {
      expect(relicRank(built({}), id)).toBe(NOTHING);
      for (const rank of ranksOf(id)) expect(relicRank(built({}, { [id]: rank }), id), `rank ${rank}`).toBe(rank);
    });
  }
  it('a row of the data that holds no rank is no relic: a fault said aloud, not a relic quietly not held', () => {
    const rankless = Object.entries(settings as Record<string, Setting>)
      .filter(([, s]) => s.kind === 'columns' && typeof s.raw !== 'string' && !Object.keys(s.raw).some((name) => /^Rank \d+$/.test(name)))
      .map(([id]) => id);
    expect(rankless.length).toBeGreaterThan(NOTHING);
    for (const id of rankless) expect(() => relicHeld({ item: id, rank: settingNumber('rank_cap') }), id).toThrow(id);
  });
});

describe('Quiver\'s bonus rounds (BLD l.24: "quiver_extra_hit_share ... of the corresponding authored primary\'s hit at ranks 1 to 5")', () => {
  const quiver = 'relic_quiver';
  it('with no Quiver there is no share of a hit', () => {
    expect(derived({}).more['quiverHitShare']).toBe(NOTHING);
  });
  it('at each rank of its row the share is the list\'s number of that rank', () => {
    const shares = settingNumbers('quiver_extra_hit_share');
    const ranks = ranksOf(quiver);
    expect(shares.length).toBe(ranks.length);
    ranks.forEach((rank, i) => expect(derived({}, { [quiver]: rank }).more['quiverHitShare'], `rank ${rank}`).toBeCloseTo(shares[i]! / PERCENT, DIGITS));
  });
});

describe('Gambler\'s Bones (BLD l.21: "Percentage points to crit chance / single-to-three / single-to-five chest shifts")', () => {
  const bones = 'relic_gamblers_bones';
  it('with no Bones the chests shift by nothing', () => {
    const more = derived({}).more;
    expect(more['chestShift3Pct']).toBe(NOTHING);
    expect(more['chestShift5Pct']).toBe(NOTHING);
  });
  it('at each rank the shift to three is the cell\'s single-to-three and the shift to five its single-to-five', () => {
    const three = partOf(bones, 'three');
    const five = partOf(bones, 'five');
    const crit = partOf(bones, 'crit');
    expect(new Set([three, five, crit]).size).toBe(unitParts(bones).length);
    for (const rank of ranksOf(bones)) {
      const more = derived({}, { [bones]: rank }).more;
      const numbers = cell(bones, rank);
      // The three numbers of a cell differ, or the case could not tell one from another.
      expect(new Set(numbers).size, `rank ${rank}`).toBe(numbers.length);
      expect(more['chestShift3Pct'], `rank ${rank}`).toBe(numbers[three]);
      expect(more['chestShift5Pct'], `rank ${rank}`).toBe(numbers[five]);
    }
  });
});
