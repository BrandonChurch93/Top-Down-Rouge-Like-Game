import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, recorder } from './raster';

const owl = 'field-la2/enemy_la2_hollowmoon_owl_strike';
const hart = 'field-la2/enemy_la2_reliquary_hart_strike';

it.each(['R3', 'S1', 'S4'] as const)('keeps Blackwood %s crops at native aspect inside the live lane', card => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const key = card === 'R3' ? hart : owl;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const liveBox = { x: 0, y: 0, hx: .32, hy: 0, w: 1 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA2', card, liveBox, liveAt: 30, endAt: 50 });
  const { sink, parts } = recorder(.01, 35);
  const sides: number[] = [];
  const draw: PictureSink = { ...sink,
    picture() { throw Error('whole actor at lane tip'); },
    part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect(Math.abs(sx / sy)).toBeCloseTo(frame.w / frame.h);
      const xs = [x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx))).sort((a,b) => a-b);
      const ys = [y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy))).sort((a,b) => a-b);
      expect([...xs, ...ys]).toEqual(key === hart ? [266, 320, 4, 72] : [216, 266, 179, 207]);
      sides.push(Math.sign(sx * sy));
      sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
    },
  };
  hold(cut);
  try {
    for (const now of [29, 50]) rush(attack, { ...draw, now });
    expect(parts).toHaveLength(0);
    const c = Math.cos(2.3), s = Math.sin(2.3);
    for (const now of [30, 35, 40, 45, 49]) {
      rush({ ...attack, liveBox: { ...liveBox, hx: .321*c, hy: .321*s } }, { ...draw, now });
      expect(sides.splice(0).sort()).toEqual([-1, 1]);
    }
    for (const p of parts) for (const v of outline(p, 16)) {
      expect(Math.abs(v.x*c + v.y*s)).toBeLessThan(.321);
      expect(Math.abs(v.y*c - v.x*s)).toBeLessThan(1);
    }
    parts.length = 0;
    rush({ ...attack, liveBox: { ...liveBox, hx: .025 } }, draw);
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
    expect(sides).toHaveLength(0);
    parts.length = 0;
    rush(attack, cutSink(draw, lessOf([[0, 1, -.72]]), .001));
    expect(sides.splice(0)).toHaveLength(1);
    expect(parts.length).toBeGreaterThan(1);
    if (card === 'R3') {
      // The rolled fork reaches .9524 across this oblique lane. The
      // ring clips the broad-phase square, not either painted tine.
      const tilted = { ...attack, liveBox: { ...liveBox, hx: .321*c, hy: .321*s } };
      parts.length = 0;
      rush(tilted, cutSink(draw, keepOf([[-s, c, .97]]), .001));
      expect(sides.splice(0).sort()).toEqual([-1, 1]);
      expect(parts).toHaveLength(2);
      // Move the obstacle into just the outer tip, keeping its mate.
      parts.length = 0;
      rush(tilted, cutSink(draw, lessOf([[s, -c, -.94]]), .001));
      expect(sides.splice(0)).toEqual([-1]);
      expect(parts.length).toBeGreaterThan(1);
    }
  } finally { drop(cut); }
  parts.length = 0;
  rush(attack, draw);
  expect(sides).toHaveLength(0);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
