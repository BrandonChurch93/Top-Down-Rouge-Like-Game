// THE QUIVER'S EXTRA BALL OF A WEAPON THAT THROWS THE FIREBALL'S BALL, on laid beds: the Fireball before it
// evolves (fireball_quiver_far.test.ts) and the Comet Flail's fireball (comet_flail_quiver_far.test.ts; the
// lead's rulings of Dec 6, 2026, 11:54 AM MT, "the fireball hurled each full circle takes it by the Fireball's
// rule before evolving", and of Dec 7, 2026, 1:43 PM MT, "Its extra balls take the Fireballs rule: the cap by
// the plans letter, the spot rule as the same working pick with its own blast radius"). One set of beds, laid
// for each weapon from that weapon's own lengths, so the two are held to the same bars.
//
// THE SPOT (game-plan/BALANCE-weapons.md l.346, `w_fireball_quiver_rule`: "before evolving, each Quiver extra
// throws one more ball at the next densest spot at `quiver_extra_hit_share`"; the lead's ruling of Dec 7, 2026,
// 11:53 AM MT, with the number the plan gives the phrase at l.953, the Mire's `w_mire_place_rule`): "Each extra
// ball of a cast goes to the densest spot at least 1.5 times the blast radius from every ball of that cast
// before it; if no such spot holds a foe, the densest again, the search as built. The search of the first ball
// is not touched".
// THE CAP (game-plan/BALANCE-build.md l.24: "On a single target, `quiver_extra_same_target_cap` = 1 Quiver hit
// per weapon cycle, in spawn order; unused extras can still hit other enemies"; the lead's ruling of Dec 7,
// 2026, 11:58 AM MT): "Of the Quivers extras of one cast a foe takes at most ONE hit at the share, from the
// first extra in spawn order that holds it; the later extras pass that foe by and still hit every other foe
// they hold. The first balls whole hit is untouched".
//
// FOUR BEDS, each at every row the weapon gives and every rank of the Quiver:
//   two groups: the first ball takes the fuller group and the first extra ball the other one, which before the
//     ruling took no ball at all (the extra ball fell beside the first, on the fuller group again);
//   the fallback: a lone foe that no spot far enough holds takes every extra ball as the search was built;
//   a lone boss: no extra ball is lost on it;
//   the cap: a body laid where a later extra ball alone holds it takes that ball's hit, though the ball passes
//     by the bodies an extra ball before it has struck.
// No number of the game is typed: every length is read from the data.
import { expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber, settings } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/index';
import type { Blast } from '../../../src/sim/weapons/fireball';
import { weapons } from '../../../src/sim/weapons/index';
import { gapRadii, gridSpots, judge, seenBy } from './fireball_spots';
import type { CastRead, Seen } from './fireball_spots';
import { run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const QUIVER = 'relic_quiver';
const PER_CENT = 100;
const S = settings as unknown as Record<string, { value: unknown } | undefined>;
const reach = settingNumber('aim_reach_densest_L');
const grid = settingNumber('aim_densest_grid_L');
/** The arms of the bed's cross are short of the ball's radius by this part of a step of the grid. A number of the bed, none of the game. */
export const ARM_SHORT = 4;
/** The Quiver's hits one foe takes of one cast (BALANCE-build.md l.24). */
export const cap = settingNumber('quiver_extra_same_target_cap');
/** What a foe takes at the share of the extra balls that hold it: no more than the cap. */
export const atShareOf = (extraBalls: number): number => Math.min(extraBalls, cap);

/** The Quiver's ranks: the extras each gives and the share of an extra's hit, as the plan's two rows give them. */
export function quiverRanks(): { label: string; rank: number; extras: number; share: number }[] {
  const extras = S[QUIVER]?.value as Record<string, number>;
  const shares = S['quiver_extra_hit_share']?.value as number[];
  const labels = Object.keys(extras);
  if (labels.length === 0 || labels.length !== shares.length) throw new Error('The Quiver\'s ranks and its shares are not one for one');
  return labels.map((label, i) => ({ label, rank: i + 1, extras: extras[label]!, share: shares[i]! / PER_CENT }));
}

export const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);

/** A weapon that throws the Fireball's ball, as these beds lay it: every length is the weapon's own, read from the data. */
export interface Thrower {
  id: string;
  /** The ball's radius and its whole hit, at a row. */
  radiusOf(r: CheckRow): number;
  damageOf(r: CheckRow): number;
  /** How far from the knight, on the search's grid, a bed lays a group. */
  place: number;
  /** The ticks from the bed's start within which the first cast is thrown. */
  castWithin(fx: WeaponFixture, r: CheckRow): number;
  /** The ticks from one cast to the next. */
  castEvery(fx: WeaponFixture, r: CheckRow): number;
}

/** A cast as these beds read it: the bars' reading, and every blast's share of the hit (the first is whole, an extra's is the Quiver's). */
export interface Thrown extends CastRead { shares: number[] }

