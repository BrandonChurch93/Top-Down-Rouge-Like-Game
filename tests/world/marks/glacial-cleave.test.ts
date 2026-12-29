import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { eliteContact } from '../../../src/world/marks/elite';
import { holedSink } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { inPart, item, recorder } from './raster';

it('fits painted Glacial Cleave facets inside the eight moving outlines, not the forecast or spent floor', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ring = { kind: 'round' as const, x: 2, y: -1, r: 4, hole: 0 };
  const part = { inner: 1.2, outer: 1.7 };
  const hit = item('hazard', { card: 'Glacial Cleave, Frost Giant Jarl', liveAt: 10, endAt: 16, form: 'live', part });
  const draw = (now: number, flags = 0, wall = false) => {
    const { sink, parts } = recorder(.01, now);
    const faces: Parameters<WorldSink['picture']>[] = [];
    sink.picture = (...args) => { faces.push(args); };
    const target = wall ? holedSink(sink, { x: 3.44, y: -1.14, ux: 1, uy: 0, half: .02, wide: .02 }, .001) : sink;
    eliteContact({ ...hit, flags }, ring, target);
    return { parts, faces };
  };
  const bare = draw(13);
  expect(bare.parts).toHaveLength(24);
  expect(bare.faces).toHaveLength(0);
  hold(pack);
  try {
    const middle = draw(13);
    expect(middle.parts).toEqual(bare.parts.filter(p => p.colour === 0x0b1420));
    for (const now of [10, 13, 15.99]) {
      const { parts, faces } = draw(now);
      expect(parts).toHaveLength(8);
      expect(faces).toHaveLength(8);
      for (const [i, face] of faces.entries()) {
        const [name,x,y,w,h,a] = face;
        expect(name).toBe('body-ice/pane-2');
        const points = face[12]!.pins!.points;
        expect(points.length).toBeGreaterThanOrEqual(4);
        for (const { u, v, du, dv } of points) {
          const dx = (u + du - .5)*w, dy = (v + dv - .5)*h;
          const px = x + dx*Math.cos(a) - dy*Math.sin(a), py = y + dx*Math.sin(a) + dy*Math.cos(a);
          expect(inPart(parts[i]!, px, py)).toBe(true);
          const r = Math.hypot(px-ring.x, py-ring.y);
          expect(r).toBeGreaterThan(part.inner);
          expect(r).toBeLessThan(part.outer);
        }
      }
    }
    expect(draw(10).faces).not.toEqual(middle.faces);
    expect(draw(10, REDUCE_MOTION_BIT)).toEqual(middle);
    expect(draw(13, 0, true).faces).toHaveLength(7);
    for (const now of [9, 16]) expect(draw(now).faces).toHaveLength(0);
  } finally { drop(pack); }
});
