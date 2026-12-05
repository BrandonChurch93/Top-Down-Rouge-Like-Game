// A Burrower under the soil and the crowd's soft separation (the weapons' helper's finding of Dec 4, 2026,
// 10:26 PM MT: on the real loop a Root Creeper under the soil was slowed by a body above it and came up short
// of its point, and a body above it was moved). ENEMIES-behaviours.md l.462: "Underground, body has no contact
// and ordinary hits miss"; "`burrower_soil_travel_s` is at most 1.20 s at Run underground toward that point".
// BALANCE-feel.md l.248: the separation is of "enemy centres", by their body circles (ENEMIES-behaviours.md
// l.26, "soft body circles around the feet"). The rule built: a body under the soil is out of the separation
// both ways, neither pushed nor pushing.
// Every number is the data's by its name; the module is the real one (./driver.ts).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { digging, underground } from '../../../src/sim/enemies/burrower';
import { keysOf } from '../../../src/sim/enemies/hand';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const ERUPT = 'Erupt, Burrower';
const LAND = 'LA2';
const BURROWER = 'Root Creeper';
/** A body of the land that only pursues: its Swarmer (ENEMIES-behaviours.md l.76, "straight to the rider with soft separation"). */
const ABOVE = 'Briar Thrall';

const at = (e: Enemy): Vec => ({ x: e.pos.x, y: e.pos.y });

/** A Root Creeper in the middle of its dig band of the rider, on the rider's line. */
function put(): { bed: Bed; e: Enemy } {
  const bed = makeBed();
  const rider = bed.state.rider.pos;
  return { bed, e: bed.put(bodyId(bed.data, LAND, BURROWER), 'regular', { x: rider.x + (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2, y: rider.y }) };
}

/** Step to the first tick under the soil. */
function toUnder(bed: Bed, e: Enemy): void {
  for (let i = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s')); i > 0 && !digging(e); i--) bed.step();
  expect(digging(e)).toBe(true);
  for (let i = bed.ctx.ticks(num(ERUPT, 'dig_s')); i > 0 && !underground(e); i--) bed.step();
  expect(underground(e)).toBe(true);
}

/** A body above, set so that its circle and the Burrower's lie into each other by the half of the lesser: `side` of the Burrower's way, `ahead` of it toward the rider. */
function above(bed: Bed, e: Enemy, ahead: number, side: number): Enemy {
  const body = bodyId(bed.data, LAND, ABOVE);
  const r = bodyDef(bed.data, body, 'regular').radius;
  const reach = e.radius + r - Math.min(e.radius, r) / 2;
  const len = Math.hypot(ahead, side);
  return bed.put(body, 'regular', { x: e.pos.x - (ahead / len) * reach, y: e.pos.y + (side / len) * reach });
}

describe('a Burrower under the soil is out of the crowd\'s separation, both ways', () => {
  it('bodies above it do not slow it or turn it: it travels and comes up as its twin with no body above does', () => {
    const crowded = put();
    const twin = put();
    toUnder(crowded.bed, crowded.e);
    toUnder(twin.bed, twin.e);
    expect(at(crowded.e)).toEqual(at(twin.e));
    // One ahead on its way, one on either side of it, each into its circle.
    above(crowded.bed, crowded.e, 1, 0);
    above(crowded.bed, crowded.e, 1, 1);
    above(crowded.bed, crowded.e, 1, -1);
    let under = 0;
    while (underground(twin.e)) {
      crowded.bed.step();
      twin.bed.step();
      expect([underground(crowded.e), at(crowded.e)], `tick ${under} under the soil`).toEqual([underground(twin.e), at(twin.e)]);
      under += 1;
    }
    expect(under).toBeGreaterThan(1);
  }, RIDE_LIMIT_MS);

  it('it moves no body above it: a body in pursuit over it walks as its twin with no Burrower beneath does', () => {
    const over = put();
    toUnder(over.bed, over.e);
    // The twin's field holds no Burrower: the body above alone, on the same place at the same tick.
    const twin = makeBed();
    twin.state.clock.tick = over.bed.state.clock.tick;
    const a = above(over.bed, over.e, 0, 1);
    const b = twin.put(a.body, 'regular', at(a));
    expect(at(b)).toEqual(at(a));
    let under = 0;
    while (underground(over.e) && keysOf(b).st === 'move') {
      over.bed.step();
      twin.step();
      expect(at(a), `tick ${under} under the soil`).toEqual(at(b));
      under += 1;
    }
    expect(under).toBeGreaterThan(1);
  }, RIDE_LIMIT_MS);

  it('above ground it is a body of the crowd as before: two circles into each other are parted', () => {
    const { bed, e } = put();
    const o = above(bed, e, 0, 1);
    const before = Math.hypot(e.pos.x - o.pos.x, e.pos.y - o.pos.y);
    bed.step();
    expect(underground(e)).toBe(false);
    expect(Math.hypot(e.pos.x - o.pos.x, e.pos.y - o.pos.y)).toBeGreaterThan(before);
  }, RIDE_LIMIT_MS);
});
