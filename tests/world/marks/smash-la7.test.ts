import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { smash } from '../../../src/world/marks/smash';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('throws four pieces of painted glade turf from B2 without repeating the pillar or crossing cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const high = 'floor-la7/clover', low = 'floor-la7/sprig';
  const turf = { ...pack, frames: { [high]: pack.frames[high]!, [low]: pack.frames[low]! } };
  const disk = { kind: 'round', x: 0, y: 0, r: 1.6, hole: 0 } as const;
  const hit = item('hazard', { form: 'live', smashLand: 'LA7', card: 'B2', liveAt: 30, endAt: 50 });
  function paint(now: number, wall = false) {
    const { sink, parts } = recorder(.01, now);
    const pictures: string[] = [];
    sink.picture = (name, x, y, w, h, angle, tint, alpha, ax, ay) => {
      expect([ax, ay]).toEqual([.5, .5]);
      pictures.push(name);
      sink.add('box', x, y, Math.abs(w), h, angle, tint, alpha);
    };
    smash(hit, disk, wall ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink);
    return { parts, pictures };
  }
  const times = [30, 40, 49.99];
  const plain = times.map(t => paint(t).parts);
  hold(turf);
  try {
    for (const [i, now] of times.entries()) {
      const { parts, pictures } = paint(now);
      expect(pictures).toEqual([high, low, high, low]);
      expect([parts[0], parts[1], parts[8]]).toEqual([plain[i]![0], plain[i]![1], plain[i]![6]]);
      for (const [j, index] of [4, 7, 11, 14].entries()) {
        const { x, y, rot, alpha } = plain[i]![3 + 2 * j + (j >= 2 ? 1 : 0)]!;
        const patch = parts[index]!;
        expect(patch).toMatchObject({ x, y, rot, alpha });
        for (const p of outline(patch)) expect(outside(disk, p.x, p.y)).toBeLessThan(1e-7);
      }
      expect(paint(now, true).pictures).toEqual([high, low]);
    }
    expect(paint(29).parts).toEqual([]);
    expect(paint(50).parts).toEqual([]);
  } finally { drop(turf); }
  expect(paint(40).parts).toEqual(plain[1]);
});
