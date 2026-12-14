// QUICK TESTS OF edge-fade.ts FOR WHAT ONLY SLOW TESTS REACHED (MARKS 252, Dec 11, 2026; the sweep with changed
// copies, as hole-many.test.ts is for hole.ts). Each scene is the test's own: a few shapes typed here, no
// mark of the game, and every number asked is worked out here from the file's own words.
//
// THE FILE'S OWN WORDS (src/world/marks/edge-fade.ts):
//   the head, A JOIN: "the line runs through it and it has no length. A box that meets the kite takes the
//   join: nothing of it is laid and the line fades from it both ways. A box that stands near the kite and
//   does not meet it: the join says how far (its `gap`), and the line fades from that way both ways". "Else
//   the join wears ONE strength, the line's at that place: whole, every stroke's own kite as it came; faded,
//   of every stroke its kite BARE of the later strokes". "A stroke narrower than the band reaches further
//   into the join than the band's piece does ...: what it reaches beyond the band's piece is laid with the
//   join, at the join's strength."
//   triMeets: "Whether the inside of a box meets the inside of a triangle: no line parts them (the two sides
//   of the box, the three of the triangle)."
//   triOff: "How far a triangle lies from a box: 0 where they meet or touch".
//   the head: "A run that does not end in nothing ... is a flat box of its lower strength and a `fade` of
//   the rest over it."
//   fadeOn: "One run of a fade: the strength `s0` at its first end and `s1` at its last, even between. Through
//   a sink that cuts so near, flat steps; else one `fade`".
//   hole.ts, cutting: "Whether what is laid through this sink within `reach` of x, y is cut (`cutSink`, and its
//   cutter meets the square about that place)."
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldSink } from '../../../src/contracts/world';
import { fadedLine, recorded, type FadeAsk, type FadeStroke, type Ground, type Laid } from '../../../src/world/marks/edge-fade';
import { edgeEnds, pieceOf } from '../../../src/world/marks/edge-ends';
import { cutSink, lessOf, type CutShape, type Cutter } from '../../../src/world/marks/hole';
import { RING_MADE } from '../../../src/world/marks/numbers';
import { READ_LIMIT_MS } from './limits';
import { kindOf } from './raster';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** What a sink of the test's own was asked to add: shape, x, y, sx, sy, rot, colour, strength, p0, p1. */
type Call = readonly [string, number, number, number, number, number, number, number, number | undefined, number | undefined];
const laying = (band: readonly Laid[], strokes: readonly FadeStroke[], ask: FadeAsk): { ok: boolean; calls: Call[] } => {
  const calls: Call[] = [];
  const sink = { add: (...words: unknown[]) => { calls.push(words as unknown as Call); }, picture: () => undefined } as unknown as WorldSink;
  return { ok: fadedLine(sink, band, strokes, ask), calls };
};

describe('row 1 of the sweep of edge-fade.ts: a join of one triangle between two straight pieces, and a box at it', () => {
  // THE SCENE, in its own frame (u along the line, v across it), turned by TH about X0, Y0:
  // a bar from u = 0 to 9.5, the join (a triangle: its base from (9.5, -1) to (9.5, 1), its point at (11.5, 0)),
  // a bar from u = 11.5 to 21. The bars are 0.2 broad. The fade is 2 long.
  const TH = 0.8;
  const X0 = 3;
  const Y0 = -2;
  const LENGTH = 2;
  const DARK = 0x111111;
  const PALE = 0xeeeeee;
  const at = (u: number, v: number): [number, number] => [X0 + u * Math.cos(TH) - v * Math.sin(TH), Y0 + u * Math.sin(TH) + v * Math.cos(TH)];
  /** The place of a shape laid, in the scene's own frame. */
  const own = (c: Call): [number, number] => [(c[1] - X0) * Math.cos(TH) + (c[2] - Y0) * Math.sin(TH), -(c[1] - X0) * Math.sin(TH) + (c[2] - Y0) * Math.cos(TH)];
  const line = (wide: number, off = 0, into = 0, tri = 2): Laid[] => recorded((lay) => {
    lay('box', ...at((9.5 + into) / 2, off), 9.5 + into, wide, TH);
    lay('tri', ...at(9.5 + tri / 2, 0), tri, tri, TH);
    lay('box', ...at((11.5 - into + 21) / 2, off), 9.5 + into, wide, TH);
  });
  const BAND = line(0.2);
  const ONE: FadeStroke[] = [{ colour: DARK, laid: BAND }];
  const ask = (...boxes: LaidBox[]): FadeAsk => ({ boxes, length: LENGTH, pad: 0, lap: 0, steps: 3 });
  /** A square box of the picture about a place of the scene, `h` to each side. */
  const boxAt = (u: number, v: number, h: number): LaidBox => {
    const [x, y] = at(u, v);
    return { x0: x - h, y0: y - h, x1: x + h, y1: y + h };
  };
  /** The triangle's corners in the picture, and whether a box's bounds meet the triangle's. */
  const CORNERS = [at(9.5, -1), at(9.5, 1), at(11.5, 0)];
  const inBounds = (b: LaidBox): boolean =>
    b.x1 > Math.min(...CORNERS.map((c) => c[0])) && b.x0 < Math.max(...CORNERS.map((c) => c[0])) && b.y1 > Math.min(...CORNERS.map((c) => c[1])) && b.y0 < Math.max(...CORNERS.map((c) => c[1]));
  /** The triangle's three sides: a place on each (in the scene's frame) and the way out of the triangle there, as an angle of the scene. */
  const SIDES = [
    // (the place on the base stands so far beside the bar that a box there is farther than the fade's length from where the bar's own fade ends)
    { name: 'its base', u: 9.5, v: 0.8, out: Math.PI },
    { name: 'its upper side', u: 10.5, v: 0.5, out: Math.atan2(2, 1) },
    { name: 'its lower side', u: 10.5, v: -0.5, out: Math.atan2(-2, 1) },
  ];
  /** A square box `h` to each side whose middle stands `d` out from a side's place: and how far it then lies from the side. */
  const beside = (side: typeof SIDES[number], d: number, h: number): { box: LaidBox; gap: number } => {
    const way = side.out + TH;
    return { box: boxAt(side.u + Math.cos(side.out) * d, side.v + Math.sin(side.out) * d, h), gap: d - h * (Math.abs(Math.cos(way)) + Math.abs(Math.sin(way))) };
  };
  const tris = (calls: Call[]): Call[] => calls.filter((c) => c[0] === 'tri');

  it('no box: the line as it came, number for number', () => {
    const { ok, calls } = laying(BAND, ONE, ask());
    expect(ok).toBe(true);
    expect(calls).toEqual(BAND.map((l) => [l.shape, l.x, l.y, l.sx, l.sy, l.rot, DARK, 1, l.p0, l.p1]));
    // A box farther from the line than the fade is long changes nothing.
    expect(laying(BAND, ONE, ask(boxAt(10.5, 6, 0.5))).calls).toEqual(calls);
  });

  /** The line with its join taken: no triangle, a fade of the whole length from the join each way, and the whole stretches beyond. */
  const taken = (calls: Call[]): void => {
    expect(tris(calls)).toEqual([]);
    const fades = calls.filter((c) => c[0] === 'fade');
    expect(fades).toHaveLength(2);
    // Each a fade's length long, 0.2 broad, its strong end away from the join.
    expect(fades.map((c) => [own(c)[0], own(c)[1], c[3], c[4], c[7]])).toEqual([
      [expect.closeTo(8.5, 9), expect.closeTo(0, 9), expect.closeTo(LENGTH, 9), expect.closeTo(0.2, 12), 1],
      [expect.closeTo(12.5, 9), expect.closeTo(0, 9), expect.closeTo(-LENGTH, 9), expect.closeTo(0.2, 12), 1],
    ]);
    const whole = calls.filter((c) => c[0] === 'box');
    expect(whole.map((c) => [own(c)[0], c[3], c[4], c[7]])).toEqual([
      [expect.closeTo(3.75, 9), expect.closeTo(7.5, 9), expect.closeTo(0.2, 12), 1],
      [expect.closeTo(17.25, 9), expect.closeTo(7.5, 9), expect.closeTo(0.2, 12), 1],
    ]);
    expect(calls).toHaveLength(4);
  };

  it('a box inside the triangle, and one that holds the whole triangle\'s middle part, take the join', () => {
    taken(laying(BAND, ONE, ask(boxAt(10.2, 0.4, 0.05))).calls);
    taken(laying(BAND, ONE, ask(boxAt(10.4, 0, 0.3))).calls);
  });

  for (const side of SIDES) {
    it(`a box across ${side.name} from outside takes the join; one beside it, inside the triangle's bounds and not on it, does not`, () => {
      const on = beside(side, 0.02, 0.05);
      expect(on.gap).toBeLessThan(0);
      taken(laying(BAND, ONE, ask(on.box)).calls);

      const off = beside(side, 0.2, 0.05);
      expect(inBounds(off.box)).toBe(true);
      expect(off.gap).toBeGreaterThan(0.1);
      const { ok, calls } = laying(BAND, ONE, ask(off.box));
      expect(ok).toBe(true);
      // The join as it came, at ONE strength: its way (the box's gap) over the fade's length.
      const join = tris(calls);
      expect(join).toHaveLength(1);
      expect(join[0]!.slice(0, 7)).toEqual(['tri', BAND[1]!.x, BAND[1]!.y, 2, 2, TH, DARK]);
      expect(join[0]![7]).toBeCloseTo(off.gap / LENGTH, 9);
    });
  }

  it('a box beside the join: the line fades from the join\'s strength both ways, a flat box of that strength under each fade, and is whole beyond', () => {
    const { box, gap } = beside(SIDES[1]!, 0.3, 0.05);
    const { calls } = laying(BAND, ONE, ask(box));
    const strength = gap / LENGTH;
    const long = LENGTH - gap;
    expect(calls.map((c) => c[0])).toEqual(['tri', 'box', 'fade', 'box', 'fade', 'box', 'box']);
    const [, flatA, fadeA, flatB, fadeB, wholeA, wholeB] = calls as [Call, Call, Call, Call, Call, Call, Call];
    for (const [flat, fade, mid, way] of [[flatA, fadeA, 9.5 - long / 2, 1], [flatB, fadeB, 11.5 + long / 2, -1]] as const) {
      expect(own(flat)[0]).toBeCloseTo(mid, 9);
      expect(own(fade)[0]).toBeCloseTo(mid, 9);
      expect([flat[3], flat[4], flat[7]]).toEqual([expect.closeTo(long, 9), expect.closeTo(0.2, 12), expect.closeTo(strength, 9)]);
      // The fade over it: its strong end away from the join, and with the flat box under it the whole strength there.
      expect(fade[3]).toBeCloseTo(way * long, 9);
      expect(strength + (1 - strength) * fade[7]).toBeCloseTo(1, 9);
    }
    expect([own(wholeA)[0], wholeA[3], wholeA[7]]).toEqual([expect.closeTo((9.5 - long) / 2, 9), expect.closeTo(9.5 - long, 9), 1]);
    expect([own(wholeB)[0], wholeB[3], wholeB[7]]).toEqual([expect.closeTo((11.5 + long + 21) / 2, 9), expect.closeTo(9.5 - long, 9), 1]);
  });

  describe('two strokes: the dark one as broad as the band, the pale one its upper half, reaching 0.3 further into the join', () => {
    // The pale stroke's kite is smaller (said here as its bare shape too); the dark stroke's bare kite is another shape again.
    const PALE_LAID = line(0.1, 0.05, 0.3, 1.4);
    const DARK_BARE = line(0.2, 0, 0, 1.7);
    const TWO: FadeStroke[] = [{ colour: DARK, laid: BAND, bare: DARK_BARE }, { colour: PALE, laid: PALE_LAID }];

    it('no box: both strokes as they came, the dark one first', () => {
      const { ok, calls } = laying(BAND, TWO, ask());
      expect(ok).toBe(true);
      expect(calls).toEqual([...BAND.map((l) => [l.shape, l.x, l.y, l.sx, l.sy, l.rot, DARK, 1, l.p0, l.p1]), ...PALE_LAID.map((l) => [l.shape, l.x, l.y, l.sx, l.sy, l.rot, PALE, 1, l.p0, l.p1])]);
    });

    it('a box beside the join: of each stroke its BARE kite at the join\'s strength, and what the pale stroke reaches beyond the band\'s pieces laid with it at that strength', () => {
      const { box, gap } = beside(SIDES[1]!, 0.3, 0.05);
      const { ok, calls } = laying(BAND, TWO, ask(box));
      expect(ok).toBe(true);
      const strength = gap / LENGTH;
      const join = tris(calls);
      expect(join.map((c) => [c[3], c[6]])).toEqual([[1.7, DARK], [1.4, PALE]]);
      for (const c of join) expect(c[7]).toBeCloseTo(strength, 9);
      // The pale stroke's reach into the join: from u = 9.5 to 9.8 and from 11.2 to 11.5, over its own breadth (v from 0 to 0.1).
      const reach = calls.filter((c) => c[0] === 'box' && c[6] === PALE && Math.abs(Math.abs(c[3]) - 0.3) < 1e-9);
      expect(reach.map((c) => [own(c)[0], own(c)[1], c[4], c[7]])).toEqual([
        [expect.closeTo(9.65, 9), expect.closeTo(0.05, 9), expect.closeTo(0.1, 9), expect.closeTo(strength, 9)],
        [expect.closeTo(11.35, 9), expect.closeTo(0.05, 9), expect.closeTo(0.1, 9), expect.closeTo(strength, 9)],
      ]);
      // The dark stroke reaches no further than the band: none of it there. And in a fade no dark lies under the pale: its faded parts are its lower half.
      expect(calls.filter((c) => c[6] === DARK && c[0] === 'box' && Math.abs(Math.abs(c[3]) - 0.3) < 1e-9)).toEqual([]);
      for (const c of calls.filter((q) => q[6] === DARK && q[0] !== 'tri' && q[7] < 1 - 1e-9 || (q[0] === 'fade' && q[6] === DARK))) {
        expect(own(c)[1]).toBeCloseTo(-0.05, 9);
        expect(c[4]).toBeCloseTo(0.1, 9);
      }
    });

    it('a box in the join: no kite of either stroke, and nothing of the pale stroke\'s reach into it', () => {
      const { ok, calls } = laying(BAND, TWO, ask(boxAt(10.2, 0.4, 0.05)));
      expect(ok).toBe(true);
      expect(tris(calls)).toEqual([]);
      expect(calls.filter((c) => c[0] === 'box' && Math.abs(Math.abs(c[3]) - 0.3) < 1e-9)).toEqual([]);
      for (const c of calls) {
        const [u] = own(c);
        const half = Math.abs(c[3]) / 2;
        expect(u - half < 9.5 + 1e-9 ? u + half : 9.5).toBeLessThanOrEqual(9.5 + 1e-9);
        expect(u + half > 11.5 - 1e-9 ? u - half : 11.5).toBeGreaterThanOrEqual(11.5 - 1e-9);
      }
    });
  });

  describe('row 3, from the copies that lived of rows 1 and 2', () => {
    /** Whether a place lies in the triangle (its three sides' own signs), and in a box. */
    const inTri = (x: number, y: number): boolean => {
      const signs = CORNERS.map((p, i) => {
        const q = CORNERS[(i + 1) % 3]!;
        return Math.sign((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]));
      });
      return signs.every((n) => n >= 0) || signs.every((n) => n <= 0);
    };
    const inBox = (b: LaidBox, x: number, y: number): boolean => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;

    for (const u of [9.9, 10.6, 11.2]) {
      for (const upright of [true, false]) {
        it(`a thin ${upright ? 'upright' : 'level'} box right across the join at ${u} along it, no corner of the one in the other: it meets the triangle and takes the join`, () => {
          const [x, y] = at(u, 0);
          const box: LaidBox = upright ? { x0: x - 0.02, y0: y - 3, x1: x + 0.02, y1: y + 3 } : { x0: x - 3, y0: y - 0.02, x1: x + 3, y1: y + 0.02 };
          // The scene, checked: the two meet (the place is in both), and no corner of either lies in the other.
          expect(inTri(x, y) && inBox(box, x, y)).toBe(true);
          for (const c of CORNERS) expect(inBox(box, c[0], c[1])).toBe(false);
          for (const cx of [box.x0, box.x1]) for (const cy of [box.y0, box.y1]) expect(inTri(cx, cy)).toBe(false);
          const { ok, calls } = laying(BAND, ONE, ask(box));
          expect(ok).toBe(true);
          expect(tris(calls)).toEqual([]);
          // And the line is nothing at the join: on each bar a `fade` whose weak end stands on the join (the box itself is near the bars: there may be more).
          const weak = calls.filter((c) => c[0] === 'fade').map((c) => own(c)[0] + c[3] / 2);
          expect(weak).toContainEqual(expect.closeTo(9.5, 9));
          expect(weak).toContainEqual(expect.closeTo(11.5, 9));
        });
      }
    }

    it('a line of two joins, a box beside the first: the first join at its one strength, the second as it came, each once', () => {
      const two = recorded((lay) => {
        lay('box', ...at(4.75, 0), 9.5, 0.2, TH);
        lay('tri', ...at(10.5, 0), 2, 2, TH);
        lay('box', ...at(16.25, 0), 9.5, 0.2, TH);
        lay('tri', ...at(22, 0), 2, 2, TH);
        lay('box', ...at(27.75, 0), 9.5, 0.2, TH);
      });
      const { box, gap } = beside(SIDES[1]!, 0.3, 0.05);
      const { ok, calls } = laying(two, [{ colour: DARK, laid: two }], ask(box));
      expect(ok).toBe(true);
      expect(tris(calls).map((c) => [c[1], c[2], c[7]])).toEqual([
        [two[1]!.x, two[1]!.y, expect.closeTo(gap / LENGTH, 9)],
        [two[3]!.x, two[3]!.y, 1],
      ]);
    });

    it('an earlier stroke that reaches into the join and lies wholly under a later one: nothing of its reach is laid with a faded join', () => {
      // The dark stroke: the band's lower half, reaching 0.3 further into the join. The pale one over it: the whole band.
      const under = line(0.1, -0.05, 0.3, 1.4);
      const strokes: FadeStroke[] = [{ colour: DARK, laid: under }, { colour: PALE, laid: BAND }];
      const { box, gap } = beside(SIDES[1]!, 0.3, 0.05);
      const { ok, calls } = laying(BAND, strokes, ask(box));
      expect(ok).toBe(true);
      expect(tris(calls).map((c) => [c[6], c[7]])).toEqual([[DARK, expect.closeTo(gap / LENGTH, 9)], [PALE, expect.closeTo(gap / LENGTH, 9)]]);
      // Of the dark stroke nothing but its kite lies where the line is less than whole.
      expect(calls.filter((c) => c[6] === DARK && c[0] !== 'tri' && (c[0] === 'fade' || c[7] < 1 - 1e-9))).toEqual([]);
      expect(calls.filter((c) => c[6] === PALE && c[0] === 'fade')).toHaveLength(2);
    });
  });
});

