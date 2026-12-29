import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it.each(['R3', 'S1', 'S4'])('fits the LA4 %s strike crops to the live slice only', card => {
  const roc = card !== 'R3';
  const key = roc ? 'field-la4/enemy_la4_great_roc_strike' : 'field-la4/enemy_la4_gold_thief_on_a_sand_strider_strike';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const liveBox = { x: 0, y: 0, hx: .3, hy: .4, w: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA4', card, liveBox, liveAt: 30, endAt: 36 });
  const { sink, parts } = recorder(.01, 30);
  const fronts: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    const { w, h } = pack.frames[key]!;
    expect([name, alpha]).toEqual([key, 1]);
    const xs = [x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx))).sort((a,b) => a-b);
    const ys = [y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy)));
    expect([...xs, ...ys]).toEqual(roc ? [237, 252, 165, 198] : [287, 320, 104, 138]);
    const c = Math.cos(rot), s = Math.sin(rot);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const px = x + u*c - v*s, py = y + u*s + v*c;
      expect(Math.abs(.6*px + .8*py)).toBeLessThan(.5);
      expect(Math.abs(.6*py - .8*px)).toBeLessThan(liveBox.w);
    }
    fronts.push(.6*x + .8*y);
  } };
  rush(attack, draw);
  expect(parts.length).toBeGreaterThan(0);
  parts.length = 0;
  hold(sheet);
  try {
    const count = roc ? 4 : 1;
    for (const now of [30, 35, 36]) rush(attack, { ...draw, now });
    expect(fronts).toHaveLength(2*count);
    expect(fronts[count]!).toBeGreaterThan(fronts[0]!);
    expect(parts).toHaveLength(0);
    fronts.length = 0;
    rush({ ...attack, liveBox: { ...liveBox, hx: .01, hy: 0 } }, draw);
    expect(parts.length).toBeGreaterThan(0);
    parts.length = 0;
    rush(attack, cutSink(draw, lessOf([[.6, .8, .25]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    expect(fronts).toHaveLength(0);
  } finally { drop(sheet); }
});
