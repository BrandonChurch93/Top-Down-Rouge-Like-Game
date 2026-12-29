import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

const queen = 'field-la3/enemy_la3_bloodfen_mosquito_queen_strike';
const toad = 'field-la3/enemy_la3_toadback_smuggler_strike';
const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;

it.each(['R3', 'S1', 'S4'])('keeps the painted Mire %s attack inside the moving box', card => {
  const key = card === 'R3' ? toad : queen;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const a = card === 'S4' ? -2.4 : .78;
  const u = Math.cos(a), v = Math.sin(a);
  const box = { x: 2, y: 3, hx: .5*u, hy: .5*v, w: 1 };
  const row = item('hazard', { form: 'live', rushLand: 'LA3', card, liveAt: 30, endAt: 50, liveBox: box });
  const { sink, parts } = recorder(.01, 40);
  const crops: number[][] = [];
  const motion: number[] = [];
  const draw: PictureSink = { ...sink,
    picture() { throw Error('whole actor at contact'); },
    part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      crops.push([Math.sign(sy), Math.round(frame.w*(ax!+(x0-x)/sx)),
        Math.round(frame.h*(ay!+((sy < 0 ? y1 : y0)-y)/sy)),
        Math.round(frame.w*(x1-x0)/sx), Math.round(frame.h*(y1-y0)/Math.abs(sy))]);
      for (const i of [x0-x, x1-x]) for (const j of [y0-y, y1-y]) {
        const dx = x-box.x + i*Math.cos(rot) - j*Math.sin(rot);
        const dy = y-box.y + i*Math.sin(rot) + j*Math.cos(rot);
        expect(Math.abs(dx*u + dy*v)).toBeLessThanOrEqual(.5 + 1e-8);
        expect(Math.abs(dy*u - dx*v)).toBeLessThan(box.w);
      }
      if (sy < 0) motion.push(key === toad ? (x-box.x)*u + (y-box.y)*v : (y-box.y)*u - (x-box.x)*v);
    },
  };
  hold(cut);
  try {
    for (const now of [30, 40]) {
      crops.length = 0;
      rush(row, { ...draw, now });
      expect(crops).toEqual(key === toad
        ? [[-1,204,231,88,50], [1,204,231,88,50]]
        : [[1,205,126,81,74], [-1,76,150,82,55], [1,76,150,82,55]]);
      expect(parts).toHaveLength(0);
    }
    expect(motion[1]).toBeGreaterThan(motion[0]!);
    crops.length = 0;
    rush(row, { ...draw, now: 50 });
    expect(parts).toHaveLength(0);
    rush({ ...row, liveBox: { ...box, hx: .03, hy: 0 } }, draw);
    expect(parts.length).toBeGreaterThan(0);
    parts.length = 0;
    rush(row, cutSink(draw, keepOf([[u, v, 2*u + 3*v + .25]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    expect(crops).toHaveLength(0);
    if (key === toad) {
      // Final live step: the outer web reaches .937 across this lane.
      // A wall at .96 cuts the bounding square but clears the foot.
      const last = { ...draw, now: 49 };
      const wall = (offset: number) => keepOf([[-v, u, box.y*u - box.x*v + offset]]);
      parts.length = 0;
      rush(row, cutSink(last, wall(.96), .001));
      expect(crops.splice(0)).toEqual([[-1,204,231,88,50], [1,204,231,88,50]]);
      expect(parts).toHaveLength(0);
      rush(row, cutSink(last, wall(.92), .001));
      expect(crops.splice(0)).toEqual([[-1,204,231,88,50]]);
      expect(parts.length).toBeGreaterThan(0);
    }
  } finally { drop(cut); }
  parts.length = 0;
  rush(row, draw);
  expect(crops).toHaveLength(0);
  expect(parts.length).toBeGreaterThan(0);
});
