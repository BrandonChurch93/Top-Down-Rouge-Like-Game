import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { smashLA1 } from '../../../src/world/marks/smash-la1';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it('breaks Keep masonry inside the club disk without throwing chips through a wall', () => {
  const key = 'walls-la1/block_heap_chunks';
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const pictures: string[] = [], chips: number[] = [];
  let wall = -Infinity;
  function inside(x: number, y: number, w: number, h: number) {
    const radius = Math.hypot(w, h) / 2;
    expect(Math.hypot(x, y) + radius).toBeLessThan(1);
    expect(x - radius).toBeGreaterThanOrEqual(wall);
  }
  const draw: PictureSink = {
    ...recorder(.01, 0).sink,
    picture(name, x, y, w, h) {
      inside(x, y, w, h);
      pictures.push(name);
    },
    part(name, x, y, sx, sy, _rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      const f = pack.frames[key]!;
      expect([x0, x1].map(u => Math.round(f.w * (ax! + (u-x)/sx)))).toEqual([58, 78]);
      expect([y0, y1].map(v => Math.round(f.h * (ay! + (v-y)/sy)))).toEqual([18, 34]);
      inside(x, y, x1-x0, y1-y0);
      chips.push(x);
    },
  };
  smashLA1(draw, 0, 0, 1, 0);
  expect(pictures).toContain('fx-steel/shards');
  pictures.length = 0;
  hold(cut);
  try {
    smashLA1(draw, 0, 0, 1, 0);
    smashLA1(draw, 0, 0, 1, .99);
    expect(pictures.filter(k => k === key)).toHaveLength(2);
    expect(pictures).not.toContain('fx-steel/shards');
    expect(chips).toHaveLength(4);
    expect(chips[2]).toBeLessThan(chips[0]!);
    expect(chips[3]).toBeGreaterThan(chips[1]!);
    wall = 0;
    chips.length = pictures.length = 0;
    smashLA1(cutSink(draw, lessOf([[1, 0, wall]]), .001), 0, 0, 1, .5);
    expect(chips).toHaveLength(1);
    expect(pictures).toHaveLength(0);
    chips.length = 0;
    smashLA1(draw, 0, 0, 1, 1);
    expect([...pictures, ...chips]).toHaveLength(0);
  } finally { drop(cut); }
});
