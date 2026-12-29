import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { fairySnare } from '../../../src/world/marks/fairy-snare';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it('seats each pearl on its moving echo glint without crossing the escape, rim or wall', () => {
  const key = 'field-la7/enemy_la7_armillary_countess_strike';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const draw = (t: number, wall = false) => {
    const { sink, parts } = recorder();
    const pearls: number[][] = [];
    const paint: PictureSink = { ...sink,
      part(name, x, y, w, h, turn, tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect([x0,x1].map(p => Math.round(frame.w*(ax!+(p-x)/w)))).toEqual([195,212]);
        expect([y0,y1].map(p => Math.round(frame.h*(ay!+(p-y)/h)))).toEqual([194,219]);
        const pad = Math.hypot(x1-x,y1-y), radius = Math.hypot(x,y);
        expect(radius-pad).toBeGreaterThan(2);
        expect(radius+pad).toBeLessThan(3);
        if (wall) expect(x+pad).toBeLessThan(0);
        expect(Math.cos(turn+Math.PI/2-Math.atan2(y,x))).toBeCloseTo(1);
        pearls.push([x,y,tint]);
      },
    };
    fairySnare(wall ? cutSink(paint, keepOf([[1,0,0]]), .001) : paint, 0, 0, 2, 3, t);
    return { pearls, parts };
  };
  const times = [0, .5, .999];
  const bare = times.map(t => draw(t).parts.filter(p => p.colour !== 0x1e1526));
  hold(cut);
  try {
    times.forEach((t, i) => {
      const { pearls, parts } = draw(t);
      expect(pearls).toHaveLength(12);
      expect(pearls).toEqual(bare[i]!.map(p => [p.x,p.y,p.colour]));
      expect(parts.every(p => p.colour === 0x1e1526)).toBe(true);
    });
    expect(draw(.5,true).pearls).toHaveLength(6);
    expect(draw(1).pearls).toHaveLength(0);
  } finally { drop(cut); }
});
