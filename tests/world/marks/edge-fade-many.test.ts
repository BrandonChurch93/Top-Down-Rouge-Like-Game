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
import { describe, expect, it } from 'vitest';
import type { LaidBox, WorldSink } from '../../../src/contracts/world';
import { fadedLine, recorded, type FadeAsk, type FadeStroke, type Laid } from '../../../src/world/marks/edge-fade';
import { cutSink, lessOf, type Cutter } from '../../../src/world/marks/hole';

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
