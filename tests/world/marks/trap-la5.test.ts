import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { spill } from '../../../src/world/marks/spill';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('plants three Frostbow points within the striped Vault patch, still under Reduce Motion and cuttable at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const key = 'field-la5/enemy_la5_frostbow_draugr_strike';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const patch = { kind: 'round', x: 0, y: 0, r: .7, hole: 0 } as const;
  const attack = item('hazard', { form: 'live', card: 'M3', spillLand: 'LA5', liveAt: 30, endAt: 210 });
  const { sink, parts } = recorder(.01, 30);
  const crops: number[][] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    const rect = [frame.w * (ax! + (x0 - x) / sx), frame.h * (ay! + (y0 - y) / sy),
      frame.w * (ax! + (x1 - x) / sx), frame.h * (ay! + (y1 - y) / sy)].map(Math.round);
    expect(rect).toEqual(crops.length % 2 ? [101, 19, 111, 32] : [97, 4, 111, 19]);
    for (const u of [x0 - x, x1 - x]) for (const v of [y0 - y, y1 - y]) {
      expect(Math.hypot(x + u * Math.cos(rot) - v * Math.sin(rot),
        y + u * Math.sin(rot) + v * Math.cos(rot))).toBeLessThan(.7 * patch.r);
    }
    crops.push([x, y, rot]);
  } };
  function pose(now: number, flags = 0) {
    crops.length = parts.length = 0;
    spill({ ...attack, flags }, patch, { ...draw, now }, (now - 30) / 180);
    return crops.slice();
  }
  hold(cut);
  try {
    const settled = pose(120);
    expect(settled).toHaveLength(6);
    expect(parts.map(p => p.shape)).toEqual(['disc', 'diamond', 'diamond']);
    expect(pose(30)).not.toEqual(settled);
    expect(pose(37)).not.toEqual(settled);
    expect(pose(30, REDUCE_MOTION_BIT)).toEqual(settled);
    expect(pose(210)).toHaveLength(0);
    for (const cutter of [lessOf([[1, 0, 0]]), keepOf([[1, 0, 0]])]) {
      parts.length = 0;
      spill(attack, patch, cutSink(draw, cutter, .001), 0);
      expect(parts.some(p => p.shape === 'tri')).toBe(true);
      expect(crops).toHaveLength(0);
    }
  } finally { drop(cut); }
  expect(pose(30)).toHaveLength(0);
  expect(parts.filter(p => p.shape === 'tri')).toHaveLength(9);
});
