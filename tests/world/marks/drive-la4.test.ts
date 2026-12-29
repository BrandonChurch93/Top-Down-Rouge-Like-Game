import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('braces both Scorpion pincers inside each moving charge and trims shallow or covered slices', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'field-la4/enemy_la4_giant_dune_scorpion_tell';
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const liveBox = { x: 2, y: -1, hx: .3, hy: .4, w: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA4', card: 'B1', liveBox, liveAt: 30, endAt: 36 });
  const { sink, parts } = recorder(.01, 30);
  const fronts: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    const { w, h } = pack.frames[key]!;
    expect([name, alpha]).toEqual([key, 1]);
    expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([228, 320]);
    expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy))).sort((a,b) => a-b)).toEqual([86, 145]);
    expect(rot).toBeCloseTo(Math.atan2(liveBox.hy, liveBox.hx));
    const dx = x-liveBox.x, dy = y-liveBox.y;
    const along = .6*dx + .8*dy, across = .6*dy - .8*dx;
    expect(Math.abs(along) + (x1-x0)/2).toBeLessThan(.5);
    expect(Math.abs(across) + (y1-y0)/2).toBeLessThan(liveBox.w);
    expect(Math.sign(sy)).toBe(Math.sign(across));
    fronts.push(along);
  } };
  rush(attack, draw);
  expect(parts.length).toBeGreaterThan(0);
  hold(sheet);
  try {
    for (const card of ['B1', 'B4']) {
      parts.length = fronts.length = 0;
      for (const now of [30, 35, 36]) rush({ ...attack, card }, { ...draw, now });
      expect(parts).toHaveLength(0);
      expect(fronts).toHaveLength(4);
      expect(fronts[2]!).toBeGreaterThan(fronts[0]!);
    }
    fronts.length = 0;
    rush({ ...attack, liveBox: { ...liveBox, hx: .01, hy: 0 } }, draw);
    expect(parts.length).toBeGreaterThan(0);
    parts.length = 0;
    rush(attack, cutSink(draw, lessOf([[.6, .8, .6]]), .001));
    expect(fronts).toHaveLength(0);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(sheet); }
});
