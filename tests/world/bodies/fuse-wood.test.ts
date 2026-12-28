import { expect, it } from 'vitest';
import { fuseWood } from '../../../src/world/bodies/fuse-wood';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

it.each(['enemy_la2_spore_puff', 'enemy_la3_bloat_corpse'])('keeps the W4 split on the mirrored %s tell', look => {
  const body = item('enemy', { look, form: 'elite', card: 'Deep Fuse, elite Sapper', state: 'tell', stateSince: 10, until: 110 });
  const draw = (now: number, width = 1, flags = 0, form = 'elite') => {
    const { sink, parts } = recorder(.01, now);
    fuseWood({ ...body, flags, form }, sink, 'field-la' + look[8] + '/' + look + '_tell', 0, 0, width, 1, 0);
    return parts;
  };
  expect(draw(84)).toEqual([]);
  expect(draw(110)).toEqual([]);
  expect(draw(109, 1, 0, 'regular')).toEqual([]);
  const full = draw(109);
  expect(draw(85).length).toBeGreaterThan(0);
  expect(full.length).toBeGreaterThan(draw(85).length);
  const mirrored = draw(109, -1);
  full.forEach((p, i) => {
    expect(mirrored[i]!.x).toBeCloseTo(-p.x);
    expect(mirrored[i]!.y).toBeCloseTo(p.y);
    expect(p.y).toBeLessThan(-.4);
  });
  expect(draw(85, 1, FLAG.reduceMotion)).toEqual(draw(109, 1, FLAG.reduceMotion));
});
