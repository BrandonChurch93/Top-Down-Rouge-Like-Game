import { expect, it } from 'vitest';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { shoveBendLA7 } from '../../../src/world/bodies/shove-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function knight(face: number) {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: 7, level: face > 0 ? 2 : 6 };
  const { x, y } = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA7', 'Blackthorn Knight'), 'regular', { x: x - face * .7, y: y - .4 });
  for (let i = 0; !e.act && i < bed.ctx.ticks(6); i++) bed.step();
  function bend(flags = 0, rot = 0) {
    const a = e.act!, now = bed.state.clock.tick;
    const cut = a.state === 'tell' ? '_tell' : a.state === 'strike' || now - a.since < 6 ? '_strike' : '';
    const key = (face > 0 ? 'field-la7/' : 'field-la7-tough/') + e.body + cut;
    const body = item('enemy', { form: e.form, state: a.state, card: a.card, stateSince: a.since,
      until: a.until, angle: Math.atan2(a.dir.y, a.dir.x), deadAt: e.gone ? now : undefined, flags });
    return shoveBendLA7(body, recorder(0, now).sink, key, 0, 0, face * 1.1, 1, rot);
  }
  return { bed, e, bend };
}

it.each([1, -1])('drives the carved slab along the original lock, keeping the boots below the hinge (%i)', face => {
  const { bed, e, bend } = knight(face);
  const tell = e.act!;
  expect(tell.state).toBe('tell');
  bed.state.rider.pos.x = e.pos.x - face * 2;
  bed.step(tell.until - tell.since - 1);
  expect(face * bend()!.dx).toBeLessThan(0);
  expect(bend(FLAG.reduceMotion)).toBeUndefined();
  bed.step();
  const strike = e.act!;
  expect(strike.state).toBe('strike');
  const stamp = bend()!;
  bed.step(Math.floor((strike.until - strike.since) / 2));
  const rot = face * .18, punch = bend(0, rot)!;
  const dx = punch.dx + .56 * Math.sin(rot), dy = punch.dy + .56 * (1 - Math.cos(rot));
  expect(face * dx).toBeGreaterThan(face * stamp.dx);
  expect(Math.abs(dx * tell.dir.y - dy * tell.dir.x)).toBeLessThan(.025);
  expect(punch.from).toBeLessThan(-.12);
  expect(punch.to).toBeLessThan(punch.from);
  bed.step(strike.until - bed.state.clock.tick);
  expect(e.act!.state).toBe('recover');
  const out = bend()!;
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  expect(Math.abs(bend()!.dx)).toBeLessThan(Math.abs(out.dx));
});

it('drops the loaded slab bend when the knight dies during the tell', () => {
  const { bed, e, bend } = knight(1);
  bed.step(Math.floor((e.act!.until - e.act!.since) / 2));
  expect(bend()).toBeDefined();
  enemies.kill(bed.state, bed.ctx, e.id, null);
  expect(bend()).toBeUndefined();
});
