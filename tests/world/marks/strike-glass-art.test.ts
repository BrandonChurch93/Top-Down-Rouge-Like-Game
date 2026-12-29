import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { glassStrike } from '../../../src/world/marks/strike-glass';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('uses the standing mirror behind the G2 damage front while the strike sheet is late', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'field-la7/enemy_la7_the_gloaming_queen';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const n = paintNumbers(), w = widths(n, 1/48);
  const { sink, parts } = recorder(0, 14);
  const tips: number[][] = [];
  const out: PictureSink = { ...sink,
    part(name, x, y, sx, sy, _rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      const radius = Math.hypot(x1-x, y1-y);
      expect(x - radius).toBeGreaterThan(0);
      expect(x + radius).toBeLessThan(2);
      tips.push([frame.w*(ax!+(x0-x)/sx), frame.h*(ay!+(y0-y)/sy),
        frame.w*(ax!+(x1-x)/sx), frame.h*(ay!+(y1-y)/sy)].map(Math.round));
    },
  };
  hold(cut);
  try {
    glassStrike(item('hazard', { form: 'live', lordMark: true, card: 'G2', mark: 'boltLine',
      liveBox: { x: 1, y: 0, hx: 1, hy: 0, w: .45 } }),
    { kind: 'lane', square: true, way: 0, reach: .45, r: .45, x: .45, y: 0, x2: 5.55, y2: 0 }, out, n, w);
    expect(tips.length).toBeGreaterThan(0);
    for (const tip of tips) expect(tip).toEqual([176, 73, 206, 115]);
    expect(parts).toHaveLength(0);
  } finally { drop(cut); }
});

it('roots one painted mirror tip per true G2/G6 thorn without crossing the live front or border', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const key = 'field-la7/enemy_la7_the_gloaming_queen_phase2_strike';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const n = paintNumbers(), w = widths(n, 1/48);
  const inset = Math.max(0, w.dark + w.pale - n.outsetL) + w.surround;
  function draw(card: string, front: number, now = 10, flags = 0, wall = false) {
    const r = card === 'G2' ? .45 : .5;
    const lane = { kind: 'lane', square: true, way: 0, reach: r, r, x: r, y: 0, x2: 6-r, y2: 0 } as const;
    const row = item('hazard', { form: 'live', lordMark: true, card, mark: 'boltLine', liveAt: 10, endAt: 85, flags,
      liveBox: front < 6 ? { x: front/2, y: 0, hx: front/2, hy: 0, w: r } : undefined });
    const { sink, parts } = recorder(0, now);
    const tips: number[][] = [];
    const drawSink: PictureSink = { ...sink,
      part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([182, 206]);
        expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([38, 76]);
        const bound = Math.hypot(x1-x, y1-y);
        expect(x - bound).toBeGreaterThan(wall ? 2 : inset);
        expect(x + bound).toBeLessThan(front - inset);
        expect(Math.abs(y) + bound).toBeLessThan(r - inset);
        tips.push([x, rot, bound]);
      },
    };
    glassStrike(row, lane, wall ? cutSink(drawSink, lessOf([[1, 0, 2]]), .001) : drawSink, n, w);
    return { tips, parts };
  }
  hold(cut);
  try {
    const early = draw('G2', 2), full = draw('G2', 6);
    expect(early.tips.length).toBeGreaterThan(0);
    expect(full.tips.slice(0, early.tips.length)).toEqual(early.tips);
    expect(full.parts).toHaveLength(0);
    expect(draw('G2', .08).tips).toHaveLength(0);
    expect(draw('G2', 6, 10, 0, true).tips.length).toBeLessThan(full.tips.length);
    expect(draw('G6', 6, 10).tips).not.toEqual(draw('G6', 6, 45).tips);
    expect(draw('G6', 6, 10, REDUCE_MOTION_BIT)).toEqual(draw('G6', 6, 84, REDUCE_MOTION_BIT));
  } finally { drop(cut); }
  expect(draw('G2', 6).parts.some(p => p.shape === 'tri')).toBe(true);
});
