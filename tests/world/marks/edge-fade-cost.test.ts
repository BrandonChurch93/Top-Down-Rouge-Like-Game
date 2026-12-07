// THE COST OF THE FADE AT A CUT END, IN PARTS (the lead's order of Dec 7, 2026, 3:12 AM MT: "Say the cost in
// parts at each cut and in a crowd"; his rule of Dec 5, 2026, 2:20 AM MT: "a figure of a builders own probe
// is STATED until a test holds it"). A part is one shape handed to the sink (WorldSink.add). The lines of
// the edges' listing are laid less a list of boxes (src/world/marks/paint.ts, edgesLess): with no step the
// cut ends square at a box, as before the fade; with the steps of EDGE_FADE each end fades.
// SINCE THE CURE of Dec 7, 2026 (the lead's ruling of 5:20 AM MT: "THE CURE IS THE FADING BOX ... one part an
// end in place of the three steps"; src/world/marks/edge-fade.ts) a fade is the scene's shape `fade` along
// the line and the lines are laid once: the faded cut is FEWER parts than the square one. A mark whose line
// holds a shape that is no piece of a line (the kite of a closing wedge: here the ring with its gap) keeps
// the steps of before (box-fade.ts) and their ceilings.
//
// HELD HERE, of every shape a mark has:
//   - no box: the whole lines, the same parts whatever the steps;
//   - boxes that lie farther from every line than the fade's length: not one part more than the whole lines;
//   - one body across the outline, six, six with their health marks, twelve: no more parts than the
//     ceilings named below, square and faded, and the parts of a fade are counted with them; where the
//     square cut takes something of the lines the faded one lays a fade, and, laid by the fading box, no
//     more parts than the square one.
// The ceilings are this test's own, set over what it counted on the day (the report, MARKS 107 for the
// square cut and the steps, MARKS 111 for the fading box): a cut that grows past one is a red to look at,
// not a law of the game. The sizes and places are the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { cardOf, paintNumbers } from '../../../src/world/marks/index';
import { ACCENT_TICKS, EDGE_FADE } from '../../../src/world/marks/numbers';
import { edgesLess } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L; the tick a strike went live and a moment well after it; half
// the breadth and the height of a body's box and of a health mark's, and how far over its body's middle a
// health mark lies (L); where the first body of a ring of them stands, in radians.
const POINT_L = 1 / 80;
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const BODY = { halfWide: 0.25, halfHigh: 0.35 } as const;
const BAR = { halfWide: 0.3, halfHigh: 0.04, over: 0.5 } as const;
const FIRST = 0.3;
// The most parts one mark's two lines may be, by how many bodies stand across its outline: with the cut
// square at each box, with the fade laid by the fading box, and with the fade in the steps of before (a
// closing wedge).
const MOST = {
  one: { square: 80, faded: 40, steps: 320 },
  six: { square: 300, faded: 100, steps: 1400 },
  sixBars: { square: 430, faded: 110, steps: 1700 },
  twelve: { square: 560, faded: 140, steps: 2300 },
} as const;
// The shape whose line holds a kite: it keeps the steps.
const CLOSING = 'a ring with its gap';

const N = paintNumbers();
const AT = { x: 10.3, y: 8.1 } as const;
const LIVE: Partial<WorldItem> = { form: 'live', t: 1, liveAt: LIVE_AT };
const SHAPES: Record<string, WorldItem> = {
  'a ring': item('hazard', { look: 'ring.Heavy', ...AT, size: 1.5, size2: 0.6, ...LIVE }),
  'a ring with its gap': item('hazard', { look: 'sector.Heavy', ...AT, size: 1.5, size2: 0.6, angle: 2.2, arc: 2.75, ...LIVE }),
  'a disk': item('hazard', { look: 'circle.Hit', ...AT, size: 0.9, ...LIVE }),
  'a wide disk': item('hazard', { look: 'circle.Hit', ...AT, size: 3, ...LIVE }),
  'a cone': item('hazard', { look: 'sector.Hit', ...AT, size: 1.5, angle: 0.5, arc: 0.6, ...LIVE }),
  'a lane with square ends': item('hazard', { look: 'capsule.Heavy', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3, ...LIVE }),
  'a lane with round ends': { ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3, ...LIVE }), mark: 'boltLine' } as WorldItem,
};

