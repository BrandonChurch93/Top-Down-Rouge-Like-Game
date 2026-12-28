import { expect, it } from 'vitest';
import { cargoLA3 } from '../../../src/world/bodies/cargo-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

const look = 'enemy_la3_sunken_peddler';
function paint(pose: string, tick: number, flags = 0, flashing = 'on', tough = false, form = 'regular') {
  const { parts, sink } = recorder(0, tick);
  const actor = item('enemy', { look, form, flags, card: 'Back Kick, Plunderer',
    state: pose, stateSince: 0, until: 30, angle: tough ? Math.PI : 0 });
  const key = (tough ? 'field-la3-tough/' : 'field-la3/') + look + (pose ? '_' + pose : '');
  cargoLA3(actor, { ...sink, flashing }, key, 92, 192, tough ? -184 : 184, 192, 0);
  return parts;
}

it('follows the coin sack through a mirrored Back Kick and keeps one quiet glint', () => {
  for (const [pose, u, v] of [['', 25, 83], ['stride', 24, 81], ['tell', 32, 61], ['strike', 22, 70]] as const) {
    // At strike onset the backward kick has already displaced the pack.
    const right = paint(pose, 0), left = paint(pose, 0, 0, 'off', true);
    const kick = pose === 'strike' ? .17 * 192 : 0;
    expect(right[0]!.x).toBeCloseTo(u - kick);
    expect(left[0]!.x).toBeCloseTo(184 - u + kick);
    expect(right.every(p => p.shape === 'diamond' && Math.abs(p.y - v) < .01)).toBe(true);
  }
  expect(paint('', 0)).not.toEqual(paint('', 10));
  expect(paint('', 10, FLAG.reduceMotion)).toEqual(paint('', 0));
  expect(paint('', 10, 0, 'reduced')).toEqual(paint('', 0));
  expect(paint('', 10, 0, 'off')).toEqual(paint('', 0));
  expect(paint('', 0, FLAG.carriesGold, 'on', false, 'event')).toEqual(paint('', 0));
  expect(paint('fall', 0)).toEqual([]);
});