describe('row 2 of the sweep of edge-fade.ts: a fade through a sink that cuts near it is flat steps', () => {
  // THE SCENE: an upright bar about x = 5 from y = 0 to 12, 0.4 broad: the dark stroke the whole breadth, the
  // pale one its right half (x from 5 to 5.2). A box over its middle, y from 5 to 7. The fade is 2 long: one
  // falls from y = 3 to 5, one rises from y = 7 to 9; of each stroke's fade the part no later stroke covers
  // (the dark one's about x = 4.9, the pale one's about 5.1), 0.2 broad.
  const UP = Math.PI / 2;
  const DARK = 0x111111;
  const PALE = 0xeeeeee;
  const BAND = recorded((lay) => lay('box', 5, 6, 12, 0.4, UP));
  const PALE_LAID = recorded((lay) => lay('box', 5.1, 6, 12, 0.2, UP));
  const TWO: FadeStroke[] = [{ colour: DARK, laid: BAND }, { colour: PALE, laid: PALE_LAID }];
  const BOX: LaidBox = { x0: 4, y0: 5, x1: 6, y1: 7 };
  /** The line laid through a sink that cuts by `sides` (hole.ts, lessOf: it takes where every side holds); what came under it, and every shape the cutter was asked of. */
  const through = (sides: [number, number, number][], strokes: readonly FadeStroke[] = TWO, steps = 3, band: readonly Laid[] = BAND, boxes: LaidBox[] = [BOX], length = 2): { calls: Call[]; asked: number[][] } => {
    const calls: Call[] = [];
    const asked: number[][] = [];
    const under = { add: (...words: unknown[]) => { calls.push(words as unknown as Call); }, picture: () => undefined } as unknown as WorldSink;
    const real = lessOf(sides);
    const cutter: Cutter = { meets: (p, least) => { asked.push([...p]); return real.meets(p, least); }, parts: real.parts };
    expect(fadedLine(cutSink(under, cutter, 0.01), band, strokes, { boxes, length, pad: 0, lap: 0, steps })).toBe(true);
    return { calls, asked };
  };
  /** The square about a place, `reach` to each side, as `cutting` asks it of a cutter. */
  const square = (x: number, y: number, reach: number): unknown[] => [x - reach, y - reach, x + reach, y - reach, x + reach, y + reach, x - reach, y + reach].map((n) => expect.closeTo(n, 9));
  /** What was laid within the fades' stretch (y from 3 to 9), in a colour: shape, x, y, length, breadth, strength. */
  const fades = (calls: Call[], colour: number): unknown[][] => calls.filter((c) => c[6] === colour && c[2] > 3 && c[2] < 9).map((c) => [c[0], c[1], c[2], c[3], c[4], c[7]]);
  const one = (x: number, y: number, long: number): unknown[] => ['fade', expect.closeTo(x, 9), expect.closeTo(y, 9), expect.closeTo(long, 9), expect.closeTo(0.2, 9), 1];
  const flat = (x: number, y0: number, strengths: number[], wide = 0.2, long = 2): unknown[][] =>
    strengths.map((a, k) => ['box', expect.closeTo(x, 9), expect.closeTo(y0 + (long * (k + 0.5)) / strengths.length, 9), expect.closeTo(long / strengths.length, 9), expect.closeTo(wide, 9), expect.closeTo(a, 9)]);
  const WHOLE = (c: Call): boolean => c[2] < 3 || c[2] > 9;

  it('a cutter far from the fades: each fade one `fade`, as through a sink that cuts nothing; the cutter was asked of the square about each fade\'s middle, half its length to each side', () => {
    const { calls, asked } = through([[-1, 0, -7]]);
    expect(fades(calls, DARK)).toEqual([one(4.9, 4, 2), one(4.9, 8, -2)]);
    expect(fades(calls, PALE)).toEqual([one(5.1, 4, 2), one(5.1, 8, -2)]);
    for (const [x, y] of [[4.9, 4], [5.1, 4], [4.9, 8], [5.1, 8]] as const) expect(asked).toContainEqual(square(x, y, 1));
    const plain = laying(BAND, TWO, { boxes: [BOX], length: 2, pad: 0, lap: 0, steps: 3 });
    // (the cut hands on ten words a shape, the last two unsaid: the eight said are asked)
    expect(calls.map((c) => c.slice(0, 8))).toEqual(plain.calls.map((c) => c.slice(0, 8)));
  });

  it('a cutter that meets the square about the pale fades alone (it takes x from 5.95 on): the pale fades are three flat steps each, the dark ones a `fade` each', () => {
    const { calls } = through([[-1, 0, -5.95]]);
    expect(fades(calls, DARK)).toEqual([one(4.9, 4, 2), one(4.9, 8, -2)]);
    // The steps: thirds of the fade, each at the strength of its middle (5/6, 1/2, 1/6 falling; and rising).
    expect(fades(calls, PALE)).toEqual([...flat(5.1, 3, [5 / 6, 1 / 2, 1 / 6]), ...flat(5.1, 7, [1 / 6, 1 / 2, 5 / 6])]);
    // The whole stretches as through no cut.
    const plain = laying(BAND, TWO, { boxes: [BOX], length: 2, pad: 0, lap: 0, steps: 3 });
    expect(calls.filter(WHOLE).map((c) => c.slice(0, 8))).toEqual(plain.calls.filter(WHOLE).map((c) => c.slice(0, 8)));
  });

  it('a cutter that meets the square about the dark fades alone (it takes x up to 4.05): the dark fades are the steps', () => {
    const { calls } = through([[1, 0, 4.05]]);
    expect(fades(calls, DARK)).toEqual([...flat(4.9, 3, [5 / 6, 1 / 2, 1 / 6]), ...flat(4.9, 7, [1 / 6, 1 / 2, 5 / 6])]);
    expect(fades(calls, PALE)).toEqual([one(5.1, 4, 2), one(5.1, 8, -2)]);
  });

  it('the squares\' other sides: a cutter below y = 2.95 or above y = 9.05 meets none of them; one that takes the bar\'s first 3.05, or all from 8.95, meets the fade there', () => {
    // (these cutters take of the whole stretches too: the fades alone are asked here)
    const kinds = (calls: Call[], y0: number, y1: number): string[] => [...new Set(calls.filter((c) => c[2] > y0 && c[2] < y1 && c[7] < 1 - 1e-9 || (c[0] === 'fade' && c[2] > y0 && c[2] < y1)).map((c) => c[0]))];
    const low = through([[0, 1, 2.95]]).calls;
    expect([kinds(low, 3, 5), kinds(low, 7, 9)]).toEqual([['fade'], ['fade']]);
    const high = through([[0, -1, -9.05]]).calls;
    expect([kinds(high, 3, 5), kinds(high, 7, 9)]).toEqual([['fade'], ['fade']]);
    const lowOn = through([[0, 1, 3.05]]).calls;
    expect(kinds(lowOn, 7, 9)).toEqual(['fade']);
    expect(lowOn.filter((c) => c[0] === 'fade' && c[2] < 5)).toEqual([]);
    const highOn = through([[0, -1, -8.95]]).calls;
    expect(kinds(highOn, 3, 5)).toEqual(['fade']);
    expect(highOn.filter((c) => c[0] === 'fade' && c[2] > 7)).toEqual([]);
  });

  it('the number of steps: the whole number in what is said, one at the least', () => {
    const ONE: FadeStroke[] = [{ colour: DARK, laid: BAND }];
    const cut: [number, number, number][] = [[-1, 0, -5.85]];
    expect(fades(through(cut, ONE, 3.7).calls, DARK)).toEqual([...flat(5, 3, [5 / 6, 1 / 2, 1 / 6], 0.4), ...flat(5, 7, [1 / 6, 1 / 2, 5 / 6], 0.4)]);
    expect(fades(through(cut, ONE, 4).calls, DARK)).toEqual([...flat(5, 3, [7 / 8, 5 / 8, 3 / 8, 1 / 8], 0.4), ...flat(5, 7, [1 / 8, 3 / 8, 5 / 8, 7 / 8], 0.4)]);
    for (const steps of [1, 0.4, 0, -2]) expect(fades(through(cut, ONE, steps).calls, DARK)).toEqual([...flat(5, 3, [1 / 2], 0.4), ...flat(5, 7, [1 / 2], 0.4)]);
  });

  it('a fade shorter than its line is broad: the square is half the BREADTH to each side', () => {
    // One stroke 1 broad (x from 4.5 to 5.5), a fade 0.4 long: y from 4.6 to 5 and from 7 to 7.4.
    const broad = recorded((lay) => lay('box', 5, 6, 12, 1, UP));
    const ONE: FadeStroke[] = [{ colour: DARK, laid: broad }];
    const far = through([[-1, 0, -5.55]], ONE, 2, broad, [BOX], 0.4);
    for (const y of [4.8, 7.2]) expect(far.asked).toContainEqual(square(5, y, 0.5));
    // A cutter that takes the box's own stretch (y from 5.25 to 6.75: nothing of the line is laid there) meets those squares and no square of half the fade's length.
    const { calls } = through([[0, -1, -5.25], [0, 1, 6.75]], ONE, 2, broad, [BOX], 0.4);
    const near = calls.filter((c) => c[2] > 4.6 && c[2] < 7.4).map((c) => [c[0], c[1], c[2], c[3], c[4], c[7]]);
    expect(near).toEqual([...flat(5, 4.6, [3 / 4, 1 / 4], 1, 0.4), ...flat(5, 7, [1 / 4, 3 / 4], 1, 0.4)]);
  });

  it('a fade that does not end in nothing (from a join a box stands beside): through a cut so near, steps from the join\'s strength to the whole', () => {
    // A level line: a bar from x = 0 to 9.5, the join (base at x = 9.5 from y = -1 to 1, point at 11.5, 0), a bar from 11.5 to 21; 0.2 broad.
    const band = recorded((lay) => {
      lay('box', 4.75, 0, 9.5, 0.2, 0);
      lay('tri', 10.5, 0, 2, 2, 0);
      lay('box', 16.25, 0, 9.5, 0.2, 0);
    });
    // A square box 0.1 to each side, its middle 0.5 out from the middle of the join's upper side (whose way out is (1, 2) / root 5).
    const out = [1 / Math.sqrt(5), 2 / Math.sqrt(5)] as const;
    const mid = [10.5 + 0.5 * out[0], 0.5 + 0.5 * out[1]] as const;
    const gap = 0.5 - 0.1 * (out[0] + out[1]);
    const strength = gap / 2;
    const long = 2 - gap;
    // The cutter takes a corner below and before the join (x up to 9.4, y up to -0.5): nothing of the line, and it meets the square about the first bar's fade alone.
    const { calls, asked } = through([[1, 0, 9.4], [0, 1, -0.5]], [{ colour: DARK, laid: band }], 3, band, [{ x0: mid[0] - 0.1, y0: mid[1] - 0.1, x1: mid[0] + 0.1, y1: mid[1] + 0.1 }]);
    expect(asked).toContainEqual(square(9.5 - long / 2, 0, long / 2));
    expect(asked).toContainEqual(square(11.5 + long / 2, 0, long / 2));
    const got = calls.map((c) => [c[0], c[1], c[2], c[3], c[4], c[7]]);
    const near = (n: number): unknown => expect.closeTo(n, 9);
    expect(got).toEqual([
      ['tri', 10.5, 0, 2, 2, near(strength)],
      // The first bar's fade, from the whole (at x = 9.5 - long) down to the join's strength: three steps, each at its middle's strength.
      ...[0, 1, 2].map((k) => ['box', near(9.5 - long + (long * (k + 0.5)) / 3), near(0), near(long / 3), near(0.2), near(1 + ((strength - 1) * (k + 0.5)) / 3)]),
      // The second bar's, not cut so near: a flat box of the join's strength and a `fade` of the rest over it.
      ['box', near(11.5 + long / 2), near(0), near(long), near(0.2), near(strength)],
      ['fade', near(11.5 + long / 2), near(0), near(-long), near(0.2), near(1)],
      ['box', near((9.5 - long) / 2), near(0), near(9.5 - long), near(0.2), 1],
      ['box', near((11.5 + long + 21) / 2), near(0), near(9.5 - long), near(0.2), 1],
    ]);
  });

  it('a slanted bar (row 5, from a copy that lived): the square asked of the cutter stands about each stroke\'s fade, along the bar and across it', () => {
    const TH = 0.6;
    const T = [Math.cos(TH), Math.sin(TH)] as const;
    const E = [-Math.sin(TH), Math.cos(TH)] as const;
    const band = recorded((lay) => lay('box', 5, 6, 12, 0.4, TH));
    const pale = recorded((lay) => lay('box', 5 + 0.1 * E[0], 6 + 0.1 * E[1], 12, 0.2, TH));
    const box: LaidBox = { x0: 4.7, y0: 5.7, x1: 5.3, y1: 6.3 };
    const { asked } = through([[-1, 0, -50]], [{ colour: DARK, laid: band }, { colour: PALE, laid: pale }], 3, band, [box]);
    // Where the fades lie along the bar, as edge-ends.ts says them (ways from the bar's first end).
    const ramps = edgeEnds([pieceOf('box', 5, 6, 12, 0.4, TH)!], [box], 2, 0)[0]!.ramps;
    expect(ramps.length).toBeGreaterThanOrEqual(2);
    for (const r of ramps) {
      const along = (r.from + r.to) / 2 - 6;
      const reach = Math.max(r.to - r.from, 0.2) / 2;
      // The dark fade: the half the pale stroke does not cover (0.1 to the other side); the pale one: its own half.
      for (const across of [-0.1, 0.1]) expect(asked).toContainEqual(square(5 + T[0] * along + E[0] * across, 6 + T[1] * along + E[1] * across, reach));
    }
  });
});

