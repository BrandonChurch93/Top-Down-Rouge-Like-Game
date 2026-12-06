// THE FACING BLADE'S SOFT EDGE, THE DEV PAINTER OF A SHEET (the lead's row of Dec 5, 2026, 11:05 PM MT, on
// MARKS 38: "The stepped slanting sides at 300 percent: a row of yours for T51, your pick of the cure, a
// sheet first"). NOT the game's painter: src/world/marks/dev/blade-soft.ts lays the blade for the sheet's
// stills alone, and this file holds what the sheet's head says of it.
//
// THE LAW ASKED (paintBladeSoft(sink, x, y, way, bands, n)):
//   - with `bands` 1, or on a sink that names no px, it lays the game's blade, part for part (paintBlade);
//   - else each of the blade's two leaves, the hair first and the core over it, is `bands` of the seam's
//     `tri`, turned to the way, in the leaf's own colour;
//   - the `bands` leaves of one leaf are the leaf's own shape about its middle (the point as far from all
//     three sides): each of their three sides lies along the true side, one after another from nearly half
//     a px outside it to nearly half a px inside, evenly: ONE px across in all;
//   - laid one over another, the leaves come to the leaf's own strength, in even shares from the outermost;
//   - it gives back what the game's blade gives (the core's foot and point), and a way that is no number
//     lays nothing.
// No picture is read. The test's own numbers, none of them the game's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { FACING, bladeFoot, paintBlade, type Blade } from '../../../src/world/marks/facing';
import { paintBladeSoft } from '../../../src/world/marks/dev/blade-soft';
import { READ_LIMIT_MS } from './limits';
import { recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const N: Blade = { longL: 0.5, wideL: 0.2, nearL: 0.45, gapL: 0.1, upL: 0.5, halfWideL: 0.7, halfHighL: 0.8, core: 0x123456, strength: 0.6, hairL: 0.02, hair: 0xabcdef, hairStrength: 0.5 };
const AT = { x: 3.25, y: -1.5 };
const PX = 1 / 96;
const WAYS = [0, -Math.PI / 2, -Math.PI * 0.75, Math.PI * 0.8, 1.234];
const BANDS = [2, 3, 4, 7];
const EPS = 1e-9;

function laid(way: number, bands: number, px: number | null = PX): { parts: Part[]; got: { near: number; far: number } } {
  const { sink, parts } = recorder();
  const got = paintBladeSoft(px === null ? sink : ({ ...sink, pixelL: px } as WorldSink), AT.x, AT.y, way, bands, N);
  return { parts, got };
}

/** A leaf's three corners on the ground: its two foot corners, then its point. */
function corners(p: Part): { x: number; y: number }[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return [[-0.5, -0.5], [-0.5, 0.5], [0.5, 0]].map(([u, v]) => ({ x: p.x + u * p.sx * c - v * p.sy * s, y: p.y + u * p.sx * s + v * p.sy * c }));
}

/** How far a place lies from the line through two others. */
function fromLine(q: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.abs((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x)) / Math.hypot(b.x - a.x, b.y - a.y);
}

describe('the soft edge of the facing blade, the dev painter of a sheet', () => {
  it('with one band, or on a sink that names no px, lays the game\'s blade part for part', () => {
    for (const way of WAYS) {
      const want = recorder();
      const back = paintBlade(want.sink, AT.x, AT.y, way, N);
      for (const got of [laid(way, 1), laid(way, 4, null), laid(way, 4, 0)]) {
        expect(got.parts).toEqual(want.parts);
        expect(got.got).toEqual(back);
      }
    }
  });

  it('lays each of the two leaves as so many leaves of the seam, the hair first, turned to the way', () => {
    for (const way of WAYS) for (const bands of BANDS) {
      const { parts, got } = laid(way, bands);
      expect(parts.length).toBe(bands * 2);
      parts.forEach((p, i) => {
        expect(p.shape).toBe('tri');
        expect(p.rot).toBe(way);
        expect(p.colour).toBe(i < bands ? N.hair : N.core);
      });
      const near = bladeFoot(way, N);
      expect(got.near).toBeCloseTo(near, 12);
      expect(got.far).toBeCloseTo(near + N.longL, 12);
    }
  });

  it('sets the three sides of the leaves evenly across one px about the true side, the outermost first', () => {
    for (const way of WAYS) for (const bands of BANDS) {
      const { parts } = laid(way, bands);
      const whole = recorder();
      paintBlade(whole.sink, AT.x, AT.y, way, N);
      for (const [leafAt, truth] of [[0, whole.parts[0]], [bands, whole.parts[1]]] as const) {
        const t = corners(truth);
        // The true leaf's middle: as far from its foot as from its slanting sides.
        const inner = (truth.sx * truth.sy) / (truth.sy + 2 * Math.hypot(truth.sx, truth.sy / 2));
        const c = Math.cos(way);
        const s = Math.sin(way);
        const mid = { x: truth.x + (inner - truth.sx / 2) * c, y: truth.y + (inner - truth.sx / 2) * s };
        expect(fromLine(mid, t[0], t[1])).toBeCloseTo(inner, 9);
        expect(fromLine(mid, t[0], t[2])).toBeCloseTo(inner, 9);
        for (let k = 0; k < bands; k++) {
          const p = parts[leafAt + k];
          // The same shape: the same share of breadth to length.
          expect(p.sy / p.sx).toBeCloseTo(truth.sy / truth.sx, 9);
          const q = corners(p);
          const out = PX * (0.5 - (k + 0.5) / bands);
          expect(Math.abs(out)).toBeLessThan(PX / 2);
          for (const [a, b] of [[q[0], q[1]], [q[0], q[2]], [q[1], q[2]]]) expect(fromLine(mid, a, b) - inner).toBeCloseTo(out, 9);
        }
      }
    }
  });

  it('brings the leaves, one over another, to the leaf\'s own strength in even shares', () => {
    for (const bands of BANDS) {
      const { parts } = laid(WAYS[2], bands);
      for (const [leafAt, strength] of [[0, N.hairStrength], [bands, N.strength]] as const) {
        let through = 1;
        for (let k = 0; k < bands; k++) {
          const a = parts[leafAt + k].alpha;
          expect(a).toBeGreaterThan(0);
          expect(a).toBeLessThanOrEqual(1);
          through *= 1 - a;
          expect(1 - through).toBeCloseTo((strength * (k + 1)) / bands, 12);
        }
        expect(Math.abs(1 - through - strength)).toBeLessThan(EPS);
      }
    }
  });

  it('keeps the hair about the core as the game\'s blade does, and lays nothing for a way that is no number', () => {
    const { parts } = laid(WAYS[0], 4);
    // The middle pair of each four stands either side of the true side: their mean is the game's own leaf.
    const want = recorder();
    paintBlade(want.sink, AT.x, AT.y, WAYS[0], N);
    for (const [leafAt, truth] of [[0, want.parts[0]], [4, want.parts[1]]] as const) {
      expect((parts[leafAt + 1].sx + parts[leafAt + 2].sx) / 2).toBeCloseTo(truth.sx, 9);
      expect((parts[leafAt + 1].x + parts[leafAt + 2].x) / 2).toBeCloseTo(truth.x, 9);
    }
    expect(want.parts[0].sx).toBeCloseTo(N.longL + N.hairL * FACING.hairLong, 12);
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY]) {
      const none = laid(bad, 4);
      expect(none.parts).toEqual([]);
      expect(none.got).toEqual({ near: 0, far: 0 });
    }
  });
});
