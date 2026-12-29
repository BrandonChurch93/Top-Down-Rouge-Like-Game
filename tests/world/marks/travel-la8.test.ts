import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps the Chariot shoes and Seraph fans inside their live Highdawn travel boxes', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const c = .6, s = -.8, half = .25, w = .7;
  const box = { x: -1, y: 2, hx: half*c, hy: half*s, w };
  for (const card of ['R3', 'S1', 'S4']) {
    const pose = card === 'R3' ? 'treasury_chariot' : 'seraph_of_the_long_watch';
    const key = (card === 'S4' ? 'field-la8-dread/' : 'field-la8/') + 'enemy_la8_' + pose + '_strike';
    const frame = pack.frames[key]!;
    const loaded = { ...pack, frames: { [key]: frame } };
    const hit = item('hazard', { card, rushLand: 'LA8', liveBox: box, form: 'live', liveAt: 30, endAt: 50 });
    const { sink, parts } = recorder(.01, 40);
    const sides: number[] = [];
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      const xs = [x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx))).sort((a,b) => a-b);
      const ys = [y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy))).sort((a,b) => a-b);
      expect([...xs, ...ys]).toEqual(card === 'R3' ? [139, 172, 191, 233] : [26, 98, 117, 166]);
      sides.push(Math.sign((y-box.y)*c - (x-box.x)*s));
      for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
        const dx = x - box.x + u*Math.cos(rot) - v*Math.sin(rot);
        const dy = y - box.y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.abs(dx*c + dy*s)).toBeLessThan(half);
        expect(Math.abs(dy*c - dx*s)).toBeLessThan(w);
      }
    } };
    rush(hit, draw);
    expect(parts.length).toBeGreaterThan(0);
    expect(sides).toHaveLength(0);
    parts.length = 0;
    hold(loaded);
    try {
      for (const now of [30, 35, 40, 49, 50]) {
        sides.length = 0;
        rush(hit, { ...draw, now });
        expect(sides).toEqual(now === 50 ? [] : [-1, 1]);
        expect(parts).toHaveLength(0);
      }
      rush({ ...hit, liveBox: { ...box, hx: .02*c, hy: .02*s } }, draw);
      expect(parts.length).toBeGreaterThan(0);
      parts.length = 0;
      rush(hit, cutSink(draw, lessOf([[1, 0, box.x]]), .001));
      expect(parts.length).toBeGreaterThan(0);
      expect(sides).toHaveLength(0);
    } finally { drop(loaded); }
  }
});
