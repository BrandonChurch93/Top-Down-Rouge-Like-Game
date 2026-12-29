import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { tidalStrike } from '../../../src/world/marks/strike-tidal';
import { item, outside, recorder } from './raster';

it('rides the Baron’s foam inside Bog Gates and both Toll surges without covering the gap or the rider', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'finale-la3/enemy_la3_the_drowned_baron_k6';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const n = paintNumbers(), w = widths(n, 1/96);
  for (const [card, inner, outer] of [['B2', 3.7, 4.5], ['B5', 0, .6], ['B5', 2.4, 3]] as const) {
    const angle = 2.9, arc = Math.PI - (card === 'B2' ? 70 : 75) * Math.PI / 360;
    const band = { kind: 'wedge', x: 0, y: 0, dir: angle, half: arc,
      r: card === 'B2' ? 5.5 : 3, hole: card === 'B2' ? 2 : 0 } as const;
    const row = item('hazard', { lordMark: true, form: 'live', card, part: { angle, arc, inner, outer } });
    const { sink, parts } = recorder();
    const foam: number[] = [];
    const draw: PictureSink = { ...sink,
      part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect(alpha).toBe(.92);
        expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([148, 248]);
        expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([160, 182]);
        for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
          const px = x + u*Math.cos(rot) - v*Math.sin(rot);
          const py = y + u*Math.sin(rot) + v*Math.cos(rot);
          expect(outside({ ...band, hole: inner, r: outer }, px, py)).toBeLessThan(1e-7);
        }
        foam.push(x);
      },
    };
    tidalStrike(row, band, draw, n, w);
    expect(foam).toHaveLength(0);
    const original = parts.splice(0);
    hold(cut);
    try {
      tidalStrike(row, band, draw, n, w);
      expect(parts).toEqual(original);
      expect(foam.length).toBeGreaterThan(0);
      foam.length = 0;
      tidalStrike(row, band, cutSink(draw, lessOf([[1, 0, 0]]), .001), n, w);
      expect(foam.every(x => x > 0)).toBe(true);
      foam.length = 0;
      tidalStrike(row, band, { ...draw, riderBox: () => ({ x0: -6, x1: 6, y0: -6, y1: 6 }) }, n, w);
      tidalStrike({ ...row, seen: 'spent' }, band, draw, n, w);
      expect(foam).toHaveLength(0);
    } finally { drop(cut); }
  }
});
