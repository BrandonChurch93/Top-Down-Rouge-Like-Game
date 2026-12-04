// The manager's BUILD-57, point 10 (c) (Dec 4, 2026, 12:10 PM MT; work/manager/BUILD-57.md l.62): the arrival
// grace in a Freeze. "When a regular or an elite freezes, its body and all its clocks stop." and "At the thaw
// the body, clocks and marks resume from the same point." (BALANCE-build.md l.94, LR80); the grace is a clock
// of that body (it "starts on first visible entry", ENEMIES-behaviours.md l.29; "While it runs, an enemy
// cannot attack or harm by touch"). On the module's own bed (./driver.ts). No number of the game is typed:
// the grace is the data's `arrival_grace_s`, the card's range its own measures, and the tick a body would
// have told is what a twin does that nothing was laid on.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const BOLT = 'Single Bolt, Skirmisher';
const LAND = 'LA1';
const BODY = 'Brigand Crossbowman';
const mid = (h: string): number => (num(h, 'rangeFrom_L') + num(h, 'range_L')) / 2;
const graceOf = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));

/** A Skirmisher set down on screen in the middle of its card's band: its card's "When" holds from its first tick. */
function bedWith(): { bed: Bed; e: Enemy } {
  const bed = makeBed();
  const rider = bed.state.rider.pos;
  return { bed, e: bed.put(bodyId(bed.data, LAND, BODY), 'regular', { x: rider.x + mid(BOLT), y: rider.y }) };
}

/** A hold as the weapons write a Freeze (Enemy.stunUntil): the next `ticks` moves of the enemies find the body held. */
function freeze(bed: Bed, e: Enemy, ticks: number): void {
  e.stunUntil = bed.state.clock.tick + 1 + ticks;
}

/** Step until the body's card is under way; the tick its tell began, or -1 when it began none in `most` ticks. */
function toldAt(bed: Bed, e: Enemy, most: number, each?: () => void): number {
  for (let i = 0; i < most; i++) {
    bed.step();
    if (keysOf(e).st !== 'move') return bed.state.clock.tick;
    each?.();
  }
  return -1;
}

describe('BUILD-57 10 (c): the arrival grace is a clock of the body and stands in a Freeze (BALANCE-build.md l.94, LR80)', () => {
  it('a body frozen inside its grace tells later by the ticks it was held, not on the tick it thaws', () => {
    const a = bedWith();
    const b = bedWith();
    const grace = graceOf(a.bed);
    const before = Math.floor(grace / 2);
    expect(before).toBeGreaterThan(0);
    expect(before).toBeLessThan(grace);
    a.bed.step(before);
    b.bed.step(before);
    expect(a.e.onScreenTick).toBeGreaterThanOrEqual(0);
    expect(a.e.onScreenTick).toBe(b.e.onScreenTick);
    expect(keysOf(a.e).st).toBe('move');
    // Held for as long as the whole grace: on live time the grace would be over before the thaw.
    const held = grace;
    freeze(a.bed, a.e, held);
    const most = grace + held + grace;
    const twin = toldAt(b.bed, b.e, most);
    // The twin tells on the very tick its grace ends.
    expect(twin).toBe(b.e.onScreenTick + grace);
    expect(toldAt(a.bed, a.e, most)).toBe(twin + held);
  }, RIDE_LIMIT_MS);

  it('after the thaw the rest of the grace still holds its touch off, and its touch counts on the tick the grace ends', () => {
    const { bed, e } = bedWith();
    const grace = graceOf(bed);
    const before = Math.floor(grace / 2);
    bed.step(before);
    const held = grace;
    freeze(bed, e, held);
    bed.step(held);
    expect(bed.state.clock.tick).toBe(e.stunUntil - 1);
    // What is left of the grace: from the thaw to the tick it ends.
    const end = e.onScreenTick + grace + held;
    let rest = 0;
    while (bed.state.clock.tick < end - 1) {
      bed.step();
      expect(e.contact, `tick ${bed.state.clock.tick}`).toBe(false);
      expect(keysOf(e).st).toBe('move');
      rest += 1;
    }
    expect(rest).toBeGreaterThan(0);
    bed.step();
    expect(bed.state.clock.tick).toBe(end);
    expect(e.contact).toBe(true);
  }, RIDE_LIMIT_MS);

  it('a Freeze after the grace has ended lengthens nothing: on the tick it thaws the body\'s touch counts', () => {
    const { bed, e } = bedWith();
    const grace = graceOf(bed);
    // The rider far past the card's range, so that no card is under way: the body walks in for all the test.
    bed.state.rider.pos = { x: e.pos.x - num(BOLT, 'range_L') - bed.state.view.w, y: e.pos.y };
    bed.step(grace + 1);
    expect(bed.state.clock.tick).toBeGreaterThanOrEqual(e.onScreenTick + grace);
    expect(keysOf(e).st).toBe('move');
    expect(e.contact).toBe(true);
    freeze(bed, e, grace);
    bed.step(grace);
    bed.step();
    expect(bed.state.clock.tick).toBe(e.stunUntil);
    expect(keysOf(e).st).toBe('move');
    expect(e.contact).toBe(true);
  }, RIDE_LIMIT_MS);
});
