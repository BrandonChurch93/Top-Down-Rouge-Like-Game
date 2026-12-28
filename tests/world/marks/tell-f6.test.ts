import { describe, expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { avalancheTell } from '../../../src/world/marks/tell-f6';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48);
const deg = Math.PI / 180;
const mid = 172 * deg; // One bank wraps across the angle seam.
const bank = (lo: number, hi: number) => ({
  kind: 'wedge' as const, x: 11, y: -3, r: 6, hole: 3.2,
  dir: mid + (lo + hi) * deg / 2, half: (hi - lo) * deg / 2,
});

function draw(card: Card, t: number, flags = 0) {
  const { sink, parts } = recorder();
  const replaced = avalancheTell(item('hazard', { form: 'tell', t, flags }), card, sink, n, w);
  return { replaced, parts, heads: parts.filter(part => part.shape === 'tri') };
}

describe('F6 Avalanche Gate', () => {
  it.each([-18, 0, 18])('keeps both banks and their ink clear of the gate offset by %i degrees', offset => {
    for (const card of [bank(-60, offset - 18), bank(offset + 18, 60)]) {
      for (const t of [0, .5, 1]) {
        const { replaced, parts, heads } = draw(card, t);
        expect(replaced).toBe(true);
        expect(heads.length).toBeGreaterThan(0);
        // Each rounded corner bounds the adjoining straight edges too.
        const corners = parts.filter(p => p.shape === 'disc');
        expect(corners.length).toBe(3 * heads.length);
        for (const p of corners) {
          const x = p.x - card.x;
          const y = p.y - card.y;
          const d = Math.hypot(x, y);
          const angle = Math.atan2(y, x) - card.dir;
          expect(p.colour).toBe(n.edge);
          expect(d - p.sx).toBeGreaterThanOrEqual(card.hole);
          expect(d + p.sx).toBeLessThanOrEqual(card.r + 1e-10);
          expect(Math.acos(Math.cos(angle)) + Math.asin(p.sx / d)).toBeLessThan(card.half);
        }
      }
    }
  });

  it('points and runs every tooth inward together for the entire tell', () => {
    for (const card of [bank(-60, 0), bank(36, 60)]) {
      const distances = (t: number) => draw(card, t).heads.map(p => {
        const x = p.x - card.x;
        const y = p.y - card.y;
        expect(p.colour).toBe(n.palette.bright);
        expect(Math.cos(p.rot - Math.atan2(y, x))).toBeCloseTo(-1);
        return Math.hypot(x, y);
      });
      const start = distances(0);
      const middle = distances(.5);
      const end = distances(1);
      expect(start.length).toBeGreaterThan(0);
      expect(end.length).toBe(start.length);
      start.forEach((r, i) => {
        expect(r).toBeGreaterThan(middle[i]!);
        expect(middle[i]!).toBeGreaterThan(end[i]!);
      });
    }
  });

  it('steps instead of sliding under reduced motion, reaching the same stop', () => {
    const card = bank(18, 60);
    const reduced = (t: number) => draw(card, t, REDUCE_MOTION_BIT).heads;
    expect(reduced(.01)).toEqual(reduced(.02));
    expect(reduced(.01)).not.toEqual(reduced(1));
    expect(reduced(1)).toEqual(draw(card, 1).heads);
  });

  it('falls back without partial paint on an unsuitable or too narrow footprint', () => {
    const card = bank(-60, -18);
    const bad: Card[] = [{ ...card, kind: 'round' }, { ...card, hole: 0 },
      { ...card, half: .001 }, { ...card, r: 3.21 }, { ...card, dir: NaN }];
    for (const shape of bad) {
      expect(draw(shape, .5)).toEqual({ replaced: false, parts: [], heads: [] });
    }
  });
});
