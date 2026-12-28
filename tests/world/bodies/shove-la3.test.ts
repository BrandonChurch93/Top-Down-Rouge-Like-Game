import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bodyId } from '../../../src/sim/enemies/index';
import { shoveBendLA3 } from '../../../src/world/bodies/shove-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function shove(face: number) {
  const bed = makeBed(undefined, undefined, face < 0 ? 'LA3.6' : 'LA3.2');
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA3', 'Mire Troll'), 'regular',
    { x: rider.x - face * 0.6, y: rider.y + face * 0.5 });
  for (let i = 0; !e.act && i < bed.ctx.ticks(4); i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const draw = (flags = 0) => {
    const a = e.act!, now = bed.state.clock.tick;
    const picture = item('enemy', { form: e.form, state: a.state, stateSince: a.since,
      until: a.until, card: a.card, angle: Math.atan2(a.dir.y, a.dir.x),
      flags: flags | (e.stunUntil > now ? FLAG.stunned : 0) });
    const key = (face < 0 ? 'field-la3-tough/' : 'field-la3/') + e.body +
      (a.state === 'tell' ? '_tell' : a.state === 'strike' || now - a.since < 6 ? '_strike' : '');
    return shoveBendLA3(picture, recorder(0, now).sink, key, 0, 0, face * 192, 177, 0);
  };
  return { bed, e, rider, draw };
}

it.each([1, -1])('rocks back and punches along the lock without dragging either heel (face %i)', face => {
  const { bed, e, rider, draw } = shove(face);
  rider.x = e.pos.x - face * 2;
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  expect(draw()!.dx * face).toBeLessThan(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  bed.step();
  expect(e.act?.state).toBe('strike');
  const stamp = draw()!;
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  const punch = draw()!;
  expect(punch.dx * face).toBeGreaterThan(stamp.dx * face);
  expect(punch.dy * face).toBeLessThan(0);
  expect(bendWeight(punch, -10)).toBe(0);
  bed.step(8);
  expect(e.act?.state).toBe('recover');
  expect(Math.abs(draw()!.dx)).toBeLessThan(Math.abs(punch.dx));
});

it('does not keep loading a held shield or play a stale cut after cancellation', () => {
  const { bed, e, draw } = shove(1);
  e.stunUntil = bed.state.clock.tick + 4;
  bed.step();
  expect(draw()).toBeUndefined();
  bed.step(4);
  expect(draw()).toBeDefined();
  expect(draw(FLAG.leaving)).toBeUndefined();
});
