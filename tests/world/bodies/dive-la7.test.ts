import { expect, it } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { diveBendLA7 } from '../../../src/world/bodies/dive-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function moth(level: number) {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: 7, level };
  const { x, y } = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA7', 'Gorget Moth'), 'regular', { x: x - 2, y });
  for (let i = 0; !e.act && i < bed.ctx.ticks(5); i++) bed.step();
  const ring = bed.state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
  function bend(face = 1, flags = 0) {
    const a = e.act!, now = bed.state.clock.tick;
    const cut = a.state === 'tell' ? '_tell' : a.state === 'strike' || now - a.since < 6 ? '_strike' : '';
    const key = (level === 6 ? 'field-la7-tough/' : 'field-la7/') + e.body + cut;
    const body = item('enemy', { form: e.form, card: a.card, state: a.state, stateSince: a.since,
      until: a.until, flags });
    return diveBendLA7(body, recorder(0, now).sink, key, 0, 0, face * 1.3, .82, face * .12);
  }
  return { bed, e, ring, bend };
}

it.each([4, 6])('banks and drops the painted Moth onto the live ring at level %i', level => {
  const { bed, e, ring, bend } = moth(level);
  const tell = e.act!;
  bed.step(Math.floor((tell.until - tell.since) / 2));
  const bank = bend()!;
  expect(bank.dy).toBeLessThan(0);
  expect(bend(-1)!.dx).toBeCloseTo(-bank.dx);
  expect(bend(1, FLAG.reduceMotion)).toBeUndefined();
  bed.step(tell.until - bed.state.clock.tick);
  const high = bend()!;
  expect(high.dx).toBeLessThan(bank.dx);
  bed.step(ring.liveAt - bed.state.clock.tick - 1);
  expect(bend()!.dy).toBeGreaterThan(high.dy);
  expect(bend()!.dy).toBeLessThan(0);
  bed.step();
  expect(bend()!.dy).toBeGreaterThan(0);
  expect(bend()!.dx).toBeGreaterThan(0);
  expect(bend(1, FLAG.reduceMotion)).toBeUndefined();
});

it('a root in descent skips the rake even during the held strike cut', () => {
  const { bed, e, ring, bend } = moth(6);
  bed.step(ring.liveAt - bed.state.clock.tick - 2);
  sharedStatus(e).rootUntil = ring.liveAt + 1;
  e.slowMult = 0;
  bed.step();
  expect(e.act!.state).toBe('recover');
  expect(bend()!.dx).toBeLessThan(0);
  bed.step();
  expect(bend()!.dx).toBeLessThan(0);
  bed.step(Math.floor((e.act!.until - bed.state.clock.tick) / 2));
  expect(bend()!.dy).toBeLessThan(0);
});
