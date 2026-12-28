import { expect, it } from 'vitest';
import { bodyId } from '../../../src/sim/enemies/index';
import { shoveBendLA6 } from '../../../src/world/bodies/shove-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function encounter() {
  const bed = makeBed(), rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA6', 'Obsidian Knight'), 'regular',
    { x: rider.x + nearOf(cardOf('Shield Shove')), y: rider.y });
  e.slowMult = 0;
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  expect(e.act?.state).toBe('tell');
  function bend(tough = false, flags = 0, deadAt?: number) {
    const act = e.act!, look = 'enemy_la6_obsidian_knight';
    const actor = item('enemy', { look, card: act.card, state: act.state, stateSince: act.since,
      until: act.until, angle: Math.atan2(act.dir.y, act.dir.x), flags, deadAt });
    const key = (tough ? 'field-la6-tough/' : 'field-la6/') + look + (act.state === 'tell' ? '_tell' : '_strike');
    return shoveBendLA6(actor, recorder(0, bed.state.clock.tick).sink, key, 0, 0, -176, 192, 0);
  }
  return { bed, e, bend };
}

it('works above the planted boots and punches left on the locked unmarked shove, not on recovery', () => {
  const { bed, e, bend } = encounter();
  bed.step(Math.floor((e.act!.until - e.act!.since)/3));
  expect(bend()!.dx).toBeGreaterThan(0);
  expect(bed.state.hazards.some(h => h.ownerId === e.id)).toBe(false);
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  expect(bend(true)!.dx).toBeLessThan(0);
  bed.step();
  expect(e.act!.state).toBe('strike');
  const stamp = bend()!;
  bed.step(Math.floor((e.act!.until - e.act!.since)*.66));
  const punch = bend(true)!;
  expect(punch.dx).toBeLessThan(stamp.dx);
  expect(punch.to).toBeLessThan(punch.from);
  expect(punch.from).toBeLessThan(-40);
  bed.step(e.act!.until - bed.state.clock.tick);
  expect(e.act!.state).toBe('recover');
  expect(bend()).toBeUndefined();
});

it('resumes on the same authored beat after a stun, and drops the bend for death or quiet', () => {
  const { bed, e, bend } = encounter();
  bed.step(8);
  const before = bend()!;
  e.stunUntil = bed.state.clock.tick + 11;
  bed.step(10);
  expect(bend(false, FLAG.stunned)).toBeUndefined();
  expect(bend()).toEqual(before);
  expect(bend(false, FLAG.reduceMotion)).toBeUndefined();
  expect(bend(false, 0, bed.state.clock.tick)).toBeUndefined();
});
