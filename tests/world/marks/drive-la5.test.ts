import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, recorder, type Part } from './raster';

function corners(p: Part) {
  if (p.shape !== 'tri') return outline(p);
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  const u = p.sx / 2, v = p.sy / 2;
  return [{ x: p.x + u*c, y: p.y + u*s },
    { x: p.x - u*c - v*s, y: p.y - u*s + v*c },
    { x: p.x - u*c + v*s, y: p.y - u*s - v*c }];
}

it('keeps both painted pine ends inside Glacier Rush and Twin Avalanche, including the moving first step', () => {
  const key = 'field-la5/enemy_la5_avalanche_ettin_strike';
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const { sink, parts } = recorder(.01, 31);
  const crops: number[][] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    crops.push([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx))));
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([137, 165]);
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  const hit = (card: string, half: number, x: number) => item('hazard', {
    form: 'live', rushLand: 'LA5', card, liveAt: 30, endAt: 90,
    liveBox: { x, y: 1, hx: .6 * half, hy: -.8 * half, w: .8 },
  });
  rush(hit('B1', .5, 2), draw);
  expect(parts.length).toBeGreaterThan(0);
  hold(cut);
  try {
    for (const card of ['B1', 'B4']) for (const now of [30, 37.5, 52.5, 89]) {
      const x = 2 + (now - 30) * .08;
      for (const half of [.025, 4/60, .5]) {
        parts.length = crops.length = 0;
        rush(hit(card, half, x), { ...draw, now });
        expect(crops).toEqual(half === .025 ? [] : [[14, 66], [78, 142]]);
        if (crops.length) expect(parts).toHaveLength(2);
        else expect(parts.length).toBeGreaterThan(0);
        for (const p of parts) for (const v of corners(p)) {
          const dx = v.x - x, dy = v.y - 1;
          expect(Math.abs(.6*dx - .8*dy)).toBeLessThanOrEqual(half + 1e-7);
          const across = .8*dx + .6*dy;
          expect(Math.abs(across)).toBeLessThanOrEqual(.8 + 1e-7);
          if (crops.length) expect(across * (p === parts[0] ? -1 : 1)).toBeGreaterThan(.4);
        }
      }
    }
    parts.length = crops.length = 0;
    rush(hit('B4', .5, 2), { ...draw, now: 90 });
    expect(parts).toHaveLength(0);
    rush(hit('B4', .5, 2), cutSink(draw, lessOf([[1, 0, 2]]), .001));
    expect(crops).toHaveLength(0);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) for (const v of corners(p)) expect(v.x).toBeGreaterThanOrEqual(2 - 1e-7);
  } finally { drop(cut); }
});
