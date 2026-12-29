import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps the Colossus bell lip on the moving face of Breakwater and both Cracked Bell runs', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'field-la3/enemy_la3_drowned_colossus_strike';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const { sink, parts } = recorder(.01, 35);
  const row = item('hazard', { form: 'live', liveAt: 30, endAt: 50, rushLand: 'LA3', card: 'B1',
    liveBox: { x: 2, y: 1, hx: .5, hy: 0, w: 1.2 } });
  const fallback: PictureSink = { ...sink,
    picture() { throw Error('whole Colossus on the hit'); },
    part() { throw Error('bell outside live box or through cover'); },
  };
  hold(cut);
  try {
    for (const [card, a] of [['B1', 0], ['B4', 1.2], ['B4', -2.6]] as const) {
      const u = Math.cos(a), v = Math.sin(a);
      const box = { x: 2 + u, y: 1 + v, hx: .5*u, hy: .5*v, w: 1.2 };
      const along: number[] = [];
      const draw: PictureSink = { ...fallback,
        part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
          expect(name).toBe(key);
          expect([x0, x1].map(p => Math.round(frame.w*(ax! + (p-x)/sx)))).toEqual([183, 253]);
          expect([y0, y1].map(p => Math.round(frame.h*(ay! + (p-y)/sy)))).toEqual([240, 286]);
          for (const i of [x0-x, x1-x]) for (const j of [y0-y, y1-y]) {
            const dx = x-box.x + i*Math.cos(rot) - j*Math.sin(rot);
            const dy = y-box.y + i*Math.sin(rot) + j*Math.cos(rot);
            along.push(dx*u + dy*v);
            expect(Math.abs(dy*u - dx*v)).toBeLessThan(box.w);
          }
        },
      };
      rush({ ...row, card, liveBox: box }, draw);
      expect(along).toHaveLength(4);
      expect(Math.max(...along)).toBeCloseTo(.5, 7);
      expect(Math.min(...along)).toBeGreaterThan(-.5);
    }
    parts.length = 0;
    rush({ ...row, liveBox: { ...row.liveBox!, hx: .04 } }, fallback);
    expect(parts.some(p => p.colour === 0x99784b)).toBe(true);
    parts.length = 0;
    rush(row, cutSink(fallback, keepOf([[1, 0, 2.35]]), .001));
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
  parts.length = 0;
  rush(row, fallback);
  expect(parts.some(p => p.colour === 0x99784b)).toBe(true);
});
