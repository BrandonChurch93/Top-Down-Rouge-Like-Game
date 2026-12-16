// LOT SG (under O3162), the sweep of src/sim/weapons/fireball.ts by hand: the changes no test caught, each
// held here by the outcome it moves. No number of the game is typed: every time, length, count and share is
// read from the data; the counts named below are this test's own and name no value of the game.
//
// Held here (fireball.ts by its lines on the head this file is committed over):
//   l.81  `isQuiver(b) && `: the cap of the Quiver's hits on one foe holds for the Quiver's blasts alone. A
//         body one of the Quiver's child blasts has struck, and that then stands where a whole blast of the
//         same cast holds it, takes that blast's whole hit (the lead's ruling of Dec 7, 2026, 11:58 AM MT, as
//         fireball.ts quotes it at l.37 to l.43: "The first balls whole hit is untouched, and so are the
//         evolved weapons own four outer blasts").
//   l.81  `o.cast === b.cast && `: the cap counts the Quiver's hits of ONE cast (game-plan/BALANCE-build.md
//         l.24, "`quiver_extra_same_target_cap` = 1 Quiver hit per weapon cycle"). With casts thrown faster
//         than a blast stands, a lone body takes the cap of a cast on the tick that cast lands, with its whole
//         hit (fireball.ts, the comment at l.79 and l.80: "The blasts of a cast land together"), not later, when
//         the Quiver's blasts of the cast before it have ended.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { checkRows, rowSetting, run, still } from './helper';
import type { CheckRow } from './helper';
import { ARM_SHORT, atShareOf, bedsOf, cap, far, quiverRanks } from './quiver_ball_beds';
import type { Thrower } from './quiver_ball_beds';

const ID = 'fireball';
const reach = settingNumber('aim_reach_densest_L');
const grid = settingNumber('aim_densest_grid_L');
/** A place on the search's grid, half the reach from the knight (as fireball_quiver_far.test.ts lays its beds). */
const HALF = grid * Math.round(reach / 2 / grid);
const radiusOf = (r: CheckRow): number => rowSetting('w_fireball_radius_L', r);
const cooldownOf = (r: CheckRow): number => rowSetting('w_fireball_cooldown_s', r);
const windup = settingNumber('w_fireball_windup_s');
const lob = settingNumber('w_fireball_lob_s');
const stands = settingNumber('w_fireball_hit_s');

/** The Fireball as the builder's beds lay it (fireball_quiver_far.test.ts): it casts on the first tick. */
const FIREBALL: Thrower = {
  id: ID, radiusOf, damageOf: (r) => rowSetting('w_fireball_damage', r), place: HALF,
  castWithin: () => 1,
  castEvery: (fx, r) => fx.ctx.ticks(cooldownOf(r)),
};
const { bed, throwCast, took, heldBy } = bedsOf(FIREBALL);

const first = checkRows(ID)[0]!;
const evolved = checkRows(ID).at(-1)!;
/** The Quiver at its last rank. */
const quiver = quiverRanks().at(-1)!;
/** The test's own: the one tick ridden after the body is set in the middle. No value of the game. */
const NEXT = 1;
/** The test's own: how many times shorter than the time a blast stands the period is laid. */
const SHORT = 2;
/** The test's own: the casts that are to have landed on the lone body at the least. */
const CASTS = 3;

describe('the Fireball, the sweep of LOT SG: the cap holds for the Quiver\'s blasts alone (fireball.ts l.81)', () => {
  it('after evolving, a body a child of the Quiver has struck, set where the whole blasts hold it, takes each of them whole', () => {
    expect(evolved.form).not.toBe('base');
    const r = evolved;
    const radius = radiusOf(r);
    const fx = bed(r, quiver.rank);
    const middle = still(fx, HALF, 0);
    const cast = throwCast(fx, r);
    // The body the last child of the Quiver alone holds, laid while the balls fly (the builder's bed of the cap).
    const last = cast.balls.at(-1)!;
    const away = far(last, middle.pos);
    expect(away).toBeGreaterThan(0);
    const out = radius - grid / ARM_SHORT;
    const lone = still(fx, last.x - cast.at.x + ((last.x - middle.pos.x) / away) * out, last.y - cast.at.y + ((last.y - middle.pos.y) / away) * out);
    const by = heldBy(cast, lone);
    expect(by).toEqual({ whole: [], extra: [cast.balls.length - 1] });
    // The premise: that one child's hit is the whole cap of the Quiver's hits on a foe.
    expect(atShareOf(by.extra.length)).toBe(cap);
    // To the tick the balls land, no further than the wind-up and the lob: the child's hit, at the share.
    const flight = fx.ctx.ticks(windup) + fx.ctx.ticks(lob);
    for (let i = 0; i <= flight && fx.hits.every((h) => h.enemyId !== lone.id); i++) run(fx, 1);
    expect(took(fx, lone.id, r, quiver.share)).toEqual({ whole: 0, atShare: cap, other: 0 });
    // The premise: the blasts stand longer than the one tick ridden next.
    expect(fx.ctx.ticks(stands)).toBeGreaterThan(NEXT);
    // The body set by hand where the middle one stands, as a foe that walks on into the blast.
    lone.pos.x = middle.pos.x;
    lone.pos.y = middle.pos.y;
    const there = heldBy(cast, lone);
    expect(there.whole.length).toBeGreaterThan(0);
    run(fx, NEXT);
    expect(took(fx, lone.id, r, quiver.share).whole).toBe(there.whole.length);
  });
});

describe('the Fireball, the sweep of LOT SG: the cap counts the hits of one cast (fireball.ts l.81)', () => {
  it('casts thrown faster than a blast stands: on every tick a lone body has the Quiver\'s cap of each cast that has landed on it', () => {
    const r = first;
    const fx = bed(r, quiver.rank);
    // Laid by hand: an attack rate that would leave the period 1/SHORT of the time a blast stands.
    const rate = (cooldownOf(r) * SHORT) / stands;
    fx.state.build.derived.attackRateMult = rate;
    const periodS = Math.max(settingNumber('cooldown_min_s'), cooldownOf(r) / rate);
    // The premise: a cast is thrown before the blasts of the cast before it are done.
    expect(periodS).toBeLessThan(stands);
    const body = still(fx, HALF, 0);
    const ticks = fx.ctx.ticks(windup) + fx.ctx.ticks(lob) + fx.ctx.ticks(periodS) * CASTS;
    let whole = 0;
    for (let i = 0; i < ticks; i++) {
      run(fx, 1);
      const t = took(fx, body.id, r, quiver.share);
      // The Quiver's hit of a cast falls on the tick of that cast's whole hit: read after every tick.
      expect(t, `after tick ${i + 1} of ${ticks}`).toEqual({ whole: t.whole, atShare: t.whole * cap, other: 0 });
      whole = t.whole;
    }
    expect(whole).toBeGreaterThanOrEqual(CASTS);
  });
});
