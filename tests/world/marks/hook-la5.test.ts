import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('swings only the Frost Draugr blade at the original Giant Hook reach and clips at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const key = 'body-la5-giant-frost-draugr/hook-strike-1';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const fan = { kind: 'wedge', x: 0, y: 0, r: 1.9, dir: 2.98, half: Math.PI * 55 / 360, hole: 0 } as const;
  const attack = item('hazard', { form: 'live', contactLand: 'LA5',
    card: 'Giant Hook, inherited giant Swarmer move', liveAt: 30, endAt: 36 });
  function paint(now: number, wall = false) {
    const { sink, parts } = recorder(.01, now);
    const blades: string[] = [];
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      blades.push(name);
      const { w, h } = pack.frames[key]!;
      expect([x0, x1].map(u => Math.round(w * (ax! + (u - x) / sx)))).toEqual([190, 287]);
      expect([y0, y1].map(v => Math.round(h * (ay! + (v - y) / sy)))).toEqual([39, 61]);
      sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
    } };
    contact(attack, fan, wall ? cutSink(draw, lessOf([[1, 0, -1.32]]), .001) : draw);
    return { blades, parts };
  }
  const plain = Array.from({ length: 6 }, (_, i) => paint(30 + i).parts);
  const clipped = paint(33, true);
  expect(clipped.parts.length).toBeGreaterThan(0);
  hold(cut);
  try {
    for (const [i, original] of plain.entries()) {
      const { blades, parts } = paint(30 + i);
      expect(blades).toEqual([key]);
      expect(parts.slice(0, -1)).toEqual(original.slice(0, 2));
      const blade = parts.at(-1)!, heel = original[2]!, tip = original[3]!;
      expect(Math.hypot(blade.x, blade.y) + blade.sx / 2).toBeCloseTo(Math.hypot(tip.x, tip.y) + tip.sx / 2);
      expect(Math.hypot(blade.x, blade.y) - blade.sx / 2).toBeCloseTo(Math.hypot(heel.x, heel.y) - heel.sx / 2);
      for (const p of outline(blade)) expect(outside(fan, p.x, p.y)).toBeLessThan(1e-7);
    }
    expect(paint(33, true)).toEqual(clipped);
    expect(paint(36)).toEqual({ blades: [], parts: [] });
  } finally { drop(cut); }
});