describe('row 4 of the sweep of edge-fade.ts: a join of two round pieces, and a narrower stroke that reaches into it', () => {
  // THE FILE'S HEAD, SEVERAL JOINS, AND ROUND SIDES: "a round piece of a narrower stroke may reach beyond the
  // band's at a join as a straight one does, and what it reaches is laid the same way: ... with a faded one
  // as a sector at the join's strength."
  // THE SCENE, about CX, CY, every way turned by TH: two parts of one ring (outer radius 10, inner 9.8), the
  // first from the way -1 to -0.01, the second from 0.01 to 1; between their ends one triangle (its base under
  // the first's end, its point on the second's). The dark stroke is the band's; the pale one is the ring's
  // outer half (from 9.9 to 10) and reaches 0.006 further round into the join at either side.
  const CX = 2;
  const CY = -1;
  const TH = 0.7;
  const DARK = 0x111111;
  const PALE = 0xeeeeee;
  const REACH = 0.006;
  const part = (lay: Parameters<Parameters<typeof recorded>[0]>[0], from: number, to: number, share: number): void => lay('sector', CX, CY, 10, 10, TH + (from + to) / 2, (to - from) / 2, share);
  const kite = (lay: Parameters<Parameters<typeof recorded>[0]>[0], long: number, wide: number): void => lay('tri', CX + 9.9 * Math.cos(TH), CY + 9.9 * Math.sin(TH), long, wide, TH + Math.PI / 2);
  const BAND = recorded((lay) => {
    part(lay, -1, -0.01, 0.98);
    kite(lay, 0.2, 0.3);
    part(lay, 0.01, 1, 0.98);
  });
  const PALE_LAID = recorded((lay) => {
    part(lay, -1, -0.01 + REACH, 0.99);
    kite(lay, 0.1, 0.15);
    part(lay, 0.01 - REACH, 1, 0.99);
  });
  const TWO: FadeStroke[] = [{ colour: DARK, laid: BAND }, { colour: PALE, laid: PALE_LAID }];
  /** A square box 0.1 to each side, its middle on the join's way at the radius `r`. */
  const boxAt = (r: number): LaidBox => ({ x0: CX + r * Math.cos(TH) - 0.1, y0: CY + r * Math.sin(TH) - 0.1, x1: CX + r * Math.cos(TH) + 0.1, y1: CY + r * Math.sin(TH) + 0.1 });
  const ask = (...boxes: LaidBox[]): FadeAsk => ({ boxes, length: 1, pad: 0.01, lap: 0, steps: 3 });

  it('no box: both strokes as they came', () => {
    const { ok, calls } = laying(BAND, TWO, ask());
    expect(ok).toBe(true);
    expect(calls).toEqual([...BAND.map((l) => [l.shape, l.x, l.y, l.sx, l.sy, l.rot, DARK, 1, l.p0, l.p1]), ...PALE_LAID.map((l) => [l.shape, l.x, l.y, l.sx, l.sy, l.rot, PALE, 1, l.p0, l.p1])]);
  });

  it('a box beside the join, outside the ring: each stroke\'s triangle at ONE strength, and the pale stroke\'s reach round into the join as two sectors of its own breadth at that strength', () => {
    const { ok, calls } = laying(BAND, TWO, ask(boxAt(10.4)));
    expect(ok).toBe(true);
    const join = calls.filter((c) => c[0] === 'tri');
    expect(join.map((c) => [c[3], c[4], c[6]])).toEqual([[0.2, 0.3, DARK], [0.1, 0.15, PALE]]);
    const strength = join[0]![7];
    expect(strength).toBeGreaterThan(0.05);
    expect(strength).toBeLessThan(0.5);
    expect(join[1]![7]).toBe(strength);
    // What is laid at the join's strength besides the triangles: the two reaches, each a sector about the ring's middle,
    // of the pale stroke's radius and its inner share, from the band's end to the stroke's own.
    const reach = calls.filter((c) => c[0] === 'sector' && Math.abs((c[8] ?? 0) - REACH / 2) < 1e-9);
    expect(reach.map((c) => [c[1], c[2], c[3], c[4], c[5], c[6], c[7], c[8], c[9]])).toEqual([
      [CX, CY, 10, 10, expect.closeTo(TH - 0.01 + REACH / 2, 12), PALE, strength, expect.closeTo(REACH / 2, 12), expect.closeTo(0.99, 12)],
      [CX, CY, 10, 10, expect.closeTo(TH + 0.01 - REACH / 2, 12), PALE, strength, expect.closeTo(REACH / 2, 12), expect.closeTo(0.99, 12)],
    ]);
    // Nothing of the dark stroke is so short a sector, and no box stands in for a reach.
    expect(calls.filter((c) => c[6] === DARK && c[0] === 'sector' && (c[8] ?? 1) < 0.01)).toEqual([]);
    expect(calls.filter((c) => c[0] === 'box' && c[7] === strength && Math.abs(Math.abs(c[3]) - REACH) < 1e-6)).toEqual([]);
  });

  it('a box in the join: no triangle and no reach', () => {
    const { ok, calls } = laying(BAND, TWO, ask(boxAt(9.9)));
    expect(ok).toBe(true);
    expect(calls.filter((c) => c[0] === 'tri')).toEqual([]);
    expect(calls.filter((c) => c[0] === 'sector' && Math.abs((c[8] ?? 0) - REACH / 2) < 1e-9)).toEqual([]);
  });
});

