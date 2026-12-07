// THE STRAIGHT BITS OF A LINE ARE LAID OVER THEIR NEIGHBOURS (the row I named in MARKS 88: "the lap of a
// line's pieces at each meeting"; the lead's YES of Dec 6, 2026, 8:42 PM MT).
//
// THE FAULT (STATED from the drawn stills of the dev lay `closing`, dev/closing-still.mjs, counted by hand:
// three single pixels of bare floor in twelve stills, each within five pixels of the place where the two
// corners' rounds meet on the middle way): the line of a closing wedge with an open hole is laid there in
// straight bits, triangles (shapes.ts, closedLine and the kite), side by side with the rounds and with one
// another. The scene draws every piece as corners joined by straight sides (src/scenes/level/shapes.ts), and
// a corner of one bit lies on the middle of its neighbour's side: the two sides are one line by the sum, not
// corner for corner on the card. STATED, not measured on a card: a card keeps corners to a share of a pixel,
// so the two can part by less than that share, and a pixel whose middle lies between them is left bare.
//
// THE CURE'S WAY is the cut's own (hole.ts, `lapped`; numbers.ts STRIP.lap, PICK 27): a straight bit is laid
// out over its neighbours by a share of a screen pixel. A line's pieces may lie over one another: they are
// one colour at full strength.
//
// THE LAW, with a lap handed: every place on a side of a straight bit as it is laid with NO lap, where that
// side lies inside the line (farther than the lap from the line's own outline), lies in ONE piece of the
// line as laid with the lap, at least a quarter of the lap from that piece's own sides.
// No card of the game is such a band (fill-join.test.ts, its header): the cases are closing-hole.test.ts's.
import { describe, expect, it, vi } from 'vitest';
import { stroke, type Card, type Lay } from '../../../src/world/marks/index';
import { paintNumbers, STRIP } from '../../../src/world/marks/numbers';
import { darkWide, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { inPart, recorder, sidesOf, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the size of a screen pixel in L on the computer's window. */
const POINT_L = 1 / 32;
const n = paintNumbers();
const w = widths(n, POINT_L, true);
const g = n.outsetL;
/** The lap of a straight bit, and the most a sharp corner moves, as the cut's (paint.ts, lapOf). */
const LAP = POINT_L * STRIP.lap;
/** The test's own: how far from a piece's sides a place must lie in it, and how many places of a side are asked. */
const DEEP = LAP / 4;
const PLACES = 9;
/** The test's own: a share of the way from a corner to its bit's place. */
const HAIR = 1e-6;

type Wedge = Extract<Card, { kind: 'wedge' }>;
// The test's own bands (closing-hole.test.ts): each wider than a half turn, the hole a share of the growth.
const BANDS: Record<string, Wedge> = {
  'a band whose hole ends before the foot of the grown apex': { kind: 'wedge', x: 0, y: 0, r: 4, half: 2.6, dir: 0.7, hole: g * 1.5 },
  'a band whose hole ends beyond the foot of the grown apex': { kind: 'wedge', x: 1.5, y: -0.8, r: 4, half: 2.6, dir: -1.9, hole: g * 1.8 },
  'a band with a narrow safe wedge': { kind: 'wedge', x: -2, y: 0.4, r: 5, half: Math.PI - 0.2, dir: 2.4, hole: g * 2.6 },
  'a band with a broad safe wedge': { kind: 'wedge', x: 0.3, y: 1.2, r: 3, half: (Math.PI * 2) / 3, dir: 0.1, hole: g * 1.1 },
};
const LINES: [string, number, number][] = [['the dark line', g, darkWide(w)], ['the pale line', g - w.dark, w.pale]];

// The red's own way to hand the lap: the cure gives `stroke` its fifth and sixth word, and this is then `stroke`.
const lapping = stroke as unknown as (lay: Lay, card: Card, g: number, w: number, lap: number, most: number) => void;

/** The line's parts: with no lap named, as `stroke` lays it with four words; else with the lap and the most handed. */
function lined(card: Card, by: number, wide: number, lap?: number): Part[] {
  const { sink, parts } = recorder();
  const lay: Lay = (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1);
  if (lap === undefined) stroke(lay, card, by, wide);
  else lapping(lay, card, by, wide, lap, lap * STRIP.lapMost);
  return parts;
}

const AROUND = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4)] as const);
/** Whether one of the parts holds a place and every place `by` from it. */
function deepIn(parts: readonly Part[], x: number, y: number, by: number): boolean {
  return parts.some((p) => inPart(p, x, y) && AROUND.every(([cx, cy]) => inPart(p, x + cx * by, y + cy * by)));
}
/** Whether a place and every place `by` from it lie in the parts, in whichever. */
function within(parts: readonly Part[], x: number, y: number, by: number): boolean {
  return AROUND.every(([cx, cy]) => parts.some((p) => inPart(p, x + cx * by, y + cy * by)));
}

describe('the straight bits of a line are laid over their neighbours', () => {
  for (const [name, card] of Object.entries(BANDS)) {
    for (const [line, by, wide] of LINES) {
      it(`${name}, ${line}: every side of a straight bit inside the line lies deep in one piece`, () => {
        const plain = lined(card, by, wide);
        const laid = lined(card, by, wide, LAP);
        const bits = plain.filter((p) => p.shape === 'tri');
        // A line with no straight bit (a line so far in that its wedge is built as a band) is laid as it was.
        if (bits.length === 0) {
          expect(laid).toEqual(plain);
          return;
        }
        const bare: string[] = [];
        let asked = 0;
        for (const bit of bits) {
          for (const s of sidesOf(bit).sides) {
            for (let i = 1; i < PLACES; i++) {
              const x = s.ax + ((s.bx - s.ax) * i) / PLACES;
              const y = s.ay + ((s.by - s.ay) * i) / PLACES;
              // Inside the line: the lap away from its own outline, by the line as it is laid with no lap.
              if (!within(plain, x, y, LAP)) continue;
              asked++;
              if (!deepIn(laid, x, y, DEEP)) bare.push(`${x.toFixed(4)}, ${y.toFixed(4)}`);
            }
          }
        }
        expect(asked).toBeGreaterThan(10);
        expect(`${bare.length} of ${asked} places on no piece's inside: ${bare.slice(0, 3).join('; ')}`).toBe(`0 of ${asked} places on no piece's inside: `);
      });

      it(`${name}, ${line}: the lap moves no piece but the straight bits, and no place of the line is lost`, () => {
        const plain = lined(card, by, wide);
        const laid = lined(card, by, wide, LAP);
        expect(laid.length).toBe(plain.length);
        expect(laid.filter((p) => p.shape !== 'tri')).toEqual(plain.filter((p) => p.shape !== 'tri'));
        // Every corner and every middle of a side of a bit as it was lies in the line as it is laid (each
        // asked a hair toward the bit's own place: a corner is on its own side but for the rounding of a sum).
        for (const bit of plain.filter((p) => p.shape === 'tri')) {
          for (const s of sidesOf(bit).sides) {
            for (const [x, y] of [[s.ax, s.ay], [(s.ax + s.bx) / 2, (s.ay + s.by) / 2]] as const) {
              expect(laid.some((p) => inPart(p, x + (bit.x - x) * HAIR, y + (bit.y - y) * HAIR))).toBe(true);
            }
          }
        }
      });
    }
  }

  it('a guard: with a lap of no length handed the line is laid as it was, piece for piece', () => {
    for (const card of Object.values(BANDS)) for (const [, by, wide] of LINES) expect(lined(card, by, wide, 0)).toEqual(lined(card, by, wide));
  });
});
