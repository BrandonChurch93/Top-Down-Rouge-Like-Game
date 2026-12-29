import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('brakes the painted Huntsman point inside the live Spear-Vault box and cuts back to geometry at walls', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'field-la7/enemy_la7_huntsman_of_the_glade_tell';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const lane = { kind: 'lane', x: 0, y: 0, x2: 6, y2: 8, r: .6 } as const;
  const liveBox = { x: 3, y: 4, hx: .3, hy: .4, w: .6 };
  const attack = item('hazard', { form: 'live', liveBox, liveAt: 30, endAt: 40,
    card: 'Glamour Spear-Vault, Huntsman of the Glade' });
  const { sink, parts } = recorder(.01, 35);
  const points: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([9, 48]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([8, 144]);
    const along: number[] = [];
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const dx = x-liveBox.x + u*Math.cos(rot) - v*Math.sin(rot);
      const dy = y-liveBox.y + u*Math.sin(rot) + v*Math.cos(rot);
      along.push(.6*dx + .8*dy);
      expect(Math.abs(.6*dy - .8*dx)).toBeLessThan(liveBox.w);
    }
    expect(Math.min(...along)).toBeGreaterThan(-.5);
    expect(Math.max(...along)).toBeLessThan(.5);
    points.push(Math.max(...along));
  } };
  hold(cut);
  try {
    eliteContact(attack, lane, { ...draw, now: 30 });
    eliteContact(attack, lane, { ...draw, now: 39 });
    eliteContact({ ...attack, flags: REDUCE_MOTION_BIT }, lane, { ...draw, now: 39 });
    expect(points[0]).toBeCloseTo(.38);
    expect(points[1]).toBeLessThan(points[0]!);
    expect(points[2]).toBeCloseTo(points[0]!);
    eliteContact({ ...attack, form: 'tell' }, lane, draw);
    eliteContact(attack, lane, { ...draw, now: 40 });
    expect(parts).toHaveLength(0);
    eliteContact(attack, lane, cutSink(draw, lessOf([[1, 0, 3]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    expect(points).toHaveLength(3);
  } finally { drop(cut); }
  parts.length = 0;
  eliteContact(attack, lane, draw);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
