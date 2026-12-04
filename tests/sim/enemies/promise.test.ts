// A CHILD AND THE ROOM A WARNING HAS PROMISED (O1041; the manager's ruling BUILD-47 (b), Dec 4, 2026: "no
// warning is shown for a body that is not born"; BALANCE.md l.340, "which always show their 1.0 s landing ring
// first"). The director tells an event by the bodies the event's cap has room for; between the warning and
// the landing no child of the enemies' own may take that room (frame.ts, Host.spawnChild). The promise is
// read where the director keeps it, the sizes of its running warnings in its own bag (a stand-in: the
// contract holds no word of it).
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyForm } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, enemies, makeBed } from './driver';
import type { Bed } from './driver';

const mine = (bed: Bed): Enemy[] => bed.state.enemies.filter((e) => e.owner === 'enemies' && !e.gone);
const SPLIT = 'Split, Splitter on death';

/** A body of a land by its shown name, set down `d` L to the right of the rider. */
function put(bed: Bed, land: string, name: string, form: EnemyForm, d: number): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, land, name), form, { x: rider.x + d, y: rider.y });
}

/**
 * A Splitter dies beside a body of an event, on a field whose event cap leaves `spare` bodies of room over
 * that body and with `promised` bodies of a running warning in the director's bag: the brood that is born.
 */
function brood(spare: number, promised: number): number {
  const bed = makeBed();
  const e = put(bed, 'LA4', 'Sand Wraith', 'regular', 1);
  const stays = put(bed, 'LA4', 'Sand Wraith', 'event', 0 - 1);
  bed.step();
  if (promised > 0) bed.state.director.own['pending'] = [{ kind: 'ambush', size: promised }];
  enemies.kill(bed.state, bed.ctx, e.id, null);
  bed.state.meta.capRow = { ...bed.state.meta.capRow, event: 1 + spare };
  bed.step(bed.ctx.ticks(num(SPLIT, 'rise_s')) + bed.ctx.ticks(num(SPLIT, 'tell_s')) + 1 + 1);
  return mine(bed).filter((o) => o.id !== stays.id).length;
}

describe('a child and the room a running warning has promised', () => {
  // The brood of the card, with room for more than all of it and no warning running.
  const whole = brood(Number.MAX_SAFE_INTEGER - 1, 0);

  it('with no warning running the whole brood is born into the room the event\'s cap leaves', { timeout: RIDE_LIMIT_MS }, () => {
    expect(whole).toBeGreaterThan(0);
    expect(brood(whole, 0)).toBe(whole);
  });

  it('no child is born into the room a running warning has promised its bodies', { timeout: RIDE_LIMIT_MS }, () => {
    expect(brood(whole, whole)).toBe(0);
  });

  it('the room over the promise is a child\'s: the brood is born beside a warning that leaves it room', { timeout: RIDE_LIMIT_MS }, () => {
    expect(brood(whole + whole, whole)).toBe(whole);
  });
});
