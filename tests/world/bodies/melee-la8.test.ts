import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { meleeBendLA8 } from '../../../src/world/bodies/melee-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it.each(['Hook', 'Cut-in'])('loads, strikes and resets the actual Highdawn %s without moving the contact row', attack => {
  const wheel = attack === 'Cut-in';
  const bed = makeBed(undefined, undefined, wheel ? 'LA8.6' : 'LA8.1');
  const rider = bed.state.rider.pos;
  const id = bodyId(bed.data, 'LA8', wheel ? 'Brazen Eye-Wheel' : 'Marble Acolyte');
  const e = toItsSide(bed, bed.put(id, 'regular', { x: rider.x+nearOf(cardOf(attack)), y: rider.y }));
  e.slowMult = 0;
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  const key = wheel ? 'field-la8-tough/enemy_la8_brazen_eye_wheel' : 'field-la8/enemy_la8_marble_acolyte';
  const draw = (flags = 0) => {
    const a = e.act!;
    const body = item('enemy', { state: a.state, stateSince: a.since, until: a.until, card: a.card,
      flags, angle: Math.atan2(a.dir.y, a.dir.x) });
    const age = bed.state.clock.tick-a.since;
    const suffix = a.state === 'tell' ? '_tell' : a.state === 'strike' || age < 6 ? '_strike' : '';
    return meleeBendLA8(body, recorder(0, bed.state.clock.tick).sink, key+suffix,
      0, 0, -(wheel ? 153 : 88)/192, 1, 0);
  };
  expect(e.act?.state).toBe('tell');
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  bed.step(e.act!.until-bed.state.clock.tick-1);
  const loaded = draw()!;
  expect(bendWeight(loaded, 0)).toBe(0);
  if (wheel) expect(loaded.dy).toBeGreaterThan(0);
  else expect(loaded.dy).toBeLessThan(0);
  bed.step();
  expect(e.act!.state).toBe('strike');
  const start = draw()!;
  expect(start.dx).not.toBe(loaded.dx);
  if (wheel) {
    sharedStatus(e).rootUntil = bed.state.clock.tick+3;
    bed.step();
  } else {
    bed.step(e.act!.until-bed.state.clock.tick-1);
    expect(draw()!.dy).toBeGreaterThan(start.dy);
    bed.step();
  }
  expect(e.act!.state).toBe('recover');
  expect(draw()).not.toEqual(start);
  bed.step(e.act!.until-bed.state.clock.tick-1);
  expect(draw()!.dy).toBeCloseTo(0);
});
