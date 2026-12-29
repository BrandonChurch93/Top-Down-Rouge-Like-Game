import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('crosses just the two Skitterer mandibles inside Giant Hook and trims them at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'body-la4-giant-sand-skitterer/hook-strike-1';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const attack = item('hazard', { form: 'live', liveAt: 30, endAt: 36, contactLand: 'LA4',
    card: 'Giant Hook, inherited giant Swarmer move' });
  const fan = { kind: 'wedge', x: 0, y: 0, r: 1.9, hole: 0, dir: 0, half: Math.PI*55/360 } as const;
  const { sink, parts } = recorder(.01, 33);
  const jaws: number[] = [];
  const draw: PictureSink = { ...sink,
    picture() { throw Error('whole body at contact'); },
    part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      jaws.push(Math.sign(sy));
      expect([x0, x1].map(u => Math.round(frame.w*(ax! + (u-x)/sx)))).toEqual([140, 159]);
      expect([y0, y1].map(v => Math.round(frame.h*(ay! + (v-y)/sy))).sort((a,b) => a-b)).toEqual([61, 70]);
      for (const dx of [x0-x, x1-x]) for (const dy of [y0-y, y1-y]) {
        expect(outside(fan, x + dx*Math.cos(rot) - dy*Math.sin(rot),
          y + dx*Math.sin(rot) + dy*Math.cos(rot))).toBeLessThan(1e-7);
      }
    },
  };
  hold(cut);
  try {
    for (let now = 30; now < 36; now++) {
      jaws.length = parts.length = 0;
      contact(attack, fan, { ...draw, now });
      expect(jaws).toEqual([1, -1]);
      expect(parts.some(p => p.shape === 'tri')).toBe(false);
    }
    jaws.length = parts.length = 0;
    const wall = 1.42;
    contact(attack, fan, cutSink(draw, keepOf([[1, 0, wall]]), .001));
    expect(jaws).toHaveLength(0);
    const tips = parts.filter(p => p.shape === 'tri').map(p => {
      const dx = p.sx*Math.cos(p.rot)/2;
      return p.x + Math.max(dx, -dx + Math.abs(p.sy*Math.sin(p.rot))/2);
    });
    expect(Math.max(...tips)).toBeCloseTo(wall, 7);
  } finally { drop(cut); }
  parts.length = 0;
  contact(attack, fan, draw);
  expect(jaws).toHaveLength(0);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
