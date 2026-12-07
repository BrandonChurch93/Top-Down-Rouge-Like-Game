// THE FIREBALL'S QUIVER BALL GOES TO THE NEXT DENSEST SPOT, on laid beds (game-plan/BALANCE-weapons.md l.346,
// `w_fireball_quiver_rule`: "before evolving, each Quiver extra throws one more ball at the next densest spot at
// `quiver_extra_hit_share`"; the lead's ruling of Dec 7, 2026, 11:53 AM MT, with the number the plan gives the
// phrase at l.953, the Mire's `w_mire_place_rule`: "Each extra ball of a cast goes to the densest spot at least
// 1.5 times the blast radius from every ball of that cast before it; if no such spot holds a foe, the densest
// again, the search as built. The search of the first ball is not touched"). The measure that brought the ruling
// (fireball_quiver_spots.test.ts, on real crowds): the centre of 84 in 100 extra balls lay inside the ball
// before it.
//
// THREE BEDS, each at every row of the Fireball before it evolves and every rank of the Quiver:
//   two groups: the first ball takes the fuller group and the first extra ball the other one, which before the
//     ruling took no ball at all (the extra ball fell beside the first, on the fuller group again);
//   the fallback: a lone foe that no spot far enough holds takes every extra ball as the search was built;
//   a lone boss: no extra ball is lost on it.
// No number of the game is typed: every length is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber, settings } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/index';
import type { Blast } from '../../../src/sim/weapons/fireball';
import { weapons } from '../../../src/sim/weapons/index';
import { gapRadii, gridSpots, judge, seenBy } from './fireball_spots';
import type { CastRead } from './fireball_spots';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37; none
// stands on vitest's own 5,000). Beds of one cast. No number of the game.
const BED_MS = 120_000;
vi.setConfig({ testTimeout: BED_MS });

const ID = 'fireball';
const QUIVER = 'relic_quiver';
const PER_CENT = 100;
const S = settings as unknown as Record<string, { value: unknown } | undefined>;
const reach = settingNumber('aim_reach_densest_L');
const grid = settingNumber('aim_densest_grid_L');
/** A place on the search's grid, half the reach from the knight. */
const HALF = grid * Math.round(reach / 2 / grid);
/** The arms of the bed's cross are short of the ball's radius by this part of a step of the grid. A number of the bed, none of the game. */
const ARM_SHORT = 4;
/** What a foe takes at the share of the extra balls that hold it: a hit of each. */
const atShareOf = (extraBalls: number): number => extraBalls;

/** The Quiver's ranks: the extras each gives and the share of an extra's hit, as the plan's two rows give them. */
function quiverRanks(): { label: string; rank: number; extras: number; share: number }[] {
  const extras = S[QUIVER]?.value as Record<string, number>;
  const shares = S['quiver_extra_hit_share']?.value as number[];
  const labels = Object.keys(extras);
  if (labels.length === 0 || labels.length !== shares.length) throw new Error('The Quiver\'s ranks and its shares are not one for one');
  return labels.map((label, i) => ({ label, rank: i + 1, extras: extras[label]!, share: shares[i]! / PER_CENT }));
}

const radiusOf = (r: CheckRow) => rowSetting('w_fireball_radius_L', r);
const damageOf = (r: CheckRow) => rowSetting('w_fireball_damage', r);
const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);

/** A Fireball of the row, and the Quiver carried at `quiverRank`; rank 0 is no Quiver. The game makes the build's figures. */
function bed(r: CheckRow, quiverRank: number): WeaponFixture {
  const fx = weaponFixture(ID, r.rank, r.form);
  if (quiverRank > 0) fx.state.build.relics = [{ item: QUIVER, rank: quiverRank, form: 'base', since: fx.state.clock.tick, own: {} }];
  weapons.rebuild(fx.state, fx.ctx);
  // No critical hit in the count (another rule's), as the weapons' own beds lay it (helper.ts, weaponFixture).
  fx.state.build.derived.critChancePct = 0;
  return fx;
}

/**
 * One cast and no second: the first tick throws (the cooldown is over at the start), and the bed runs to the
 * tick after its blasts end, which is before the cooldown is over. Told: the cast as the bars read it.
 */
