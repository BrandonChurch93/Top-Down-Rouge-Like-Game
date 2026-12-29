import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('keeps the LA7 hooked briars in the moving B3 sector, leaving the gap and cover clear', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'field-la7/enemy_la7_briar_boggart_strike';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const part = { inner: 1.1, outer: 1.7, angle: 0, arc: Math.PI / 4 };
  const band = { kind: 'wedge', x: 0, y: 0, dir: part.angle, half: part.arc, r: part.outer, hole: part.inner } as const;
  const attack = item('hazard', { form: 'live', crestLand: 'LA7', card: 'B3', part, liveAt: 30, endAt: 40 });
  const { sink, parts } = recorder(.01, 35);
  const turns: number[] = [], faces = new Set<number>();
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    const top = Math.round(frame.h * (ay! + (y0-y)/sy));
    const left = Math.round(frame.w * (ax! + Math.min((x0-x)/sx, (x1-x)/sx)));
    expect(left).toBe(top === 28 ? 215 : 243);
    turns.push(rot);
    faces.add(Math.sign(sx));
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      expect(outside(band, x + u*Math.cos(rot) - v*Math.sin(rot), y + u*Math.sin(rot) + v*Math.cos(rot))).toBeLessThan(1e-7);
    }
  } };
  hold(cut);
  try {
    const quiet = { ...attack, flags: REDUCE_MOTION_BIT };
    contact(quiet, band, { ...draw, now: 30 });
    expect(faces.size).toBe(2);
    const start = turns.splice(0);
    contact(quiet, band, { ...draw, now: 39 });
    expect(turns.splice(0)).toEqual(start);
    contact(attack, band, { ...draw, now: 39 });
    expect(turns.splice(0)).not.toEqual(start);
    faces.clear();
    contact(attack, band, cutSink(draw, lessOf([[0, 1, -.54]]), .001));
    expect(faces.size).toBe(1);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
  parts.length = 0;
  contact(attack, band, draw);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
