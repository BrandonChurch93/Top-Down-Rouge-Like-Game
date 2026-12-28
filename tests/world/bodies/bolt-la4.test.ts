import { expect, it } from 'vitest';
import { boltBendLA4 } from '../../../src/world/bodies/bolt-la4';
import { cardTicks } from '../../../src/world/bodies/plan';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

it('snaps the Sun-Cult bow once, then lowers it even on the retained strike cut', () => {
  const look = 'enemy_la4_sun_cult_archer', bolt = cardTicks('Single Bolt, Skirmisher');
  function pose(state: 'strike' | 'recover', t: number, w = 1, form = 'regular', flags = 0, held = 0) {
    const span = state === 'strike' ? bolt.strike : bolt.recovery;
    const row = item('enemy', { look, form, flags, card: bolt.card, state, stateSince: 20, until: 20 + span + held });
    const { sink } = recorder(0, 20 + span * t + held);
    const key = (w < 0 ? 'field-la4-tough/' : 'field-la4/') + look;
    return boltBendLA4(row, sink, state === 'strike' || t * span < 6 ? key + '_strike' : key, 0, 0, w, 1, 0);
  }
  const snap = pose('strike', 1/3)!;
  expect(snap.dx).toBeGreaterThan(0);
  expect(pose('strike', 2/3)!.dx).toBeLessThan(0);
  expect(pose('strike', 1/3, -1, 'event')!.dx).toBeCloseTo(-snap.dx);
  expect(pose('strike', 1/3, 1, 'helper', 0, 5)!.dx).toBeCloseTo(snap.dx);
  expect(pose('recover', .1)!.dy).toBeGreaterThan(0);
  expect(pose('recover', .1)!.dx).toBeLessThan(0);
  expect(pose('recover', .34)!.dy).toBeGreaterThan(pose('recover', .95)!.dy);
  expect(pose('recover', 1)).toBeUndefined();
  expect(pose('strike', 0, 1, 'elite')).toBeUndefined();
  for (const flag of [FLAG.reduceMotion, FLAG.stunned]) expect(pose('strike', .5, 1, 'regular', flag)).toBeUndefined();
});
