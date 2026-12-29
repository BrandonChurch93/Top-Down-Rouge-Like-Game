import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder, sidesOf } from './raster';

it('snaps the Countess clasps and pearls only between the centre and flank births', () => {
  const key = 'field-la7/enemy_la7_armillary_countess_strike';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!, cut = { ...pack, frames: { [key]: frame } };
  const disk = { kind: 'round', x: 2, y: -1, r: 1.4, hole: 0 } as const;
  const live = item('hazard', { card: 'Fairy Ring Snare, Armillary Countess',
    form: 'live', look: 'circle.Graze', liveAt: 30, endAt: 50 });
  const draw = (now: number, row = live, wall = false) => {
    const { sink, parts } = recorder(.01, now);
    const gems: number[][] = [];
    const view: PictureSink = { ...sink,
      part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        const xs = [x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)));
        const ys = [y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)));
        const pearl = gems.length % 3 === 2;
        expect([...xs, ...ys]).toEqual(pearl ? [195, 212, 194, 219] : [123, 134, 165, 174]);
        const d = Math.hypot(x - disk.x, y - disk.y);
        expect(d - (y1 - y)).toBeGreaterThan(.25 * disk.r);
        expect(Math.hypot(d + y1 - y, x1 - x)).toBeLessThan(.5 * disk.r);
        expect((x - disk.x)*Math.cos(rot) + (y - disk.y)*Math.sin(rot)).toBeCloseTo(0);
        gems.push([x, y, rot, alpha]);
      },
    };
    eliteContact(row, disk, wall ? cutSink(view, keepOf([[1, 0, disk.x]]), .001) : view);
    return { gems, parts };
  };
  const fallback = draw(30);
  expect(fallback.parts).toHaveLength(18);
  hold(cut);
  try {
    const start = draw(30);
    expect(start.gems).toHaveLength(6);
    expect(start.parts).toEqual([]);
    expect(draw(49.9).gems).not.toEqual(start.gems);
    const quiet = { ...live, flags: REDUCE_MOTION_BIT };
    expect(draw(30, quiet)).toEqual(draw(40));
    expect(draw(49, quiet)).toEqual(draw(40));
    for (const result of [draw(29), draw(50), draw(35, { ...live, mark: 'spot' }),
      draw(35, { ...live, seen: 'spent' })]) expect(result).toEqual({ gems: [], parts: [] });
    const clipped = draw(30, live, true);
    expect(clipped.gems).toEqual([]);
    expect(clipped.parts.length).toBeGreaterThan(0);
    for (const p of clipped.parts) for (const edge of sidesOf(p).sides)
      expect(Math.max(edge.ax, edge.bx)).toBeLessThan(disk.x + 1e-7);
  } finally { drop(cut); }
  expect(draw(30)).toEqual(fallback);
});