function oneCast(fx: WeaponFixture, r: CheckRow): CastRead {
  const seen = seenBy(fx.state);
  const at = { ...fx.state.rider.pos };
  const tick = fx.state.clock.tick;
  run(fx, 1);
  const balls = ((fx.slot.own['blasts'] ?? []) as unknown as Blast[]).map((b) => ({ x: b.x, y: b.y }));
  const whole = fx.ctx.ticks(settingNumber('w_fireball_windup_s')) + fx.ctx.ticks(settingNumber('w_fireball_lob_s')) + fx.ctx.ticks(settingNumber('w_fireball_hit_s')) + 1;
  expect(whole).toBeLessThan(fx.ctx.ticks(rowSetting('w_fireball_cooldown_s', r)));
  run(fx, whole - 1);
  return { tick, radius: radiusOf(r), at, seen, balls };
}

/** What a foe took: the blasts whole, the blasts at the share, and whatever else. */
function took(fx: WeaponFixture, id: number, r: CheckRow, share: number): { whole: number; atShare: number; other: number } {
  const near = (a: number, b: number) => Math.abs(a - b) <= Number.EPSILON * damageOf(r) * PER_CENT;
  const mine = fx.hits.filter((h) => h.enemyId === id);
  const whole = mine.filter((h) => near(h.amount, damageOf(r))).length;
  const atShare = share < 1 ? mine.filter((h) => near(h.amount, damageOf(r) * share)).length : 0;
  return { whole, atShare, other: mine.length - whole - atShare };
}

/** The balls whose circle holds a body's centre. */
const holding = (cast: CastRead, e: Enemy): number[] => cast.balls.map((b, i) => (far(b, e.pos) <= cast.radius ? i : -1)).filter((i) => i >= 0);

const before = checkRows(ID).filter((r) => r.form === 'base');

