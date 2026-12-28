import { expect, it } from 'vitest';
import { bodyId } from '../../src/sim/enemies/index';
import { shoveBendLA4 } from '../../src/world/bodies/shove-la4';
import { FLAG } from '../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';
import { item, recorder } from './marks/raster';

it('braces through a delayed Shove, punches down the original bearing and drops guard', () => {
  const bed = makeBed(undefined, VIEW_OF_ONE, 'LA4.2');
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA4', 'Sandstone Golem'), 'regular', { x: rider.x - .78, y: rider.y + .46 });
  e.slowMult = 0;
  for (let n = 0; n < bed.ctx.ticks(6) && !e.act; n++) bed.step();
  const tell = e.act!;
  expect(tell?.state).toBe('tell');
  const bend = (flags = 0, tough = false) => {
    const a = e.act!, look = 'enemy_la4_sandstone_golem';
    const row = item('enemy', { look, form: 'regular', state: a.state, card: a.card, flags,
      angle: Math.atan2(a.dir.y, a.dir.x), stateSince: a.since, until: a.until });
    const key = (tough ? 'field-la4-tough/' : 'field-la4/') + look + (a.state === 'recover' ? '' : '_' + a.state);
    return shoveBendLA4(row, recorder(0, bed.state.clock.tick).sink, key, 0, 0, 1, 1, 0);
  };
  bed.step(Math.floor((tell.until - tell.since) / 2));
  const brace = bend()!;
  expect(brace.dx).toBeLessThan(0);
  expect(bend(FLAG.reduceMotion)).toBeUndefined();
  e.stunUntil = bed.state.clock.tick + 8;
  bed.step(7);
  expect(bend(FLAG.stunned)).toBeUndefined();
  expect(bend()).toEqual(brace);
  rider.y += 2;
  bed.step(e.act!.until - bed.state.clock.tick);
  expect(e.act!.state).toBe('strike');
  expect(e.act!.dir).toEqual(tell.dir);
  const hit = bend(0, true)!;
  expect(hit.dx).toBeGreaterThan(0);
  expect(hit.dy).toBeLessThan(0);
  expect(hit.from).toBeLessThan(0);
  expect(hit.to).toBeLessThan(hit.from);
  expect(bend(FLAG.leaving)).toBeUndefined();
  bed.step(e.act!.until - bed.state.clock.tick);
  expect(e.act!.state).toBe('recover');
  bed.step(Math.floor((e.act!.until - e.act!.since) / 2));
  expect(bend()!.dy).toBeGreaterThan(hit.dy);
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  expect(Math.abs(bend()!.dx)).toBeLessThan(.01);
});
