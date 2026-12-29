import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps the three painted Eye-Wheel teeth inside the live tip and uses cuttable marks at walls', () => {
  const key = 'body-la8-giant-brazen-eye-wheel/cutin-strike-3';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const tip = { x0: 3, y0: -2, x1: 2, y1: -1, r: .7 };
  const hit = item('hazard', { rushLand: 'LA8', card: 'G2', form: 'live', liveAt: 30, endAt: 40,
    liveCapsule: tip, pounceAngle: 3 * Math.PI / 4 });
  const { sink, parts } = recorder(.01, 35);
  let teeth = 0;
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([46, 94]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([0, 47]);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const dx = x - tip.x1 + u * Math.cos(rot) - v * Math.sin(rot);
      const dy = y - tip.y1 + u * Math.sin(rot) + v * Math.cos(rot);
      expect(Math.hypot(dx, dy)).toBeLessThan(tip.r);
    }
    teeth++;
  } };
  rush(hit, draw);
  expect(teeth).toBe(0);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  parts.length = 0;
  hold(cut);
  try {
    for (const now of [30, 35, 39, 40]) {
      teeth = 0;
      rush(hit, { ...draw, now });
      expect(teeth).toBe(now < 40 ? 3 : 0);
      expect(parts).toHaveLength(0);
    }
    rush(hit, cutSink(draw, lessOf([[1, 0, tip.x1]]), .001));
    expect(teeth).toBe(0);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
});
