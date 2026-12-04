// A Burrower whose travel under the soil is stopped: by a root (BALANCE-build.md l.108, "A root stops travel
// and nothing else: a tell runs on"), by a slow of the whole speed, by a Freeze. Found by the weapons'
// builder on Dec 4, 2026, 7:34 AM MT: with the evolved Iron Snares the real loop threw at a rooted Burrower
// under ground ("The state holds a number that is no number at enemies[N].ai.burrower.bx"), the bearing of
// its travel being a way of no length divided by no length.
// Every expected number is the data's or computed from it; the module is the real one (./driver.ts).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { digging, underground } from '../../../src/sim/enemies/burrower';
import { keysOf } from '../../../src/sim/enemies/hand';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

const ERUPT = 'Erupt, Burrower';

/** What stops a body's travel: the weapons' root (the mark and the speed), a speed of none with no mark, a Freeze. */
type Stop = 'root' | 'slow' | 'freeze';

interface Ride { bed: Bed; e: Enemy; digEnd: number; travelEnd: number; slowUntil?: number }

/** A Root Creeper in the middle of its dig band of the rider, run to the first tick of its dig. */
function toDig(): Ride {
  const bed = makeBed();
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA2', 'Root Creeper'), 'regular', { x: rider.x + (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2, y: rider.y });
  for (let i = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(num(ERUPT, 'dig_s')); i > 0 && !digging(e); i--) bed.step();
  expect(digging(e)).toBe(true);
  const digEnd = bed.state.clock.tick + bed.ctx.ticks(num(ERUPT, 'dig_s'));
  return { bed, e, digEnd, travelEnd: digEnd + bed.ctx.ticks(settingNumber('burrower_soil_travel_s')) };
}

/** Stop the body's travel until a tick, as the weapons' statuses write it (src/sim/weapons/frame.ts, root, tickStatuses). */
function stop(r: Ride, how: Stop, until: number): void {
  if (how === 'freeze') r.e.stunUntil = until;
  else if (how === 'root') sharedStatus(r.e).rootUntil = until;
  else r.slowUntil = until;
}

/** One tick of the bed, the body's speed written before it as the statuses write it each tick; the state is hashed after, as the loop's guard reads it. */
function tick(r: Ride, how: Stop): void {
  const now = r.bed.state.clock.tick + 1;
  const until = how === 'root' ? sharedStatus(r.e).rootUntil : how === 'slow' ? r.slowUntil : undefined;
  r.e.slowMult = until !== undefined && now < until ? 0 : 1;
  r.bed.step();
  const bearing = r.e.ai['burrower'] as unknown as { bx: number; by: number };
  expect([Number.isFinite(bearing.bx), Number.isFinite(bearing.by)]).toEqual([true, true]);
  expect(() => hashState(r.bed.state)).not.toThrow();
}

const at = (e: Enemy): Vec => ({ x: e.pos.x, y: e.pos.y });

describe('a Burrower whose travel is stopped', () => {
  it.each<Stop>(['root', 'slow'])('stopped by a %s from its dig past its travel\'s time: it waits under the soil where it dug, its bearing a number, and breaks out there when the travel\'s time ends', (how) => {
    const r = toDig();
    const { bed, e } = r;
    const began = at(e);
    const toRider = Math.sign(bed.state.rider.pos.x - e.pos.x);
    // Longer than the dig, the travel and the tell together.
    stop(r, how, r.travelEnd + bed.ctx.ticks(num(ERUPT, 'tell_s')));
    while (bed.state.clock.tick < r.digEnd - 1) {
      tick(r, how);
      expect([digging(e), e.targetable]).toEqual([true, true]);
    }
    tick(r, how);
    expect(underground(e)).toBe(true);
    // Not before: under the soil, where it dug, on every tick of the travel's time.
    while (bed.state.clock.tick < r.travelEnd - 1) {
      tick(r, how);
      expect([underground(e), e.targetable, e.contact, at(e)]).toEqual([true, false, false, began]);
    }
    // Not never ("rather than wait invulnerable", l.466): on the tick the travel's time ends.
    tick(r, how);
    expect([underground(e), keysOf(e).st, at(e)]).toEqual([false, 'tell', began]);
    // "If travel length was zero, use the bearing sampled at dig start" (l.466): the strip lies toward where the rider stood.
    const strip = hazardsOf(bed, e)[0]!;
    expect(strip.attack).toBe('Erupt');
    if (strip.shape.kind !== 'capsule') throw new Error('The strip is a capsule.');
    expect([Math.sign(strip.shape.x1 - strip.shape.x0), strip.shape.y1 - strip.shape.y0]).toEqual([toRider, 0]);
    // The tell runs on under the root (BALANCE-build.md l.108): the strike and the recovery follow.
    for (let i = bed.ctx.ticks(num(ERUPT, 'tell_s')) + bed.ctx.ticks(num(ERUPT, 'strike_s')) + bed.ctx.ticks(num(ERUPT, 'recovery_s')); i > 0; i--) tick(r, how);
    expect([keysOf(e).st, e.targetable]).toEqual(['move', true]);
  }, RIDE_LIMIT_MS);

  it.each<Stop>(['root', 'slow'])('stopped by a %s under the soil for the base root\'s time: it stands while it lasts, goes on after, and is up by the travel\'s end', (how) => {
    const r = toDig();
    const { bed, e } = r;
    while (bed.state.clock.tick < r.digEnd) tick(r, how);
    expect(underground(e)).toBe(true);
    const held = at(e);
    const until = bed.state.clock.tick + bed.ctx.ticks(settingNumber('snare_root_s'));
    // The base root is shorter than the travel's time, so the travel has ticks left after it.
    expect(until).toBeLessThan(r.travelEnd);
    stop(r, how, until);
    while (bed.state.clock.tick < until - 1) {
      tick(r, how);
      expect([underground(e), at(e)]).toEqual([true, held]);
    }
    tick(r, how);
    expect(underground(e)).toBe(true);
    expect(at(e)).not.toEqual(held);
    while (underground(e) && bed.state.clock.tick < r.travelEnd) tick(r, how);
    expect(underground(e)).toBe(false);
    expect(Math.abs(e.pos.x - bed.state.rider.pos.x)).toBeLessThan(Math.abs(held.x - bed.state.rider.pos.x));
  }, RIDE_LIMIT_MS);

  it('frozen in its dig and under the soil: it does not travel, and comes up later by every tick it was held', () => {
    const r = toDig();
    const { bed, e } = r;
    const how: Stop = 'freeze';
    const inDig = bed.ctx.ticks(settingNumber('status_freeze_s'));
    stop(r, how, bed.state.clock.tick + 1 + inDig);
    const began = at(e);
    while (bed.state.clock.tick < r.digEnd + inDig - 1) {
      tick(r, how);
      expect([digging(e), at(e)]).toEqual([true, began]);
    }
    tick(r, how);
    expect(underground(e)).toBe(true);
    const held = at(e);
    const under = bed.ctx.ticks(settingNumber('status_freeze_s'));
    stop(r, how, bed.state.clock.tick + 1 + under);
    for (let i = under; i > 0; i--) {
      tick(r, how);
      expect([underground(e), at(e)]).toEqual([true, held]);
    }
    tick(r, how);
    expect(at(e)).not.toEqual(held);
    while (underground(e) && bed.state.clock.tick < r.travelEnd + inDig + under) tick(r, how);
    expect(underground(e)).toBe(false);
  }, RIDE_LIMIT_MS);
});
