// Which way the weapons turn on the state's ground (A's order of Dec 2, 2026, 10:27 PM MT; the lead's of
// 10:47 PM MT). The plan's lines:
//   game-plan/BALANCE-weapons.md l.120: "Angles are measured from the facing, positive to the knight's left."
//   l.124 (Greatsword): "Cut 1 (left side) sweeps from (arc minus 10) deg left of facing to 10 deg right ...
//          cut 2 (right side) mirrors it ... Evolved: the third cut is a full circle starting on the facing
//          and turning clockwise".
//   l.126 (Flail): "the ball starts on the facing when the weapon is taken and turns clockwise one full circle
//          per `w_flail_period_s`".
//   l.139 (Ray): "turns one full circle clockwise in `w_ray_sweep_s`".
// The ground: x grows to the right of the screen and y grows DOWN it (src/sim/rider/index.ts l.176; the scene
// draws the state with one scale and no flip, src/scenes/level/view.ts l.167 to l.175). So a turn the player
// sees as clockwise carries the screen's right to its foot, and the knight's left, seen from above, is a
// quarter turn against the clock from his facing. No number of the game is typed here: every place and tick
// is computed from the settings, the data's views and the two unit steps of the screen below.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { CLOCKWISE, leftOf, rightOf } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { DEG, facingAngle, LEFT, TURN } from '../../../src/sim/weapons/frame';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { flailStep } from '../../../src/sim/weapons/spiked_flail';
import { checkRows, fusionRow, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';

/** One step to the right of the screen, and one step down it, on the state's ground. */
const SCREEN_RIGHT: Vec = { x: 1, y: 0 };
const SCREEN_DOWN: Vec = { x: 0, y: 1 };
const angleOf = (v: Vec) => Math.atan2(v.y, v.x);
/** The sign of an angle's change in a turn the player sees as clockwise: from the screen's right to its foot. */
const CLOCKWISE_SEEN = Math.sign(angleOf(SCREEN_DOWN) - angleOf(SCREEN_RIGHT));
/** A quarter turn: the angle between the two steps of the screen. */
const QUARTER = Math.abs(angleOf(SCREEN_DOWN) - angleOf(SCREEN_RIGHT));

/** A body at `away` from the knight, `turn` radians clockwise (as seen) of his facing; against the clock when negative. */
function clockwiseOf(fx: WeaponFixture, away: number, turn: number): Enemy {
  const a = facingAngle(fx.state) + CLOCKWISE_SEEN * turn;
  return still(fx, Math.cos(a) * away, Math.sin(a) * away);
}
/** A body on the knight's left hand as seen from above, `turn` radians off his facing. */
const onLeft = (fx: WeaponFixture, away: number, turn: number) => clockwiseOf(fx, away, -turn);
/** A body on the knight's right hand as seen from above. */
const onRight = (fx: WeaponFixture, away: number, turn: number) => clockwiseOf(fx, away, turn);

const firstTick = (hits: Landed[], e: Enemy) => hits.find((h) => h.enemyId === e.id)?.tick;
const FACINGS = [1, -1] as const;
const way = (facing: number) => (facing > 0 ? 'the screen\'s right' : 'the screen\'s left');

describe('the ground the tests stand on', () => {
  it('y grows down the screen: facing the screen\'s right, the left hand is up the screen and the right hand down it', () => {
    const fx = weaponFixture('greatsword', 1);
    fx.state.rider.facing = 1;
    const at = fx.state.rider.pos;
    const away = rowSetting('w_greatsword_radius_L', checkRows('greatsword')[0]!);
    expect(onLeft(fx, away, QUARTER).pos.y).toBeLessThan(at.y);
    expect(onRight(fx, away, QUARTER).pos.y).toBeGreaterThan(at.y);
  });

  it('the contract\'s words are the screen\'s (src/sim/contract/ground.ts): CLOCKWISE is the growing angle, leftOf a quarter turn against the clock, rightOf one with it; the weapons\' LEFT is leftOf\'s sign (l.120)', () => {
    expect(CLOCKWISE).toBe(CLOCKWISE_SEEN);
    expect(LEFT).toBe(-CLOCKWISE_SEEN);
    for (const facing of [angleOf(SCREEN_RIGHT), angleOf(SCREEN_DOWN)]) {
      expect(leftOf(facing)).toBeCloseTo(facing - CLOCKWISE_SEEN * QUARTER);
      expect(rightOf(facing)).toBeCloseTo(facing + CLOCKWISE_SEEN * QUARTER);
    }
  });
});

describe('the Greatsword\'s cut 1 is the knight\'s left, cut 2 his right (BALANCE-weapons.md l.124, l.120)', () => {
  const rows = checkRows('greatsword');
  const half = (r: CheckRow) => (rowSetting('w_greatsword_arc_deg', r) / 2) * DEG;
  const reach = (r: CheckRow) => rowSetting('w_greatsword_radius_L', r) / 2;

  for (const r of rows) {
    for (const facing of FACINGS) {
      it(`${r.label}, facing ${way(facing)}: the foe on his left takes cut 1 as its window opens, the foe on his right cut 2`, () => {
        const fx = weaponFixture('greatsword', r.rank, r.form);
        fx.state.rider.facing = facing;
        const left = onLeft(fx, reach(r), half(r));
        const right = onRight(fx, reach(r), half(r));
        // On a ground whose y grows down, the left hand of a knight facing the screen's right is up the screen.
        expect(Math.sign(left.pos.y - fx.state.rider.pos.y)).toBe(-facing * Math.sign(SCREEN_DOWN.y));
        run(fx, fx.ctx.ticks(proseNumber('w_greatsword_cut2_hit_to_s')));
        expect(firstTick(fx.hits, left)).toBe(fx.ctx.ticks(proseNumber('w_greatsword_cut1_hit_from_s')));
        expect(firstTick(fx.hits, right)).toBe(fx.ctx.ticks(proseNumber('w_greatsword_cut2_hit_from_s')));
      });
    }
  }

  it('cut 1 reaches (arc minus half the overlap) to the left and half the overlap to the right: a foe past half the overlap on the right waits for cut 2', () => {
    const r = rows[0]!;
    const fx = weaponFixture('greatsword', r.rank, r.form);
    const arc = rowSetting('w_greatsword_arc_deg', r) * DEG;
    const over = (settingNumber('w_greatsword_overlap_deg') * DEG) / 2;
    // Each foe stands on its own hand past the middle of what only that hand's cut reaches (from half the
    // overlap to arc minus half the overlap), nearer the far edge.
    const only = arc - over - over;
    const farLeft = onLeft(fx, reach(r), over + only / 2 + only / 4);
    const farRight = onRight(fx, reach(r), over + only / 2 + only / 4);
    run(fx, fx.ctx.ticks(proseNumber('w_greatsword_cut2_hit_to_s')));
    expect(firstTick(fx.hits, farLeft)).toBe(fx.ctx.ticks(proseNumber('w_greatsword_cut1_hit_from_s')));
    expect(firstTick(fx.hits, farRight)).toBe(fx.ctx.ticks(proseNumber('w_greatsword_cut2_hit_from_s')));
  });

  it('Evolved, the third cut (l.124, "a full circle starting on the facing and turning clockwise"): the whole round is live for its window, so no side is hit before the other', () => {
    const r = rows.at(-1)!;
    expect(r.form).toBe('evolved');
    const fx = weaponFixture('greatsword', r.rank, r.form);
    // Behind the knight, a quarter turn and half the arc past it on each hand: out of both side cuts.
    const left = onLeft(fx, reach(r), QUARTER + half(r));
    const right = onRight(fx, reach(r), QUARTER + half(r));
    run(fx, fx.ctx.ticks(proseNumber('w_greatsword_cut3_hit_to_s')));
    const opens = fx.ctx.ticks(proseNumber('w_greatsword_cut3_hit_from_s'));
    expect([firstTick(fx.hits, left), firstTick(fx.hits, right)]).toEqual([opens, opens]);
  });
});

describe('the Flail\'s ball turns clockwise as the player sees it (BALANCE-weapons.md l.126)', () => {
  const rows = checkRows('spiked_flail');

  for (const r of rows) {
    it(`${r.label}: the ball's angle moves by the sign of a clockwise turn, each tick and over the first ticks`, () => {
      const fx = weaponFixture('spiked_flail', r.rank, r.form);
      const f = { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: fx.slot.own, id: 'spiked_flail', key: 'flail', prefix: 'w' as const, now: fx.state.clock.tick, d: fx.state.build.derived, evolved: r.form === 'evolved' };
      expect(Math.sign(flailStep(f, rowSetting('w_flail_period_s', r)))).toBe(CLOCKWISE_SEEN);
      const start = facingAngle(fx.state);
      // A quarter of a circle's ticks: short of the whole, so the angle has not wrapped.
      run(fx, Math.floor((fx.ctx.ticks(rowSetting('w_flail_period_s', r)) * QUARTER) / TURN));
      expect(Math.sign((fx.slot.own['angle'] as number) - start)).toBe(CLOCKWISE_SEEN);
    });

    for (const facing of FACINGS) {
      it(`${r.label}, facing ${way(facing)}: from the facing the ball comes first to the knight's right hand, then to his left`, () => {
        const fx = weaponFixture('spiked_flail', r.rank, r.form);
        fx.state.rider.facing = facing;
        const chain = rowSetting('w_flail_chain_L', r);
        const right = onRight(fx, chain, QUARTER);
        const left = onLeft(fx, chain, QUARTER);
        // Facing the screen's right, clockwise from the facing is down the screen.
        expect(Math.sign(right.pos.y - fx.state.rider.pos.y)).toBe(facing * Math.sign(SCREEN_DOWN.y));
        run(fx, fx.ctx.ticks(rowSetting('w_flail_period_s', r)));
        const order = [...new Set(fx.hits.map((h) => h.enemyId))];
        if (rowSetting('w_flail_balls', r) === 1) {
          expect(order).toEqual([right.id, left.id]);
          expect(firstTick(fx.hits, right)!).toBeLessThan(firstTick(fx.hits, left)!);
        } else {
          // Two balls opposite each other: the one that starts on the facing still comes to the right hand
          // as the one behind comes to the left, in one tick.
          expect(new Set(order)).toEqual(new Set([right.id, left.id]));
          expect(firstTick(fx.hits, right)).toBe(firstTick(fx.hits, left));
        }
      });
    }
  }

  it('the Comet Flail keeps the Flail\'s turn: its one ball comes first to the knight\'s right hand', () => {
    const r = fusionRow('comet_flail');
    const fx = weaponFixture('comet_flail', r.rank, r.form);
    const chain = settingNumber('f_comet_chain_L');
    const right = onRight(fx, chain, QUARTER);
    const left = onLeft(fx, chain, QUARTER);
    run(fx, fx.ctx.ticks(settingNumber('f_comet_period_s')));
    expect(firstTick(fx.hits, right)!).toBeLessThan(firstTick(fx.hits, left)!);
  });
});

describe('the Saint\'s Ray (BALANCE-weapons.md l.139, "turns one full circle clockwise")', () => {
  it('has its file now (C2), so its turn is measured here as the Flail\'s ball is above', () => {
    expect(factsOf('saints_ray')).toBeDefined();
    expect(WEAPONS['saints_ray']).toBeDefined();
  });

  for (const r of checkRows('saints_ray')) {
    for (const facing of FACINGS) {
      it(`${r.label}, facing ${way(facing)}: from the facing the beam comes first to the knight's right hand, then to his left`, () => {
        const fx = weaponFixture('saints_ray', r.rank, r.form);
        fx.state.rider.facing = facing;
        const away = rowSetting('w_ray_length_L', r) / (1 + 1);
        const right = onRight(fx, away, QUARTER);
        const left = onLeft(fx, away, QUARTER);
        run(fx, fx.ctx.ticks(settingNumber('w_ray_windup_s') + rowSetting('w_ray_sweep_s', r)));
        if (rowSetting('w_ray_beams', r) === 1) {
          expect(firstTick(fx.hits, right)!).toBeLessThan(firstTick(fx.hits, left)!);
        } else {
          // Two beams opposite each other: the one on the facing comes to the right hand as the one behind
          // comes to the left, in one tick.
          expect(firstTick(fx.hits, right)).toBeDefined();
          expect(firstTick(fx.hits, right)).toBe(firstTick(fx.hits, left));
        }
      });
    }
  }
});
