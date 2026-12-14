// O2685 (the keeper's row): statements of the marks' files that no test of the marks' list reached, each
// held here by a card laid by hand. No ride: every case is a card, a box and a sink of the test's own.
// The file names of the statements are those of the marks' painter's head (MARKS 215).
//
//   edge-fade.ts  `less`: a later stroke in the midst of an earlier one's breadth (two parts: no one box).
//                 `arcRun`, `roundOf` (no corners known) and the ways of `fadedLine` for a round piece whose
//                 corners are not known: the ramp's straight runs, the ladder of ways, the straight boxes.
//                 `groundRuns`: the ground's lay of a round piece that has ends of its own (a cone's rim).
//   hole.ts       `allOf`: the shorter way of the first cutter, cut by the others. `partIn`: a box.
//                 `cutSink`: a picture is passed on.
//   shapes.ts     `stroke`: the two sides of a wedge not grown.
//   paint.ts      `shareOf`: two discs of one middle. `faint`: a step of a fade at a share of its strength.
//   chevrons.ts   `ring`: a chevron too small to hold its line is laid whole.
//
// Not held, by their own guards (told to the marks' painter): `acrossOf`'s last line (edge-fade.ts: two
// pieces of one kind are both arcs or both bars), `bar`'s arm for a slant that runs ahead (chevrons.ts:
// every caller's slant runs behind unless a line's breadth is less than nothing) and `boltFront`'s last
// line (bolt-one.ts: the last piece of a bolt has no bend after it).
//
// Reached here but NOT held (these tests stay green without them; told to the marks' painter): in
// `groundRuns` the whole turns added to a sector's way (the cut says each sector within its piece's own
// ways, so nothing is added for any card laid here); in `fadedLine` the guard of `straight` against a
// stretch of no length; in `cutSink` the picture passed on (the sink made over the other passes it by itself).
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { laneChevrons } from '../../../src/world/marks/chevrons';
import { fadedLine, recorded } from '../../../src/world/marks/edge-fade';
import { allOf, area, cutSink, lessOf, partIn, type Cutter } from '../../../src/world/marks/hole';
import { cardOf, paintNumbers, widths } from '../../../src/world/marks/index';
import { PATCH } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { stroke, type Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';
import { count, item, kindOf, recorder, strengthAt, type Part } from './raster';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const N = paintNumbers();
const TURN = Math.PI * 2;
// The test's own: the length of a point in L (the near view), and how near two numbers are one.
const POINT_L = 1 / 80;
const SAME = 1e-9;

type Open = { -readonly [K in keyof WorldSink]: WorldSink[K] };

/** What a painter lays through a bare `lay`, as parts at full strength. */
function laidBy(lays: (lay: Lay) => void): Part[] {
  const parts: Part[] = [];
  lays((shape, x, y, sx, sy, rot, p0 = 0, p1 = 0) => {
    parts.push({ shape, x, y, sx, sy, rot, colour: 0, alpha: 1, p0, p1 });
  });
  return parts;
}

/** How strong the paint is on a place: each part laid over what lies beneath it (two halves are three quarters; a whole part is whole). */
const seen = (parts: readonly Part[], x: number, y: number): number => 1 - parts.reduce((left, p) => left * (1 - strengthAt(p, x, y)), 1);

/** The strongest single part on a place. */
const strongest = (parts: readonly Part[], x: number, y: number): number => parts.reduce((most, p) => Math.max(most, strengthAt(p, x, y)), 0);

const inBox = (b: LaidBox, x: number, y: number): boolean => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1;

describe('edge-fade.ts: a round piece whose corners are not known (a round that its line fills)', () => {
  // The test's own: a round of this radius, its line broader than it (shapes.ts lays one ring of no hole,
  // whose corners `roundOf` does not know); how far a straight box may lie off the circle; the line's colour.
  const R = 0.2;
  const PAD = 0.004;
  const COLOUR = 7;
  // The radii asked, as shares of the round's: the last as near the rim as a straight box of the widest
  // run reaches in its middle (half of 1 - cos of a sixteenth of a half turn short of the rim: 0.0096).
  const SHARES = [0.3, 0.7, 0.985];
  // The ways asked on a walk.
  const WAYS = 720;

  const faded = (boxes: readonly LaidBox[], length: number): { ok: boolean; parts: Part[] } => {
    const band = recorded((lay) => stroke(lay, { kind: 'round', x: 0, y: 0, r: R, hole: 0 }, 0, R * 2.5));
    const got = recorder();
    const ok = fadedLine(got.sink, band, [{ colour: COLOUR, laid: band }], { boxes, length, pad: PAD, lap: 0, steps: 3 });
    return { ok, parts: got.parts };
  };

  /**
   * From the way `from`, where the line is whole, as far as `reach` each way round: the line is whole at
   * first; the strongest part on a place is never stronger the farther on (a ramp is laid run by run, a
   * flat box under a fading one, and two runs lie over one another by a sliver: so it is asked of the
   * single parts, not of what they come to together); the line is nothing in a box, and once it is nothing
   * stays so to the end of the walk. Gives how many places it found in a fade.
   */
  const fadesFrom = (parts: readonly Part[], boxes: readonly LaidBox[], from: number, reach: number): number => {
    let fading = 0;
    for (const share of SHARES) {
      for (const side of [-1, 1]) {
        let last = 1;
        let ended = false;
        for (let k = 0; k <= WAYS; k++) {
          const way = from + (side * reach * k) / WAYS;
          const x = R * share * Math.cos(way);
          const y = R * share * Math.sin(way);
          const s = seen(parts, x, y);
          const where = `share ${share}, way ${way.toFixed(4)}`;
          if (k === 0) expect(s, `whole at the start: ${where}`).toBeGreaterThan(1 - SAME);
          const most = strongest(parts, x, y);
          expect(most, `no part stronger toward a box: ${where}`).toBeLessThanOrEqual(last + SAME);
          if (boxes.some((b) => inBox(b, x, y))) expect(s, `nothing in a box: ${where}`).toBe(0);
          if (ended) expect(s, `nothing again once the line has ended: ${where}`).toBe(0);
          if (s > SAME && s < 1 - SAME) fading++;
          if (s <= SAME) ended = true;
          last = most;
        }
        expect(ended, `share ${share}, side ${side}: the walk ends in nothing`).toBe(true);
      }
    }
    return fading;
  };

  /** Nothing of the line lies beyond the round by more than a straight box may lie off it. */
  const within = (parts: readonly Part[]): void => {
    for (let k = 0; k < WAYS * 2; k++) {
      const way = (TURN * k) / (WAYS * 2);
      expect(seen(parts, (R + PAD * 1.5) * Math.cos(way), (R + PAD * 1.5) * Math.sin(way)), `beyond the round, way ${way.toFixed(4)}`).toBe(0);
    }
    for (const p of parts) {
      expect(p.colour).toBe(COLOUR);
      expect(Math.abs(p.sx) > SAME && Math.abs(p.sy) > SAME, 'a part of no size').toBe(true);
    }
  };

  const sectors = (parts: readonly Part[]): Part[] => parts.filter((p) => p.shape === 'sector');
  const flat = (parts: readonly Part[]): Part[] => parts.filter((p) => p.shape === 'box');

  it('one box on its side: the whole stretch is a true part of the round on whole steps of the ladder, a straight box at each end of it, and a fade at each cut end', () => {
    const box: LaidBox = { x0: R / 2, y0: -R / 4, x1: R * 2, y1: R / 4 };
    const { ok, parts } = faded([box], 0.08);
    expect(ok).toBe(true);
    const whole = sectors(parts);
    expect(whole.length).toBe(1);
    const sector = whole[0]!;
    // The round's own part: its middle, its radius, no hole, at full strength, about the way off the box.
    expect([sector.x, sector.y, sector.sx, sector.sy, sector.p1, sector.alpha]).toEqual([0, 0, R, R, 0, 1]);
    expect(Math.cos(sector.rot)).toBeCloseTo(-1, 9);
    expect(sector.p0).toBeGreaterThan(Math.PI / 4);
    expect(sector.p0).toBeLessThan(Math.PI);
    // A straight box beside the sector at each of its ends, at full strength.
    expect(flat(parts).filter((p) => p.alpha === 1).length).toBeGreaterThanOrEqual(2);
    expect(parts.some((p) => kindOf(p.shape) === 'fading')).toBe(true);
    expect(fadesFrom(parts, [box], Math.PI, Math.PI)).toBeGreaterThan(0);
    within(parts);
  });

  it('two boxes with a stretch between them shorter than a step of the ladder: the stretch is one straight box and no part of the round', () => {
    const boxes: LaidBox[] = [{ x0: R / 10, y0: -1, x1: 1, y1: 1 }, { x0: -1, y0: -1, x1: -R / 10, y1: 1 }];
    const { ok, parts } = faded(boxes, 0.01);
    expect(ok).toBe(true);
    expect(sectors(parts).length).toBe(0);
    // One whole box above the middle and one below it.
    expect(flat(parts).map((p) => Math.sign(p.y)).sort()).toEqual([-1, 1]);
    for (const up of [1, -1]) expect(fadesFrom(parts, boxes, (up * Math.PI) / 2, Math.PI / 2)).toBeGreaterThan(0);
    within(parts);
  });

  it('two boxes with a stretch between them longer than a step of the ladder that holds no whole step: the stretch is two straight boxes side by side', () => {
    // The boxes' near sides stand where the ways half a radian off the upright meet the rim.
    const side = R * Math.sin(0.5);
    const boxes: LaidBox[] = [{ x0: side, y0: -1, x1: 1, y1: 1 }, { x0: -1, y0: -1, x1: -side, y1: 1 }];
    const { ok, parts } = faded(boxes, 0.02);
    expect(ok).toBe(true);
    expect(sectors(parts).length).toBe(0);
    // Two whole boxes above the middle, one on each side of the upright, and two below it.
    expect(flat(parts).map((p) => [Math.sign(p.x), Math.sign(p.y)].join()).sort()).toEqual(['-1,-1', '-1,1', '1,-1', '1,1']);
    for (const p of flat(parts)) expect(p.alpha).toBe(1);
    for (const up of [1, -1]) expect(fadesFrom(parts, boxes, (up * Math.PI) / 2, Math.PI / 2)).toBeGreaterThan(0);
    within(parts);
  });
});

describe('edge-fade.ts: a later stroke in the midst of an earlier one', () => {
  it('the earlier would be left in two parts, which no one box is: nothing is laid and the caller is told; a later stroke on the earlier one\'s outer side is laid', () => {
    // The test's own: a ring's line from 0.7 to 1 of its radius; a later line from 0.8 to 0.9, and one from 0.9 to 1; a box on the rim.
    const ring = (r: number, w: number): ReturnType<typeof recorded> => recorded((lay) => stroke(lay, { kind: 'round', x: 0, y: 0, r, hole: 0 }, 0, w));
    const band = ring(1, 0.3);
    const ask = { boxes: [{ x0: 0.8, y0: -0.1, x1: 1.2, y1: 0.1 }], length: 0.2, pad: 0.004, lap: 0, steps: 3 };
    const midst = recorder();
    expect(fadedLine(midst.sink, band, [{ colour: 7, laid: band }, { colour: 8, laid: ring(0.9, 0.1) }], ask)).toBe(false);
    expect(midst.parts).toEqual([]);
    const outer = recorder();
    expect(fadedLine(outer.sink, band, [{ colour: 7, laid: band }, { colour: 8, laid: ring(1, 0.1) }], ask)).toBe(true);
    expect(outer.parts.length).toBeGreaterThan(0);
  });
});

describe('hole.ts', () => {
  it('allOf: the shorter way of the first of several is cut by the others; where the first knows none, none', () => {
    // The first takes nothing and knows a shorter way for a ring's part of a radius of 1 at most: the square about it.
    const first: Cutter = {
      meets: () => false,
      parts: (p) => [p],
      slices: (x, y, r) => (r > 1 ? null : [[x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r]]),
    };
    // The two others take the left half of the plane and the lower half.
    const left = lessOf([[1, 0, 0]]);
    const low = lessOf([[0, 1, 0]]);
    const got = allOf([first, left, low]).slices!(0, 0, 1, 0, 0, TURN, 0.01, 0);
    expect(got).not.toBeNull();
    // What is left of the square of the side 2: its upper right quarter.
    expect(got!.reduce((sum, p) => sum + area(p), 0)).toBeCloseTo(1, 9);
    for (const p of got!) for (const v of p) expect(v).toBeGreaterThanOrEqual(-SAME);
    expect(allOf([first, left, low]).slices!(0, 0, 2, 0, 0, TURN, 0.01, 0)).toBeNull();
    // Several of which the first knows no shorter way know none.
    expect(allOf([left, low]).slices).toBeUndefined();
  });

  it('partIn: a box inside every line is left to the caller; a box a line crosses is laid as its part on the near side, once; a box beyond a line is nothing', () => {
    // The test's own: a box that is no square, turned; the places asked, a step apart and off the round places.
    const BOX = { x: 0.4, y: -0.3, sx: 1.2, sy: 0.5, rot: 0.7 };
    const STEP = 0.021;
    const CLEAR = 0.004;
    const cos = Math.cos(BOX.rot);
    const sin = Math.sin(BOX.rot);
    const cut = (lines: readonly (readonly [number, number, number])[]): { whole: boolean; parts: Part[] } => {
      let whole = false;
      const parts = laidBy((lay) => {
        whole = partIn(lay, 'box', BOX.x, BOX.y, BOX.sx, BOX.sy, BOX.rot, lines);
      });
      return { whole, parts };
    };
    // A line far beyond the box on every side of it: inside them all.
    const far: [number, number, number][] = [[1, 0, 9], [-1, 0, 9], [0, 1, 9], [0, -1, 9]];
    expect(cut(far)).toEqual({ whole: true, parts: [] });
    // A line the whole box lies beyond.
    expect(cut([[1, 0, -9]])).toEqual({ whole: false, parts: [] });
    // Four lines, each cutting one corner of the box off: square to the way from the middle to that corner, at 0.6 of it.
    for (const [u, v] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const) {
      const cx = u * BOX.sx * cos - v * BOX.sy * sin;
      const cy = u * BOX.sx * sin + v * BOX.sy * cos;
      const len = Math.hypot(cx, cy);
      const line: [number, number, number] = [cx / len, cy / len, (cx / len) * BOX.x + (cy / len) * BOX.y + len * 0.6];
      const { whole, parts } = cut([...far, line]);
      expect(whole).toBe(false);
      let kept = 0;
      let taken = 0;
      for (let y = BOX.y - 1; y < BOX.y + 1; y += STEP) {
        for (let x = BOX.x - 1; x < BOX.x + 1; x += STEP) {
          const a = ((x - BOX.x) * cos + (y - BOX.y) * sin) / BOX.sx;
          const b = (-(x - BOX.x) * sin + (y - BOX.y) * cos) / BOX.sy;
          // How deep in the box the place lies (less than nothing: outside it) and how far on the line's near side.
          const deep = Math.min((0.5 - Math.abs(a)) * BOX.sx, (0.5 - Math.abs(b)) * BOX.sy);
          const near = line[2] - line[0] * x - line[1] * y;
          if (Math.abs(deep) < CLEAR || Math.abs(near) < CLEAR) continue;
          const mine = deep > 0 && near > 0;
          expect(count(parts, x, y), `corner ${u}, ${v}: place ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(mine ? 1 : 0);
          if (mine) kept++;
          else if (deep > 0) taken++;
        }
      }
      expect(kept).toBeGreaterThan(0);
      expect(taken).toBeGreaterThan(0);
    }
  });

  it('cutSink: a picture is passed on to the sink beneath, word for word', () => {
    const seen: unknown[][] = [];
    const base: WorldSink = { ...recorder().sink, picture: (...words) => { seen.push(words); } };
    cutSink(base, lessOf([[1, 0, 0]]), 0.01).picture('a frame', 1, 2, 3, 4, 0.5, 6, 0.7, 0.8, 0.9, true);
    expect(seen).toEqual([['a frame', 1, 2, 3, 4, 0.5, 6, 0.7, 0.8, 0.9, true]]);
  });
});

describe('shapes.ts: the line of a wedge that is not grown', () => {
  it('its two sides are straight lines on the card\'s own sides, inside the wedge, from the hole to the rim', () => {
    // The test's own: the line's breadth; the shares of a side's length asked.
    const W = 0.05;
    for (const hole of [0, 0.4]) {
      const card = { kind: 'wedge' as const, x: 1.3, y: -0.6, r: 1.5, hole, dir: 0.5, half: 0.6 };
      const parts = laidBy((lay) => stroke(lay, card, 0, W));
      const sides = parts.filter((p) => p.shape === 'box');
      expect(sides.length).toBe(2);
      for (const p of sides) {
        expect(p.sx).toBeCloseTo(card.r - hole, 9);
        expect(p.sy).toBeCloseTo(W, 9);
      }
      for (const side of [-1, 1]) {
        const e = card.dir + side * card.half;
        // Square to the side, into the wedge.
        const ix = Math.cos(e - (side * Math.PI) / 2);
        const iy = Math.sin(e - (side * Math.PI) / 2);
        const at = (along: number, into: number): [number, number] => [card.x + Math.cos(e) * along + ix * into, card.y + Math.sin(e) * along + iy * into];
        for (const share of [0.5, 0.95]) {
          const along = hole + (card.r - hole) * share;
          expect(count(sides, ...at(along, W / 2)), `hole ${hole}, side ${side}, share ${share}: on the line`).toBe(1);
          expect(count(parts, ...at(along, -W / 2)), `hole ${hole}, side ${side}, share ${share}: outside the wedge`).toBe(0);
          expect(count(sides, ...at(along, W * 1.5)), `hole ${hole}, side ${side}, share ${share}: inside the line`).toBe(0);
        }
        // The line's first end (with no hole the two sides' lines meet at the wedge's point: asked a little off it).
        expect(count(sides, ...at(hole + (card.r - hole) * (hole > 0 ? 0.02 : 0.1), W / 2)), `hole ${hole}, side ${side}: the line's first end`).toBe(1);
        if (hole > 0) expect(count(parts, ...at(hole / 2, W / 2)), `hole ${hole}, side ${side}: in the hole`).toBe(0);
      }
    }
  });
});

describe('paint.ts', () => {
  it('shareOf: of two discs of one middle the greater has the whole field and the lesser lays nothing', () => {
    // The test's own: a lingering patch (patch.test.ts), its place, its radius, its ticks; the step of the places asked.
    const AT = { x: 3.1, y: -1.7 };
    const RADIUS = 0.7;
    const STEP = 0.0213;
    const patch = (cast?: WorldItem['cast']): WorldItem => item('hazard', { look: 'circle.Graze', form: 'live', ...AT, size: RADIUS, t: 1, liveAt: 100, endAt: 280, mark: PATCH.word, ...(cast ? { cast } : {}) });
    const painted = (it: WorldItem): Part[] => {
      const got = recorder(POINT_L, 145);
      hazard(it, got.sink);
      return got.parts;
    };
    /** Whether the wash lies on every place of the patch's own disc, short of its rim. */
    const washed = (parts: readonly Part[]): boolean => {
      const wash = parts.filter((p) => p.colour === N.palette.fill);
      for (let y = AT.y - RADIUS; y < AT.y + RADIUS; y += STEP) {
        for (let x = AT.x - RADIUS; x < AT.x + RADIUS; x += STEP) {
          if (Math.hypot(x - AT.x, y - AT.y) < RADIUS * 0.97 && count(wash, x, y) === 0) return false;
        }
      }
      return wash.length > 0;
    };
    expect(washed(painted(patch()))).toBe(true);
    // The lesser of the two: the whole patch lies in the other's share.
    expect(painted(patch([{ ...AT, r: RADIUS }, { ...AT, r: RADIUS * 1.5 }]))).toEqual([]);
    // The greater: nothing of it is the other's.
    expect(washed(painted(patch([{ ...AT, r: RADIUS }, { ...AT, r: RADIUS / 2 }])))).toBe(true);
    // Two that are one disc: the first of the list has it all.
    expect(washed(painted(patch([{ ...AT, r: RADIUS }, { ...AT, r: RADIUS }])))).toBe(true);
  });

  it('faint: beside a box the line of a holed ring is laid in flat steps, each at a share of its strength', () => {
    // The test's own: a ring whose hole is two thirds of it, live; a box over its rim; the scene's tick.
    const ring = item('hazard', { look: 'ring.Heavy', form: 'live', x: 3, y: 2, size: 0.6614, size2: 0.4431, t: 1, liveAt: 500, line: true, edges: true });
    const box: LaidBox = { x0: 3.0972, y0: 1.4015, x1: 3.6984, y1: 2.0026 };
    const painted = (rider: LaidBox | null, now = 520, flashing?: string): Part[] => {
      const got = recorder(POINT_L, now);
      const sink = got.sink as Open;
      sink.riderBox = () => rider;
      sink.coverBox = () => null;
      if (flashing !== undefined) sink.flashing = flashing;
      hazard(ring, sink);
      return got.parts;
    };
    const whole = painted(null);
    expect(whole.length).toBeGreaterThan(0);
    for (const p of whole) expect(p.alpha).toBe(1);
    const cut = painted(box);
    const steps = cut.filter((p) => kindOf(p.shape) !== 'fading' && p.alpha > SAME && p.alpha < 1 - SAME);
    expect(steps.length).toBeGreaterThan(0);
    // More than one step of the fade, and no part stronger than the line.
    expect(new Set(steps.map((p) => p.alpha.toFixed(6))).size).toBeGreaterThan(1);
    for (const p of cut) expect(p.alpha).toBeLessThanOrEqual(1);
    // Nothing of the line in the box.
    for (let y = box.y0 + 0.01; y < box.y1; y += 0.0213) for (let x = box.x0 + 0.01; x < box.x1; x += 0.0213) expect(seen(cut, x, y), `in the box: ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
    // All else is the sink's own, the player's word of `flashing` too: on the strike's first tick a step
    // wears the dark edge pale where the word is on, and dark where it is not (the setting's start is on).
    const faintOf = (word: string): Part[] => painted(box, ring.liveAt, word).filter((p) => kindOf(p.shape) !== 'fading' && p.alpha > SAME && p.alpha < 1 - SAME);
    expect(faintOf('on').length).toBeGreaterThan(0);
    expect(faintOf('on').filter((p) => p.colour === N.edge).length).toBe(0);
    expect(faintOf('reduced').filter((p) => p.colour === N.edge).length).toBeGreaterThan(0);
  });
});

describe('chevrons.ts', () => {
  it('ring: a chevron too small to hold its pale line is laid whole in it (the far view); in the near view the line is a line', () => {
    // The test's own: a lane with square ends; where its two chevrons stand; the step of the places asked.
    const card = { kind: 'lane' as const, x: 0, y: 0, x2: 6, y2: 0, r: 0.3, square: true };
    const STEP = 0.0113;
    const nothing: Lay = () => undefined;
    const laid = (pointL: number): { ok: boolean; pale: Part[]; body: Part[] } => {
      const w = widths(N, pointL, true);
      let ok = false;
      const body: Part[] = [];
      const pale = laidBy((lay) => {
        body.push(...laidBy((fill) => {
          ok = laneChevrons(card, 0.5, nothing, lay, N.outsetL, w, { train: false, filled: true }, fill);
        }));
      });
      return { ok, pale, body };
    };
    /** Of the places of the chevrons' bodies: how many the pale line leaves bare, and the most pale parts on one place. */
    const read = (pale: readonly Part[], body: readonly Part[]): { places: number; bare: number; most: number } => {
      let places = 0;
      let bare = 0;
      let most = 0;
      for (let y = -card.r; y < card.r; y += STEP) {
        for (let x = 0; x < card.x2; x += STEP) {
          const on = count(pale, x, y);
          most = Math.max(most, on);
          if (count(body, x, y) === 0) continue;
          places++;
          if (on === 0) bare++;
        }
      }
      return { places, bare, most };
    };
    const far = laid(1 / 10);
    expect(far.ok).toBe(true);
    const whole = read(far.pale, far.body);
    expect(whole.places).toBeGreaterThan(0);
    // The whole chevron: no place of its body is bare of the pale, and its two arms do not lie over one another.
    expect(whole.bare).toBe(0);
    expect(whole.most).toBe(1);
    const near = laid(POINT_L);
    expect(near.ok).toBe(true);
    expect(read(near.pale, near.body).bare).toBeGreaterThan(0);
  });
});

describe('edge-fade.ts: the ground\'s lay of a rim that has ends of its own (a cone with a strip through it, a pixel said)', () => {
  // Two ways the cone looks: one with its rim on one side of the half turn, one with its rim across it.
  it.each([0.5, 2.9])('a cone that looks the way %f, a box on its rim: away from the box every line is as it is with no box, nothing of a line lies in the box, and between the two the line fades', (angle) => {
    // The test's own: a live cone; a strip through it (edge-fade.test.ts, `holeAt`); a small box on its rim,
    // off the strip; half a point as the pixel; the step of the places asked and how far from the box a
    // place is called away from it (more than the fade's length and the box's own breadth together).
    const bare = item('hazard', { look: 'sector.Hit', x: 10.3, y: 8.1, size: 1.5, angle, arc: 0.6, form: 'live', t: 1, liveAt: 500 });
    const c = cardOf(bare);
    const along = c.r + 1.5;
    const strip = angle - 0.2;
    const hole = { x: c.x - along * Math.cos(strip), y: c.y - along * Math.sin(strip), x2: c.x + along * Math.cos(strip), y2: c.y + along * Math.sin(strip), size: 0.22, size2: along, angle: strip };
    const mark = { ...bare, hole, line: true, edges: true } as WorldItem;
    const rim = c.r + N.outsetL;
    const BOX = 0.05;
    const STEP = 0.0271;
    const AWAY = 0.6;
    const PIXEL = POINT_L / 2;
    const bx = c.x + rim * Math.cos(angle + 0.45);
    const by = c.y + rim * Math.sin(angle + 0.45);
    const box: LaidBox = { x0: bx - BOX, y0: by - BOX, x1: bx + BOX, y1: by + BOX };
    const painted = (rider: LaidBox | null): Part[] => {
      const got = recorder(POINT_L, 520);
      const sink = got.sink as Open;
      sink.riderBox = () => rider;
      sink.coverBox = () => null;
      sink.pixelL = PIXEL;
      hazard(mark, sink);
      return got.parts;
    };
    const whole = painted(null);
    const cut = painted(box);
    expect(cut.some((p) => kindOf(p.shape) === 'fading')).toBe(true);
    const colours = [...new Set(whole.map((p) => p.colour))];
    let away = 0;
    let lined = 0;
    let fading = 0;
    for (const colour of colours) {
      const was = whole.filter((p) => p.colour === colour);
      const is = cut.filter((p) => p.colour === colour);
      for (let y = c.y - rim - 0.1; y < c.y + rim + 0.1; y += STEP) {
        for (let x = c.x - rim - 0.1; x < c.x + rim + 0.1; x += STEP) {
          const before = seen(was, x, y);
          const after = seen(is, x, y);
          const where = `colour ${colour.toString(16)}, place ${x.toFixed(3)}, ${y.toFixed(3)}`;
          if (inBox(box, x, y)) {
            expect(after, `in the box: ${where}`).toBe(0);
            continue;
          }
          // A place on the edge of a part (a pixel's lap of one piece over the next) is not asked.
          if ([[PIXEL * 2, 0], [-PIXEL * 2, 0], [0, PIXEL * 2], [0, -PIXEL * 2]].some(([ex, ey]) => seen(was, x + ex!, y + ey!) !== before)) continue;
          expect(after, `no stronger than with no box: ${where}`).toBeLessThanOrEqual(before);
          if (Math.hypot(x - bx, y - by) > AWAY) {
            expect(after, `away from the box: ${where}`).toBe(before);
            away++;
            if (before > 0) lined++;
          } else if (after > SAME && after < before - SAME) fading++;
        }
      }
    }
    expect(away).toBeGreaterThan(0);
    expect(lined).toBeGreaterThan(0);
    expect(fading).toBeGreaterThan(0);
  });
});
