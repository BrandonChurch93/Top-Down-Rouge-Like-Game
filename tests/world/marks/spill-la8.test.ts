import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { spill } from '../../../src/world/marks/spill';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('settles two gilt R1 nails clear of the outer stripes and cuts them at a shared cast boundary', () => {
  const key = 'field-la8/enemy_la8_dawn_lancer_strike';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const loaded = { ...pack, frames: { [key]: frame } };
  const patch = { kind: 'round', x: 2, y: -1, r: .75, hole: 0 } as const;
  function paint(now: number, flags = 0, cut = false) {
    const hit = item('hazard', { spillLand: 'LA8', card: 'R1', form: 'live', flags, liveAt: 30, endAt: 150 });
    const { sink, parts } = recorder(.01, now);
    const points: number[][] = [];
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([136, 192]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([64, 80]);
      for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
        const dx = x - patch.x + u*Math.cos(rot) - v*Math.sin(rot);
        const dy = y - patch.y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(dx, dy)).toBeLessThan(.6 * patch.r);
      }
      points.push([x, y, rot]);
    } };
    const into = cut ? cutSink(draw, lessOf([[1, 0, patch.x]]), .001) : draw;
    spill(hit, patch, into, (now - 30) / 120);
    return { points, parts };
  }
  expect(paint(30).parts.some(p => p.shape === 'tri')).toBe(true);
  hold(loaded);
  try {
    const settled = paint(35);
    expect(settled.points).toHaveLength(2);
    expect(settled.parts.map(p => p.shape)).toEqual(['box', 'box', 'box', 'box']);
    expect(paint(30).points).not.toEqual(settled.points);
    expect(paint(30, REDUCE_MOTION_BIT)).toEqual(settled);
    expect(paint(149)).toEqual(settled);
    expect(paint(150)).toEqual({ points: [], parts: [] });
    const clipped = paint(35, 0, true);
    expect(clipped.points).toHaveLength(0);
    expect(clipped.parts.length).toBeGreaterThan(0);
    expect(clipped.parts.every(p => p.x >= patch.x)).toBe(true);
  } finally { drop(loaded); }
});
