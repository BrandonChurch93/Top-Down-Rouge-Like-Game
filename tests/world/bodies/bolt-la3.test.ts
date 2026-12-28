import { expect, it } from 'vitest';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { boltBendLA3 } from '../../../src/world/bodies/bolt-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it('swallows after the live glob, hops back and plants on the Toad recovery clock', () => {
  const bed = makeBed(), p = bed.state.rider.pos;
  const bolt = 'Single Bolt, Skirmisher';
  const range = (num(bolt, 'rangeFrom_L') + num(bolt, 'range_L')) / 2;
  const e = bed.put(bodyId(bed.data, 'LA3', 'Venom Toad'), 'regular', { x: p.x + range, y: p.y });
  for (let i = 0; i < bed.ctx.ticks(3) && e.act?.state !== 'recover'; ++i) bed.step();
  const act = e.act!;
  expect(act.state).toBe('recover');
  const look = 'enemy_la3_venom_toad';
  function at(t: number, form = 'regular', flags = 0, state = act.state) {
    const actor = item('enemy', { look, form, flags, state, card: act.card, stateSince: act.since, until: act.until });
    const { sink } = recorder(0, act.since + t * (act.until - act.since));
    const key = (form === 'event' ? 'field-la3-tough/' : 'field-la3/') + look + (t === 0 ? '_strike' : '');
    return boltBendLA3(actor, sink, key, 0, 0, form === 'event' ? -1 : 1, 1, 0);
  }
  expect(at(0)!.dy).toBeLessThan(at(1/3)!.dy);
  expect(at(.5)!.dy).toBeLessThan(0);
  expect(at(.5)!.dx).toBeLessThan(0);
  expect(at(.5, 'event')!.dx).toBeCloseTo(-at(.5)!.dx);
  expect(at(.8, 'helper')!.dy).toBeGreaterThan(at(.99)!.dy);
  expect(at(1)).toBeUndefined();
  expect(at(0, 'regular', 0, 'strike')).toBeUndefined();
  expect(at(.5, 'regular', FLAG.stunned)).toBeUndefined();
  expect(at(.5, 'regular', FLAG.reduceMotion)).toBeUndefined();
});
