import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { smash } from '../../../src/world/marks/smash';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('plants only the Gold-Seam Titan capital inside B2, keeping dust and clipped contact', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const key = 'field-la8/enemy_la8_gold_seam_titan_strike';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const disk = { kind: 'round', x: 2, y: -1, r: 1.6, hole: 0 } as const;
  const attack = item('hazard', { form: 'live', smashLand: 'LA8', card: 'B2', liveAt: 30, endAt: 50 });
  function paint(now: number, wall = false, flags = 0) {
    const { sink, parts } = recorder(.01, now);
    const caps: { length: number; alpha: number }[] = [];
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect([name, x, y]).toEqual([key, disk.x, disk.y]);
      expect(Math.sin(rot)).toBeGreaterThan(.98);
      const { w, h } = pack.frames[key]!;
      expect([x0, x1].map(u => Math.round(w * (ax! + (u - x) / sx)))).toEqual([192, 244]);
      expect([y0, y1].map(v => Math.round(h * (ay! + (v - y) / sy)))).toEqual([171, 225]);
      for (const u of [x0, x1]) for (const v of [y0, y1])
        expect(Math.hypot(u - x, v - y)).toBeLessThan(.4 * disk.r);
      caps.push({ length: x - x0, alpha });
    } };
    smash({ ...attack, flags }, disk, wall ? cutSink(draw, lessOf([[1, 0, disk.x]]), .001) : draw);
    return { parts, caps };
  }
  const ticks = [30, 40, 49.99];
  const plain = ticks.map(t => paint(t).parts);
  const clipped = paint(40, true);
  expect(clipped.parts.length).toBeGreaterThan(0);
  hold(cut);
  try {
    for (const [i, now] of ticks.entries()) {
      const { parts, caps } = paint(now);
      const before = plain[i]!;
      expect(parts).toEqual([...before.slice(0, 3), ...before.slice(-8)]);
      expect(caps).toHaveLength(1);
      expect(caps[0]!.alpha).toBe(before[3]!.alpha);
      expect(caps[0]!.length - paint(30).caps[0]!.length).toBeCloseTo(plain[0]![3]!.y - before[3]!.y, 8);
    }
    expect(paint(40, true)).toEqual(clipped);
    expect(paint(31, false, REDUCE_MOTION_BIT)).toEqual(paint(40));
    expect(paint(50)).toEqual({ parts: [], caps: [] });
  } finally { drop(cut); }
});
