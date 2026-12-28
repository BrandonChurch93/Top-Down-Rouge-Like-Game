import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bodyId } from '../../../src/sim/enemies/index';
import { shoveBendLA8 } from '../../../src/world/bodies/shove-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function praetor(side: 1 | -1) {
  const bed = makeBed(undefined, undefined, side === 1 ? 'LA8.2' : 'LA8.6');
  const rider = bed.state.rider.pos;
  const body = bodyId(bed.data, 'LA8', 'Marble Praetor');
  const e = bed.put(body, 'regular', { x: rider.x-nearOf(cardOf('Shield Shove'))*side, y: rider.y });
  e.slowMult = 0;
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  expect(e.act).toMatchObject({ state: 'tell', card: 'Shield Shove, Heavy Shieldbearer' });
  const draw = (flags = 0, deadAt?: number) => {
    const act = e.act!;
    const tell = act.state === 'tell';
    const body = item('enemy', { state: act.state, card: act.card, stateSince: act.since, until: act.until,
      angle: Math.atan2(act.dir.y, act.dir.x), flags, deadAt });
    const key = (side === 1 ? 'field-la8/' : 'field-la8-tough/') + 'enemy_la8_marble_praetor_' +
      (tell ? 'tell' : 'strike');
    const { sink } = recorder(0, bed.state.clock.tick);
    const w = side*141/192, rot = side*(tell ? -.16 : .24);
    const bend = shoveBendLA8(body, sink, key, 0, 0, w, 1, rot);
    if (!bend) return;
    const row = tell ? .43 : .49;
    const star = w*(tell ? .06 : .33);
    return { boot: bendWeight(bend, -.09), advance: side*(star*(Math.cos(rot)-1) +
      row*Math.sin(rot) + bend.dx*bendWeight(bend, -row)) };
  };
  return { bed, e, draw };
}

it.each([1, -1] as const)('holds the boot and shoves on the locked bearing (%i) until guard drops', side => {
  const { bed, e, draw } = praetor(side);
  bed.step(e.act!.until-bed.state.clock.tick-1);
  expect(draw()!.boot).toBe(0);
  expect(draw()!.advance).toBeLessThan(0);
  bed.step();
  expect(e.act!.state).toBe('strike');
  expect(draw()!.boot).toBe(0);
  expect(draw()!.advance).toBeGreaterThan(0);
  bed.step(e.act!.until-bed.state.clock.tick);
  expect(e.act!.state).toBe('recover');
  expect(draw()).toBeUndefined();
});

it('does not keep driving a quiet, held or cancelled Praetor', () => {
  const { bed, e, draw } = praetor(1);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  expect(draw(0, bed.state.clock.tick)).toBeUndefined();
  e.stunUntil = bed.state.clock.tick+3;
  bed.step();
  expect(draw(FLAG.stunned)).toBeUndefined();
});
