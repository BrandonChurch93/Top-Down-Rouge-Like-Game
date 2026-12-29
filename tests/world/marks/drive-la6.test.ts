import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps both painted Behemoth column ends on the moving Magma Rush shoulders, reverting at cuts and short fronts', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  for (const card of ['B1', 'B4'] as const) {
    const key = (card === 'B1' ? 'field-la6/' : 'field-la6-dread/') + 'enemy_la6_basalt_behemoth_strike';
    const frame = pack.frames[key]!;
    const cut = { ...pack, frames: { [key]: frame } };
    const { sink, parts } = recorder(.01, 36);
    const c = -.6, s = .8;
    const liveBox = { x: 2, y: 1, hx: .5 * c, hy: .5 * s, w: .8 };
    const attack = item('hazard', { form: 'live', rushLand: 'LA6', card, liveBox, liveAt: 30, endAt: 90 });
    const crops: number[][] = [];
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      crops.push([frame.w * (ax! + (x0 - x) / sx), frame.h * (ay! + (y0 - y) / sy),
        frame.w * (ax! + (x1 - x) / sx), frame.h * (ay! + (y1 - y) / sy)].map(Math.round));
      for (const u of [x0 - x, x1 - x]) for (const v of [y0 - y, y1 - y]) {
        const dx = x - liveBox.x + u * Math.cos(rot) - v * Math.sin(rot);
        const dy = y - liveBox.y + u * Math.sin(rot) + v * Math.cos(rot);
        expect(Math.abs(c * dx + s * dy)).toBeLessThan(.5);
        const across = (c * dy - s * dx) * (crops.length === 1 ? -1 : 1);
        expect(across).toBeGreaterThan(.48);
        expect(across).toBeLessThan(liveBox.w);
      }
    } };
    hold(cut);
    try {
      for (const now of [38, 89]) {
        liveBox.x += c * 2;
        liveBox.y += s * 2;
        crops.length = 0;
        rush(attack, { ...draw, now });
        expect(crops).toEqual([[20, 77, 52, 153], [262, 120, 294, 178]]);
      }
      expect(parts).toHaveLength(0);
      crops.length = 0;
      rush(attack, cutSink(draw, lessOf([[1, 0, liveBox.x]]), .001));
      expect(parts.length).toBeGreaterThan(0);
      parts.length = 0;
      rush({ ...attack, liveBox: { ...liveBox, hx: .05, hy: 0 } }, draw);
      expect(parts.some(p => p.shape === 'box')).toBe(true);
      expect(crops).toHaveLength(0);
    } finally { drop(cut); }
    parts.length = 0;
    rush(attack, draw);
    expect(parts.some(p => p.shape === 'box')).toBe(true);
  }
});
