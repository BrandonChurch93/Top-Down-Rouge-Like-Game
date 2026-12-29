import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps both Gold-Seam scrolls on the moving B1/B4 front and falls back at a clipped stop', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const c = -.8, s = .6, half = .5, w = .7;
  for (const [card, group] of [['B1', 'field-la8'], ['B4', 'field-la8-dread']] as const) {
    const key = group + '/enemy_la8_gold_seam_titan_strike';
    const frame = pack.frames[key]!;
    const packPart = { ...pack, frames: { [key]: frame } };
    const box = { x: 2, y: 1, hx: half*c, hy: half*s, w };
    const hit = item('hazard', { card, rushLand: 'LA8', liveBox: box, form: 'live', liveAt: 30, endAt: 50 });
    const { sink, parts } = recorder(.01, 40);
    const sides: number[] = [];
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([192, 244]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy))).sort()).toEqual([171, 225]);
      const across = (y-box.y)*c - (x-box.x)*s;
      expect(Math.sign(sy)).toBe(Math.sign(across));
      sides.push(Math.sign(across));
      for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
        const dx = x - box.x + u*Math.cos(rot) - v*Math.sin(rot);
        const dy = y - box.y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(dx*c + dy*s).toBeGreaterThan(0);
        expect(dx*c + dy*s).toBeLessThan(half);
        expect(Math.abs(dy*c - dx*s)).toBeLessThan(w);
      }
    } };
    rush(hit, draw);
    expect(parts.length).toBeGreaterThan(0);
    expect(sides).toHaveLength(0);
    parts.length = 0;
    hold(packPart);
    try {
      for (const now of [30, 40, 49, 50]) {
        sides.length = 0;
        rush(hit, { ...draw, now });
        expect(sides).toEqual(now === 50 ? [] : [-1, 1]);
        expect(parts).toHaveLength(0);
      }
      rush({ ...hit, liveBox: { ...box, hx: .025*c, hy: .025*s } }, draw);
      expect(parts.length).toBeGreaterThan(0);
      parts.length = 0;
      rush(hit, cutSink(draw, lessOf([[1, 0, box.x]]), .001));
      expect(parts.length).toBeGreaterThan(0);
      expect(sides).toHaveLength(0);
    } finally { drop(packPart); }
  }
});
