import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('carries the war chest on both skids throughout R4 and cuts the sledge at a wall', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const key = 'field-loot/chest_war';
  const loot = { ...pack, frames: { [key]: pack.frames[key]! } };
  const cone = { kind: 'wedge', x: 0, y: 0, dir: 0, r: 3, half: Math.PI/3, hole: 0 } as const;
  const row = item('hazard', { form: 'live', card: 'R4', swingLand: 'LA4', liveAt: 0, endAt: 18 });
  hold(loot);
  try {
    for (const now of [0, 9, 17.99]) {
      const { sink, parts } = recorder(.01, now);
      const frames: string[] = [];
      sink.picture = (name, x, y, w, h, rot, _tint, _alpha, ax = .5, ay = .5) => {
        frames.push(name);
        const point = (u: number, v: number) => ({
          x: x + (u-ax)*w*Math.cos(rot) - (v-ay)*h*Math.sin(rot),
          y: y + (u-ax)*w*Math.sin(rot) + (v-ay)*h*Math.cos(rot),
        });
        for (const u of [0, 1]) for (const v of [0, 1]) {
          const p = point(u, v);
          expect(outside(cone, p.x, p.y)).toBeLessThan(1e-7);
        }
        const rails = parts.filter(p => p.sx > .4*3*.52);
        expect(rails).toHaveLength(2);
        const centre = point(.5, .5);
        expect(centre.x).toBeCloseTo((rails[0]!.x + rails[1]!.x)/2);
        expect(centre.y).toBeCloseTo((rails[0]!.y + rails[1]!.y)/2);
      };
      contact(row, cone, sink);
      expect(frames).toEqual([key]);
    }
    const { sink, parts } = recorder(.01, 9);
    sink.picture = () => { throw new Error('Uncut chest across wall'); };
    contact(row, cone, cutSink(sink, keepOf([[1, 0, 2.4]]), .001));
    expect(parts.some(p => p.x > 2.3 && Math.abs(p.y) < .04)).toBe(true);
    for (const p of parts) {
      const dx = p.sx*Math.cos(p.rot)/2, dy = Math.abs(p.sy*Math.sin(p.rot))/2;
      const right = p.x + (p.shape === 'tri' ? Math.max(dx, -dx + dy) : Math.abs(dx) + dy);
      expect(right).toBeLessThanOrEqual(2.4 + 1e-7);
    }
  } finally {
    drop(loot);
  }
});
