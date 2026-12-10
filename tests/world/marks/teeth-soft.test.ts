// A LANE'S TEETH WITH A SOFT EDGE (Castellan Vane's V3 Pike Wall; numbers.ts, TEETH). The fault named on the
// teeth's first sheet (MARKS 47, kit/FAULTS.md "visible seam or edge"): at 300 percent the slanting sides of
// every tooth are a stair of whole px (src/core/renderer.ts: a px is filled wholly or not at all). THE CURE is
// the blade's, ruled for it by the lead on Dec 6, 2026, 12:32 AM MT on the sheet of MARKS 40 ("the 4 tones
// read as a clean edge and the blade is no softer for it. RULED: your pick, 4 tones"; facing.ts, `leaf`,
// FACING.tones): my pick to lay a tooth the same way, not ruled for the teeth.
//
// THE LAW, on a sink that names its px (`pixelL` over 0):
//   - each of a tooth's two triangles, the dark first and the pale over it, is FACING.tones of the seam's
//     `tri`, tip up the screen, about ONE inner middle (the tooth's own);
//   - their sides lie one after another across ONE px about the true side, the outermost first, evenly;
//   - the strengths bring the leaves so far to an even share of the whole: the last makes it whole;
//   - the true triangles are the teeth's own: the pale one a whole tooth, the dark one the surround about it;
//   - on a sink that names no px: one `tri` each, as before; a tooth still so low as it comes up that its
//     innermost leaf would be no shape: one `tri` each too;
//   - at no share is a part laid that is no shape.
//
// Written BEFORE the painter (red first). The items carry the word by hand: no builder writes it. No picture
// is read; the lanes' places and sizes are the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FACING } from '../../../src/world/marks/facing';
import { TEETH, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one, px a screen may name. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const UP = -Math.PI / 2;
const PXS = [1 / 80, 1 / 128.6, 1 / 40];
const SHARES = [0, 0.02, 0.2, 0.4, 0.5, 0.6, 0.8, 0.9, 0.98, 1];
const TONES: number = FACING.tones;

interface Lane { x: number; y: number; way: number; len: number; half: number; square: boolean }
const LANES: Record<string, Lane> = {
  row: { x: -3.1, y: 1.2, way: 0, len: 5.2, half: 0.4, square: true },
  back: { x: 2.4, y: -0.6, way: Math.PI, len: 5.2, half: 0.4, square: true },
  aslant: { x: 0.3, y: 0.2, way: 0.9, len: 4.1, half: 0.55, square: false },
};

function row(l: Lane, t: number, word: string | undefined): WorldItem {
  const x2 = l.x + Math.cos(l.way) * l.len;
  const y2 = l.y + Math.sin(l.way) * l.len;
  const square = l.square ? { size2: l.len / 2 + l.half, angle: l.way } : {};
  return item('hazard', { look: 'capsule.Heavy', form: 'tell', t, x: l.x, y: l.y, x2, y2, size: l.half, ...square, ...(word === undefined ? {} : { mark: word }) } as Partial<WorldItem>);
}

function laid(it: WorldItem, px: number | undefined): Part[] {
  const rec = recorder(POINT_L, 0);
  const sink = (px === undefined ? rec.sink : { ...rec.sink, pixelL: px }) as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts;
}

const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');

/** What the word adds to the lane on a sink of this px, in the order laid, and how many parts of the plain lane are lost. */
function added(l: Lane, t: number, px: number | undefined): { parts: Part[]; lost: number } {
  const left = new Map<string, number>();
  for (const p of laid(row(l, t, undefined), px)) left.set(key(p), (left.get(key(p)) ?? 0) + 1);
  const parts = laid(row(l, t, TEETH.word), px).filter((p) => {
    const n = left.get(key(p)) ?? 0;
    if (n > 0) { left.set(key(p), n - 1); return false; }
    return true;
  });
  let lost = 0;
  for (const n of left.values()) lost += n;
  return { parts, lost };
}

const n = paintNumbers();
const count = (l: Lane): number => Math.floor(l.len / (TEETH.stepOf * l.half * 2) + EPS);
const whole = (l: Lane): number => TEETH.highOf * l.half * 2;

/** How far a triangle's inner middle lies from each of its sides. */
const innerOf = (long: number, wide: number): number => (long * wide) / (wide + 2 * Math.hypot(long, wide / 2));
/** The inner middle of a `tri` that points up the screen: above its foot by its inner radius. */
const middleOf = (p: Part): { x: number; y: number } => ({ x: p.x, y: p.y + p.sx / 2 - innerOf(p.sx, p.sy) });

/** The teeth at the tell's end on a px: per tooth its dark leaves and its pale ones, in the order laid. */
function leaves(l: Lane, px: number): { dark: Part[]; pale: Part[] }[] {
  const { parts, lost } = added(l, 1, px);
  expect(lost).toBe(0);
  expect(parts.length).toBe(count(l) * 2 * TONES);
  const out: { dark: Part[]; pale: Part[] }[] = [];
  for (let i = 0; i < parts.length; i += 2 * TONES) out.push({ dark: parts.slice(i, i + TONES), pale: parts.slice(i + TONES, i + 2 * TONES) });
  return out;
}

describe('a lane\'s teeth with a soft edge: the tones are the blade\'s', () => {
  it('the look\'s own number of tones can be built', () => {
    expect(Number.isInteger(TONES)).toBe(true);
    expect(TONES).toBeGreaterThan(1);
  });
});

for (const [name, l] of Object.entries(LANES)) {
  describe(`a lane's teeth with a soft edge, the lane "${name}"`, () => {
    for (const px of PXS) {
      it(`px ${px.toFixed(5)} L: each tooth is ${TONES} dark leaves, then ${TONES} pale ones, the seam's tri, tip up, in the mark's two colours`, () => {
        const teeth = leaves(l, px);
        expect(teeth.length).toBeGreaterThan(2);
        for (const tooth of teeth) {
          for (const p of [...tooth.dark, ...tooth.pale]) {
            expect(p.shape).toBe('tri');
            expect(p.rot).toBeCloseTo(UP, 9);
          }
          for (const p of tooth.dark) expect(p.colour).toBe(n.edge);
          for (const p of tooth.pale) expect(p.colour).toBe(n.palette.bright);
        }
      });

      it(`px ${px.toFixed(5)} L: the leaves stand about one inner middle, their sides evenly across one px about the true side, the outermost first`, () => {
        const surround = widths(n, POINT_L, true, px).surround;
        const truePale = innerOf(whole(l), whole(l) * TEETH.baseOf);
        for (const tooth of leaves(l, px)) {
          const mid = middleOf(tooth.pale[0]!);
          for (const [group, inner] of [[tooth.dark, truePale + surround], [tooth.pale, truePale]] as const) {
            group.forEach((p, k) => {
              const m = middleOf(p);
              expect(Math.hypot(m.x - mid.x, m.y - mid.y)).toBeLessThan(EPS);
              // The k-th leaf's sides: from nearly half a px outside the true side to nearly half a px inside it.
              expect(innerOf(p.sx, p.sy) - inner).toBeCloseTo(px * (0.5 - (k + 0.5) / TONES), 6);
              // The same shape as the true one.
              expect(p.sy / p.sx).toBeCloseTo(TEETH.baseOf, 6);
            });
          }
        }
      });

      it(`px ${px.toFixed(5)} L: the strengths bring the leaves so far to an even share of the whole`, () => {
        for (const tooth of leaves(l, px)) {
          for (const group of [tooth.dark, tooth.pale]) {
            let through = 1;
            group.forEach((p, k) => {
              expect(p.alpha).toBeGreaterThan(0);
              expect(p.alpha).toBeLessThanOrEqual(1 + EPS);
              through *= 1 - p.alpha;
              expect(1 - through).toBeCloseTo((k + 1) / TONES, 6);
            });
          }
        }
      });

      it(`px ${px.toFixed(5)} L: at every share nothing of the plain lane is lost, no part is no shape, and a tooth is ${TONES} leaves a colour or, too low for them, one tri a colour`, () => {
        let soft = 0;
        for (const t of SHARES) {
          const { parts, lost } = added(l, t, px);
          expect(lost, `share ${t}`).toBe(0);
          for (const p of parts) {
            expect(p.shape, `share ${t}`).toBe('tri');
            expect(p.sx, `share ${t}`).toBeGreaterThan(0);
            expect(p.sy, `share ${t}`).toBeGreaterThan(0);
            expect(Number.isFinite(p.x) && Number.isFinite(p.y) && p.alpha > 0, `share ${t}`).toBe(true);
          }
          for (let i = 0; i < parts.length;) {
            const whole1 = Math.abs(parts[i]!.alpha - 1) < EPS;
            const each = whole1 ? 1 : TONES;
            const dark = parts.slice(i, i + each);
            const pale = parts.slice(i + each, i + 2 * each);
            expect(dark.length + pale.length, `share ${t}`).toBe(2 * each);
            for (const p of dark) expect(p.colour, `share ${t}`).toBe(n.edge);
            for (const p of pale) expect(p.colour, `share ${t}`).toBe(n.palette.bright);
            if (whole1) {
              expect(pale[0]!.alpha, `share ${t}`).toBeCloseTo(1, 9);
              // One tri a colour only where the innermost leaf would be no shape.
              expect(innerOf(pale[0]!.sx, pale[0]!.sy) + px * (0.5 - (TONES - 0.5) / TONES), `share ${t}`).toBeLessThanOrEqual(EPS);
            } else soft++;
            i += 2 * each;
          }
        }
        expect(soft).toBeGreaterThan(0);
      });
    }

    it('a sink that names no px: one tri each, whole', () => {
      const { parts, lost } = added(l, 1, undefined);
      expect(lost).toBe(0);
      expect(parts.length).toBe(count(l) * 2);
      parts.forEach((p, i) => {
        expect(p.shape).toBe('tri');
        expect(p.colour).toBe(i % 2 === 0 ? n.edge : n.palette.bright);
        expect(p.alpha).toBeCloseTo(1, 9);
      });
    });
  });
}
