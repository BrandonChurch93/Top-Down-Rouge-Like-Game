import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { smashLA4 } from '../../../src/world/marks/smash-la4';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it('tumbles Scorched Wastes grit on the original trajectories without changing the stinger', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'floor-la4/grit_1';
  const frame = pack.frames[key]!;
  const grit = { ...pack, frames: { [key]: frame } };
  const { sink, parts } = recorder();
  const chips: number[][] = [];
  const draw: PictureSink = {
    ...sink,
    part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([21, 36]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([22, 32]);
      expect(Math.hypot(x, y) + Math.hypot(x1 - x, y1 - y)).toBeLessThan(2);
      chips.push([x, y, rot, alpha]);
    },
  };
  smashLA4(draw, 0, 0, 2, .5);
  expect(chips).toHaveLength(0);
  const fallback = parts.splice(0);
  const stones = fallback.filter(p => p.shape === 'tri' && p.colour === 0x291c1a);
  expect(stones).toHaveLength(6);
  hold(grit);
  try {
    smashLA4(draw, 0, 0, 2, .5);
    expect(chips).toEqual(stones.map(p => [p.x, p.y, p.rot, p.alpha]));
    expect(parts).toEqual(fallback.filter(p => p.shape !== 'tri' || p.x === 0));
    chips.length = parts.length = 0;
    smashLA4(cutSink(draw, lessOf([[1, 0, -.9]]), .001), 0, 0, 2, .5);
    expect(chips.length).toBeLessThan(6);
    expect(chips.length).toBeGreaterThan(0);
    expect(parts.some(p => p.colour === 0xb27a42)).toBe(true);
  } finally { drop(grit); }
});