/** The beds' hands for one weapon. */
export function bedsOf(w: Thrower) {
  /** The weapon at the row, and the Quiver carried at `quiverRank`; rank 0 is no Quiver. The game makes the build's figures. */
  function bed(r: CheckRow, quiverRank: number): WeaponFixture {
    const fx = weaponFixture(w.id, r.rank, r.form);
    if (quiverRank > 0) fx.state.build.relics = [{ item: QUIVER, rank: quiverRank, form: 'base', since: fx.state.clock.tick, own: {} }];
    weapons.rebuild(fx.state, fx.ctx);
    // No critical hit in the count (another rule's), as the weapons' own beds lay it (helper.ts, weaponFixture).
    fx.state.build.derived.critChancePct = 0;
    return fx;
  }

  /** To the tick of the first cast, no further than the weapon's own time to it: the cast as the bars read it, its balls not yet landed. */
  function throwCast(fx: WeaponFixture, r: CheckRow): Thrown {
    const thrown = (): Blast[] => (fx.slot.own['blasts'] ?? []) as unknown as Blast[];
    let seen: Seen[] = [];
    let tick = fx.state.clock.tick;
    const at = { ...fx.state.rider.pos };
    for (let i = 0, within = w.castWithin(fx, r); i < within && thrown().length === 0; i++) {
      seen = seenBy(fx.state);
      tick = fx.state.clock.tick;
      run(fx, 1);
    }
    const blasts = thrown();
    expect(blasts.length, 'the cast was thrown in its time').toBeGreaterThan(0);
    return { tick, radius: w.radiusOf(r), at, seen, balls: blasts.map((b) => ({ x: b.x, y: b.y })), shares: blasts.map((b) => b.share) };
  }

  /** The thrown cast lands and no second is thrown: to the tick after its blasts end, which is before the next cast. */
  function landCast(fx: WeaponFixture, r: CheckRow): void {
    const whole = fx.ctx.ticks(settingNumber('w_fireball_windup_s')) + fx.ctx.ticks(settingNumber('w_fireball_lob_s')) + fx.ctx.ticks(settingNumber('w_fireball_hit_s')) + 1;
    expect(whole).toBeLessThan(w.castEvery(fx, r));
    run(fx, whole - 1);
  }

  /** One cast and no second, thrown and landed. */
  function oneCast(fx: WeaponFixture, r: CheckRow): Thrown {
    const cast = throwCast(fx, r);
    landCast(fx, r);
    return cast;
  }

  /** What a foe took: the blasts whole, the blasts at the share, and whatever else. */
  function took(fx: WeaponFixture, id: number, r: CheckRow, share: number): { whole: number; atShare: number; other: number } {
    const near = (a: number, b: number) => Math.abs(a - b) <= Number.EPSILON * w.damageOf(r) * PER_CENT;
    const mine = fx.hits.filter((h) => h.enemyId === id);
    const whole = mine.filter((h) => near(h.amount, w.damageOf(r))).length;
    const atShare = share < 1 ? mine.filter((h) => near(h.amount, w.damageOf(r) * share)).length : 0;
    return { whole, atShare, other: mine.length - whole - atShare };
  }

  /** The balls whose circle holds a body's centre. */
  const holding = (cast: CastRead, e: Enemy): number[] => cast.balls.map((b, i) => (far(b, e.pos) <= cast.radius ? i : -1)).filter((i) => i >= 0);

  /** The whole blasts and the Quiver's blasts whose circle holds a body's centre. */
  function heldBy(cast: Thrown, e: Enemy): { whole: number[]; extra: number[] } {
    const all = holding(cast, e);
    return { whole: all.filter((i) => cast.shares[i] === 1), extra: all.filter((i) => cast.shares[i]! < 1) };
  }

  /** A body takes a whole hit of every whole blast that holds it and, of the Quiver's blasts that hold it, the cap. */
  function expectTaken(fx: WeaponFixture, cast: Thrown, e: Enemy, r: CheckRow, share: number, told: string): void {
    const by = heldBy(cast, e);
    expect(took(fx, e.id, r, share), `${told}; body ${e.id} held by the whole blasts ${by.whole.join(' ')} and the Quiver's ${by.extra.join(' ')}`).toEqual({ whole: by.whole.length, atShare: atShareOf(by.extra.length), other: 0 });
  }

  return { bed, throwCast, landCast, oneCast, took, holding, heldBy, expectTaken };
}

