import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { fuseLate } from '../../../src/world/bodies/fuse-late';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

it.each([
  ['enemy_la7_cap_blight_toadstool', 109, 3],
  ['enemy_la8_votive_censer', 170, 1],
] as const)('pins the final %s seams to the mirrored tell only', (look, width, count) => {
  const key = 'field-la' + look[8] + '/' + look + '_tell';
  function draw(now: number, more: Partial<WorldItem> = {}, sign = 1, frame = key) {
    const { sink, parts } = recorder(.01, now);
    fuseLate(item('enemy', { look, form: 'elite', state: 'tell', card: 'Deep Fuse, elite Sapper',
      stateSince: 10, until: 85, ...more }), sink, frame, 1, 2, sign*width/192, 1, 0);
    return parts;
  }
  expect(draw(71)).toEqual([]);
  expect(draw(85)).toEqual([]);
  expect(draw(84, { form: 'regular' })).toEqual([]);
  expect(draw(84, { card: 'Lit Fuse, Sapper' })).toEqual([]);
  expect(draw(84, { deadAt: 83 })).toEqual([]);
  expect(draw(84, { flags: FLAG.stunned })).toEqual([]);
  expect(draw(84, {}, 1, key.replace('_tell', '_strike'))).toEqual([]);
  const late = draw(84), mirrored = draw(84, {}, -1);
  expect(late).toHaveLength(count*4);
  expect(late).not.toEqual(draw(72));
  late.forEach((piece, i) => {
    expect(piece.x + mirrored[i]!.x).toBeCloseTo(2);
    expect(piece.y).toBeLessThan(1.75);
    expect(piece.y).toBeCloseTo(mirrored[i]!.y);
  });
  const quiet = { flags: FLAG.reduceMotion };
  expect(draw(72, quiet)).toHaveLength(count*4);
  expect(draw(72, quiet)).toEqual(draw(84, quiet));
});
