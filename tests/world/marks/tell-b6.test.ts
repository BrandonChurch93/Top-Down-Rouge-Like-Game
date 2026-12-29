import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { basinTell } from '../../../src/world/marks/tell-b6';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 64, true, 1 / 96);
type Arm = 'stem' | 'back' | 'forth';
// The sim stores the back segment from its tip to the join, unlike the forth arm.
const lanes = {
  stem: { kind: 'lane', x: 0.5, y: 0, x2: 4.5, y2: 0, r: .5, square: true },
  back: { kind: 'lane', x: 5, y: -2.5, x2: 5, y2: -.5, r: .5, square: true },
  forth: { kind: 'lane', x: 5, y: .5, x2: 5, y2: 2.5, r: .5, square: true },
} as const;

function draw(arm: Arm | undefined, t: number, flags = 0, card: Card = lanes[arm ?? 'stem']) {
  const { sink, parts } = recorder();
  const row = { ...item('hazard', { form: 'tell', card: 'B6', flags, t }), basinArm: arm };
  const replaced = basinTell(row, card, sink, n, w);
  return { replaced, parts };
}

describe('B6 Empty Basin', () => {
  it('splits the packed drain wake at the join without touching arrows, banks or rider', () => {
    const key = 'finale-la3/enemy_la3_the_drowned_baron_k6';
    const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
    const frame = pack.frames[key]!;
    const loaded = { ...pack, frames: { [key]: frame } };
    function lips(arm: Arm, t: number, flags = 0, rider = false, card: Extract<Card, { kind: 'lane' }> = lanes[arm]) {
      const { sink, parts } = recorder();
      const stamps: number[][] = [];
      const inset = Math.max(0, w.dark + w.pale - n.outsetL);
      const extra = card.square ? card.r - inset : 0;
      const len = Math.hypot(card.x2 - card.x, card.y2 - card.y);
      const out: PictureSink = { ...sink,
        riderBox: () => rider ? { x0: 4.5, x1: 5.5, y0: 0, y1: 3 } : null,
        part(name, x, y, sx, sy, angle, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
          expect(name).toBe(key);
          expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([150, 245]);
          expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([159, 184]);
          const dx = x - (arm === 'back' ? card.x2 : card.x), dy = y - (arm === 'back' ? card.y2 : card.y);
          const along = dx * Math.cos(angle) + dy * Math.sin(angle);
          const cross = Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle));
          expect(Math.min(along, len - along) + extra).toBeGreaterThanOrEqual(x1 - x - 1e-8);
          expect(cross + (y1 - y)).toBeLessThan(card.r - inset);
          expect(cross - (y1 - y)).toBeGreaterThan(1.5 * Math.max(w.pale, .14 * card.r) + w.surround);
          stamps.push([x, y]);
        },
      };
      basinTell(item('hazard', { form: 'tell', card: 'B6', lordMark: true, basinArm: arm, flags, t }), card, out, n, w);
      expect(parts).toEqual(draw(arm, t, flags, card).parts);
      return stamps;
    }
    expect(lips('stem', .5)).toEqual([]);
    hold(loaded);
    try {
      expect(lips('stem', .625).length).toBeGreaterThan(0);
      for (const arm of ['back', 'forth'] as const) {
        expect(lips(arm, .625)).toEqual([]);
        expect(lips(arm, .63)).toHaveLength(2);
        expect(lips(arm, 1).length).toBeGreaterThan(2);
        expect(lips(arm, .89, REDUCE_MOTION_BIT)).toEqual([]);
        expect(lips(arm, 1, REDUCE_MOTION_BIT)).toEqual(lips(arm, 1));
      }
      expect(lips('forth', 1, 0, true)).toEqual([]);
      expect(lips('back', 1, 0, false, { kind: 'lane', x: 2, y: 3, x2: 2.6, y2: 3.8, r: .5 })).toHaveLength(2);
    } finally { drop(loaded); }
  });

  it('runs to the T first, then splits away from the join in opposite directions', () => {
    const lead = (arm: Arm, t: number) => {
      const { parts, replaced } = draw(arm, t);
      expect(replaced).toBe(true);
      const heads = parts.filter(p => p.shape === 'tri' && p.colour === n.palette.bright);
      expect(heads.length).toBeGreaterThan(0);
      return Math.max(...heads.map(p => arm === 'stem' ? p.x : arm === 'back' ? -p.y : p.y));
    };
    expect(lead('stem', .5)).toBeGreaterThan(lead('stem', .1));
    expect(lead('stem', 1)).toBeCloseTo(lead('stem', .7));
    for (const arm of ['back', 'forth'] as const) {
      expect(lead(arm, .5)).toBeCloseTo(lead(arm, 0));
      expect(lead(arm, .9)).toBeGreaterThan(lead(arm, .7));
      expect(lead(arm, 1)).toBeGreaterThan(2.5);
    }
  });

  it('holds the reduced-motion steps, but reaches the normal endpoint at release', () => {
    const step = (t: number) => draw('forth', t, REDUCE_MOTION_BIT).parts;
    expect(step(.7)).toEqual(step(.89));
    expect(step(.9)).not.toEqual(step(.89));
    expect(step(1)).toEqual(draw('forth', 1).parts);
  });

  it('keeps even the dark surrounds inside a shortened oblique arm', () => {
    const card = { kind: 'lane', x: 2, y: 3, x2: 2.6, y2: 3.8, r: .5 } as const;
    for (const t of [0, .8, 1]) {
      const { replaced, parts } = draw('back', t, 0, card);
      expect(replaced).toBe(true);
      expect(parts.some(p => p.colour === n.edge)).toBe(true);
      for (const p of parts) {
        const along = .6 * (p.x - 2) + .8 * (p.y - 3);
        const cross = .8 * (p.x - 2) - .6 * (p.y - 3);
        expect(along - p.sx / 2).toBeGreaterThanOrEqual(-1e-8);
        expect(along + p.sx / 2).toBeLessThanOrEqual(1 + 1e-8);
        expect(Math.abs(cross) + p.sy / 2).toBeLessThan(.5);
        expect(Math.sin(p.rot)).toBeCloseTo(-.8);
        expect(Math.cos(p.rot)).toBeCloseTo(-.6);
      }
    }
  });

  it('leaves the standard front intact without an arm or enough room', () => {
    const fallback = { replaced: false, parts: [] };
    expect(draw(undefined, .5)).toEqual(fallback);
    expect(draw('stem', .5, 0, { ...lanes.stem, reach: 0, x2: .51 })).toEqual(fallback);
    expect(draw('stem', .5, 0, { ...lanes.stem, r: .01 })).toEqual(fallback);
  });
});
