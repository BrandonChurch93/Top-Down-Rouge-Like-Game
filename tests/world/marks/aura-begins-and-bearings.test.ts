// THE AURAS OF A CUE: WHERE THE RIM BEGINS UNDER A RADIUS TOLD, AND THE BEARINGS OF THEIR PIECES (MARKS,
// Dec 12, 2026; the keeper's rows O2686, O2699: the changed copies of src/world/marks/paint.ts, brokenMark,
// the aura's family, l.2024 to l.2065, that stood every test reaching them). tests/world/marks/aura-words.test.ts
// reads the auras on one circle of 3 L, and "clear of the radius its item tells" for two radii on it; HERE
// the file's own words are asked where that does not ask them:
//   "the rim begins that and the line's breadth out"; "An aura that says which it is begins as far out as its
//     own innermost paint needs to stand clear: a fang's or a ray's point, the middle of a straight dash's
//     inner edge" (paint.ts, brokenMark): on a small circle too; and where the radius told says where the rim
//     begins, the innermost paint begins ON that radius, and a ray and a fang are whole from the first step;
//   numbers.ts, PICK 22: "for a in range(0, 360, 30): s.arc(3, a + 5, a + 22, 19)", twelve segments, one on
//     each twelfth from the cue's first bearing; PICK 86: "in each bare notch between two of them a FANG ...
//     `ofNotch` of the notch broad"; "`rays` separate rays on the bearings of a sun"; "`sides` STRAIGHT
//     dashes, one on the middle of each side of the octagon".
// The circles and the radii told are the test's own; they reach no picture of the game. No picture is read
// and no look is judged (the GUARD).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { AURA, AURA_CHIME, AURA_HOWL, AURA_SUN, BRACKET, CUE, NEUTRAL, paintNumbers } from '../../../src/world/marks/numbers';
import { NEUTRAL_LOOK, warning, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the picture's point (as dark-edge-within.test.ts), the circles' middle, a small circle and
// a roomy one, each with the radius its item tells (L), and the steps of a tell that are read.
const POINT = 1 / 96;
// The cue's whole line at this picture (paint.ts, widths; numbers.ts, CUE).
const WIDE = widths(paintNumbers(), POINT, false).dark * CUE.widthInDarks;
const AT = { x: 1, y: -1 } as const;
const SMALL = { size: 0.7, clear: 0.25 } as const;
const ROOMY = { size: 3, clear: 1.6 } as const;
const STEPS = 10;
const SAME = 1e-9;
const RAD = Math.PI / 180;
const WORDS = ['aura', 'aura.howl', 'aura.toll', 'aura.sun', 'aura.chime'] as const;
const WHOLE: Partial<WorldItem> = { form: 'live', t: 1, liveAt: 3 };

const of = (word: string, size: number, over: Partial<WorldItem> = {}): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0.4, shape: 'circle', ...AT, size, mark: word, ...over });
const paint = (it0: WorldItem): Part[] => {
  const rec = recorder(POINT, 0);
  warning(it0, rec.sink);
  return rec.parts;
};
const dark = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === NEUTRAL.outer);

type At = readonly [number, number];
/** The corners of a laid part, in the order round it: a triangle's point and the two ends of its base, a box's four. */
function corners(p: Part): At[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const at = (u: number, v: number): At => [p.x + u * p.sx * c - v * p.sy * s, p.y + u * p.sx * s + v * p.sy * c];
  if (p.shape === 'tri') return [at(0.5, 0), at(-0.5, 0.5), at(-0.5, -0.5)];
  if (p.shape === 'box') return [at(0.5, 0.5), at(0.5, -0.5), at(-0.5, -0.5), at(-0.5, 0.5)];
  throw new Error(`the test reads no corners of "${p.shape}"`);
}
const off = ([x, y]: At): number => Math.hypot(x - AT.x, y - AT.y);
/** The nearest a part comes to the circles' middle: asked along each of its sides, its corners and its sides' middles among the places. */
function near(p: Part): number {
  const at = corners(p);
  let least = Infinity;
  for (let i = 0; i < at.length; i++) {
    const [ax, ay] = at[i]!;
    const [bx, by] = at[(i + 1) % at.length]!;
    for (let k = 0; k <= 16; k++) least = Math.min(least, off([ax + ((bx - ax) * k) / 16, ay + ((by - ay) * k) / 16]));
  }
  return least;
}
/** The bearing of a place from the circles' middle, in turns of 0 to 1. */
const bearing = ([x, y]: At): number => ((Math.atan2(y - AT.y, x - AT.x) / (Math.PI * 2)) % 1 + 1) % 1;
/** How far a number stands from the nearest whole number. */
const fromWhole = (v: number): number => Math.abs(v - Math.round(v));
/** Which of `of` places round the circle a number of places names: 0 to `of` less 1. */
const place = (v: number, places: number): number => ((Math.round(v) % places) + places) % places;

