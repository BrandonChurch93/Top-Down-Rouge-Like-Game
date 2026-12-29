import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { earnedFire } from '../../../src/world/rider/earned-fire';
import { recorder } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;

it('lights both far Aurochs hooves on extension but only one shared forehoof on the fold', () => {
  function strokes(key: string, marks: number[]) {
    const cuts: number[][] = [];
    earnedFire(recorder().sink, name => pack[name], 'ride-mount_aurochs', key, 3, marks,
      (name, x, y, _w, h, angle, _ax, ay) => {
        if (name === 'fx-trail/front') cuts.push([x, y,
          Math.round(x + Math.sin(angle) * h * ay), Math.round(y - Math.cos(angle) * h * ay)]);
      });
    return cuts;
  }
  const reach = strokes('gallop-1', [119,14,130,70,7,72,34,25]);
  expect(reach).toHaveLength(4);
  expect(reach.slice(0, 2)).toEqual([[19,78,37,63], [119,78,104,64]]);
  const fold = strokes('gallop-4', [110,13,70,68,38,74,30,27]);
  expect(fold).toHaveLength(3);
  expect(fold.filter(([x]) => x! > 64)).toEqual([[68,71,83,64]]);
});
