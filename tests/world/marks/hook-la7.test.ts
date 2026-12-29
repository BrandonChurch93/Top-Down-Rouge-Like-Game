import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('carries only the Redcap sickle through the live fan and trims the fallback at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'body-la7-giant-redcap-cutthroat/hook-strike-2';
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const attack = item('hazard', { form: 'live', contactLand: 'LA7', liveAt: 30, endAt: 36,
    card: 'Giant Hook, inherited giant Swarmer move' });
  const fan = { kind: 'wedge', x: 0, y: 0, dir: 0, half: .48, r: 1, hole: 0 } as const;
  const { sink, parts } = recorder(.01, 30);
  const blades: { y: number; width: number }[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, _rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    const { w, h } = pack.frames[key]!;
    expect([name, alpha]).toEqual([key, 1]);
    expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([120, 161]);
    expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy)))).toEqual([110, 150]);
    expect(Math.hypot(x, y)).toBeCloseTo(.74);
    expect(Math.hypot(x1-x0, y1-y0)).toBeLessThan(.42);
    blades.push({ y, width: x1-x0 });
  } };
  contact(attack, fan, draw);
  expect(parts.length).toBeGreaterThan(0);
  parts.length = 0;
  hold(sheet);
  try {
    for (const now of [30, 35, 36]) contact(attack, fan, { ...draw, now });
    expect(parts).toHaveLength(0);
    expect(blades).toHaveLength(2);
    expect(blades[0]!.y).toBeLessThan(blades[1]!.y);
    expect(blades[0]!.width).toBeGreaterThan(blades[1]!.width);
    contact(attack, fan, cutSink(draw, lessOf([[1, 0, .7]]), .001));
    expect(blades).toHaveLength(2);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(sheet); }
});
