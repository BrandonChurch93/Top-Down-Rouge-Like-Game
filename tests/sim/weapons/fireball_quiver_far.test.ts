// THE FIREBALL'S QUIVER BALL GOES TO THE NEXT DENSEST SPOT, on laid beds (game-plan/BALANCE-weapons.md l.346,
// `w_fireball_quiver_rule`: "before evolving, each Quiver extra throws one more ball at the next densest spot at
// `quiver_extra_hit_share`"; the lead's ruling of Dec 7, 2026, 11:53 AM MT, with the number the plan gives the
// phrase at l.953, the Mire's `w_mire_place_rule`: "Each extra ball of a cast goes to the densest spot at least
// 1.5 times the blast radius from every ball of that cast before it; if no such spot holds a foe, the densest
// again, the search as built. The search of the first ball is not touched"). The measure that brought the ruling
// (fireball_quiver_spots.test.ts, on real crowds): the centre of 84 in 100 extra balls lay inside the ball
// before it.
//
// THREE BEDS (laid by quiver_ball_beds.ts, which the Comet Flail's file shares: comet_flail_quiver_far.test.ts),
// each at every row of the Fireball before it evolves and every rank of the Quiver:
//   two groups: the first ball takes the fuller group and the first extra ball the other one, which before the
//     ruling took no ball at all (the extra ball fell beside the first, on the fuller group again);
//   the fallback: a lone foe that no spot far enough holds takes every extra ball as the search was built;
//   a lone boss: no extra ball is lost on it.
//
// THE CAP OF THE QUIVER'S HITS ON ONE FOE (game-plan/BALANCE-build.md l.24: "On a single target,
// `quiver_extra_same_target_cap` = 1 Quiver hit per weapon cycle, in spawn order; unused extras can still hit
// other enemies"; "something at every rank without tripling a boss build"; the lead's ruling of Dec 7, 2026,
// 11:58 AM MT: "THE CAP HOLDS FOR THE FIREBALL, before and after evolving. Of the Quivers extras of one cast a
// foe takes at most ONE hit at the share, from the first extra in spawn order that holds it; the later extras
// pass that foe by and still hit every other foe they hold. The first balls whole hit is untouched, and so are
// the evolved weapons own four outer blasts"). Held on every bed above, and on two beds of its own: before
// evolving and after, a body laid where a later extra ball alone holds it takes that ball's hit, though the
// ball passes by the bodies an extra ball before it has struck.
// No number of the game is typed: every length is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ARM_SHORT, bedsOf, cap, far, quiverBallBeds, quiverRanks } from './quiver_ball_beds';
import type { Thrower } from './quiver_ball_beds';
import { checkRows, rowSetting, still } from './helper';
import type { CheckRow } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37; none
// stands on vitest's own 5,000). Beds of one cast. No number of the game.
const BED_MS = 120_000;
vi.setConfig({ testTimeout: BED_MS });

const ID = 'fireball';
const reach = settingNumber('aim_reach_densest_L');
const grid = settingNumber('aim_densest_grid_L');
/** A place on the search's grid, half the reach from the knight. */
const HALF = grid * Math.round(reach / 2 / grid);

const radiusOf = (r: CheckRow) => rowSetting('w_fireball_radius_L', r);

/** The Fireball as the beds lay it: it casts on the first tick (the cooldown is over at the start), and again a cooldown on. */
const FIREBALL: Thrower = {
  id: ID, radiusOf, damageOf: (r) => rowSetting('w_fireball_damage', r), place: HALF,
  castWithin: () => 1,
  castEvery: (fx, r) => fx.ctx.ticks(rowSetting('w_fireball_cooldown_s', r)),
};
const { bed, throwCast, landCast, took, heldBy, expectTaken } = bedsOf(FIREBALL);

const before = checkRows(ID).filter((r) => r.form === 'base');
const after = checkRows(ID).filter((r) => r.form !== 'base');

describe('the Fireball\'s Quiver ball goes to the next densest spot, the plan\'s gap from every ball of the cast before it', () => {
  // The beds before evolving: two groups, the fallback, a lone boss, the cap (quiver_ball_beds.ts).
  quiverBallBeds(FIREBALL, before);

  for (const r of after) {
    it(`${r.label}, the cap after evolving: the body at the middle takes every blast of the row whole and of the Quiver's child blasts the cap; a body one later child alone holds takes that child's hit`, () => {
      const blasts = rowSetting('w_fireball_blasts', r);
      const radius = radiusOf(r);
      let read = 0;
      for (const q of quiverRanks()) {
        const fx = bed(r, q.rank);
        // The cross: a body at the middle and four arms so far from it that no other spot of the grid holds all five.
        const arm = radius - grid / ARM_SHORT;
        expect(arm + grid).toBeGreaterThan(radius);
        const middle = still(fx, HALF, 0);
        const arms = ([[arm, 0], [-arm, 0], [0, arm], [0, -arm]] as const).map(([dx, dy]) => still(fx, HALF + dx, dy));
        const cast = throwCast(fx, r);
        const told = `${q.label}: the blasts ${JSON.stringify(cast.balls)}`;
        // The row's blasts whole, then one child of the Quiver for each extra, at the share.
        expect(cast.shares, told).toEqual([...Array.from({ length: blasts }, () => 1), ...Array.from({ length: q.extras }, () => q.share)]);
        expect(cast.balls[0], told).toEqual({ x: middle.pos.x, y: middle.pos.y });
        expect(heldBy(cast, middle), told).toEqual({ whole: cast.balls.map((_, i) => i).slice(0, blasts), extra: cast.balls.map((_, i) => i).slice(blasts) });
        // THE BODY THE LAST CHILD OF THE QUIVER ALONE HOLDS, laid while the balls fly: past that child, on the
        // line from the middle through it, short of its edge.
        const last = cast.balls.at(-1)!;
        const away = far(last, middle.pos);
        expect(away, told).toBeGreaterThan(0);
        const reachOut = radius - grid / ARM_SHORT;
        const lone = still(fx, last.x - cast.at.x + ((last.x - middle.pos.x) / away) * reachOut, last.y - cast.at.y + ((last.y - middle.pos.y) / away) * reachOut);
        expect(heldBy(cast, lone), told).toEqual({ whole: [], extra: [cast.balls.length - 1] });
        if (q.extras > cap) read += 1;
        landCast(fx, r);
        expect(took(fx, middle.id, r, q.share), told).toEqual({ whole: blasts, atShare: Math.min(q.extras, cap), other: 0 });
        for (const e of arms) expectTaken(fx, cast, e, r, q.share, told);
        expect(took(fx, lone.id, r, q.share), told).toEqual({ whole: 0, atShare: 1, other: 0 });
      }
      expect(read, 'ranks of the Quiver with more extras than the cap').toBeGreaterThan(0);
    });
  }
});
