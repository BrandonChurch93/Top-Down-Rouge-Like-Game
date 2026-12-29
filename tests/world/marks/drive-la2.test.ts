import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, recorder } from './raster';

it('keeps both Sentinel root hands inside the moving B1 and B4 boxes, cutting only the covered hand', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = 'field-la2/enemy_la2_hollow_sentinel_strike';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const liveBox = { x: 0, y: 0, hx: 1, hy: 0, w: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA2', card: 'B1', liveBox, liveAt: 30, endAt: 50 });
  const { sink, parts } = recorder(.01, 35);
  const hands: number[] = [];
  const draw: PictureSink = { ...sink,
    picture() { throw Error('whole Sentinel on rush'); },
    part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([320, 232]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy))).sort((a,b) => a-b)).toEqual([152, 242]);
      hands.push(Math.sign(sy));
      sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
    },
  };
  hold(cut);
  try {
    for (const card of ['B1', 'B4'] as const) for (const half of [.025, 1]) {
      const c = Math.cos(-2.37), s = Math.sin(-2.37);
      parts.length = 0;
      rush({ ...attack, card, liveBox: { ...liveBox, hx: c * half, hy: s * half } }, draw);
      expect(hands.splice(0)).toEqual([1, -1]);
      for (const p of parts) for (const v of outline(p, 16)) {
        expect(Math.abs(v.x*c + v.y*s)).toBeLessThan(half);
        expect(Math.abs(v.y*c - v.x*s)).toBeLessThan(liveBox.w);
      }
    }
    parts.length = 0;
    rush(attack, cutSink(draw, lessOf([[0, 1, -.55]]), .001));
    expect(hands.splice(0)).toEqual([-1]);
    expect(parts.length).toBeGreaterThan(1);
  } finally { drop(cut); }
  parts.length = 0;
  rush(attack, draw);
  expect(hands).toHaveLength(0);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
