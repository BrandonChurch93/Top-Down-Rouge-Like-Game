// The manager's BUILD-32B 1 (h), item 18 (Dec 3, 2026, 3:54 PM MT, by the lead's mail of 4:05 PM MT).
// game-plan/ENEMIES-behaviours.md l.129, the Cut-in's When: "after approaching the assigned half of the
// rider's facing line. If a wall blocks that half, keep chasing without a tell until the lane opens."
// (The other gate of the line, "If the intercept would cross a blocked surface, wait and use the next sampled
// location", is held by tests/sim/enemies/build26.test.ts.) And the mend the manager names: "the Cut-in's
// depth is read from `deep_L` and not from `wide_L`" (l.133, "a 0.52 L deep hurtbox").
// Every number of the game is the data's by its name; the wall's lengths are the test's own geometry.
import { describe, expect, it } from 'vitest';
import { enemyCardNumber, settingNumber } from '../../../src/data/index';
import { solidCapsule, solidGap } from '../../../src/sim/contract/index';
import type { Enemy, Solid } from '../../../src/sim/contract/index';
import { depthOf } from '../../../src/sim/enemies/bodies';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { cardOf, hazardsOf, makeBed, nearOf } from './driver';
import type { Bed } from './driver';

const LAND = 'LA1';
const HOUND = 'Gargoyle Hound';
const CUT = 'Cut-in, Pack Flanker' as const;
const PAIR = 'Crossing Pair, elite Pack Flanker' as const;

/** Long enough for a body that stands where its card's "When" holds to begin: its arrival grace and the far delay. */
const waitOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s'));

/** +1 or -1: the half of the rider's line the body stands on (the bed's rider stands still: his line is his facing); 0 on the line. */
const halfOf = (bed: Bed, e: Enemy): number => Math.sign((e.pos.y - bed.state.rider.pos.y) * bed.state.rider.facing);

/**
 * A Pack Flanker on the half that is not its own, straight across the rider's line from him at the middle of
 * the Cut-in's range, free to walk; and a wall along the line between it and the rider, four views long: its
 * own half is shut to it for as long as the watch lasts.
 */
function walledOff(bed: Bed, form: 'regular' | 'elite'): { e: Enemy; wall: Solid; side: number } {
  const rider = bed.state.rider;
  const e = bed.put(bodyId(bed.data, LAND, HOUND), form, { x: rider.pos.x + nearOf(cardOf('Cut-in')), y: rider.pos.y });
  const side = e.ai['side'] as number;
  e.pos = { x: rider.pos.x, y: rider.pos.y - side * rider.facing * nearOf(cardOf('Cut-in')) };
  e.prev = { ...e.pos };
  // The wall lies in the middle of the floor between the rider's body and the Flanker's, half as deep as that floor.
  const near = settingNumber('rider_body_radius_L');
  const far = nearOf(cardOf('Cut-in')) - e.radius;
  expect(far).toBeGreaterThan(near);
  const views = 4;
  const wall: Solid = { id: 1, class: 'wall', shape: solidCapsule(rider.pos.x, rider.pos.y - side * rider.facing * (near + far) / 2, bed.state.view.w * views, (far - near) / 2, 0) };
  expect(solidGap(wall.shape, e.pos.x, e.pos.y, e.radius), 'the wall does not touch the body where it stands').toBeGreaterThan(0);
  return { e, wall, side };
}

describe('the Cut-in\'s When: a wall blocks the assigned half (l.129)', () => {
  it.each(['regular', 'elite'] as const)('%s: it keeps chasing with no tell and no mark while the wall shuts its half; the wall gone, it comes to its half and begins', (form) => {
    const bed = makeBed();
    const { e, wall, side } = walledOff(bed, form);
    bed.state.field.solids = [wall];
    expect(halfOf(bed, e)).toBe(-side);
    const wait = waitOf(bed);
    let moved = 0;
    for (let i = 0; i < wait; i++) {
      const was = { ...e.pos };
      bed.step();
      expect(e.act?.state === 'tell' || e.act?.state === 'strike', `tick ${i}: no tell behind the wall`).toBe(false);
      expect(halfOf(bed, e), `tick ${i}: not on its half`).not.toBe(side);
      if (was.x !== e.pos.x || was.y !== e.pos.y) moved += 1;
    }
    // It kept chasing: it walked on every tick of the watch, and laid nothing.
    expect(moved).toBe(wait);
    expect(hazardsOf(bed, e)).toEqual([]);
    expect(e.gone).toBe(false);
    // The lane opens: the wall is gone. The test's own allowance: the watch again for the way back, and again to begin.
    bed.state.field.solids = [];
    let began = false;
    for (let i = 0; i < wait + wait + wait && !began; i++) {
      bed.step();
      began = e.act?.state === 'tell';
    }
    expect(began).toBe(true);
    expect(halfOf(bed, e)).toBe(side);
  });

  it('the control: the same body with no wall comes to its half and begins inside the watch the wall held it through', () => {
    const bed = makeBed();
    const { e, side } = walledOff(bed, 'regular');
    let began = false;
    for (let i = 0; i < waitOf(bed) && !began; i++) {
      bed.step();
      began = e.act?.state === 'tell';
    }
    expect(began).toBe(true);
    expect(halfOf(bed, e)).toBe(side);
  });
});

describe('the Cut-in\'s depth is its Strike\'s `deep_L`, never its `wide_L` (BUILD-32B 1 (h))', () => {
  it('a card that names `deep_L` gives it whatever width is handed; a card that names none takes the width', () => {
    const deep = enemyCardNumber(CUT, 'Strike', 'deep_L');
    const wide = enemyCardNumber(CUT, 'Strike', 'wide_L');
    // The two are one number on the card today: the depth is asked with a width that is not it.
    const other = wide + deep;
    expect(other).not.toBe(deep);
    expect(depthOf(CUT, other)).toBe(deep);
    expect(depthOf(PAIR, other)).toBe(other);
    expect(() => enemyCardNumber(PAIR, 'Strike', 'deep_L')).toThrow();
  });

  it('the body\'s own card carries it: the Hound\'s Cut-in as a regular; the elite\'s Crossing Pair, which names one measure, its width', () => {
    const bed = makeBed();
    const id = bodyId(bed.data, LAND, HOUND);
    const cut = bodyDef(bed.data, id, 'regular').cards.find((c) => c.heading === CUT);
    expect(cut).toBeDefined();
    expect(cut!.depthL).toBe(enemyCardNumber(CUT, 'Strike', 'deep_L'));
    const pair = bodyDef(bed.data, id, 'elite').cards.find((c) => c.heading === PAIR);
    expect(pair).toBeDefined();
    expect(pair!.depthL).toBe(enemyCardNumber(PAIR, 'Strike', 'wide_L'));
  });
});
