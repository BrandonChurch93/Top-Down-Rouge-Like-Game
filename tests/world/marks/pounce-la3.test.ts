import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('opens only the Marsh Leech mouth within the moving hit and falls back at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'body-la3-giant-marsh-leech/pounce-strike-1';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const row = item('hazard', { form: 'live', rushLand: 'LA3', card: 'G2', liveAt: 10, endAt: 20,
    liveCapsule: { x0: 1, y0: 1, x1: 2, y1: 3, r: .5 }, pounceAngle: 1.1 });
  const { sink, parts } = recorder(.01, 13);
  const heights: number[] = [];
  const draw: PictureSink = { ...sink,
    picture() { throw Error('second leech at contact'); },
    part(name, x, y, sx, sy, _rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect([x, y]).toEqual([2, 3]);
      expect(frame.w * (ax! + (x0-x)/sx)).toBeCloseTo(144);
      expect(frame.w * (ax! + (x1-x)/sx)).toBeCloseTo(182);
      expect(frame.h * (ay! + (y0-y)/sy)).toBeCloseTo(0);
      expect(frame.h * (ay! + (y1-y)/sy)).toBeCloseTo(45);
      expect(Math.hypot(x1-x0, y1-y0)).toBeLessThan(1);
      heights.push(y1-y0);
    },
  };
  hold(cut);
  try {
    for (const now of [9, 10, 13, 19, 20]) rush(row, { ...draw, now });
    expect(heights).toHaveLength(3);
    expect(heights[1]).toBeGreaterThan(heights[0]!);
    expect(heights[2]).toBeLessThan(heights[0]!);
    expect(parts).toHaveLength(0);
    rush(row, cutSink(draw, keepOf([[1, 0, 2.1]]), .001));
    expect(heights).toHaveLength(3);
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
  } finally { drop(cut); }
  parts.length = 0;
  rush(row, draw);
  expect(parts.filter(p => p.shape === 'tri')).toHaveLength(8);
});
