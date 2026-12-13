/**
 * The keeper's row O969, the cure's test: THE CHASE ENDS AT TOUCH (the lead's ruling of Dec 10, 2026, 8:47 AM
 * MT, en32: "the chase ends at touch. Two bounds: (1) the touch itself stays as ENEMIES-behaviours.md l.27 has
 * it (the body circle against the riders hurt circle, the first eligible overlap lands at once, a lingering
 * overlap hits again only after both clocks are clear), and l.26 stands (soft body circles, slide sideways
 * before pushing backward, the riders body circle for crowd collision); (2) no new setting").
 *
 * THE FAULT (the elites' builder's measure, tests/sim/enemies/elite-boar-reach.test.ts, efc4c42f: against a
 * knight who stands the elite Boar Raider's centre stood inside the knight's own body circle on 381 of 793
 * ticks, nearest 0.000 L; floor reader 9: a regular too): a body in pursuit walked on through the touch to
 * the knight's very centre and stood in him.
 *
 * THE PLAN'S LINES: game-plan/ENEMIES-behaviours.md l.27, "Enemy touch checks its body circle against
 * `rider_hurt_radius_L` in `BALANCE-feel.md`, not against the rider's larger terrain circle. First eligible
 * overlap lands immediately"; l.76, the Swarmer, "straight to the rider with soft separation".
 *
 * PICK (the ruling says "at touch"; my line of 8:05 AM MT said "centres at the sum of the body radii", and
 * the knight's body circle, `rider_body_radius_L`, is the larger of his two: a body stopped there would
 * stand clear of his hurt circle and its touch would never land, against bound (1)): the touch is l.27's own,
 * the body's circle on the knight's HURT circle, by the rider's own test (src/sim/rider/index.ts, takeHits:
 * the centres no farther apart than the two radii together). To undo: the radius asked in `touching` of
 * src/sim/enemies/index.ts.
 *
 * THE VIEW: these tests are not about the view; the bed stands at a view of 1 BY NAME (./driver VIEW_OF_ONE).
 * No number of the game is typed: the radii and the times are the data's by name. The loops are bounded.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, EnemyForm } from '../../../src/sim/contract/index';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { bodiesOf, makeBed, RIDE_LIMIT_MS, VIEW_OF_ONE } from './driver';
import type { Bed } from './driver';

/** The state of a body in pursuit, as the module names it. */
const MOVE = 'move';
/**
 * The role whose chase does not head for the knight himself (ENEMIES-behaviours.md l.125, the Pack Flanker:
 * "within 1.70 L seek the attack or continue at Run toward that side"): its goal is its side of him.
 * PICK (the ruling names "the chase" and the fault is a body that stands in the knight): the clause is asked
 * of the bodies that head for him; a Pack Flanker on its way to its side walks as it did. To undo: FLANKER out
 * of CHASERS below, and `to === state.rider.pos` out of pursue (src/sim/enemies/index.ts).
 */
const FLANKER = 'Pack Flanker';
/** The bodies of the first Ride whose chase heads for the knight: of its taught roles and its elites (./driver bodiesOf). */
const BODIES = ((): { name: string; body: DataId; form: EnemyForm }[] => {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  return bodiesOf(bed).filter((b) => bodyDef(bed.data, b.body, b.form).role !== FLANKER).map((b) => ({ name: b.name, body: b.body, form: b.form }));
})();

const gap = (bed: Bed, e: Enemy): number => hypot(e.pos.x - bed.state.rider.pos.x, e.pos.y - bed.state.rider.pos.y);
/** The touch of l.27, as the rider himself tests it: the body's circle on his hurt circle. */
const touches = (bed: Bed, e: Enemy): boolean => gap(bed, e) <= e.radius + bed.data.number('rider_hurt_radius_L');
const inPursuit = (e: Enemy): boolean => e.ai['st'] === MOVE;
/** The ticks a test waits: the time a far body is given before it is taken off, long enough for any body here to arrive and strike. */
const patience = (bed: Bed): number => bed.ctx.ticks(settingNumber('despawn_far_delay_s'));

/** A bed with one body an eighth of the view's width to the knight's right; the knight stands. */
function bedWith(b: (typeof BODIES)[number]): { bed: Bed; e: Enemy } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const rider = bed.state.rider;
  rider.vel = { x: 0, y: 0 };
  return { bed, e: bed.put(b.body, b.form, { x: rider.pos.x + bed.state.view.w / 8, y: rider.pos.y }) };
}

/** Step until the body stands in pursuit and in touch, its touch allowed (the arrival's grace over). */
function toTouch(bed: Bed, e: Enemy): boolean {
  for (let i = 0; i < patience(bed); i++) {
    bed.step();
    if (inPursuit(e) && e.contact && touches(bed, e)) return true;
  }
  return false;
}

describe('O969: the chase ends at touch (ENEMIES-behaviours.md l.27; the lead\'s en32)', () => {
  it('the first Ride has bodies whose chase heads for the knight, a regular and an elite among them', () => {
    expect(BODIES.some((b) => b.form === 'regular')).toBe(true);
    expect(BODIES.some((b) => b.form !== 'regular')).toBe(true);
  }, RIDE_LIMIT_MS);

  it.each(BODIES)('$name, $form: in pursuit and in touch of a knight who stands, it takes no stride nearer', (b) => {
    const { bed, e } = bedWith(b);
    let held = 0;
    for (let i = 0; i < patience(bed) && !e.gone; i++) {
      const before = gap(bed, e);
      const began = inPursuit(e) && touches(bed, e);
      bed.step();
      if (!began || !inPursuit(e)) continue;
      held += 1;
      expect(gap(bed, e), `tick ${bed.state.clock.tick}: the body in touch walked nearer, from ${before}`).toBeGreaterThanOrEqual(before);
    }
    // The clause is asked of something: the body came into touch in pursuit and stood there.
    expect(held).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);

  it.each(BODIES)('$name, $form: where its chase ends its circle is on the knight\'s hurt circle and its touch is on (bound 1: the touch still lands)', (b) => {
    const { bed, e } = bedWith(b);
    expect(toTouch(bed, e)).toBe(true);
    expect(gap(bed, e)).toBeLessThanOrEqual(e.radius + bed.data.number('rider_hurt_radius_L'));
    expect(e.contact).toBe(true);
  }, RIDE_LIMIT_MS);

  it.each(BODIES)('$name, $form: a knight who rides out of the touch is followed again', (b) => {
    const { bed, e } = bedWith(b);
    expect(toTouch(bed, e)).toBe(true);
    // The knight is set down a quarter of the view away, on the far side of where the body came from.
    const rider = bed.state.rider;
    rider.pos = { x: rider.pos.x - bed.state.view.w / 4, y: rider.pos.y };
    rider.prev = { ...rider.pos };
    const from = gap(bed, e);
    expect(touches(bed, e)).toBe(false);
    let nearer = false;
    for (let i = 0; i < patience(bed) && !nearer; i++) {
      bed.step();
      nearer = gap(bed, e) < from;
    }
    expect(nearer).toBe(true);
  }, RIDE_LIMIT_MS);
});
