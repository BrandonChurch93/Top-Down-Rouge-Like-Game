import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { oakTell } from '../../../src/world/marks/tell-w6';
import { item, outline, recorder } from './raster';

const knot = { kind: 'round', x: -1.7, y: 2.2, r: .65, hole: 0 } as const;
const n = paintNumbers();
const w = widths(n, 1 / 96);

function draw(t: number, flags = 0, card: Card = knot) {
  const { sink, parts } = recorder();
  const mark = item('hazard', { card: 'W6', form: 'tell', t, flags });
  return { claimed: oakTell(mark, card, sink, n, w), parts };
}

describe('W6 Crown in the Oak', () => {
  it('grows the painted rootlets within the timed core without replacing the warning', () => {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
    const key = 'field-la2/enemy_la2_root_creeper';
    const art = { ...pack, frames: { [key]: pack.frames[key]! } };
    function paint(t: number, flags = 0, cut = false) {
      const { sink, parts } = recorder();
      const sizes: number[] = [];
      const part: NonNullable<PictureSink['part']> = (name,x,y,sx,sy,_rot,_tint,_alpha,ax,ay,_add,l,top,r,b) => {
        expect(name).toBe(key);
        expect(parts).toHaveLength(1);
        expect(Math.hypot(x-knot.x,y-knot.y) + Math.hypot(r-l,b-top)/2).toBeLessThan(parts[0]!.sx);
        expect(192*(ax!+(r-x)/sx)).toBeCloseTo(52);
        expect(131*(ay!+(top-y)/sy)).toBeCloseTo(74);
        sizes.push(r-l);
      };
      const out = Object.assign(sink, { part });
      oakTell(item('hazard', { card: 'W6', form: 'tell', t, flags }), knot,
        cut ? cutSink(out, lessOf([[1,0,knot.x]]), .001) : out, n, w);
      if (!cut) expect(parts).toEqual(draw(t,flags).parts);
      return sizes;
    }
    expect(paint(1)).toHaveLength(0);
    hold(art);
    try {
      expect(paint(1)).toHaveLength(3);
      expect(paint(1)[0]!).toBeGreaterThan(paint(0)[0]!);
      expect(paint(.89, REDUCE_MOTION_BIT)).toEqual(paint(.5, REDUCE_MOTION_BIT));
      expect(paint(1,0,true)).toHaveLength(0);
    } finally { drop(art); }
  });

  it('leaves both independent fissure heads and the gap between them to the lane painter', () => {
    for (const y2 of [-1.84, 1.84]) {
      const lane = { kind: 'lane', x: 0, y: 0, x2: 4.43, y2, r: .4, square: true } as const;
      expect(draw(.5, 0, lane)).toEqual({ claimed: false, parts: [] });
    }
  });

  it('keeps the joined roots and their surrounds inside the knot from lock to launch', () => {
    const limit = Math.min(knot.r, knot.r + n.outsetL - w.dark - w.pale);
    for (const t of [0, .5, 1]) {
      const { claimed, parts } = draw(t);
      expect(claimed).toBe(true);
      expect(parts.some(p => p.colour === n.edge)).toBe(true);
      expect(parts.some(p => p.colour === n.palette.bright && p.shape === 'box')).toBe(true);
      const extent = parts.flatMap(p => outline(p)).map(p => Math.hypot(p.x - knot.x, p.y - knot.y));
      expect(Math.max(...extent)).toBeLessThanOrEqual(limit);
    }
  });

  it('still shows the knot at phone scale without painting into the pale rim', () => {
    const phone = widths(n, 1 / 24, true, 1 / 48);
    const { sink, parts } = recorder();
    const mark = item('hazard', { card: 'W6', form: 'tell', t: 1 });
    expect(oakTell(mark, knot, sink, n, phone)).toBe(true);
    const extent = parts.flatMap(p => outline(p)).map(p => Math.hypot(p.x - knot.x, p.y - knot.y));
    expect(Math.max(...extent)).toBeLessThanOrEqual(knot.r + n.outsetL - phone.dark - phone.pale);
  });

  it('uses one growing core, held at the shared motion steps when reduced', () => {
    const core = (t: number, flags = 0) => draw(t, flags).parts.find(p => p.colour === n.palette.core)!.sx;
    expect(core(0)).toBeLessThan(core(.5));
    expect(core(.5)).toBeLessThan(core(1));
    expect(core(.49, REDUCE_MOTION_BIT)).toBe(core(0));
    expect(core(.89, REDUCE_MOTION_BIT)).toBe(core(.5));
    expect(core(1, REDUCE_MOTION_BIT)).toBe(core(.9));
  });
});