describe('the auras of a cue: where the rim begins under a radius told', () => {
  it('on a small circle too every aura stands clear of the radius its item tells, from the first step', () => {
    // The test's own patch: the radius told is so small that a line with that much room would be narrower
    // than the cue's, the rim's own beginning has room for the cue's whole line, and the radius told and the
    // line's breadth lie between where the rim began before and the rim.
    expect(SMALL.clear * BRACKET.mostOfRoom).toBeLessThan(WIDE);
    expect(SMALL.size * AURA.from * BRACKET.mostOfRoom).toBeGreaterThanOrEqual(WIDE);
    expect(SMALL.clear + WIDE).toBeGreaterThan(SMALL.size * AURA.from);
    expect((SMALL.clear + WIDE) / Math.cos(Math.PI / AURA_CHIME.sides)).toBeLessThan(SMALL.size);
    for (const word of WORDS) {
      for (let k = 0; k <= STEPS; k++) {
        // (A sun so small may lay no ray at its first steps: what is laid is asked.)
        for (const p of paint(of(word, SMALL.size, { t: k / STEPS, size2: SMALL.clear }))) expect(near(p), `${word}, step ${k}`).toBeGreaterThan(SMALL.clear - SAME);
      }
      const whole = paint(of(word, SMALL.size, { ...WHOLE, size2: SMALL.clear }));
      expect(whole.length, `${word}: it is laid in the strike`).toBeGreaterThan(0);
      for (const p of whole) expect(near(p), `${word} in the strike`).toBeGreaterThan(SMALL.clear - SAME);
    }
  });

  it('where the radius told says where the rim begins and the circle has the room, the innermost paint begins ON that radius', () => {
    // The test's own patch: the radius told and the line's breadth lie past where the rim began before, and
    // each aura's own need lies inside the rim.
    expect(ROOMY.clear + WIDE).toBeGreaterThan(ROOMY.size * AURA.from);
    expect(ROOMY.clear / (1 - AURA_SUN.long)).toBeLessThan(ROOMY.size);
    expect((ROOMY.clear + WIDE) / Math.cos(Math.PI / AURA_CHIME.sides)).toBeLessThan(ROOMY.size);
    for (const word of WORDS) {
      const parts = paint(of(word, ROOMY.size, { t: 0, size2: ROOMY.clear }));
      expect(parts.length, word).toBeGreaterThan(0);
      expect(Math.min(...parts.map(near)), word).toBeCloseTo(ROOMY.clear, 6);
    }
  });

  it('aura.sun under such a radius: every ray is its whole share of the rim\'s radius long from the first step, long and short by turns', () => {
    for (const t of [0, 0.5, 1]) {
      const d = dark(paint(of('aura.sun', ROOMY.size, { t, size2: ROOMY.clear })));
      expect(d.length, `step ${t}`).toBe(AURA_SUN.rays * 2);
      for (let i = 0; i < d.length; i += 2) {
        // A ray is two triangles base to base: the one that points out, the one that points back.
        const out = corners(d[i]!)[0]!;
        const back = corners(d[i + 1]!)[0]!;
        expect((off(out) - off(back)) / off(out), `step ${t}, ray ${i / 2}`).toBeCloseTo((i / 2) % 2 === 0 ? AURA_SUN.long : AURA_SUN.short, 6);
      }
    }
  });
});

