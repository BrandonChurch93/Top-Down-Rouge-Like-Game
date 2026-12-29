import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { smashLA2 } from '../../../src/world/marks/smash-la2';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it('plants mirrored Sentinel claws inside the smash and falls back independently at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = 'field-la2/enemy_la2_hollow_sentinel_strike';
  const frame = pack.frames[key]!;
  const strike = { ...pack, frames: { [key]: frame } };
  const hands: number[] = [], pictures: string[] = [];
  const draw: PictureSink = {
    ...recorder().sink,
    picture(name) { pictures.push(name); },
    part(name, x, y, sx, sy, _rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect(Math.sign(sx)).toBe(Math.sign(x));
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual(x < 0 ? [320, 236] : [236, 320]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([158, 242]);
      expect(Math.hypot(x, y) + Math.hypot(x1 - x, y1 - y)).toBeLessThan(1);
      expect(alpha).toBe(.5);
      hands.push(x);
    },
  };
  hold(strike);
  try {
    smashLA2(draw, 0, 0, 1, .875);
    expect(hands).toEqual([-.28, .28]);
    expect(pictures).toEqual(['fx-steel/shards']);
    hands.length = pictures.length = 0;
    smashLA2(cutSink(draw, lessOf([[1, 0, -.45]]), .001), 0, 0, 1, .875);
    expect(hands).toEqual([.28]);
    expect(pictures.filter(p => p === 'fx-greatsword/cut-110-3')).toHaveLength(3);
  } finally { drop(strike); }
  hands.length = pictures.length = 0;
  smashLA2(draw, 0, 0, 1, .875);
  expect(hands).toHaveLength(0);
  expect(pictures.filter(p => p === 'fx-greatsword/cut-110-3')).toHaveLength(6);
});
