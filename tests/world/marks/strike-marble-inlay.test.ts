import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { marbleStrike } from '../../../src/world/marks/strike-marble';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('insets the Archon’s four marble returns or two open Edict rails without changing their dark borders', () => {
  const key = 'walls-la8/run_top';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const loaded = { ...pack, frames: { [key]: frame } };
  for (const code of ['R4', 'R5']) for (const highlight of [false, true]) {
    const n = paintNumbers(highlight), w = widths(n, .025);
    const slab = code === 'R4', r = slab ? 1.125 : .425;
    const way = slab ? Math.PI / 4 : Math.PI * 5 / 6;
    const c = Math.cos(way), s = Math.sin(way), run = slab ? 0 : 2.4 * Math.sqrt(3) - r;
    const lane = { kind: 'lane', x: -run*c, y: -run*s, x2: run*c, y2: run*s,
      square: true, reach: r, r, way } as const;
    function paint(form: 'live' | 'tell' = 'live', clip = false) {
      const { sink, parts } = recorder();
      let count = 0;
      const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        const xs = [x0,x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)));
        const ys = [y0,y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy))).sort((a,b) => a-b);
        expect([...xs, ...ys]).toEqual(slab ? [64,316,44,70] : [64,1072,58,70]);
        const margin = w.dark + w.pale + w.surround;
        const face = slab ? .115 : .055;
        expect(y1-y0).toBeCloseTo(face);
        for (const u of [x0-x,x1-x]) for (const v of [y0-y,y1-y]) {
          const px = x + u*Math.cos(rot) - v*Math.sin(rot);
          const py = y + u*Math.sin(rot) + v*Math.cos(rot);
          const along = Math.abs(px*c + py*s), across = Math.abs(py*c - px*s);
          expect(along).toBeLessThan(run + r - margin);
          expect(across).toBeLessThan(r - margin);
          const wall = r - margin - face - 2*w.surround;
          expect(slab ? Math.max(along, across) : across).toBeGreaterThan(wall);
        }
        count++;
      } };
      marbleStrike(item('hazard', { lordMark: true, card: code, form }), lane,
        clip ? cutSink(draw, lessOf([[1, 0, 0]]), .001) : draw, n, w);
      return { count, parts };
    }
    const bare = paint();
    expect(bare.count).toBe(0);
    hold(loaded);
    try {
      const live = paint();
      expect(live.count).toBe(slab ? 4 : 2);
      expect(live.parts).toEqual(bare.parts.filter(p => p.colour === n.edge));
      expect(paint('tell')).toEqual({ count: 0, parts: [] });
      const clipped = paint('live', true);
      expect(clipped.count).toBe(0);
      expect(clipped.parts.length).toBeGreaterThan(0);
    } finally { drop(loaded); }
  }
});