describe('row 5 of the sweep of edge-fade.ts: the ground\'s lay of a cut ring, a box on the slices the cut meets', () => {
  // THE FILE'S HEAD, THE GROUND'S LAY: "of such a piece every stroke's whole stretches are laid AS THE GROUND
  // LAYS THAT STROKE (`Ground`, said by the caller ...): a sector of the ground's the stretch holds whole, as
  // it came, number for number; ... the straight pieces of a run of met slices the stretch holds whole, as
  // they came. All of these go to the sink under the cut". "A RUN OF MET SLICES THE STRETCH HOLDS A PART OF
  // ... is laid of the cut's own straight pieces too, each clipped to the part's wedge of ways (hole.ts,
  // `partIn`: a piece wholly inside the wedge goes as it came, number for number; else what the wedge keeps
  // of it)". "THE FADES OF SUCH A PIECE are laid ... in the slices the cut meets, as flat steps of the cut's
  // own pieces clipped to the step's wedge". "the flat steps of the whole fade are shared out among its runs
  // by their share of the way, one a run at least". "At full strength a part may lie over its neighbour: a
  // straight stretch reaches the part beside it on its whole breadth and the lap more".
  // metFade: "The cut's pieces as it lays them at a strength less than whole (side by side), where it lays the
  // same runs so."
  //
  // THE SCENE: one part of a ring about CX, CY (outer radius 10, inner 9.8), 32 steps of the scene's ring
  // long (so its own corners are those steps). THE GROUND, said by the test: a sector over the first 11.5
  // steps, straight pieces over the slices from 11.5 to 18.25 (chords of the ring: six at the whole
  // strength, three at a strength less than whole), a sector over the rest. A square box of the picture
  // stands on the ring's middle at some way of those slices.
  const STEP = RING_MADE.stepRad;
  // The middle's x is not 1 (row 8: four copies lived only because a number times 1 is that number over 1).
  const CX = 1.5;
  const CY = 2;
  const R = 10;
  const SHARE = 0.98;
  const MID = 9.9;
  const ROT = 0.3;
  const HALF = 16 * STEP;
  const FROM = ROT - HALF;
  const LAP = 0.01;
  const PAD = 0.02;
  const LENGTH = 1;
  const COLOUR = 0x224466;
  const M0 = 11.5;
  const M1 = 18.25;
  const BAND = recorded((lay) => lay('sector', CX, CY, R, R, ROT, HALF, SHARE));
  /** A way of the piece, said in steps from its first end. */
  const way = (steps: number): number => FROM + steps * STEP;
  const sector = (a: number, b: number): CutShape => ({ shape: 'sector', x: CX, y: CY, sx: R, sy: R, rot: way((a + b) / 2), p0: ((b - a) / 2) * STEP, p1: SHARE });
  /** A chord of the ring from the step `a` to `b`: a box whose outer side joins the ring's two outer corners there, `broad` across at the radius. */
  const chord = (a: number, b: number, broad: number): CutShape => {
    const h = ((b - a) / 2) * STEP;
    const m = way((a + b) / 2);
    const mid = (R - broad / 2) * Math.cos(h);
    return { shape: 'box', x: CX + mid * Math.cos(m), y: CY + mid * Math.sin(m), sx: 2 * R * Math.sin(h), sy: broad * Math.cos(h), rot: m + Math.PI / 2, p0: undefined, p1: undefined };
  };
  const chords = (count: number, broad: number): CutShape[] => Array.from({ length: count }, (_, j) => chord(M0 + ((M1 - M0) * j) / count, M0 + ((M1 - M0) * (j + 1)) / count, broad));
  const S1 = sector(0, M0);
  const S2 = sector(M1, 32);
  const WHOLE = chords(6, 0.2);
  const SIDE = chords(3, 0.19);

  type Pt = readonly [number, number];
  type Line = readonly [number, number, number];
  /** The corners of a straight shape as it is laid. */
  const cornersOf = (c: { shape: string; x: number; y: number; sx: number; sy: number; rot: number }): Pt[] => {
    const unit: Pt[] = c.shape === 'tri' ? [[0.5, 0], [-0.5, 0.5], [-0.5, -0.5]] : [[0.5, 0.5], [-0.5, 0.5], [-0.5, -0.5], [0.5, -0.5]];
    return unit.map(([u, v]): Pt => [c.x + u * c.sx * Math.cos(c.rot) - v * c.sy * Math.sin(c.rot), c.y + u * c.sx * Math.sin(c.rot) + v * c.sy * Math.cos(c.rot)]);
  };
  const areaOf = (p: readonly Pt[]): number => Math.abs(p.reduce((sum, [x, y], i) => sum + x * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * y, 0)) / 2;
  /** What of a shape with no dent lies on the near side of every line (where nx * x + ny * y is at most c). */
  const kept = (poly: readonly Pt[], lines: readonly Line[]): Pt[] => {
    let cur = [...poly];
    for (const [nx, ny, c] of lines) {
      const next: Pt[] = [];
      for (let i = 0; i < cur.length; i++) {
        const p = cur[i]!;
        const q = cur[(i + 1) % cur.length]!;
        const dp = nx * p[0] + ny * p[1] - c;
        const dq = nx * q[0] + ny * q[1] - c;
        if (dp <= 0) next.push(p);
        if (dp <= 0 !== dq <= 0) next.push([p[0] + ((q[0] - p[0]) * dp) / (dp - dq), p[1] + ((q[1] - p[1]) * dp) / (dp - dq)]);
      }
      cur = next;
    }
    return cur;
  };
  /** The wedge of ways from `a` to `b` about the ring's middle, wider by `o0` before `a` and by `o1` beyond `b` (a length). */
  const wedge = (a: number, b: number, o0: number, o1: number): Line[] => [
    [Math.sin(a), -Math.cos(a), Math.sin(a) * CX - Math.cos(a) * CY + o0],
    [-Math.sin(b), Math.cos(b), -Math.sin(b) * CX + Math.cos(b) * CY + o1],
  ];
  const within = (p: readonly Pt[], lines: readonly Line[], hair = 1e-7): boolean => p.every(([x, y]) => lines.every(([nx, ny, c]) => nx * x + ny * y <= c + hair));
  /** The four sides of a box as lines. */
  const sidesOf = (q: CutShape): Line[] => {
    const c = cornersOf(q);
    return c.map((p, i): Line => {
      const n = c[(i + 1) % 4]!;
      const nx = n[1] - p[1];
      const ny = p[0] - n[0];
      const l = Math.hypot(nx, ny);
      const sign = (nx * (q.x - p[0]) + ny * (q.y - p[1])) > 0 ? -1 : 1;
      return [(sign * nx) / l, (sign * ny) / l, (sign * (nx * p[0] + ny * p[1])) / l];
    });
  };

  /** A cell: the wedge of some ways, the strength laid in it, and the cut's pieces it is laid of. */
  interface Cell { readonly lines: Line[]; readonly alpha: number; readonly of: readonly CutShape[]; readonly name: string }
  type Under = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number | undefined; p1: number | undefined };
  /** The line laid with a box at the step `at` of the piece: what came through the sink given, what came under the cut, and the piece's ends as edge-ends.ts says them. */
  const laid = (at: number, steps: number, side: readonly CutShape[] | 'none' = SIDE, half = 0.3, scene: { band: readonly Laid[]; lay: (whole: boolean) => readonly CutShape[] } | null = null) => {
    const calls: Call[] = [];
    const below: Under[] = [];
    const sink = { add: (...words: unknown[]) => { calls.push(words as unknown as Call); }, picture: () => undefined } as unknown as WorldSink;
    const under = { add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number) => { below.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, picture: () => undefined } as unknown as WorldSink;
    const asked: boolean[] = [];
    const ground: Ground = {
      under,
      of: (_l, whole) => {
        asked.push(whole);
        if (scene) return scene.lay(whole);
        // 'none': at a strength less than whole the cut lays other runs (its first sector ends a step sooner).
        if (!whole && side === 'none') return [sector(0, M0 - 1), chord(M0 - 1, M0, 0.19), ...SIDE, S2];
        return [S1, ...(whole ? WHOLE : side as readonly CutShape[]), S2];
      },
    };
    const m = way(at);
    const box: LaidBox = { x0: CX + MID * Math.cos(m) - half, y0: CY + MID * Math.sin(m) - half, x1: CX + MID * Math.cos(m) + half, y1: CY + MID * Math.sin(m) + half };
    const band = scene ? scene.band : BAND;
    const ok = fadedLine(sink, band, [{ colour: COLOUR, laid: band }], { boxes: [box], length: LENGTH, pad: PAD, lap: LAP, steps }, ground);
    expect(ok).toBe(true);
    const ends = edgeEnds([band[0]!.piece!], [box], LENGTH, PAD)[0]!;
    return { calls, below, ends, asked };
  };
  /**
   * The cells the file's words give for the slices the cut meets (from the step `met[0]` to `met[1]`): the whole
   * stretches' parts there and the fades' flat steps. `ring`: the piece is a whole ring of 96 steps (edge-ends.ts
   * says its ways from the way 0 of the plane, and the stretch across that seam is one).
   */
  const cellsOf = (ends: ReturnType<typeof laid>['ends'], steps: number, side: readonly CutShape[], met: readonly [number, number] = [M0, M1], ring = false, whole: readonly CutShape[] = WHOLE): Cell[] => {
    const cells: Cell[] = [];
    const count = ring ? 96 : 32;
    const first = ring ? -FROM / STEP : 0;
    const toSteps = (w: number): number => first + w / MID / STEP;
    // The whole stretches: what the cut spans leave of the piece.
    let from = first;
    const left: [number, number][] = [];
    for (const [a, b] of ends.cut) {
      if (toSteps(a) > from) left.push([from, toSteps(a)]);
      from = toSteps(b);
    }
    if (first + count > from) left.push([from, first + count]);
    if (ring && left.length > 1 && left[0]![0] === first && left[left.length - 1]![1] === first + count) {
      const head = left.shift()!;
      left[left.length - 1]![1] = count + head[1];
    }
    const turns = ring ? [-96, 0, 96] : [0];
    for (const [a, b] of left) {
      for (const turn of turns) {
        const lo = Math.max(a, met[0] + turn);
        const hi = Math.min(b, met[1] + turn);
        if (!(hi > lo)) continue;
        // A lap more at an end where the line goes on beside it: a sector of the ground's, or a fade's strong end; none at an end of the piece.
        const o0 = ring || lo > 0 ? LAP : 0;
        const o1 = ring || hi < 32 ? LAP : 0;
        cells.push({ lines: wedge(way(lo), way(hi), o0, o1), alpha: 1, of: whole, name: `whole from ${lo} to ${hi}` });
      }
    }
    for (const r of ends.ramps) {
      const a0 = toSteps(r.from);
      const a1 = toSteps(r.to);
      for (const turn of turns) {
        const lo = Math.max(a0, met[0] + turn);
        const hi = Math.min(a1, met[1] + turn);
        if (!(hi > lo)) continue;
        const n = Math.max(1, Math.round((steps * (hi - lo)) / (a1 - a0)), Math.ceil(hi - lo - 1e-9));
        for (let q = 0; q < n; q++) {
          const a = lo + ((hi - lo) * q) / n;
          const b = lo + ((hi - lo) * (q + 1)) / n;
          const alpha = r.at + ((r.end - r.at) * ((a + b) / 2 - a0)) / (a1 - a0);
          cells.push({ lines: wedge(way(a), way(b), 0, 0), alpha, of: side, name: `step ${q + 1} of ${n} of the fade from ${a0} to ${a1}` });
        }
      }
    }
    return cells;
  };
  /**
   * The straight shapes laid under the cut on the met slices, asked cell by cell. Two cells of one strength that
   * lie over one another by their laps are asked together (a small shape in the lap fits both): their areas summed.
   */
  const asCells = (below: readonly Under[], cells: readonly Cell[], colour = COLOUR): void => {
    const straight = below.filter((c) => c.shape !== 'sector');
    const group = cells.map((_, j) => j);
    const top = (j: number): number => {
      while (group[j] !== j) j = group[j]!;
      return j;
    };
    const fits: (readonly [number, number])[] = [];
    for (const c of straight) {
      expect(c.colour).toBe(colour);
      expect(['tri', 'box']).toContain(c.shape);
      const corners = cornersOf(c);
      // In a cell: inside its wedge, at its strength, and inside one of the cut's own pieces there.
      const mine = cells.map((cell, j) => (Math.abs(cell.alpha - c.alpha) < 1e-9 && within(corners, cell.lines) ? j : -1)).filter((j) => j >= 0);
      expect(mine.length, `${c.shape} at ${c.x}, ${c.y}, strength ${c.alpha}`).toBeGreaterThanOrEqual(1);
      const cell = cells[mine[0]!]!;
      expect(cell.of.some((q) => within(corners, sidesOf(q))), `inside a piece of the cut: ${cell.name}`).toBe(true);
      for (const j of mine) group[top(j)] = top(mine[0]!);
      fits.push([mine[0]!, areaOf(corners)]);
    }
    const got = cells.map(() => 0);
    for (const [j, area] of fits) got[top(j)]! += area;
    const want = cells.map(() => 0);
    cells.forEach((cell, j) => {
      const mine = cell.of.reduce((sum, q) => sum + areaOf(kept(cornersOf(q), cell.lines)), 0);
      expect(mine, cell.name).toBeGreaterThan(1e-4);
      want[top(j)]! += mine;
      // A piece of the cut wholly inside the cell's wedge: as it came, number for number.
      for (const q of cell.of) {
        if (!within(cornersOf(q), cell.lines, 0)) continue;
        expect(straight.filter((c) => c.shape === q.shape && c.x === q.x && c.y === q.y && c.sx === q.sx && c.sy === q.sy && c.rot === q.rot && c.alpha === cell.alpha), cell.name).toHaveLength(1);
      }
    });
    cells.forEach((cell, j) => {
      if (top(j) === j) expect(got[j], `${cell.name} (and the cells over it)`).toBeCloseTo(want[j]!, 9);
      else expect(cells[top(j)]!.alpha).toBe(cell.alpha);
    });
  };
  const asCame = (q: CutShape): Under => ({ ...q, colour: COLOUR, alpha: 1 });

  for (const steps of [3, 1, 7]) {
    it(`a box on the middle of the met slices, a fade of ${steps} flat steps said: the two sectors as they came, the rest clipped pieces of the cut, cell by cell; nothing through the sink given`, () => {
      const { calls, below, ends, asked } = laid(15, steps);
      // The scene, checked: both fades lie wholly on the met slices.
      expect(ends.ramps).toHaveLength(2);
      expect(ends.ramps[0]!.from / MID / STEP).toBeGreaterThan(M0 + 1);
      expect(ends.ramps[1]!.to / MID / STEP).toBeLessThan(M1 - 1);
      expect(calls).toEqual([]);
      expect(below.filter((c) => c.shape === 'sector')).toEqual([asCame(S1), asCame(S2)]);
      const cells = cellsOf(ends, steps, SIDE);
      // Two whole parts and the steps of two fades: of each fade as many as said, or one a ring's step where that is more.
      const each = Math.max(steps, Math.ceil((ends.ramps[0]!.to - ends.ramps[0]!.from) / MID / STEP - 1e-9));
      expect(cells).toHaveLength(2 + 2 * each);
      asCells(below, cells);
      // The ground was asked at both strengths.
      expect(asked).toContain(true);
      expect(asked).toContain(false);
    });
  }

  it('where the cut lays other runs at a strength less than whole, the fades\' steps are of its whole pieces', () => {
    const { below, ends } = laid(15, 3, 'none');
    asCells(below, cellsOf(ends, 3, WHOLE));
    // And not so with the same runs: the two lays differ (the test's own scene, checked).
    const same = laid(15, 3);
    expect(same.below).not.toEqual(below);
  });

  for (const at of [12.4, 17.3]) {
    it(`a box at the step ${at}: a fade runs out of the met slices into a sector of the ground's; its part on the slices has its share of the flat steps`, () => {
      const { below, ends } = laid(at, 6);
      // The scene, checked: one fade crosses an end of the met slices, and a whole part of them is left at the other side.
      const crossing = ends.ramps.filter((r) => (r.from / MID / STEP < M0 && r.to / MID / STEP > M0) || (r.from / MID / STEP < M1 && r.to / MID / STEP > M1));
      expect(crossing).toHaveLength(1);
      const cells = cellsOf(ends, 6, SIDE);
      const r = crossing[0]!;
      const part = (Math.min(r.to / MID / STEP, M1) - Math.max(r.from / MID / STEP, M0)) / ((r.to - r.from) / MID / STEP);
      expect(cells.filter((c) => c.name.includes(`of the fade from ${r.from / MID / STEP} `))).toHaveLength(Math.max(1, Math.round(6 * part), Math.ceil(part * ((r.to - r.from) / MID / STEP) - 1e-9)));
      expect(cells.some((c) => c.alpha === 1)).toBe(true);
      // The straight shapes on the met slices alone (those on the sector's own side beyond lie at other ways).
      const lo = way(M0) - 0.01;
      const hi = way(M1) + 0.01;
      const on = below.filter((c) => {
        const a = Math.atan2(c.y - CY, c.x - CX);
        return c.shape !== 'sector' && a > lo && a < hi && !(c.shape === 'box' && Math.abs(c.rot - Math.PI / 2 - a) > 1e-3 && (a < way(M0) || a > way(M1)));
      });
      asCells(on, cells);
    });
  }

  describe('row 7: the met slices at an end of the piece, and on a whole ring across the cut\'s own seam', () => {
    // groundRuns: "The runs of the ground's lay of a round piece, in their order round it (hole.ts, `round`: the
    // piece is walked one way round; a whole ring from a slice the cutter meets)"; "A whole ring: what was laid
    // before its first sector lies in the run that ends at it, the last of all."
    it('the met slices at the piece\'s first end: the whole part there is a lap wider at the fade\'s strong end alone, not at the piece\'s own end', () => {
      const whole = Array.from({ length: 4 }, (_, j) => chord(j * 1.5, (j + 1) * 1.5, 0.2));
      const less = [chord(0, 3, 0.19), chord(3, 6, 0.19)];
      const rest = sector(6, 32);
      const { calls, below, ends } = laid(3.4, 3, SIDE, 0.3, { band: BAND, lay: (w) => [...(w ? whole : less), rest] });
      // The scene, checked: a whole stretch is left at the first end, and the fade beyond the box ends on the met slices.
      expect(ends.cut).toHaveLength(1);
      expect(ends.cut[0]![0] / MID / STEP).toBeGreaterThan(0.5);
      expect(ends.cut[0]![1] / MID / STEP).toBeLessThan(5.9);
      expect(calls).toEqual([]);
      expect(below.filter((c) => c.shape === 'sector')).toEqual([asCame(rest)]);
      const cells = cellsOf(ends, 3, less, [0, 6], false, whole);
      expect(cells.filter((c) => c.alpha === 1)).toHaveLength(2);
      asCells(below, cells);
    });

    it('the met slices at the piece\'s last end: the same, the other way round', () => {
      const whole = Array.from({ length: 4 }, (_, j) => chord(26 + j * 1.5, 26 + (j + 1) * 1.5, 0.2));
      const less = [chord(26, 29, 0.19), chord(29, 32, 0.19)];
      const head = sector(0, 26);
      const { calls, below, ends } = laid(28.6, 3, SIDE, 0.3, { band: BAND, lay: (w) => [head, ...(w ? whole : less)] });
      expect(ends.cut).toHaveLength(1);
      expect(ends.cut[0]![0] / MID / STEP).toBeGreaterThan(26.1);
      expect(ends.cut[0]![1] / MID / STEP).toBeLessThan(31.5);
      expect(calls).toEqual([]);
      expect(below.filter((c) => c.shape === 'sector')).toEqual([asCame(head)]);
      const cells = cellsOf(ends, 3, less, [26, 32], false, whole);
      expect(cells.filter((c) => c.alpha === 1)).toHaveLength(2);
      asCells(below, cells);
    });

    // A WHOLE RING about the same middle, its corners counted from the same way: 96 steps round. The ground lays it
    // from a slice the cut meets: two straight pieces over the steps 0 to 3, a sector from 3 to 40, one from 40 to
    // 90, two straight pieces from 90 to 96. So its last run goes from 90 across the seam to 99 (the step 3 again).
    const RING = recorded((lay) => lay('annulus', CX, CY, R, R, FROM, SHARE));
    const ringLay = (w: boolean): CutShape[] => (w
      ? [chord(0, 1.5, 0.2), chord(1.5, 3, 0.2), sector(3, 40), sector(40, 90), chord(90, 93, 0.2), chord(93, 96, 0.2)]
      : [chord(0, 3, 0.19), sector(3, 40), sector(40, 90), chord(90, 96, 0.19)]);
    for (const at of [95, 97.2, 92]) {
      it(`a whole ring, a box at the step ${at}: the run across the seam is one run of met slices, its pieces before the first sector and after the last together`, () => {
        const { calls, below, ends } = laid(at, 3, SIDE, 0.3, { band: RING, lay: ringLay });
        const first = -FROM / STEP;
        expect(ends.cut).toHaveLength(1);
        const cells = cellsOf(ends, 3, ringLay(false).filter((q) => q.shape === 'box'), [90, 99], true, ringLay(true).filter((q) => q.shape === 'box'));
        // The scene, checked: a whole part of the met slices is left at one side at the least.
        expect(cells.some((c) => c.alpha === 1)).toBe(true);
        const lo = way(90) - 0.01;
        const hi = way(99) + 0.01;
        const turned = (c: Under): number => {
          const a = Math.atan2(c.y - CY, c.x - CX);
          return a < way(50) ? a + Math.PI * 2 : a;
        };
        // The straight shapes on the met slices (a fade that runs out of them lies on a sector's own side beyond, through the sink given or under it).
        const on = below.filter((c) => c.shape !== 'sector' && turned(c) > lo && turned(c) < hi && !(c.shape === 'box' && Math.abs(Math.cos(c.rot - Math.PI / 2 - turned(c))) < 1 - 1e-7 && (turned(c) < way(90) || turned(c) > way(99))));
        asCells(on, cells);
        if (at !== 95) {
          // ROW 8. The fade that runs out of the met slices: its part on the sector beyond is laid through the sink
          // given, on the sector's own side there: one flat box at the strength the fade has at the met slices'
          // end, a fade over it to the whole, of one place and breadth, as long as that part (a lap more at the most).
          const out = at > 95;
          const r = ends.ramps.find((x) => (out ? x.to / MID / STEP + first > 99 : x.from / MID / STEP + first < 90))!;
          const a0 = r.from / MID / STEP + first;
          const a1 = r.to / MID / STEP + first;
          const edge = out ? 99 : 90;
          const span = (out ? a1 - 99 : 90 - a0) * STEP;
          expect(calls.map((c) => kindOf(c[0]))).toEqual(['flat', 'fading']);
          const [flat, fade] = calls as [Call, Call];
          expect(flat[7]).toBeCloseTo(r.at + ((r.end - r.at) * (edge - a0)) / (a1 - a0), 9);
          expect(fade[7]).toBe(1);
          expect([fade[1], fade[2], Math.abs(fade[3]), fade[4], fade[5]]).toEqual([flat[1], flat[2], Math.abs(flat[3]), flat[4], flat[5]]);
          expect(Math.abs(flat[3])).toBeGreaterThan(2 * MID * Math.sin(span / 2));
          expect(Math.abs(flat[3])).toBeLessThan(2 * MID * Math.sin(span / 2) + LAP);
          const m = way(out ? (99 + a1) / 2 : (a0 + 90) / 2);
          expect(Math.cos(Math.atan2(flat[2] - CY, flat[1] - CX) - m)).toBeGreaterThan(1 - 1e-6);
          expect(Math.hypot(flat[2] - CY, flat[1] - CX)).toBeGreaterThan(MID - 0.01);
          expect(Math.hypot(flat[2] - CY, flat[1] - CX)).toBeLessThan(MID);
        }
        // A sector of the ground's that the stretch holds whole: as it came (a fade reaches into one of the two at the most: the other one).
        const sectors = below.filter((c) => c.shape === 'sector');
        expect(sectors).toContainEqual(asCame(at < 93 ? sector(3, 40) : sector(40, 90)));
        if (at === 95) {
          expect(sectors).toEqual([asCame(sector(3, 40)), asCame(sector(40, 90))]);
          expect(calls).toEqual([]);
        }
      });
    }
  });

  describe('row 6: two strokes on such a ring, the earlier one inside its bare part where the later one does not lie whole', () => {
    // THE FILE'S HEAD: "AN EARLIER STROKE LIES WHOLE ONLY WHERE EVERY LATER STROKE LIES WHOLE (`wholeAbove`): the
    // strokes of a cut piece have each their own corners (a sector's are steps of its own span), so one
    // stroke's sector may end where another's has not begun; where a later stroke is a box on its side or a
    // clipped part, the earlier one is laid inside its bare part (`insideOf`, `bounds`: clear of the later
    // stroke's circle and of its straight sides)". bounds: "beyond that stroke's circle, within its straight
    // sides, which in the slices a cut meets lie off its circle by no more than the pad."
    // On the corners of a round shape: "sectors of WHOLE STEPS of those corners, begun on one, ... never one
    // step left alone".
    //
    // THE SCENE: the dark stroke is the band's, and the ground lays it as in row 5. The pale stroke over it
    // is one half of the ring's breadth; the ground lays it otherwise: a sector over the first 11.3 steps, one
    // straight piece to 11.6, and a sector from 11.6 to the end, whose own corners are 21 steps of 20.4 / 21.
    const DARK = COLOUR;
    const PALE = 0xeeeeee;
    const P0 = 11.3;
    const P1 = 11.6;
    const OWN = (32 - P1) / 21;
    for (const outer of [true, false]) {
      const name = outer ? 'outer' : 'inner';
      // The pale stroke's radii, and what of the dark one it leaves bare.
      const paleR = outer ? R : MID;
      const paleShare = outer ? MID / R : (R * SHARE) / MID;
      const paleLaid = recorded((lay) => lay('sector', CX, CY, paleR, paleR, ROT, HALF, paleShare));
      const paleSector = (a: number, b: number): CutShape => ({ shape: 'sector', x: CX, y: CY, sx: paleR, sy: paleR, rot: way((a + b) / 2), p0: ((b - a) / 2) * STEP, p1: paleShare });
      const paleChord = ((): CutShape => {
        const h = ((P1 - P0) / 2) * STEP;
        const m = way((P0 + P1) / 2);
        const mid = (paleR - 0.05) * Math.cos(h);
        return { shape: 'box', x: CX + mid * Math.cos(m), y: CY + mid * Math.sin(m), sx: 2 * paleR * Math.sin(h), sy: 0.1 * Math.cos(h), rot: m + Math.PI / 2, p0: undefined, p1: undefined };
      })();
      const PALE_LAY = [paleSector(0, P0), paleChord, paleSector(P1, 32)];
      /** The line square to the way `m`, at a length from the ring's middle: what lies nearer (`near` true) or farther. */
      const square = (m: number, length: number, near: boolean): Line => (near ? [Math.cos(m), Math.sin(m), length + Math.cos(m) * CX + Math.sin(m) * CY] : [-Math.cos(m), -Math.sin(m), -(length + Math.cos(m) * CX + Math.sin(m) * CY)]);
      /** The dark stroke's bare part in a wedge from the step `a` to `b`: under an outer pale half, within the pale line's straight side there (its circle less the pad and the lap, at the wedge's middle way); over an inner one, beyond its circle by the lap. */
      const bare = (a: number, b: number): Line => (outer ? square(way((a + b) / 2), (MID - PAD - LAP) * Math.cos(((b - a) / 2) * STEP), true) : square(way((a + b) / 2), MID + LAP, false));

      it(`the pale stroke the ring's ${name} half: the dark one whole where the pale lies whole, and in wedges a step wide inside its bare part elsewhere; its fades' steps inside its bare part`, () => {
        const calls: Call[] = [];
        const below: Under[] = [];
        const sink = { add: (...words: unknown[]) => { calls.push(words as unknown as Call); }, picture: () => undefined } as unknown as WorldSink;
        const under = { add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number) => { below.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, picture: () => undefined } as unknown as WorldSink;
        const ground: Ground = { under, of: (l, whole) => (l.sx === paleR && l.p1 === paleShare ? PALE_LAY : [S1, ...(whole ? WHOLE : SIDE), S2]) };
        const m = way(15);
        const box: LaidBox = { x0: CX + MID * Math.cos(m) - 0.3, y0: CY + MID * Math.sin(m) - 0.3, x1: CX + MID * Math.cos(m) + 0.3, y1: CY + MID * Math.sin(m) + 0.3 };
        expect(fadedLine(sink, BAND, [{ colour: DARK, laid: BAND }, { colour: PALE, laid: paleLaid }], { boxes: [box], length: LENGTH, pad: PAD, lap: LAP, steps: 3 }, ground)).toBe(true);
        const ends = edgeEnds([pieceOf('sector', CX, CY, R, R, ROT, HALF, SHARE)!], [box], LENGTH, PAD)[0]!;
        expect(ends.cut).toHaveLength(1);
        const A = ends.cut[0]![0] / MID / STEP;
        const B = ends.cut[0]![1] / MID / STEP;
        // The scene, checked: the first whole stretch ends within two of the pale sector's own steps (so nothing of the
        // pale stroke lies whole from 11.6 to there, more than a step of the ring), the second begins amid its own steps.
        expect(A - P1).toBeGreaterThan(1);
        expect(A - P1).toBeLessThan(2 * OWN);
        const first = P1 + Math.ceil((B - P1) / OWN - 1e-9) * OWN;
        expect(first - B).toBeGreaterThan(0.1);
        expect(first).toBeLessThan(M1 - 0.1);

        // THE PALE STROKE: its first sector and its straight piece as they came, under the cut.
        const pale = below.filter((c) => c.colour === PALE);
        expect(pale).toContainEqual({ ...PALE_LAY[0]!, colour: PALE, alpha: 1 });
        expect(pale).toContainEqual({ ...paleChord, colour: PALE, alpha: 1 });

        // THE DARK STROKE on the met slices, cell by cell.
        const cells: Cell[] = [];
        // Before the box: whole from 11.5 to 11.6 (the pale lies whole to there), then inside its bare part to the stretch's end, a wedge a step of the ring at the most, each a lap over the next.
        cells.push({ lines: wedge(way(M0), way(P1), LAP, LAP), alpha: 1, of: WHOLE, name: 'whole from 11.5 to 11.6' });
        const n = Math.ceil(A - P1 - 1e-9);
        expect(n).toBe(2);
        for (let j = 0; j < n; j++) {
          const a = P1 + ((A - P1) * j) / n;
          const b = P1 + ((A - P1) * (j + 1)) / n;
          cells.push({ lines: [...wedge(way(a), way(b), LAP, LAP), bare(a, b)], alpha: 1, of: WHOLE, name: `bare, wedge ${j + 1} before the box` });
        }
        // Beyond the box: inside its bare part to the pale sector's first own corner there, whole from it to the met slices' end.
        cells.push({ lines: [...wedge(way(B), way(first), LAP, LAP), bare(B, first)], alpha: 1, of: WHOLE, name: 'bare beyond the box' });
        cells.push({ lines: wedge(way(first), way(M1), LAP, LAP), alpha: 1, of: WHOLE, name: 'whole beyond the box' });
        // Its fades: flat steps as in row 5, each inside its bare part.
        for (const r of ends.ramps) {
          const a0 = r.from / MID / STEP;
          const a1 = r.to / MID / STEP;
          const count = Math.max(3, Math.ceil(a1 - a0 - 1e-9));
          for (let q = 0; q < count; q++) {
            const a = a0 + ((a1 - a0) * q) / count;
            const b = a0 + ((a1 - a0) * (q + 1)) / count;
            cells.push({ lines: [...wedge(way(a), way(b), 0, 0), bare(a, b)], alpha: r.at + ((r.end - r.at) * (q + 0.5)) / count, of: SIDE, name: `step ${q + 1} of the fade from ${a0}` });
          }
        }
        const dark = below.filter((c) => c.colour === DARK);
        expect(dark.filter((c) => c.shape === 'sector')).toEqual([asCame(S1), asCame(S2)]);
        asCells(dark, cells);
        // Nothing of the dark stroke through the sink given: its fades lie on the met slices alone.
        expect(calls.filter((c) => c[6] === DARK)).toEqual([]);
      });
    }
  });
  describe('row 9: two strokes, the met slices at an end of the piece', () => {
    const PALE = 0xeeeeee;
    const TOP = 0xcc8844;
    const paleShare = MID / R;
    const paleLaid = recorded((lay) => lay('sector', CX, CY, R, R, ROT, HALF, paleShare));
    const paleSector = (a: number, b: number): CutShape => ({ shape: 'sector', x: CX, y: CY, sx: R, sy: R, rot: way((a + b) / 2), p0: ((b - a) / 2) * STEP, p1: paleShare });
    const two = (dark: (whole: boolean) => readonly CutShape[], pale: readonly CutShape[], at: number, top: { share: number; lay: readonly CutShape[] } | null = null): { calls: Call[]; dark: Under[]; pale: Under[]; top: Under[]; A: number; B: number; ends: ReturnType<typeof laid>['ends'] } => {
      const calls: Call[] = [];
      const below: Under[] = [];
      const sink = { add: (...words: unknown[]) => { calls.push(words as unknown as Call); }, picture: () => undefined } as unknown as WorldSink;
      const under = { add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number) => { below.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, picture: () => undefined } as unknown as WorldSink;
      const ground: Ground = { under, of: (l, whole) => (top && l.p1 === top.share ? top.lay : l.p1 === paleShare ? pale : dark(whole)) };
      const strokes: FadeStroke[] = [{ colour: COLOUR, laid: BAND }, { colour: PALE, laid: paleLaid }];
      if (top) strokes.push({ colour: TOP, laid: recorded((lay) => lay('sector', CX, CY, R, R, ROT, HALF, top.share)) });
      const m = way(at);
      const box: LaidBox = { x0: CX + MID * Math.cos(m) - 0.3, y0: CY + MID * Math.sin(m) - 0.3, x1: CX + MID * Math.cos(m) + 0.3, y1: CY + MID * Math.sin(m) + 0.3 };
      expect(fadedLine(sink, BAND, strokes, { boxes: [box], length: LENGTH, pad: PAD, lap: LAP, steps: 3 }, ground)).toBe(true);
      const ends = edgeEnds([pieceOf('sector', CX, CY, R, R, ROT, HALF, SHARE)!], [box], LENGTH, PAD)[0]!;
      expect(ends.cut).toHaveLength(1);
      return { calls, dark: below.filter((c) => c.colour === COLOUR), pale: below.filter((c) => c.colour === PALE), top: below.filter((c) => c.colour === TOP), A: ends.cut[0]![0] / MID / STEP, B: ends.cut[0]![1] / MID / STEP, ends };
    };
    const first = (w: boolean): CutShape[] => [...(w ? Array.from({ length: 6 }, (_, j) => chord(j * 1.5, (j + 1) * 1.5, 0.2)) : Array.from({ length: 3 }, (_, j) => chord(j * 3, (j + 1) * 3, 0.19))), sector(9, 32)];
    const last = (w: boolean): CutShape[] => [sector(0, 23), ...(w ? Array.from({ length: 6 }, (_, j) => chord(23 + j * 1.5, 23 + (j + 1) * 1.5, 0.2)) : Array.from({ length: 3 }, (_, j) => chord(23 + j * 3, 23 + (j + 1) * 3, 0.19)))];
    /** The dark stroke's bare part under the pale outer half in a wedge from the step `a` to `b` (row 6): within the pale line's straight side there. */
    const bare = (a: number, b: number, rim = MID): Line => {
      const m = way((a + b) / 2);
      return [Math.cos(m), Math.sin(m), (rim - PAD - LAP) * Math.cos(((b - a) / 2) * STEP) + Math.cos(m) * CX + Math.sin(m) * CY];
    };
    /**
     * The test's own count of the dark stroke's cells on the met slices `m0` to `m1`: `only` are the ways where
     * the pale stroke lies whole. In each whole stretch the dark one is whole there and inside its bare part
     * between, in wedges a step wide at the most; each part a lap over the next, and a lap out at a fade's
     * strong end or a sector of the ground's, NONE AT THE PIECE'S OWN END. Its fades: three flat steps each, bare.
     */
    const cellsOfTwo = (got: ReturnType<typeof two>, lay: (whole: boolean) => readonly CutShape[], m0: number, m1: number, only: readonly (readonly [number, number])[], rim = MID): Cell[] => {
      const whole = lay(true).filter((q) => q.shape === 'box');
      const side = lay(false).filter((q) => q.shape === 'box');
      const cells: Cell[] = [];
      for (const [X, Y] of [[0, got.A], [got.B, 32]] as const) {
        const lo = Math.max(X, m0);
        const hi = Math.min(Y, m1);
        const out = (w: number): number => ((w === lo && lo === 0) || (w === hi && hi === 32) ? 0 : LAP);
        const bound = (u: number, v: number): void => {
          const n = Math.max(1, Math.ceil(v - u - 1e-9));
          for (let j = 0; j < n; j++) {
            const a = u + ((v - u) * j) / n;
            const b = u + ((v - u) * (j + 1)) / n;
            cells.push({ lines: [...wedge(way(a), way(b), out(a), out(b)), bare(a, b, rim)], alpha: 1, of: whole, name: `bare from ${a} to ${b}` });
          }
        };
        let from = lo;
        for (const [su, sv] of only) {
          const u = Math.max(lo, su);
          const v = Math.min(hi, sv);
          if (!(v > u)) continue;
          if (u > from) bound(from, u);
          cells.push({ lines: wedge(way(u), way(v), out(u), out(v)), alpha: 1, of: whole, name: `whole from ${u} to ${v}` });
          from = v;
        }
        if (hi > from) bound(from, hi);
      }
      for (const r of got.ends.ramps) {
        const a0 = r.from / MID / STEP;
        const a1 = r.to / MID / STEP;
        expect(a0).toBeGreaterThan(m0);
        expect(a1).toBeLessThan(m1);
        expect(a1 - a0).toBeLessThan(3);
        for (let q = 0; q < 3; q++) {
          const a = a0 + ((a1 - a0) * q) / 3;
          const b = a0 + ((a1 - a0) * (q + 1)) / 3;
          cells.push({ lines: [...wedge(way(a), way(b), 0, 0), bare(a, b, rim)], alpha: r.at + ((r.end - r.at) * (q + 0.5)) / 3, of: side, name: `step ${q + 1} of the fade from ${a0}` });
        }
      }
      return cells;
    };
    /** The cells at the whole strength in their order: which of them are whole, which bare. */
    const names = (cells: readonly Cell[]): string => cells.filter((c) => c.alpha === 1).map((c) => c.name.split(' ')[0]).join(' ');
    // The pale stroke's sector from 0.3 (or to 31.7) has 32 corners of its own, 31.7 / 32 of a ring's step apart.
    const OWN = 31.7 / 32;

    it('the first end, the pale stroke a straight piece over the first 0.3 steps: the dark one WHOLE from the piece\'s end, no lap out there; then bare in two wedges', () => {
      const got = two(first, [chord(0, 0.3, 0.1), paleSector(0.3, 32)], 4);
      // The scene, checked: the first whole stretch holds less than two of the pale sector's own steps; the second begins amid them.
      expect(got.A - 0.3).toBeGreaterThan(1.1);
      expect(got.A - 0.3).toBeLessThan(2 * OWN - 0.1);
      expect(got.B).toBeGreaterThan(0.3 + 5 * OWN + 0.05);
      expect(got.B).toBeLessThan(0.3 + 6 * OWN - 0.05);
      const cells = cellsOfTwo(got, first, 0, 9, [[0, 0.3], [0.3 + 6 * OWN, 32]]);
      expect(names(cells)).toBe('whole bare bare bare whole');
      expect(got.dark.filter((c) => c.shape === 'sector')).toEqual([asCame(sector(9, 32))]);
      asCells(got.dark, cells);
      expect(got.pale).toContainEqual({ ...chord(0, 0.3, 0.1), colour: PALE, alpha: 1 });
      expect(got.calls.filter((c) => c[6] === COLOUR)).toEqual([]);
    });

    it('the first end, the pale stroke one sector on the ring\'s own corners, the first stretch holding ONE step of it (never one step alone): the dark one bare from the piece\'s end in two wedges, no lap out at the end, a lap between', () => {
      const got = two(first, [paleSector(0, 32)], 3.4);
      expect(got.A).toBeGreaterThan(1.1);
      expect(got.A).toBeLessThan(1.9);
      expect(got.B).toBeGreaterThan(5.1);
      expect(got.B).toBeLessThan(5.9);
      const cells = cellsOfTwo(got, first, 0, 9, [[6, 32]]);
      expect(names(cells)).toBe('bare bare bare whole');
      asCells(got.dark, cells);
      expect(got.pale.filter((c) => c.shape === 'sector')).toEqual([{ ...paleSector(6, 32), colour: PALE, alpha: 1 }]);
    });

    it('the last end, the same pale sector, the last stretch holding one step of it: the dark one bare to the piece\'s end in two wedges, no lap out at the end', () => {
      const got = two(last, [paleSector(0, 32)], 28.6);
      expect(got.A).toBeGreaterThan(26.1);
      expect(got.A).toBeLessThan(26.9);
      expect(got.B).toBeGreaterThan(30.1);
      expect(got.B).toBeLessThan(30.9);
      const cells = cellsOfTwo(got, last, 23, 32, [[0, 26]]);
      expect(names(cells)).toBe('whole bare bare bare');
      expect(got.dark.filter((c) => c.shape === 'sector')).toEqual([asCame(sector(0, 23))]);
      asCells(got.dark, cells);
    });

    it('the last end, the pale stroke a straight piece over the last 0.3 steps: the dark one whole to the piece\'s end, no lap out there', () => {
      const got = two(last, [paleSector(0, 31.7), chord(31.7, 32, 0.1)], 27.3);
      // The scene, checked: each stretch ends or begins amid the pale sector's own steps.
      expect(got.A).toBeGreaterThan(25 * OWN + 0.1);
      expect(got.A).toBeLessThan(26 * OWN - 0.1);
      expect(got.B).toBeGreaterThan(29 * OWN + 0.1);
      expect(got.B).toBeLessThan(30 * OWN - 0.1);
      const cells = cellsOfTwo(got, last, 23, 32, [[0, 25 * OWN], [30 * OWN, 32]]);
      expect(names(cells)).toBe('whole bare bare whole');
      asCells(got.dark, cells);
      expect(got.pale).toContainEqual({ ...chord(31.7, 32, 0.1), colour: PALE, alpha: 1 });
    });
    // ROW 10. `met`'s `dry`: "the ways where it may lie WHOLE ... `dry`: ..." a stroke is asked where it lies whole
    // for the stroke under it, and nothing of it is laid by that asking.
    const paleChords = Array.from({ length: 6 }, (_, j) => chord(j * 1.5, (j + 1) * 1.5, 0.1));
    it('row 10: the pale stroke on the same met slices as the dark one: both whole there, a lap out at the fades\' strong ends alone, and the pale one laid ONCE (asked for the dark one, it lays nothing)', () => {
      const got = two(first, [...paleChords, paleSector(9, 32)], 4);
      asCells(got.dark, cellsOfTwo(got, first, 0, 9, [[0, 32]]));
      const cells: Cell[] = [
        { lines: wedge(way(0), way(got.A), 0, LAP), alpha: 1, of: paleChords, name: 'the pale stroke whole before the box' },
        { lines: wedge(way(got.B), way(9), LAP, LAP), alpha: 1, of: paleChords, name: 'the pale stroke whole beyond the box' },
      ];
      const whole = got.pale.filter((c) => c.shape !== 'sector' && c.alpha === 1);
      expect(whole.length).toBeGreaterThan(2);
      asCells(whole, cells, PALE);
      expect(got.pale.filter((c) => c.shape === 'sector')).toEqual([{ ...paleSector(9, 32), colour: PALE, alpha: 1 }]);
    });

    it('row 10: three strokes, the middle one wholly under the top one: it lies whole where the top one does and NOWHERE else (nothing of it is bare), no fade of it; the dark one whole where the middle one lies whole', () => {
      // The top stroke: the ring's outer 0.14 (its inner rim clear of the middle one's by more than a quarter of the narrowest stroke: two sides so near are one), one sector on the ring's own corners; the middle one its outer 0.1, straight pieces over the first nine steps.
      const topShare = (R - 0.14) / R;
      const topSector = (a: number, b: number): CutShape => ({ ...paleSector(a, b), p1: topShare });
      const got = two(first, [...paleChords, paleSector(9, 32)], 3.4, { share: topShare, lay: [topSector(0, 32)] });
      // The scene, checked: the first stretch holds one step of the top sector alone, the second begins before its sixth corner.
      expect(got.A).toBeGreaterThan(1.1);
      expect(got.A).toBeLessThan(1.9);
      expect(got.B).toBeGreaterThan(5.1);
      expect(got.B).toBeLessThan(5.9);
      expect(got.top.filter((c) => c.shape === 'sector')).toEqual([{ ...topSector(6, 32), colour: TOP, alpha: 1 }]);
      // The middle stroke: under the cut, its straight pieces from the step 6 to 9 at the whole strength, and nothing else straight.
      const middle = got.pale.filter((c) => c.shape !== 'sector');
      expect(middle.length).toBeGreaterThan(0);
      expect(middle.every((c) => c.alpha === 1)).toBe(true);
      asCells(middle, [{ lines: wedge(way(6), way(9), LAP, LAP), alpha: 1, of: paleChords, name: 'the middle stroke whole from 6 to 9' }], PALE);
      expect(got.calls.filter((c) => c[6] === PALE)).toEqual([]);
      // The dark stroke: bare under the top one's rim from the piece's end and to the step 6, whole from there.
      const cells = cellsOfTwo(got, first, 0, 9, [[6, 32]], R - 0.14);
      expect(names(cells)).toBe('bare bare bare whole');
      asCells(got.dark, cells);
    });
    it('row 11: the pale stroke whole only BEFORE the dark one\'s met slices in a stretch: the dark one is bare on them from their own beginning, a lap out there', () => {
      // The ground's lay of the dark stroke as in row 5 (met slices from 11.5 to 18.25). The pale one: a sector to the
      // step 11 and one from it, whose own corners are the ring's; the first stretch ends amid its second step, so
      // the pale stroke lies whole to the step 11 and no further, and again from the step 17.
      const lay = (w: boolean): CutShape[] => [S1, ...(w ? WHOLE : SIDE), S2];
      const got = two(lay, [paleSector(0, 11), paleSector(11, 32)], 14.6);
      expect(got.A).toBeGreaterThan(12.1);
      expect(got.A).toBeLessThan(12.9);
      expect(got.B).toBeGreaterThan(16.1);
      expect(got.B).toBeLessThan(16.9);
      expect(got.pale.filter((c) => c.shape === 'sector')).toEqual([{ ...paleSector(0, 11), colour: PALE, alpha: 1 }, { ...paleSector(17, 32), colour: PALE, alpha: 1 }]);
      const cells = cellsOfTwo(got, lay, M0, M1, [[0, 11], [17, 32]]);
      expect(names(cells)).toBe('bare bare bare whole');
      // The dark stroke's straight shapes on the met slices; before them, on its first sector's own side, boxes at
      // the whole strength beyond the step 10 (that sector is whole only as far as the pale stroke is; SEEN, their
      // number and places not asked here).
      const stepOf = (c: Under): number => Math.max(...cornersOf(c).map(([x, y]) => (Math.atan2(y - CY, x - CX) - FROM) / STEP));
      const straight = got.dark.filter((c) => c.shape !== 'sector');
      asCells(straight.filter((c) => stepOf(c) > M0 + 0.1 || c.shape === 'tri'), cells);
      const before = straight.filter((c) => stepOf(c) <= M0 + 0.1 && c.shape === 'box');
      expect(before.length).toBeGreaterThan(0);
      expect(before.every((c) => c.alpha === 1 && stepOf(c) > 10)).toBe(true);
      expect(got.dark.filter((c) => c.shape === 'sector')).toContainEqual(asCame(S2));
    });

    it('row 11: two strokes on a whole ring, a stretch that begins on a sector of the ground\'s a turn on from where the sector is said: the dark one lies whole on that sector from the pale one\'s first own corner there', () => {
      // The ring and the ground's lay of row 7; the pale stroke its outer half, laid by the ground in the same runs.
      // Each stroke's sector from the step 3 to 40 has 38 corners of its own, 37 / 38 of a ring's step apart.
      const ringLay = (share: number, broad: number): CutShape[] => [chord(0, 1.5, broad), chord(1.5, 3, broad), { ...sector(3, 40), p1: share }, { ...sector(40, 90), p1: share }, chord(90, 93, broad), chord(93, 96, broad)];
      const ring = recorded((lay) => lay('annulus', CX, CY, R, R, FROM, SHARE));
      const paleRing = recorded((lay) => lay('annulus', CX, CY, R, R, FROM, paleShare));
      const below: Under[] = [];
      const sink = { add: () => undefined, picture: () => undefined } as unknown as WorldSink;
      const under = { add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number) => { below.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, picture: () => undefined } as unknown as WorldSink;
      const ground: Ground = { under, of: (l) => (l.p0 === paleShare ? ringLay(paleShare, 0.1) : ringLay(SHARE, 0.2)) };
      const m = way(97.2);
      const box: LaidBox = { x0: CX + MID * Math.cos(m) - 0.3, y0: CY + MID * Math.sin(m) - 0.3, x1: CX + MID * Math.cos(m) + 0.3, y1: CY + MID * Math.sin(m) + 0.3 };
      expect(fadedLine(sink, ring, [{ colour: COLOUR, laid: ring }, { colour: PALE, laid: paleRing }], { boxes: [box], length: LENGTH, pad: PAD, lap: LAP, steps: 3 }, ground)).toBe(true);
      const ends = edgeEnds([ring[0]!.piece!], [box], LENGTH, PAD)[0]!;
      // The scene, checked: the fade beyond the box ends on that sector, within its first own step.
      const B = ends.ramps[1]!.to / MID / STEP - FROM / STEP - 96;
      expect(B).toBeGreaterThan(3.1);
      expect(B).toBeLessThan(3 + 37 / 38 - 0.1);
      for (const colour of [COLOUR, PALE]) {
        // Of each stroke, the sectors laid on that sector's span: whole steps from its second corner to its end, 37 of its 38 together.
        const on = below.filter((c) => c.colour === colour && c.shape === 'sector' && c.alpha === 1 && c.rot - c.p0! > way(3) - 1e-9 && c.rot + c.p0! < way(40) + 1e-9);
        expect(on.length).toBeGreaterThan(0);
        expect(Math.min(...on.map((c) => c.rot - c.p0!))).toBeCloseTo(way(3 + 37 / 38), 9);
        expect(Math.max(...on.map((c) => c.rot + c.p0!))).toBeCloseTo(way(40), 9);
        expect(on.reduce((sum, c) => sum + 2 * c.p0!, 0)).toBeCloseTo(37 * (37 / 38) * STEP, 6);
      }
    });
    for (const at of [97.6, 20]) {
      it(`row 12: two strokes on the whole ring, the pale one's sector there begun half a step later (its own corners elsewhere), a box at the step ${at}: the dark one whole on that sector only between its own corners inside the pale one's whole steps`, () => {
        // The pale stroke's lay: straight pieces to the step 3.5, a sector from 3.5 to 40 (38 own corners, 36.5 / 38 apart), the rest as the dark one's.
        const DO = 37 / 38;
        const PO = 36.5 / 38;
        const darkLay: CutShape[] = [chord(0, 1.5, 0.2), chord(1.5, 3, 0.2), sector(3, 40), sector(40, 90), chord(90, 93, 0.2), chord(93, 96, 0.2)];
        const paleLay: CutShape[] = [chord(0, 1.5, 0.1), chord(1.5, 3.5, 0.1), { ...sector(3.5, 40), p1: paleShare }, { ...sector(40, 90), p1: paleShare }, chord(90, 93, 0.1), chord(93, 96, 0.1)];
        const ring = recorded((lay) => lay('annulus', CX, CY, R, R, FROM, SHARE));
        const paleRing = recorded((lay) => lay('annulus', CX, CY, R, R, FROM, paleShare));
        const below: Under[] = [];
        const sink = { add: () => undefined, picture: () => undefined } as unknown as WorldSink;
        const under = { add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number) => { below.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); }, picture: () => undefined } as unknown as WorldSink;
        const ground: Ground = { under, of: (l) => (l.p0 === paleShare ? paleLay : darkLay) };
        const m = way(at);
        const box: LaidBox = { x0: CX + MID * Math.cos(m) - 0.3, y0: CY + MID * Math.sin(m) - 0.3, x1: CX + MID * Math.cos(m) + 0.3, y1: CY + MID * Math.sin(m) + 0.3 };
        expect(fadedLine(sink, ring, [{ colour: COLOUR, laid: ring }, { colour: PALE, laid: paleRing }], { boxes: [box], length: LENGTH, pad: PAD, lap: LAP, steps: 3 }, ground)).toBe(true);
        const ends = edgeEnds([ring[0]!.piece!], [box], LENGTH, PAD)[0]!;
        const steps = (w: number): number => { const s = w / MID / STEP - FROM / STEP; return s > 50 ? s - 96 : s; };
        const A = steps(ends.cut[0]![0]);
        const B = steps(ends.cut[0]![1]);
        const on = (colour: number): Under[] => below.filter((c) => c.colour === colour && c.shape === 'sector' && c.alpha === 1 && c.rot - c.p0! > way(3) - 1e-9 && c.rot + c.p0! < way(40) + 1e-9);
        /** The spans of a stroke's whole sectors there, in steps, those that touch made one. */
        const spans = (colour: number): [number, number][] => {
          const out: [number, number][] = [];
          for (const [u, v] of on(colour).map((c): [number, number] => [(c.rot - c.p0! - FROM) / STEP, (c.rot + c.p0! - FROM) / STEP]).sort((x, y) => x[0] - y[0])) {
            const last = out[out.length - 1];
            if (last && u - last[1] < 1e-9) last[1] = v;
            else out.push([u, v]);
          }
          return out;
        };
        const up = (from: number, step: number, w: number): number => from + Math.ceil((w - from) / step - 1e-9) * step;
        const down = (from: number, step: number, w: number): number => from + Math.floor((w - from) / step + 1e-9) * step;
        // Beyond the box: the pale stroke whole from its first own corner in the stretch, the dark one from ITS first corner at or beyond that.
        const paleFrom = up(3.5, PO, B);
        const darkFrom = up(3, DO, paleFrom);
        // The scene, checked: a corner of the dark stroke's own lies in the stretch before the pale one's first.
        expect(up(3, DO, B)).toBeLessThan(darkFrom - 0.5);
        const near = (n: number): unknown => expect.closeTo(n, 9);
        if (at > 50) {
          expect(spans(PALE)).toEqual([[near(paleFrom), near(40)]]);
          expect(spans(COLOUR)).toEqual([[near(darkFrom), near(40)]]);
        } else {
          // Before the box (the stretch's END, a turn on): the pale stroke whole to its last own corner there, the dark one to ITS last corner at or before that.
          const paleTo = down(3.5, PO, A);
          const darkTo = down(3, DO, paleTo);
          expect(down(3, DO, A)).toBeGreaterThan(darkTo + 0.5);
          expect(spans(PALE)).toEqual([[near(3.5), near(paleTo)], [near(paleFrom), near(40)]]);
          expect(spans(COLOUR)).toEqual([[near(3), near(darkTo)], [near(darkFrom), near(40)]]);
        }
      });
    }
  });
});
