import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { smashLA5 } from '../../../src/world/marks/smash-la5';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it('beds only the Ettin trunk in the impact shadow and preserves moving debris and cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const key = 'field-la5/enemy_la5_avalanche_ettin_strike';
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  const { sink, parts } = recorder();
  let crops = 0;
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, angle, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    crops++;
    expect([name, x, y, angle]).toEqual([key, 3, 4, -.09]);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([14, 142]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([137, 165]);
    for (const u of [x0, x1]) for (const v of [y0, y1]) {
      expect(Math.hypot((u - x) / .96, (v - y) / .32)).toBeLessThan(1);
    }
  } };
  const render = (t: number) => {
    parts.length = 0;
    smashLA5(draw, 3, 4, 2, t);
    return parts.slice();
  };
  const fallback = [render(0), render(1)];
  expect(crops).toBe(0);
  expect(fallback[0]).not.toEqual(fallback[1]);
  hold(sheet);
  try {
    fallback.forEach(([shadow, , , ...debris], t) => {
      expect(render(t)).toEqual([shadow, ...debris]);
    });
    expect(crops).toBe(2);
    parts.length = 0;
    smashLA5(cutSink(draw, lessOf([[1, 0, 3]]), .001), 3, 4, 2, .5);
    expect(crops).toBe(2);
    expect(parts.some(p => p.colour === 0x49372f)).toBe(true);
  } finally { drop(sheet); }
});
