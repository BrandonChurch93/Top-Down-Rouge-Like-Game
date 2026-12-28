import { expect, it } from 'vitest';
import { bodyId } from '../../../src/sim/enemies/index';
import { meleeBendLA3 } from '../../../src/world/bodies/melee-la3';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it.each([
  ['Marsh Leech', 'helper', 'Cut-in', 'Cut-in, Pack Flanker'],
  ['Bog Drowned', 'event', 'Hook', 'Hook, Swarmer'],
] as const)('%s %s visibly loads and releases its own %s', (name, form, move, card) => {
  const bed = makeBed(undefined, undefined, 'LA3.6');
  const rider = bed.state.rider.pos;
  const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA3', name), form,
    { x: rider.x - nearOf(cardOf(move)), y: rider.y }));
  for (let i = 0; !e.act && i < bed.ctx.ticks(4); i++) bed.step();
  expect(e.form).toBe(form);
  expect(e.act).toMatchObject({ state: 'tell', card });
  function draw(cut: string) {
    const a = e.act!;
    const actor = item('enemy', { form: e.form, look: e.body, state: a.state, card: a.card,
      stateSince: a.since, until: a.until, angle: Math.atan2(a.dir.y, a.dir.x) });
    return meleeBendLA3(actor, recorder(0, bed.state.clock.tick).sink,
      'field-la3/' + e.body + cut, 0, 0, 192, move === 'Hook' ? 190 : 105, 0);
  }
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  const { x, y } = e.act!.dir;
  const loaded = draw('_tell');
  expect(loaded).toBeDefined();
  expect(loaded!.dx * x + loaded!.dy * y).toBeLessThan(0);
  expect(draw('')).toEqual(loaded);
  bed.step();
  expect(e.act).toMatchObject({ state: 'strike', card });
  bed.step(Math.floor((e.act!.until - bed.state.clock.tick) / 2));
  const strike = draw('_strike')!;
  expect(strike.dx * x + strike.dy * y).toBeGreaterThan(0);
});
