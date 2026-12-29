import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('braces the Golem shield alone inside the shove and clips its fallback at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'body-la4-giant-sandstone-golem/shove-strike-1';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const row = item('hazard', { form: 'live', contactLand: 'LA4', liveAt: 30, endAt: 50,
    card: 'Giant Shield Shove, inherited giant Heavy Shieldbearer move' });
  const fan = { kind: 'wedge', x: 0, y: 0, r: 1.6, hole: 0, dir: 0, half: Math.PI*70/360 } as const;
  const { sink, parts } = recorder(.01, 40);
  const rims: number[] = [];
  const draw: PictureSink = { ...sink,
    picture() { throw Error('whole Golem at contact'); },
    part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect([x0, x1].map(u => Math.round(frame.w*(ax! + (u-x)/sx)))).toEqual([139, 196]);
      expect([y0, y1].map(v => Math.round(frame.h*(ay! + (v-y)/sy)))).toEqual([3, 104]);
      rims.push(x + (x1-x)*Math.cos(rot));
      for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
        expect(outside(fan, x + u*Math.cos(rot) - v*Math.sin(rot),
          y + u*Math.sin(rot) + v*Math.cos(rot))).toBeLessThan(1e-7);
      }
    },
  };
  hold(cut);
  try {
    for (const now of [30, 40, 49.99]) {
      contact(row, fan, { ...draw, now });
      parts.length = 0;
      contact(row, fan, { ...sink, now });
      const dome = parts.find(p => p.shape === 'disc')!;
      expect(rims.at(-1)).toBeCloseTo(dome.x + dome.sx*Math.cos(dome.rot), 7);
    }
    expect(rims).toHaveLength(3);
    expect(rims[2]).toBeGreaterThan(rims[0]!);
    parts.length = 0;
    const wall = 1.12;
    contact(row, fan, cutSink(draw, keepOf([[1, 0, wall]]), .001));
    expect(rims).toHaveLength(3);
    const tips = parts.filter(p => p.shape === 'tri').map(p => {
      const dx = p.sx*Math.cos(p.rot)/2;
      return p.x + Math.max(dx, -dx + Math.abs(p.sy*Math.sin(p.rot))/2);
    });
    expect(Math.max(...tips)).toBeCloseTo(wall, 7);
  } finally { drop(cut); }
  parts.length = 0;
  contact(row, fan, draw);
  expect(rims).toHaveLength(3);
  expect(parts.some(p => p.shape === 'disc')).toBe(true);
});