/** The parts of a mark's two lines less these boxes, the fade in so many steps. */
function lay(mark: WorldItem, boxes: readonly LaidBox[], steps: number): Part[] {
  const got = recorder(POINT_L, LATER);
  (got.sink as { flashing?: string }).flashing = 'on';
  edgesLess({ ...mark, line: true, edges: true } as WorldItem, got.sink as WorldSink, boxes, steps);
  return got.parts;
}

const about = (x: number, y: number, halfWide: number, halfHigh: number): LaidBox => ({ x0: x - halfWide, y0: y - halfHigh, x1: x + halfWide, y1: y + halfHigh });
/** `n` boxes about places on the circle of the radius `r` about a mark's middle, evenly round it. */
function ring(mark: WorldItem, n: number, r: number, halfWide: number, halfHigh: number, up = 0): LaidBox[] {
  const card = cardOf(mark);
  return Array.from({ length: n }, (_, i) => {
    const a = FIRST + (i / n) * Math.PI * 2;
    return about(card.x + Math.cos(a) * r, card.y + Math.sin(a) * r - up, halfWide, halfHigh);
  });
}
/** The radius of a mark's outline: its card grown by the outset. */
const outline = (mark: WorldItem): number => cardOf(mark).r + N.outsetL;
/** The parts of a fade: the scene's fading box, and every flat part under full strength. */
const faint = (parts: readonly Part[]): number => parts.filter((p) => p.shape === 'fade' || p.alpha < 1).length;

describe('the cost of the fade at a cut end, in parts (edgesLess; numbers.ts, EDGE_FADE)', () => {
  for (const [name, mark] of Object.entries(SHAPES)) {
    it(`${name}: no box, the whole lines whatever the steps; boxes far from every line, not one part more`, () => {
      const whole = lay(mark, [], EDGE_FADE.steps);
      expect(whole.length).toBeGreaterThan(0);
      expect(lay(mark, [], 0)).toEqual(whole);
      expect(faint(whole)).toBe(0);
      // Past the outline by more than the fade's length and the lines' breadth: nothing is cut, nothing fades.
      const far = ring(mark, 24, outline(mark) + cardOf(mark).r + 4, BODY.halfWide, BODY.halfHigh);
      expect(lay(mark, far, EDGE_FADE.steps)).toEqual(whole);
    });

    it(`${name}: one body across the outline, six, six with their health marks, twelve: under the ceilings, square and faded`, () => {
      const r = outline(mark);
      const bodies = (n: number): LaidBox[] => ring(mark, n, r, BODY.halfWide, BODY.halfHigh);
      const crowds: [keyof typeof MOST, LaidBox[]][] = [
        ['one', bodies(1)],
        ['six', bodies(6)],
        ['sixBars', [...bodies(6), ...ring(mark, 6, r, BAR.halfWide, BAR.halfHigh, BAR.over)]],
        ['twelve', bodies(12)],
      ];
      const whole = lay(mark, [], 0);
      let fadedSome = 0;
      for (const [word, boxes] of crowds) {
        const square = lay(mark, boxes, 0);
        const faded = lay(mark, boxes, EDGE_FADE.steps);
        // The square cut lays nothing of a fade. Where it takes something of the lines, the faded cut lays
        // a fade, and the whole of it is counted; boxes that take nothing leave the lines as they are.
        expect(faint(square), word).toBe(0);
        expect(square.length, word).toBeLessThanOrEqual(MOST[word].square);
        if (square.length === whole.length) continue;
        fadedSome++;
        expect(faint(faded), word).toBeGreaterThan(0);
        if (name === CLOSING) {
          expect(faded.some((p) => p.shape === 'fade'), word).toBe(false);
          expect(faded.length, word).toBeLessThanOrEqual(MOST[word].steps);
          continue;
        }
        expect(faded.some((p) => p.shape === 'fade'), word).toBe(true);
        expect(faded.length, word).toBeLessThanOrEqual(MOST[word].faded);
        expect(faded.length, word).toBeLessThanOrEqual(square.length);
      }
      expect(fadedSome, 'crowds that take something of the lines').toBeGreaterThan(0);
    });
  }
});
