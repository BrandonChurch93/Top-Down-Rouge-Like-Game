import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('carries Highdawn shards inside each live band without filling the escape gaps', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const key = 'arena-la8/rim_10';
  const loaded = { ...pack, frames: { [key]: pack.frames[key]! } };
  function paint(card: string, inner: number, now: number, flags = 0, clip = false) {
    const half = card === 'B3' ? 25 * Math.PI / 180 : .75 * Math.PI;
    const dir = card === 'B3' ? Math.PI / 4 : -2.89;
    const outer = inner + .5;
    const ring = { kind: 'round', x: 0, y: 0, hole: inner, r: outer } as const;
    const band = card === 'G1' ? ring : { ...ring, kind: 'wedge' as const, dir, half };
    const hit = item('hazard', { card, crestLand: 'LA8', form: 'live', flags, liveAt: 30, endAt: 50,
      ...(card === 'G4' ? { part: { inner, outer, angle: dir, arc: half } } : {}) });
    const { sink, parts } = recorder(.01, now);
    const radii: number[] = [];
    sink.picture = (name, x, y, sx, sy, rot, _tint, _alpha, ax, ay) => {
      expect(name).toBe(key);
      expect([ax, ay]).toEqual([.5, .5]);
      radii.push(Math.hypot(x, y));
      for (const u of [-sx/2, sx/2]) for (const v of [-sy/2, sy/2]) {
        expect(outside(band, x + u*Math.cos(rot) - v*Math.sin(rot),
          y + u*Math.sin(rot) + v*Math.cos(rot))).toBeLessThan(1e-7);
      }
    };
    contact(hit, card === 'G4' ? { ...band, r: 6, hole: 0 } : band,
      clip ? cutSink(sink, lessOf([[1, 0, (inner + .25) * Math.cos(dir)]]), .001) : sink);
    return { radii, shapes: parts.length };
  }
  expect(paint('B3', 1, 35).shapes).toBeGreaterThan(0);
  hold(loaded);
  try {
    for (const card of ['B3', 'G1', 'G4']) {
      const early = paint(card, 1, 30);
      expect(early.radii.length).toBeGreaterThan(0);
      expect(early.shapes).toBe(0);
      const calm = paint(card, 1, 30, REDUCE_MOTION_BIT);
      expect(calm).toEqual(paint(card, 1, 40));
      expect(calm.radii[0]!).toBeGreaterThan(early.radii[0]!);
      expect(paint(card, 3, 49, REDUCE_MOTION_BIT).radii[0]! - calm.radii[0]!).toBeCloseTo(2);
      expect(paint(card, 3, 50)).toEqual({ radii: [], shapes: 0 });
    }
    const clipped = paint('B3', 1, 35, 0, true);
    expect(clipped.radii).toHaveLength(0);
    expect(clipped.shapes).toBeGreaterThan(0);
  } finally { drop(loaded); }
});
