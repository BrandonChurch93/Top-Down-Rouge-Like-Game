import { expect, it } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { meleeBendLA6 } from '../../../src/world/bodies/melee-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it.each([
  ['Hellhound', 'Cut-in', 'enemy_la6_hellhound'],
  ['Ash Thrall', 'Hook', 'enemy_la6_ash_thrall'],
] as const)('%s loads without a mark, strikes on lock and releases even on a retained strike cut', (name, attack, look) => {
  const bed = makeBed(), rider = bed.state.rider.pos;
  const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA6', name), 'regular',
    { x: rider.x + nearOf(cardOf(attack)), y: rider.y }));
  e.slowMult = 0;
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const angle = Math.atan2(e.act!.dir.y, e.act!.dir.x);
  function bend(suffix: string, tough = false, flags = 0) {
    const act = e.act!;
    const actor = item('enemy', { look, card: act.card, state: act.state, flags, angle,
      stateSince: act.since, until: act.until });
    const key = (tough ? 'field-la6-tough/' : 'field-la6/') + look + suffix;
    return meleeBendLA6(actor, recorder(0, bed.state.clock.tick).sink, key, 0, 0, -1, 1, 0);
  }
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  expect(bed.state.hazards.some(h => h.ownerId === e.id)).toBe(false);
  const loaded = bend('_tell')!;
  expect(loaded.dy).toBeGreaterThan(0);
  expect(loaded.dx*Math.cos(angle)).toBeLessThan(0);
  expect(bend('_tell', true, FLAG.reduceMotion)).toBeUndefined();
  expect(bend('_tell', false, FLAG.stunned)).toBeUndefined();
  bed.step();
  expect(e.act!.state).toBe('strike');
  bed.step(Math.floor((e.act!.until - e.act!.since)/2));
  const strike = bend('_strike', true)!;
  expect(strike.dx*Math.cos(angle)).toBeGreaterThan(0);
  expect(strike.dy).toBeLessThan(loaded.dy);
  if (name === 'Hellhound') {
    sharedStatus(e).rootUntil = e.act!.until + 1;
    bed.step();
  } else bed.step(e.act!.until - bed.state.clock.tick);
  expect(e.act!.state).toBe('recover');
  const released = bend('_strike')!;
  expect(released.dy).toBeGreaterThan(strike.dy);
  expect(released).toEqual(bend('', true));
  expect(bend('', false, FLAG.leaving)).toBeUndefined();
});