describe('the Fireball\'s Quiver ball goes to the next densest spot, the plan\'s gap from every ball of the cast before it', () => {
  it('the beds hold rows before evolving, the Quiver gives every rank an extra, and the gap is wider than a ball and narrower than two', () => {
    expect(before.length).toBeGreaterThan(0);
    for (const q of quiverRanks()) expect(q.extras, q.label).toBeGreaterThan(0);
    expect(gapRadii).toBeGreaterThan(1);
    expect(gapRadii).toBeLessThan(1 + 1);
  });

  for (const r of before) {
    it(`${r.label}, two groups: the first ball takes the fuller group whole, and the first extra ball lands on the other group, the gap from the first`, () => {
      const radius = radiusOf(r);
      // THE FULLER GROUP: four arms of a cross, so far from its middle that no other spot of the grid holds all
      // four, and no spot the gap from the middle holds two of them.
      const arm = radius - grid / ARM_SHORT;
      expect(arm).toBeLessThan(radius);
      expect(arm + grid).toBeGreaterThan(radius);
      const lay = (fx: WeaponFixture) => ({
        cross: ([[arm, 0], [-arm, 0], [0, arm], [0, -arm]] as const).map(([dx, dy]) => still(fx, HALF + dx, dy)),
        // THE OTHER GROUP: two bodies on one place, across the knight.
        pair: [still(fx, -HALF, 0), still(fx, -HALF, 0)],
      });
      // Without the Quiver: one ball, on the cross; the pair takes nothing.
      const bare = bed(r, 0);
      const b0 = lay(bare);
      const c0 = oneCast(bare, r);
      expect(c0.balls).toEqual([{ x: bare.state.rider.pos.x + HALF, y: bare.state.rider.pos.y }]);
      for (const e of b0.cross) expect(took(bare, e.id, r, 1)).toEqual({ whole: 1, atShare: 0, other: 0 });
      for (const e of b0.pair) expect(bare.hits.filter((h) => h.enemyId === e.id)).toEqual([]);
      for (const q of quiverRanks()) {
        const fx = bed(r, q.rank);
        const { cross, pair } = lay(fx);
        const cast = oneCast(fx, r);
        const told = `${q.label}: the balls ${JSON.stringify(cast.balls)}`;
        expect(cast.balls.length, told).toBe(1 + q.extras);
        // The first ball: the search of the first ball is not touched.
        expect(cast.balls[0], told).toEqual(c0.balls[0]);
        // The bed is what it says: of the spots the gap from the first ball, the fullest holds the pair and no arm.
        const open = gridSpots(cast.at).filter((s) => far(s, cast.balls[0]!) >= gapRadii * radius);
        const fullest = Math.max(...open.map((s) => cast.seen.filter((e) => far(e, s) <= radius).length));
        expect(fullest, told).toBe(pair.length);
        for (const s of open) if (cast.seen.filter((e) => far(e, s) <= radius).length === fullest) expect(far(s, pair[0]!.pos), told).toBeLessThanOrEqual(radius);
        // The first extra ball: the gap from the first, and on the pair.
        const next = cast.balls[1]!;
        expect(far(next, cast.balls[0]!), told).toBeGreaterThanOrEqual(gapRadii * radius);
        for (const e of pair) expect(far(next, e.pos), told).toBeLessThanOrEqual(radius);
        // Every ball by the ruling, and what the bodies took of it.
        expect(judge([cast]).faults, told).toEqual([]);
        for (const e of cross) expect(took(fx, e.id, r, q.share).whole, told).toBe(1);
        for (const e of [...cross, ...pair]) {
          const mine = took(fx, e.id, r, q.share);
          expect(mine.other, told).toBe(0);
          expect(mine.atShare, told).toBe(atShareOf(holding(cast, e).filter((i) => i > 0).length));
        }
        for (const e of pair) {
          expect(took(fx, e.id, r, q.share).whole, told).toBe(0);
          expect(took(fx, e.id, r, q.share).atShare, told).toBeGreaterThan(0);
        }
      }
    });

    it(`${r.label}, the fallback: a lone foe that no spot the gap from the first ball holds takes every extra ball as the search was built, each on a spot of its own`, () => {
      const radius = radiusOf(r);
      for (const q of quiverRanks()) {
        const fx = bed(r, q.rank);
        // One step of the grid past the search's reach: the spots that hold it are the few at the reach's edge.
        const foe = still(fx, reach + grid, 0);
        const cast = oneCast(fx, r);
        const told = `${q.label}: the balls ${JSON.stringify(cast.balls)}`;
        // The bed is what it says: the search sees the foe, enough spots hold it for every ball, and none of
        // them lies the gap from the first ball.
        expect(cast.seen.map((e) => e.id), told).toEqual([foe.id]);
        const spots = gridSpots(cast.at).filter((s) => far(s, foe.pos) <= radius);
        expect(spots.length, told).toBeGreaterThanOrEqual(1 + q.extras);
        expect(spots.filter((s) => far(s, cast.balls[0]!) >= gapRadii * radius), told).toEqual([]);
        // The search as built: every ball on a spot of its own that holds the foe.
        expect(cast.balls.length, told).toBe(1 + q.extras);
        expect(new Set(cast.balls.map((b) => `${b.x},${b.y}`)).size, told).toBe(cast.balls.length);
        expect(holding(cast, foe).length, told).toBe(cast.balls.length);
        const judged = judge([cast]);
        expect(judged, told).toMatchObject({ faults: [], apart: 0, fellBack: q.extras });
        expect(took(fx, foe.id, r, q.share), told).toEqual({ whole: 1, atShare: atShareOf(q.extras), other: 0 });
      }
    });

    it(`${r.label}, a lone boss: every ball of the cast holds it, the extra balls by the ruling, and it takes the whole ball and a hit at the share of every extra ball`, () => {
      for (const form of ['boss', 'giant'] as const) {
        for (const q of quiverRanks()) {
          const fx = bed(r, q.rank);
          const big = still(fx, HALF, 0, form);
          const cast = oneCast(fx, r);
          const told = `${form}, ${q.label}: the balls ${JSON.stringify(cast.balls)}`;
          expect(cast.balls.length, told).toBe(1 + q.extras);
          expect(new Set(cast.balls.map((b) => `${b.x},${b.y}`)).size, told).toBe(cast.balls.length);
          expect(holding(cast, big).length, told).toBe(cast.balls.length);
          expect(judge([cast]).faults, told).toEqual([]);
          expect(took(fx, big.id, r, q.share), told).toEqual({ whole: 1, atShare: atShareOf(q.extras), other: 0 });
        }
      }
    });
  }
});
