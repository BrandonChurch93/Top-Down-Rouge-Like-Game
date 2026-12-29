import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { earnedFire } from '../../../src/world/rider/earned-fire';
import { recorder } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;

it('keeps Scorched Earth on all four Boar hooves as the near foreleg folds up from halt', () => {
  for (const [key, marks, near, knee] of [
    ['halt-1', [106,20,94,92,28,94,29,51], [82,95], [84,79]],
    ['rear-2', [63,13,94,62,17,150,23,98], [80,82], [84,65]],
  ] as const) {
    const flames: number[][] = [];
    earnedFire(recorder().sink, name => pack[name], 'ride-mount_giant_boar', key, 3, marks,
      (name, x, y, _w, h, angle, _ax, ay) => {
        if (name === 'fx-trail/front') flames.push([x, y,
          Math.round(x + Math.sin(angle) * h * ay), Math.round(y - Math.cos(angle) * h * ay)]);
      });
    expect(flames).toHaveLength(4);
    expect(flames).toContainEqual([...near, ...knee]);
    expect(flames.filter(([x]) => x! < 60)).toHaveLength(2);
    if (key === 'rear-2') expect(flames.some(([x, y]) => x! > 60 && y! > 90)).toBe(false);
  }
});
