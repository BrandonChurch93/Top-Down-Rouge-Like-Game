// THE FACING BLADE'S SOFT EDGE (the lead's ruling of Dec 6, 2026, 12:32 AM MT, on MARKS 40, the sheet of the
// blade's stepped slanting sides: "at 100 percent the built blades slanting sides show their steps ...; the 2
// tones still step; the 4 tones read as a clean edge and the blade is no softer for it. RULED: your pick, 4
// tones, wired red first in the games own painter (no value of the data moves, the renderer, the scene and
// the contract unmoved, as you say), with a test that holds the leaves and their strengths").
//
// WHY THE SIDES STEP (READ: src/core/renderer.ts, `antialias: false`, `resolution: 1`): a shape laid by code
// fills a px wholly or not at all, so a slanting side is a stair of whole px.
//
// THE LAW ASKED (src/world/marks/facing.ts):
//   FACING.tones   the look's own: 4, the tones a side passes through.
//   paintBlade(sink, x, y, way, n)   on a sink that names its px (`pixelL` over 0):
//     - each of the blade's two leaves, the hair first and the core over it, is `tones` of the seam's `tri`
//       turned to the way, in the leaf's own colour, and nothing else is laid;
//     - the leaves of one leaf are the leaf's own shape about its middle (the point as far from all three
//       sides): each of their three sides lies along the true side, one after another from nearly half a px
//       outside it to nearly half a px inside, evenly: ONE px across in all, the outermost first;
//     - laid one over another, they come to the leaf's own strength, in even shares from the outermost;
//     - it gives back what it gave (the core's true foot and point), reads neither the clock nor the call
//       before, and lays nothing for a way that is no number.
//   On a sink that names no px (absent, 0, or no number), and where the px is so large that the innermost
//   leaf would be no shape (a blade thinner than the px), it lays the two parts as before (facing-blade.test.ts).
//   facing(it, sink)   the scene's item on a sink with a px: the same, with the data's numbers.
//
// Written BEFORE the painter's change (red first). No picture is read. The test's own numbers, none of the game's.
// THE RED, Dec 6, 2026, 12:33 AM MT, on MARKS 37 (e2cf0d99), before the painter's change: 7 of the 10 red (no
// FACING.tones; two parts where so many leaves are asked); the 3 green are what the built blade holds already
// (no px: two parts; the clock and the call before; a way that is no number).
import { describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { FACING, bladeFoot, bladeNumbers, facing, paintBlade, type Blade } from '../../../src/world/marks/facing';
import { READ_LIMIT_MS } from './limits';
import { item, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const N: Blade = { longL: 0.5, wideL: 0.2, nearL: 0.45, gapL: 0.1, upL: 0.5, halfWideL: 0.7, halfHighL: 0.8, core: 0x123456, strength: 0.6, hairL: 0.02, hair: 0xabcdef, hairStrength: 0.5 };
const AT = { x: 3.25, y: -1.5 };
// Px of the test's own: a computer's, a phone's, and a coarse one still well inside the blade.
const PXS = [1 / 80, 1 / 128.6, 1 / 40];
const WAYS = [0, -Math.PI / 2, -Math.PI * 0.75, Math.PI * 0.8, 1.234];
const TONES: number = (FACING as { tones?: number }).tones ?? Number.NaN;

function withPx(px: number | undefined, now = 0): { sink: WorldSink; parts: Part[] } {
  const r = recorder(0, now);
  return { sink: px === undefined ? r.sink : ({ ...r.sink, pixelL: px } as WorldSink), parts: r.parts };
}

function laid(way: number, px: number | undefined, n: Blade = N): { parts: Part[]; got: { near: number; far: number } } {
  const { sink, parts } = withPx(px);
  return { parts, got: paintBlade(sink, AT.x, AT.y, way, n) };
}

/** The two parts of a sink with no px: the true hair and the true core. */
function truth(way: number, n: Blade = N): Part[] {
  return laid(way, undefined, n).parts;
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

/** How far a leaf's middle lies from each of its sides. */
function innerOf(p: Part): number {
  return (p.sx * p.sy) / (p.sy + 2 * Math.hypot(p.sx, p.sy / 2));
}

describe('the facing blade\'s soft edge: so many leaves to a leaf', () => {
  it('names 4 tones as the look\'s own', () => {
    expect(TONES).toBe(4);
  });

  it('lays each of the two leaves as so many of the seam\'s tri, the hair first, turned to the way, and nothing else', () => {
    for (const px of PXS) for (const way of WAYS) {
      const { parts, got } = laid(way, px);
      expect(parts.length).toBe(TONES * 2);
      parts.forEach((p, i) => {
        expect(p.shape).toBe('tri');
        expect(p.rot).toBe(way);
        expect(p.colour).toBe(i < TONES ? N.hair : N.core);
      });
      const near = bladeFoot(way, N);
      expect(got.near).toBeCloseTo(near, 12);
      expect(got.far).toBeCloseTo(near + N.longL, 12);
    }
  });

  it('sets the three sides of the leaves evenly across one px about the true side, the outermost first', () => {
    for (const px of PXS) for (const way of WAYS) {
      const { parts } = laid(way, px);
      expect(parts.length).toBe(TONES * 2);
      const whole = truth(way);
      for (const [leafAt, t] of [[0, whole[0]], [TONES, whole[1]]] as const) {
        const inner = innerOf(t);
        const mid = { x: t.x + (inner - t.sx / 2) * Math.cos(way), y: t.y + (inner - t.sx / 2) * Math.sin(way) };
        const tc = corners(t);
        // The middle is the true leaf's: as far from its foot as from its slanting sides.
        expect(fromLine(mid, tc[0], tc[1])).toBeCloseTo(inner, 9);
        expect(fromLine(mid, tc[0], tc[2])).toBeCloseTo(inner, 9);
        let last = Number.POSITIVE_INFINITY;
        for (let k = 0; k < TONES; k++) {
          const p = parts[leafAt + k];
          // The same shape: the same share of breadth to length.
          expect(p.sy / p.sx).toBeCloseTo(t.sy / t.sx, 9);
          const out = px * (0.5 - (k + 0.5) / TONES);
          expect(Math.abs(out)).toBeLessThan(px / 2);
          expect(out).toBeLessThan(last);
          last = out;
          const q = corners(p);
          for (const [a, b] of [[q[0], q[1]], [q[0], q[2]], [q[1], q[2]]]) expect(fromLine(mid, a, b) - inner).toBeCloseTo(out, 9);
        }
      }
    }
  });

  it('brings the leaves, one over another, to the leaf\'s own strength in even shares', () => {
    for (const px of PXS) for (const way of WAYS) {
      const { parts } = laid(way, px);
      expect(parts.length).toBe(TONES * 2);
      for (const [leafAt, strength] of [[0, N.hairStrength], [TONES, N.strength]] as const) {
        let through = 1;
        for (let k = 0; k < TONES; k++) {
          const a = parts[leafAt + k].alpha;
          expect(a).toBeGreaterThan(0);
          expect(a).toBeLessThanOrEqual(1);
          through *= 1 - a;
          expect(1 - through).toBeCloseTo((strength * (k + 1)) / TONES, 12);
        }
      }
    }
  });

  it('comes to a leaf\'s whole strength of 1 without a strength that is no number', () => {
    const full: Blade = { ...N, strength: 1, hairStrength: 1 };
    const { parts } = laid(WAYS[2], PXS[0], full);
    expect(parts.length).toBe(TONES * 2);
    for (const leafAt of [0, TONES]) {
      let through = 1;
      for (let k = 0; k < TONES; k++) {
        const a = parts[leafAt + k].alpha;
        expect(Number.isFinite(a)).toBe(true);
        expect(a).toBeGreaterThan(0);
        expect(a).toBeLessThanOrEqual(1);
        through *= 1 - a;
      }
      expect(through).toBeCloseTo(0, 12);
    }
  });
});

describe('the facing blade\'s soft edge: where it is not laid, and what it does not read', () => {
  it('lays the two parts as before on a sink that names no px, or a px that is no length', () => {
    for (const way of WAYS) {
      const want = truth(way);
      expect(want.length).toBe(2);
      for (const px of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) expect(laid(way, px).parts).toEqual(want);
    }
  });

  it('lays the two parts as before where the px is larger than the blade is thin', () => {
    const want = truth(WAYS[1]);
    // The core's middle lies this far from its sides: at a px of twice that and more, an inner leaf is no shape.
    const inner = innerOf(want[1]);
    for (const px of [inner * 2.7, inner * 8, 5]) expect(laid(WAYS[1], px).parts).toEqual(want);
    // And just inside, it is the soft blade whole: every leaf a shape.
    const soft = laid(WAYS[1], inner * 1.9).parts;
    expect(soft.length).toBe(TONES * 2);
    for (const p of soft) {
      expect(p.sx).toBeGreaterThan(0);
      expect(p.sy).toBeGreaterThan(0);
    }
  });

  it('is the same at every time of the clock and keeps nothing of the call before', () => {
    const a = withPx(PXS[0], 0);
    const b = withPx(PXS[0], 12345);
    paintBlade(a.sink, AT.x, AT.y, WAYS[2], N);
    paintBlade(b.sink, AT.x, AT.y, WAYS[4], N);
    b.parts.length = 0;
    paintBlade(b.sink, AT.x, AT.y, WAYS[2], N);
    expect(b.parts).toEqual(a.parts);
  });

  it('lays nothing and does not throw where the way is no number', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY]) {
      const none = laid(bad, PXS[0]);
      expect(none.parts).toEqual([]);
      expect(none.got).toEqual({ near: 0, far: 0 });
    }
  });

  it('paints the scene\'s item on a sink with a px as the blade with the data\'s numbers, and nothing for its pale line', () => {
    const it0 = item('warning', { look: FACING.look, form: '', x: AT.x, y: AT.y, angle: WAYS[2], size: 0.36 });
    const got = withPx(PXS[1]);
    facing(it0, got.sink);
    const want = withPx(PXS[1]);
    paintBlade(want.sink, AT.x, AT.y, WAYS[2], bladeNumbers());
    expect(got.parts.length).toBe(TONES * 2);
    expect(got.parts).toEqual(want.parts);
    const line = withPx(PXS[1]);
    facing({ ...it0, line: true }, line.sink);
    expect(line.parts).toEqual([]);
  });
});
