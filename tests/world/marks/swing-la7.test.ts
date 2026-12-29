import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink } from '../../../src/world/marks/hole';
import { wallsOf } from '../../../src/world/marks/wall-cut';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('swings the Hob’s coffer from first contact and cuts the case at the ring wall', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const key = 'field-loot/chest_elite';
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const cone = { kind: 'wedge', x: 0, y: 0, dir: 0, half: Math.PI / 3, r: 1, hole: 0 } as const;
  const strike = item('hazard', { form: 'live', card: 'R4', swingLand: 'LA7', liveAt: 30, endAt: 50 });
  hold(sheet);
  try {
    const heights: number[] = [];
    for (const tick of [30, 40, 49, 50]) {
      const { sink, parts } = recorder(.01, tick);
      sink.picture = (frame, _x, y, _w, _h, _rot, _tint, alpha, ax, ay) => {
        expect([frame, alpha, ax, ay]).toEqual([key, 1, .5, .5]);
        heights.push(y);
      };
      contact(strike, cone, sink);
      expect(parts.some(p => p.shape === 'disc')).toBe(tick < 50);
    }
    expect(heights).toHaveLength(3);
    expect(heights[0]).toBeLessThan(0);
    expect(heights[1]).toBeCloseTo(0);
    expect(heights[2]).toBeGreaterThan(0);

    const rim = { ...strike, paintCut: { ring: { x: 0, y: 0, r: .81 } } };
    const { sink, parts } = recorder(.01, 40);
    const wall = wallsOf(rim, true, cone.r, .001)![0]!;
    contact(rim, cone, cutSink(sink, wall, .001));
    expect(parts.some(p => p.colour === 0xd7a04c)).toBe(true);
  } finally { drop(sheet); }
});
