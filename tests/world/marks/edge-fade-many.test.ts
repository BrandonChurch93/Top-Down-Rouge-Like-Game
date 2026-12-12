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
import { describe, expect, it } from 'vitest';
import type { LaidBox, WorldSink } from '../../../src/contracts/world';
import { fadedLine, recorded, type FadeAsk, type FadeStroke, type Laid } from '../../../src/world/marks/edge-fade';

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
});