/** The beds of the ruling for one weapon, at each of `rows` (the rows at which it throws one ball and the Quiver's extra balls). */
export function quiverBallBeds(w: Thrower, rows: CheckRow[]): void {
  const { bed, throwCast, landCast, oneCast, took, holding, heldBy, expectTaken } = bedsOf(w);
  const PLACE = w.place;

  it('the beds hold rows, the Quiver gives every rank an extra, and the gap is wider than a ball and narrower than two', () => {
    expect(rows.length).toBeGreaterThan(0);
    for (const q of quiverRanks()) expect(q.extras, q.label).toBeGreaterThan(0);
    expect(gapRadii).toBeGreaterThan(1);
    expect(gapRadii).toBeLessThan(1 + 1);
    // A group is laid on a spot of the search's grid within its reach.
    expect(PLACE).toBeLessThanOrEqual(reach);
    expect(PLACE / grid).toBe(Math.round(PLACE / grid));
  });

  for (const r of rows) {
    it(`${r.label}, two groups: the first ball takes the fuller group whole, and the first extra ball lands on the other group, the gap from the first`, () => {
      const radius = w.radiusOf(r);
      // THE FULLER GROUP: four arms of a cross, so far from its middle that no other spot of the grid holds all
      // four, and no spot the gap from the middle holds two of them.
      const arm = radius - grid / ARM_SHORT;
      expect(arm).toBeLessThan(radius);
      expect(arm + grid).toBeGreaterThan(radius);
      const lay = (fx: WeaponFixture) => ({
        cross: ([[arm, 0], [-arm, 0], [0, arm], [0, -arm]] as const).map(([dx, dy]) => still(fx, PLACE + dx, dy)),
        // THE OTHER GROUP: two bodies on one place, across the knight.
        pair: [still(fx, -PLACE, 0), still(fx, -PLACE, 0)],
      });
      // Without the Quiver: one ball, on the cross; the pair takes nothing.
      const bare = bed(r, 0);
      const b0 = lay(bare);
      const c0 = oneCast(bare, r);
      expect(c0.balls).toEqual([{ x: bare.state.rider.pos.x + PLACE, y: bare.state.rider.pos.y }]);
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
        for (const e of [...cross, ...pair]) expectTaken(fx, cast, e, r, q.share, told);
        for (const e of pair) expect(took(fx, e.id, r, q.share), told).toEqual({ whole: 0, atShare: cap, other: 0 });
      }
    });

    it(`${r.label}, the fallback: a lone foe that no spot the gap from the first ball holds has every extra ball land on it as the search was built, each on a spot of its own, and takes of them the Quiver's cap`, () => {
      const radius = w.radiusOf(r);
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

    it(`${r.label}, a lone boss: every ball of the cast holds it, the extra balls by the ruling, and it takes the whole ball and of the extra balls the Quiver's cap`, () => {
      for (const form of ['boss', 'giant'] as const) {
        for (const q of quiverRanks()) {
          const fx = bed(r, q.rank);
          const big = still(fx, PLACE, 0, form);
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

  for (const r of rows) {
    it(`${r.label}, the cap: an extra ball passes by the bodies an extra ball before it struck and still strikes a body it alone holds`, () => {
      const radius = w.radiusOf(r);
      let read = 0;
      for (const q of quiverRanks()) {
        if (q.extras <= cap) continue;
        read += 1;
        const fx = bed(r, q.rank);
        // Two bodies on one place: the first ball takes them, and every extra ball lands on them again from a
        // spot the gap away or, where none is left, from the next spot of the grid.
        const pair = [still(fx, PLACE, 0), still(fx, PLACE, 0)];
        const cast = throwCast(fx, r);
        const told = `${q.label}: the balls ${JSON.stringify(cast.balls)}`;
        expect(cast.balls.length, told).toBe(1 + q.extras);
        for (const e of pair) expect(heldBy(cast, e), told).toEqual({ whole: [0], extra: cast.balls.map((_, i) => i).slice(1) });
        // THE BODY A LATER BALL ALONE HOLDS, laid while the balls fly: past the last extra ball, on the line from
        // the middle of the balls before it through that ball's spot, short of its edge.
        const last = cast.balls.at(-1)!;
        const before = cast.balls.slice(0, -1);
        const mid = { x: before.reduce((sum, b) => sum + b.x, 0) / before.length, y: before.reduce((sum, b) => sum + b.y, 0) / before.length };
        const away = far(last, mid);
        expect(away, told).toBeGreaterThan(0);
        const reachOut = radius - grid / ARM_SHORT;
        const lone = still(fx, last.x - cast.at.x + ((last.x - mid.x) / away) * reachOut, last.y - cast.at.y + ((last.y - mid.y) / away) * reachOut);
        expect(heldBy(cast, lone), told).toEqual({ whole: [], extra: [cast.balls.length - 1] });
        landCast(fx, r);
        // The pair: the whole ball and the cap, though every extra ball holds it. The lone body: its one ball's hit.
        for (const e of pair) expect(took(fx, e.id, r, q.share), told).toEqual({ whole: 1, atShare: cap, other: 0 });
        expect(took(fx, lone.id, r, q.share), told).toEqual({ whole: 0, atShare: 1, other: 0 });
      }
      expect(read, 'ranks of the Quiver with more extras than the cap').toBeGreaterThan(0);
    });
  }
}