describe('the auras of a cue: the bearings of their pieces', () => {
  it('aura.sun: a ray on each of the sun\'s bearings, each once', () => {
    const d = dark(paint(of('aura.sun', ROOMY.size, WHOLE)));
    expect(d.length).toBe(AURA_SUN.rays * 2);
    const seen = new Set<number>();
    for (let i = 0; i < d.length; i += 2) {
      const at = bearing(corners(d[i]!)[0]!) * AURA_SUN.rays;
      expect(fromWhole(at), `ray ${i / 2}`).toBeLessThan(1e-6);
      seen.add(place(at, AURA_SUN.rays));
    }
    expect(seen.size).toBe(AURA_SUN.rays);
  });

  it('aura.chime: a dash on each of the octagon\'s sides, each once', () => {
    const d = dark(paint(of('aura.chime', ROOMY.size, WHOLE)));
    expect(d.length).toBe(AURA_CHIME.sides);
    const seen = new Set<number>();
    d.forEach((p, i) => {
      const at = bearing([p.x, p.y]) * AURA_CHIME.sides;
      expect(fromWhole(at), `side ${i}`).toBeLessThan(1e-6);
      seen.add(place(at, AURA_CHIME.sides));
    });
    expect(seen.size).toBe(AURA_CHIME.sides);
  });

  it('the aura\'s segments (the plain aura\'s, the howl\'s, the toll\'s): twelve, one on each twelfth from the cue\'s first bearing', () => {
    const twelfth = 360 / AURA.segments;
    for (const word of ['aura', 'aura.howl', 'aura.toll']) {
      const boxes = dark(paint(of(word, ROOMY.size, WHOLE))).filter((p) => p.shape === 'box');
      // A segment is so many straight pieces, laid one segment after another.
      const each = boxes.length / AURA.segments;
      expect(each, word).toBeGreaterThan(0);
      expect(Number.isInteger(each), word).toBe(true);
      const seen = new Set<number>();
      for (let s = 0; s < AURA.segments; s++) {
        // The segment's middle bearing: its pieces lie alike on both sides of it.
        let sx = 0;
        let sy = 0;
        for (const p of boxes.slice(s * each, (s + 1) * each)) {
          sx += p.x - AT.x;
          sy += p.y - AT.y;
        }
        const at = (bearing([AT.x + sx, AT.y + sy]) * 360 - (AURA.firstDeg + AURA.segmentDeg / 2)) / twelfth;
        expect(fromWhole(at), `${word}, segment ${s}`).toBeLessThan(1e-6);
        seen.add(place(at, AURA.segments));
      }
      expect(seen.size, word).toBe(AURA.segments);
    }
  });

  it('aura.howl: a fang on the middle of each of the twelve notches, each once, `ofNotch` of its notch broad, its whole share long from the first step under a radius told', () => {
    const twelfth = 360 / AURA.segments;
    const notch = twelfth - AURA.segmentDeg;
    for (const over of [WHOLE, { t: 0, size2: ROOMY.clear }, { t: 0.5, size2: ROOMY.clear }] as readonly Partial<WorldItem>[]) {
      const say = JSON.stringify(over);
      const fangs = dark(paint(of('aura.howl', ROOMY.size, over))).filter((p) => p.shape === 'tri');
      expect(fangs.length, say).toBe(AURA.segments);
      const seen = new Set<number>();
      for (const f of fangs) {
        const [tip, a, b] = corners(f) as [At, At, At];
        // The two ends of its base on one radius, the rim's; its point toward the middle by `fang` of that radius.
        expect(off(b), say).toBeCloseTo(off(a), 9);
        expect(off(tip) / off(a), say).toBeCloseTo(1 - AURA_HOWL.fang, 6);
        // Its base `ofNotch` of its notch broad (the notch's length along the rim).
        expect(Math.hypot(a[0] - b[0], a[1] - b[1]) / off(a), say).toBeCloseTo(notch * RAD * AURA_HOWL.ofNotch, 9);
        const at = (bearing(tip) * 360 - (AURA.firstDeg + AURA.segmentDeg + notch / 2)) / twelfth;
        expect(fromWhole(at), say).toBeLessThan(1e-6);
        seen.add(place(at, AURA.segments));
      }
      expect(seen.size, say).toBe(AURA.segments);
    }
  });
});
