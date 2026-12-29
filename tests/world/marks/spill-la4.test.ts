import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { spill } from '../../../src/world/marks/spill';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it.each(['R1', 'M3'])('tumbles two four-point bronze burrs once per Wastes %s patch', card => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const key = 'fx-knife/knife';
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const attack = item('hazard', { form: 'live', spillLand: 'LA4', card, liveAt: 30, endAt: 90 });
  const patch = { kind: 'round', x: 0, y: 0, r: card === 'R1' ? .6 : .7, hole: 0 } as const;
  const { sink, parts } = recorder(.01, 30);
  const draw = (spent: number, flags = 0, now = 30, cut = false) => {
    parts.length = 0;
    const points: number[][] = [];
    const out: PictureSink = { ...sink, now, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      const { w, h } = pack.frames[key]!;
      expect([name, alpha]).toEqual([key, 1]);
      expect(tint).not.toBe(0xffffff);
      expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([21, 49]);
      expect(h * (ay! + (y0-y)/sy)).toBeCloseTo(0);
      expect(h * (ay! + (y1-y)/sy)).toBeCloseTo(10);
      expect(Math.hypot(x,y) + Math.hypot(x1-x0,y1-y0)/2).toBeLessThan(patch.r);
      points.push([x,y,rot]);
    } };
    spill({ ...attack, flags }, patch, cut ? cutSink(out, lessOf([[1, 0, 0]]), .001) : out, spent);
    return points;
  };
  expect(draw(0)).toHaveLength(0);
  expect(parts.length).toBeGreaterThan(0);
  hold(sheet);
  try {
    const settled = draw(.1, 0, 36);
    expect(settled).toHaveLength(8);
    expect(draw(0)).not.toEqual(settled);
    expect(draw(0, REDUCE_MOTION_BIT)).toEqual(settled);
    expect(draw(.98, 0, 89)).toEqual(settled);
    expect(draw(.5, 0, 60, true)).toHaveLength(0);
    expect(parts.length).toBeGreaterThan(0);
    expect(draw(1, 0, 90)).toHaveLength(0);
    expect(parts).toHaveLength(0);
  } finally { drop(sheet); }
});
