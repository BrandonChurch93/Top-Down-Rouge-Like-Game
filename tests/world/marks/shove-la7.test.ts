import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('braces only the Blackthorn spiral shield and keeps the cuttable slab at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'body-la7-giant-blackthorn-knight/shove-strike-2';
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const attack = item('hazard', { form: 'live', contactLand: 'LA7', liveAt: 30, endAt: 36,
    card: 'Giant Shield Shove, inherited giant Heavy Shieldbearer move' });
  const fan = { kind: 'wedge', x: 0, y: 0, dir: 0, half: .7, r: 1, hole: 0 } as const;
  const { sink, parts } = recorder(.01, 30);
  const faces: { x: number; rot: number; width: number }[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    const { w, h } = pack.frames[key]!;
    expect([name, alpha]).toEqual([key, 1]);
    expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([122, 153]);
    expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy)))).toEqual([30, 118]);
    expect(Math.hypot(x1-x0, y1-y0)).toBeLessThan(.52);
    faces.push({ x, rot, width: x1-x0 });
  } };
  contact(attack, fan, draw);
  expect(parts.length).toBeGreaterThan(0);
  parts.length = 0;
  hold(sheet);
  try {
    for (const now of [30, 35, 36]) contact(attack, fan, { ...draw, now });
    expect(parts).toHaveLength(0);
    expect(faces).toHaveLength(2);
    expect(faces[0]!.x).toBeLessThan(faces[1]!.x);
    expect(faces[0]!.rot).toBeLessThan(faces[1]!.rot);
    expect(faces[0]!.width).toBeLessThan(faces[1]!.width);
    contact(attack, fan, cutSink(draw, lessOf([[1, 0, .53]]), .001));
    expect(faces).toHaveLength(2);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(sheet); }
});
