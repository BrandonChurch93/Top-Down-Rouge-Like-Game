import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('lands only the Mire Troll boards inside the shove and switches to a cuttable splash at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'body-la3-giant-mire-troll/shove-tell-1';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const attack = item('hazard', { form: 'live', contactLand: 'LA3', liveAt: 30, endAt: 36,
    card: 'Giant Shield Shove, inherited giant Heavy Shieldbearer move' });
  const fan = { kind: 'wedge', x: 0, y: 0, r: 2, hole: 0, dir: Math.PI, half: Math.PI * 70 / 360 } as const;
  const { sink, parts } = recorder(.01, 33);
  const rows: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    const left = Math.round(frame.w * (ax! + (x0 - x) / sx));
    const top = Math.round(frame.h * (ay! + (y0 - y) / sy));
    const bottom = Math.round(frame.h * (ay! + (y1 - y) / sy));
    expect(left).toBeGreaterThanOrEqual(top < 40 ? 113 : top >= 103 ? 108 : 100);
    for (let row = top; row < bottom; row++) rows.push(row);
    for (const u of [x0 - x, x1 - x]) for (const v of [y0 - y, y1 - y]) {
      expect(outside(fan, x + u*Math.cos(rot) - v*Math.sin(rot), y + u*Math.sin(rot) + v*Math.cos(rot))).toBeLessThan(1e-7);
    }
  } };
  hold(cut);
  try {
    for (const now of [30, 33, 35.99]) {
      contact(attack, fan, { ...draw, now });
      expect(rows).toEqual(Array.from({ length: 131 }, (_, i) => i + 26));
      rows.length = parts.length = 0;
    }
    contact({ ...attack, form: 'tell' }, fan, draw);
    contact(attack, fan, { ...draw, now: 36 });
    expect(parts).toHaveLength(0);
    contact(attack, fan, cutSink(draw, lessOf([[1, 0, -1.21]]), .001));
    expect(rows).toHaveLength(0);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
  parts.length = 0;
  contact(attack, fan, draw);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
