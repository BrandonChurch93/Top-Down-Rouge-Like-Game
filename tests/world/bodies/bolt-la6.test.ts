import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { boltBendLA6 } from '../../../src/world/bodies/bolt-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it('releases on the actual Cinder Acolyte strike and resets once through both recovery cuts', () => {
  const bed = makeBed(undefined, VIEW_OF_ONE, 'LA6.6'), pos = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA6', 'Cinder Acolyte'), 'regular', { x: pos.x + 3.5, y: pos.y });
  for (let i = 0; i < 180 && !e.act; i++) bed.step();
  const look = 'enemy_la6_cinder_acolyte';
  function bend(extra: Partial<WorldItem> = {}, w = -1, standing = false) {
    const act = e.act!;
    const row = item('enemy', { look, form: 'regular', state: act.state, card: act.card,
      stateSince: act.since, until: act.until, ...extra });
    const key = (w < 0 ? 'field-la6-tough/' : 'field-la6/') + look + (standing ? '' : '_strike');
    return boltBendLA6(row, recorder(0, bed.state.clock.tick).sink, key, 0, 0, w, 1, 0);
  }
  expect(e.act?.state).toBe('tell');
  expect(bend()).toBeUndefined();
  bed.step(e.act!.until - bed.state.clock.tick);
  expect(e.act!.state).toBe('strike');
  const release = bend()!;
  expect(release.dx).toBeLessThan(0);
  expect(bend({ form: 'event' }, 1)!.dx).toBeCloseTo(-release.dx);
  expect(bend({ form: 'helper' })).toEqual(release);
  expect(bend({ form: 'elite' })).toBeUndefined();
  expect(bend({ flags: FLAG.reduceMotion })).toBeUndefined();
  expect(bend({ heldSince: bed.state.clock.tick })).toBeUndefined();
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  expect(bend()!.dx).toBeGreaterThan(0);
  bed.step();
  expect(e.act!.state).toBe('recover');
  expect(bend()!.dx).toBeGreaterThan(0);
  bed.step(10);
  expect(bend({}, -1, true)!.dy).toBeGreaterThan(.1);
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  expect(Math.abs(bend({}, -1, true)!.dy)).toBeLessThan(.005);
  expect(bend({ until: bed.state.clock.tick })).toBeUndefined();
});
