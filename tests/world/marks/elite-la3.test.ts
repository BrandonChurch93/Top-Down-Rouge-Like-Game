import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('pushes the painted Troll brow only with the live Acid Stampede front', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'field-la3/enemy_la3_bile_belly_troll_strike';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const lane = { kind: 'lane', x: 0, y: 0, x2: 2.16, y2: 2.88, r: .475, square: true } as const;
  const row = item('hazard', { form: 'live', liveAt: 10, endAt: 45, card: 'Acid Stampede, Bile-Belly Troll' });
  function paint(now: number, flags = 0, wall = false, half = .475) {
    const { sink, parts } = recorder(.01, now);
    const reach: number[] = [];
    const box = { x: .9, y: 1.2, hx: .6*half, hy: .8*half, w: lane.r };
    const draw: PictureSink = { ...sink,
      picture() { throw Error('whole Troll at contact'); },
      part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect([x0, x1].map(p => Math.round(frame.w*(ax! + (p-x)/sx)))).toEqual([235, 287]);
        expect([y0, y1].map(p => Math.round(frame.h*(ay! + (p-y)/sy)))).toEqual([98, 145]);
        for (const i of [x0-x, x1-x]) for (const j of [y0-y, y1-y]) {
          const dx = x-box.x + i*Math.cos(rot) - j*Math.sin(rot);
          const dy = y-box.y + i*Math.sin(rot) + j*Math.cos(rot);
          expect(Math.abs(.6*dx + .8*dy)).toBeLessThan(half);
          expect(Math.abs(.6*dy - .8*dx)).toBeLessThan(box.w);
          reach.push(.6*dx + .8*dy);
        }
      },
    };
    eliteContact({ ...row, flags, liveBox: box }, lane,
      wall ? cutSink(draw, keepOf([[.6, .8, 1.65]]), .001) : draw);
    return { reach, parts };
  }
  hold(cut);
  try {
    const start = paint(10), drive = paint(23);
    expect(start.reach).toHaveLength(4);
    expect(Math.max(...drive.reach)).toBeGreaterThan(Math.max(...start.reach));
    expect(drive.parts.some(p => p.shape === 'tri')).toBe(false);
    expect(paint(10, REDUCE_MOTION_BIT)).toEqual(paint(27.5));
    expect(paint(45)).toEqual({ reach: [], parts: [] });
    for (const fallback of [paint(23, 0, true), paint(23, 0, false, .05)]) {
      expect(fallback.reach).toHaveLength(0);
      expect(fallback.parts.some(p => p.shape === 'tri')).toBe(true);
    }
  } finally { drop(cut); }
  expect(paint(23).parts.some(p => p.shape === 'tri')).toBe(true);
});
