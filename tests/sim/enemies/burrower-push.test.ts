// A push on a Burrower under the soil (the lead's ruling of Dec 4, 2026, 8:21 AM MT, on the weapons' helper's
// question: "a push on a Burrower under the soil is planted"). ENEMIES-behaviours.md l.462: under the soil the
// body is untargetable and "ordinary hits miss"; BALANCE-build.md l.112: "A pose written as planted has zero
// movement", and l.103 for an elite, "0 x during a planted tell or strike".
// Every expected number is the data's by its name, read from the data itself and never through the module's own planNumber; the module is the real one (./driver.ts).
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { digging, underground } from '../../../src/sim/enemies/burrower';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const ERUPT = 'Erupt, Burrower';
const DOUBLE = 'Double Break, elite Burrower';
type Form = 'regular' | 'elite';

/** The contract's enemies.pushShare, as a weapon asks it. */
const shareOf = (bed: Bed, e: Enemy): number => enemies.pushShare!(bed.state, bed.ctx, e);
/** The share the table gives the body's class while it moves (BALANCE-build.md l.100 to l.103). */
const moving = (e: Enemy): number => (e.form === 'elite' ? proseNumber('other_elite_push_share_most') : e.hpClass === 'Heavy' ? proseNumber('heavy_regular_push_share') : 1);
const at = (e: Enemy): Vec => ({ x: e.pos.x, y: e.pos.y });

/** A Root Creeper in the middle of its dig band of the rider. */
function put(form: Form): { bed: Bed; e: Enemy } {
  const bed = makeBed();
  const h = form === 'elite' ? DOUBLE : ERUPT;
  const rider = bed.state.rider.pos;
  return { bed, e: bed.put(bodyId(bed.data, 'LA2', 'Root Creeper'), form, { x: rider.x + (num(h, 'digFrom_L') + num(h, 'digTo_L')) / 2, y: rider.y }) };
}

/** Step to the first tick under the soil. */
function toUnder(bed: Bed, e: Enemy): void {
  const h = e.form === 'elite' ? DOUBLE : ERUPT;
  for (let i = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s')); i > 0 && !digging(e); i--) bed.step();
  expect(digging(e)).toBe(true);
  for (let i = bed.ctx.ticks(num(h, 'dig_s')); i > 0 && !underground(e); i--) bed.step();
  expect(underground(e)).toBe(true);
}

describe('a push on a Burrower under the soil is planted', () => {
  it.each<Form>(['regular', 'elite'])('%s: it takes its class\'s share on the ground and through its dig, and the planted share on every tick under the soil', (form) => {
    const { bed, e } = put(form);
    expect(shareOf(bed, e)).toBe(moving(e));
    for (let i = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s')); i > 0 && !digging(e); i--) bed.step();
    // "It stays targetable and interruptible by death throughout the dig" (l.462): the dig is no planted pose.
    expect([digging(e), shareOf(bed, e)]).toEqual([true, moving(e)]);
    toUnder(bed, e);
    const planted = form === 'elite' ? proseNumber('other_elite_push_share_planted') : 0;
    let under = 0;
    while (underground(e)) {
      expect(shareOf(bed, e)).toBe(planted);
      under += 1;
      bed.step();
    }
    expect(under).toBeGreaterThan(1);
  }, RIDE_LIMIT_MS);

  it('a push written on it with no share asked moves it nowhere: it travels as its twin with no push does', () => {
    const pushed = put('regular');
    const twin = put('regular');
    toUnder(pushed.bed, pushed.e);
    toUnder(twin.bed, twin.e);
    expect(at(pushed.e)).toEqual(at(twin.e));
    let under = 0;
    while (underground(twin.e)) {
      // Across its way, by the most a tick may push.
      sharedStatus(pushed.e).push = { x: 0, y: settingNumber('control_push_cap_L'), tick: pushed.bed.state.clock.tick };
      pushed.bed.step();
      twin.bed.step();
      expect(sharedStatus(pushed.e).push).toBeUndefined();
      expect([underground(pushed.e), at(pushed.e)]).toEqual([underground(twin.e), at(twin.e)]);
      under += 1;
    }
    expect(under).toBeGreaterThan(1);
  }, RIDE_LIMIT_MS);
});
