// A LANE'S CHEVRONS, ASKED OF THE PAINTER'S OWN PIECE (chevrons.ts, laneChevrons) WITH THE TEST'S OWN LANES,
// OUTSETS AND LINE WIDTHS: where it says no, what it lays when asked with no word of how, the open look's
// arms and round ends, the filled look on lanes the game's tests do not lay (round ends, lines so broad that
// the chevron is narrowed, a chevron too small to hold its line), and a train's count.
// MARKS 222, found by the mutation sweep of chevrons.ts (the keeper's rows O2686 and O2699): the tests that
// stood lay the chevrons through the whole painter, at the game's own widths and on square-ended lanes; a
// copy of the file that turns an open arm askew, lays a lane of a breadth under none, or says "nothing laid"
// after laying, passed every one.
//
// THE LAW (the file's own words):
//   - "False, and nothing laid, where the lane cannot hold them whole inside its two edge lines"; "every dark
//     part first, then every pale one"; "It reads no clock: where they stand is the tell's share alone";
//   - OPEN: "two straight arms that meet at a point on the lane's middle line, the point ahead along the
//     lane's way; a pale line as broad as the rim's pale line in its dark surround, round at the point and
//     at the arms' ends ... the second a set gap behind the first"; "The middle of a chevron's line comes no
//     nearer the painted outline than keeps its surround clear of the pale edge"; "An arm's end lies so far
//     aside of the middle line: the fixture's arm, and no nearer the card's edge than the fixture keeps it";
//     "the least place of an arm's end ... and the most of a point on it. A square-ended lane is its
//     rectangle grown as a true offset (its corners round); a round-ended one its capsule"; "The fixture's
//     lean: an arm's end lies `back + tip` arms behind the point for one arm aside of the middle line";
//   - FILLED: "Half the chevron's breadth: the named share of the painted breadth, and with its surround
//     inside the lines"; "Where the pale point may stand: its surround's point and the surround's two corners
//     behind it inside the far lines; the surround's two hindmost corners inside the lines at the attacker's
//     end"; "They stand a step apart where the lead one then still travels the named count of steps; on a
//     lane too short for that, as near as their surrounds let: the second's surround's front on the back of
//     the first's"; "Inside its outline, all round, a pale line of the rim's own breadth ... what that holds
//     in is the pale colour ... laid once; outside the outline, all round, the dark surround with sharp
//     corners"; "A chevron too small to hold the line is laid whole";
//   - THE TRAIN: "behind it a unit stands again at every step ... for as long as it stands whole inside the
//     two edge lines at the attacker's end"; "never more than the named most".
//
// HOW: the painter's piece is called with three lays of the test's own that keep what is laid. Where a
// chevron stands is read off its parts (an open one's round ends; a filled one's farthest corners), and the
// law is asked of those places by the lane's own geometry, done by the test. NO PAINTER IS CHANGED: a held
// law, not a cure.
//
// THE KILL CHECK (MEASURED Dec 10, 2026, by the sweep's own tool, this file alone against the 134 copies of
// chevrons.ts that the tests before it let live: 119 that passed every fast test and 15 on lines none of
// them reached): 50 fail here, 84 pass still. The 84, each read at its line and judged no change of the look:
//   - l.199 and l.200 (14) and l.193, l.198 (18): the branch of a slanted bar whose far side lies ahead of
//     its near one. Every arm of a chevron leans back, so it is never taken; the two middles of l.193 are
//     the same place by either sum.
//   - l.173 to l.177 (11): the two small triangles at an arm's cut end lie under the pale line's front and
//     back pieces (the file: "The pieces lie over one another at the corners: for paint at full strength
//     only"); a cut end is never square to the lane, so l.173 never leaves.
//   - l.202 (1): the triangle at the middle line turned over it is the other arm's own triangle.
//   - l.158, l.194, l.209, l.277 and l.114's `step > 0` (16): guards behind the guards of the callers; none
//     is ever met with what it guards against.
//   - l.220 (3): the first test asks less than the second; at the last bit the ring fills the whole.
//   - l.129, l.132 (2): the turn of a round disc.
//   - l.107 (1): the count is two, so `count - 1` is one either way. l.114 (1): the least of one unit, under
//     a sum that is never under one.
//   - l.96, l.110, l.165, l.169, l.255, l.270, l.280 (11): the same sum to either side of a test for "equal".
//   - l.109, l.267, l.269 (5): a lane just as long, to the last bit, as holds them (not laid here: the sum
//     takes a square root), and tests for a place that is no number behind another that fails with it.
//   - l.279 (1): the hair of a step, 1e-6 of it.
import { describe, expect, it, vi } from 'vitest';
import { THE_TWO, laneChevrons, type ChevronAsk } from '../../../src/world/marks/chevrons';
import { CHEVRON } from '../../../src/world/marks/numbers';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';
import { count, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Lane = Extract<Card, { kind: 'lane' }>;
interface Lines { readonly dark: number; readonly pale: number; readonly surround: number }
/** A lane of the test with its own frame: `a` along it from its first end, `b` across it. */
interface Laid { readonly card: Lane; readonly x: number; readonly y: number; readonly way: number; readonly len: number; readonly r: number; readonly square: boolean; readonly reach: number }

const CLOSE = 9;
const HAIR = 1e-9;
/** The test's own outset and line widths: about the game's at a far view, typed here and read from no table. */
const O = 0.47;
const W: Lines = { dark: 0.06, pale: 0.03, surround: 0.031 };
/** The tones of the test's three lays. */
const DARK = 1;
const PALE = 2;
const FILL = 3;

const LEAN = Math.atan2(1, CHEVRON.back + CHEVRON.tip);
const SIN = Math.sin(LEAN);
const TAN = Math.tan(LEAN);

const OPEN_TWO: ChevronAsk = { train: false, filled: false };
const OPEN_TRAIN: ChevronAsk = { train: true, filled: false };
const TWO: ChevronAsk = { train: false, filled: true };
const TRAIN: ChevronAsk = { train: true, filled: true };
const ASKS: [string, ChevronAsk][] = [
  ['the open two', OPEN_TWO], ['the open train', OPEN_TRAIN], ['the filled two', TWO], ['the filled train', TRAIN],
  ['the filled train in threes', { ...TRAIN, groups: 'threes' }], ['the filled train\'s lead group', { ...TRAIN, groups: 'lead' }],
  ['the filled two, stepped', { ...TWO, stepped: true }], ['the open train, stepped', { ...OPEN_TRAIN, stepped: true }],
];

function lane(x: number, y: number, way: number, len: number, r: number, square: boolean, reach?: number): Laid {
  const more = square ? { square: true, ...(reach !== undefined ? { reach, way } : {}) } : {};
  const card = { kind: 'lane', x, y, x2: x + Math.cos(way) * len, y2: y + Math.sin(way) * len, r, ...more } as Lane;
  return { card, x, y, way, len, r, square, reach: square ? reach ?? r : r };
}
const inFrame = (l: Laid, px: number, py: number): [number, number] => [(px - l.x) * Math.cos(l.way) + (py - l.y) * Math.sin(l.way), -(px - l.x) * Math.sin(l.way) + (py - l.y) * Math.cos(l.way)];
const onGround = (l: Laid, a: number, b: number): [number, number] => [l.x + Math.cos(l.way) * a - Math.sin(l.way) * b, l.y + Math.sin(l.way) * a + Math.cos(l.way) * b];
/** How far beyond the card a place of the lane's frame lies: a round-ended lane is its capsule, a square-ended one its rectangle, the distance a true one (round at the corners). */
function beyond(l: Laid, a: number, b: number): number {
  if (!l.square) return Math.hypot(a - Math.min(l.len, Math.max(0, a)), b) - l.r;
  return Math.hypot(Math.max(-l.reach - a, a - l.len - l.reach, 0), Math.max(Math.abs(b) - l.r, 0));
}

interface Got { readonly ok: boolean; readonly all: Part[]; readonly dark: Part[]; readonly pale: Part[]; readonly fill: Part[] }
function paint(card: Lane, p: number, ask?: ChevronAsk, o = O, w: Lines = W): Got {
  const all: Part[] = [];
  const lay = (colour: number): Lay => (shape, x, y, sx, sy, rot, p0, p1) => { all.push({ shape, x, y, sx, sy, rot, colour, alpha: 1, p0: p0 ?? 0, p1: p1 ?? 0 }); };
  const ok = ask === undefined ? laneChevrons(card, p, lay(DARK), lay(PALE), o, w) : laneChevrons(card, p, lay(DARK), lay(PALE), o, w, ask, lay(FILL));
  return { ok, all, dark: all.filter((q) => q.colour === DARK), pale: all.filter((q) => q.colour === PALE), fill: all.filter((q) => q.colour === FILL) };
}

/** The corners of a box and of the made triangle (its point at the far end of its length), on the ground. */
function corners(q: Part): [number, number][] {
  const of = q.shape === 'box' ? [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] : q.shape === 'tri' ? [[-0.5, -0.5], [-0.5, 0.5], [0.5, 0]] : null;
  if (!of) throw new Error(`the test reads no corners of "${q.shape}"`);
  return of.map(([u, v]) => [q.x + u! * q.sx * Math.cos(q.rot) - v! * q.sy * Math.sin(q.rot), q.y + u! * q.sx * Math.sin(q.rot) + v! * q.sy * Math.cos(q.rot)]);
}
/** How far a set of parts reaches in the lane's frame: its least and most place along, and its most across. */
function reachOf(l: Laid, parts: readonly Part[]): { least: number; most: number; across: number } {
  const at = parts.flatMap((q) => corners(q).map(([x, y]) => inFrame(l, x, y)));
  return { least: Math.min(...at.map(([a]) => a)), most: Math.max(...at.map(([a]) => a)), across: Math.max(...at.map(([, b]) => Math.abs(b))) };
}
/** A list cut into `n` runs of one length: the parts of `n` chevrons, the lead one's first. */
function runs<T>(list: readonly T[], n: number): T[][] {
  expect(list.length % n, 'every chevron wears as many parts as every other').toBe(0);
  const each = list.length / n;
  return Array.from({ length: n }, (_, k) => list.slice(k * each, (k + 1) * each));
}

describe('MARKS 222: where a lane\'s chevrons say no, and what is laid with no word of how (chevrons.ts, laneChevrons)', () => {
  const LANES: [string, Laid][] = [['a square-ended lane', lane(2.1, -1.3, 0.4, 5, 0.5, true)], ['a round-ended lane', lane(-3, 4, -2, 4, 0.3, false)]];

  for (const [name, ask] of ASKS) {
    it(`${name}: a lane of a breadth under none, or of none: false and nothing laid; a lane as thin as a line: laid in the outset alone, and true`, () => {
      for (const [what, l] of LANES) {
        for (const r of [-0.01, -1, Number.NaN, Number.NEGATIVE_INFINITY]) {
          const got = paint({ ...l.card, r }, 0.5, ask);
          expect(got.ok, `${what}, breadth ${r}`).toBe(false);
          expect(got.all.length, `${what}, breadth ${r}`).toBe(0);
        }
        const thin = paint({ ...l.card, r: 0 }, 0.5, ask);
        expect(thin.ok, `${what}, as thin as a line`).toBe(true);
        expect(thin.all.length, `${what}, as thin as a line`).toBeGreaterThan(0);
        const whole = paint(l.card, 0.5, ask);
        expect(whole.ok, what).toBe(true);
        expect(whole.all.length, what).toBeGreaterThan(0);
        // Every dark part first, then every pale one; a fill, where one is laid, before both.
        const order = whole.all.map((q) => q.colour);
        expect(order, `${what}: the order`).toEqual([...order].sort((a, b) => (a === FILL ? 0 : a) - (b === FILL ? 0 : b)));
        expect(whole.fill.length > 0, `${what}: a fill in the filled look alone`).toBe(ask.filled);
      }
    });

    it(`${name}: a share under none is none, a share over one is one, a share that is no number is none`, () => {
      for (const [what, l] of LANES) {
        const first = paint(l.card, 0, ask);
        const last = paint(l.card, 1, ask);
        expect(first.all, 'a guard: the two ends differ').not.toEqual(last.all);
        for (const p of [-0.2, -7, Number.NaN, Number.NEGATIVE_INFINITY]) expect(paint(l.card, p, ask).all, `${what}, share ${p}`).toEqual(first.all);
        for (const p of [1.0001, 1.5, 9, Number.POSITIVE_INFINITY]) expect(paint(l.card, p, ask).all, `${what}, share ${p}`).toEqual(last.all);
      }
    });

    it(`${name}: a lane whose end is no place: false and nothing laid, and nothing thrown`, () => {
      for (const [what, l] of LANES) {
        for (const more of [{ x2: Number.NaN }, { y2: Number.NaN }, { x2: Number.POSITIVE_INFINITY }, { y2: Number.NEGATIVE_INFINITY }, { x: Number.POSITIVE_INFINITY }, { x: Number.NaN, y: Number.NaN }]) {
          const got = paint({ ...l.card, ...more }, 0.5, ask);
          expect(got.ok, `${what}, ${JSON.stringify(more)}`).toBe(false);
          expect(got.all.length, `${what}, ${JSON.stringify(more)}`).toBe(0);
        }
      }
    });
  }

  it('asked with no word of how: a lane\'s two in the look the lever names, and no train', () => {
    const l = lane(0.5, 0.5, 1.1, 9, 0.4, true);
    for (const p of [0, 0.6, 1]) {
      const bare = paint(l.card, p);
      expect(bare.ok).toBe(true);
      const two = paint(l.card, p, { train: false, filled: CHEVRON.filled });
      // With no word of how the fill is laid by the pale lay: the same parts in the same places.
      const shape = (g: Got): unknown[] => g.all.map((q) => [q.shape, q.x, q.y, q.sx, q.sy, q.rot]);
      expect(shape(bare), `share ${p}`).toEqual(shape(two));
      expect(bare.fill.length, 'the fill by the pale lay').toBe(0);
    }
    expect(paint(l.card, 1, { train: true, filled: CHEVRON.filled }).all.length, 'a guard: a train on this lane is more').toBeGreaterThan(paint(l.card, 1).all.length);
    expect(THE_TWO.train).toBe(false);
    expect(THE_TWO.filled).toBe(CHEVRON.filled);
  });

  it('lines too coarse to hold them: false and nothing laid, in both looks', () => {
    // The two edge lines together broader than the outset: no room inside them, though a chevron of some breadth would fit the lane.
    const coarse: Lines = { dark: 0.3, pale: 0.2, surround: 0.02 };
    for (const [name, ask] of ASKS) {
      for (const [what, l] of [['a lane of 0.5 L', lane(1, 2, 0.3, 6, 0.5, true)], ['a round-ended lane of 0.8 L', lane(1, 2, 2.3, 6, 0.8, false)]] as const) {
        const got = paint(l.card, 0.5, ask, O, coarse);
        expect(got.ok, `${name}, ${what}`).toBe(false);
        expect(got.all.length, `${name}, ${what}`).toBe(0);
        expect(paint(l.card, 0.5, ask).ok, `a guard: ${name}, ${what}, at the test's own lines`).toBe(true);
      }
    }
  });

  it('the open look at the very edge of its room: an arm of no length, or no room inside the lines: false and nothing laid', () => {
    // Figures the machine holds whole, so that the sums below come out at none to the last bit.
    const thin: Lines = { dark: 0.02, pale: 0.02, surround: 0.02 };
    const eighths: Lines = { dark: 0.25, pale: 0.125, surround: 0.125 };
    const clear = eighths.dark + eighths.pale + eighths.surround + eighths.pale / 2;
    expect(clear, 'a guard: the sum is whole').toBe(0.5625);
    for (const [name, ask] of [['the open two', OPEN_TWO], ['the open train', OPEN_TRAIN]] as const) {
      for (const square of [true, false]) {
        // A lane as thin as a line whose painted half-breadth is just the clear kept of the lines: an arm of no length.
        const none = paint(lane(1, 2, 0.3, 6, 0, square, 0.2).card, 0.5, ask, CHEVRON.clearL, thin);
        expect([none.ok, none.all.length], `${name}, square ${square}: an arm of no length`).toEqual([false, 0]);
        expect(paint(lane(1, 2, 0.3, 6, 0.01, square, 0.2).card, 0.5, ask, CHEVRON.clearL, thin).ok, `a guard: ${name}, square ${square}: a hair broader, laid`).toBe(true);
        // An outset just as broad as the lines and half a line: no room.
        const tight = paint(lane(1, 2, 0.3, 6, 1, square).card, 0.5, ask, clear, eighths);
        expect([tight.ok, tight.all.length], `${name}, square ${square}: no room inside the lines`).toEqual([false, 0]);
        expect(paint(lane(1, 2, 0.3, 6, 1, square).card, 0.5, ask, clear + 0.01, eighths).ok, `a guard: ${name}, square ${square}: a hair more of outset, laid`).toBe(true);
      }
    }
  });

  it('the filled look at the very edge of its room: a chevron of no breadth: false and nothing laid; the two edge lines just as broad as the outset: laid', () => {
    const eighths: Lines = { dark: 0.25, pale: 0.125, surround: 0.125 };
    for (const [name, ask] of [['the filled two', TWO], ['the filled train', TRAIN]] as const) {
      for (const square of [true, false]) {
        // A lane as thin as a line; inside the two edge lines just the surround's breadth is left: a chevron of no breadth.
        const none = paint(lane(1, 2, 0.3, 6, 0, square, 0.2).card, 0.5, ask, 0.5, eighths);
        expect([none.ok, none.all.length], `${name}, square ${square}: a chevron of no breadth`).toEqual([false, 0]);
        // The two edge lines take the whole outset: the lane itself still holds a chevron.
        const flush = paint(lane(1, 2, 0.3, 6, 1, square).card, 0.5, ask, 0.375, eighths);
        expect(flush.ok, `${name}, square ${square}: the lines take the whole outset`).toBe(true);
        expect(Math.min(flush.fill.length, flush.dark.length, flush.pale.length), `${name}, square ${square}: fill, surround and pale line laid`).toBeGreaterThan(0);
      }
    }
  });

  it('a lane too short to hold them whole: false and nothing laid; a little longer, laid', () => {
    // The test's own: an outset of 0.3 L about a rectangle that reaches nothing beyond its two ends.
    const o = 0.3;
    for (const [name, ask, short, long] of [['the open two', OPEN_TWO, 0.1, 0.3], ['the open train', OPEN_TRAIN, 0.1, 0.3], ['the filled two', TWO, 0.3, 1], ['the filled train', TRAIN, 0.1, 0.6]] as const) {
      for (const way of [0, 2.2]) {
        const no = paint(lane(3, -1, way, short, 0.3, true, 0).card, 0.5, ask, o);
        expect(no.ok, `${name}, ${short} L long`).toBe(false);
        expect(no.all.length, `${name}, ${short} L long`).toBe(0);
        const yes = paint(lane(3, -1, way, long, 0.3, true, 0).card, 0.5, ask, o);
        expect(yes.ok, `${name}, ${long} L long`).toBe(true);
        expect(yes.all.length, `${name}, ${long} L long`).toBeGreaterThan(0);
      }
    }
    // Two ends in one place (a rectangle shorter than wide): the open two on an outset broad enough stand in the outset alone.
    expect(paint(lane(3, -1, 0.7, 0, 0.3, true, 0).card, 0.5, OPEN_TWO).ok).toBe(true);
    expect(paint(lane(3, -1, 0.7, 0, 0.3, true, 0).card, 0.5, OPEN_TWO, o).ok).toBe(false);
  });
});

describe('MARKS 222: the open look: two straight arms that meet at a point, round at the point and at the arms\' ends (chevrons.ts, open)', () => {
  /** The lanes of the test: name, lane, outset, lines. */
  const THIN: Lines = { dark: 0.01, pale: 0.01, surround: 0.01 };
  const LANES: [string, Laid, number, Lines][] = [
    ['a square-ended lane of 0.5 L', lane(2.1, -1.3, 0.4, 5, 0.5, true), O, W],
    ['a round-ended lane of 0.26 L', lane(-3, 4, -2, 2.2, 0.26, false), O, W],
    ['a round-ended lane as thin as a line', lane(0.5, 0.5, 2.9, 3, 0, false), O, W],
    ['a square-ended lane narrower than an arm (its corners round)', lane(5, 5, -0.9, 3, 0.1, true), O, W],
    ['a narrow lane in a small outset: the arm is shortened to keep its surround clear', lane(-1, 0, 1.3, 3, 0, true, 0.2), 0.3, W],
    ['thin lines in a small outset: the arm keeps the fixture\'s room from the edge', lane(0, -2, 3.5, 3, 0.02, true), 0.3, THIN],
    ['a square-ended rectangle that reaches less than its breadth beyond its ends', lane(4, 1, 0.15, 2.5, 0.6, true, 0.25), O, W],
  ];
  /** The law's sums, done by the test. */
  function law(l: Laid, o: number, w: Lines): { arm: number; long: number; room: number } {
    const clear = w.dark + w.pale + w.surround + w.pale / 2;
    const arm = Math.min(CHEVRON.armL, l.r + o - Math.max(CHEVRON.clearL, clear));
    return { arm, long: arm * (CHEVRON.back + CHEVRON.tip), room: o - clear };
  }
  /** A chevron's five parts read: its point and its two arm ends in the lane's frame. */
  function read(l: Laid, five: readonly Part[], thick: number, what: string): { tip: [number, number]; ends: [number, number][] } {
    expect(five.map((q) => q.shape), what).toEqual(['box', 'disc', 'box', 'disc', 'disc']);
    const [boxA, endA, boxB, endB, point] = five as [Part, Part, Part, Part, Part];
    for (const disc of [endA, endB, point]) {
      expect(disc.sx, `${what}: a round end half the line broad`).toBeCloseTo(thick / 2, CLOSE);
      expect(disc.sy, `${what}: round`).toBeCloseTo(thick / 2, CLOSE);
    }
    for (const [box, end] of [[boxA, endA], [boxB, endB]] as const) {
      expect(box.sy, `${what}: the line's breadth`).toBeCloseTo(thick, CLOSE);
      // The arm runs from its round end to the round point: its middle between them, its length theirs, its way theirs.
      expect(box.x, what).toBeCloseTo((end.x + point.x) / 2, CLOSE);
      expect(box.y, what).toBeCloseTo((end.y + point.y) / 2, CLOSE);
      expect(box.sx, `${what}: from its end to the point`).toBeCloseTo(Math.hypot(point.x - end.x, point.y - end.y), CLOSE);
      expect(Math.abs(Math.cos(box.rot) * (point.y - end.y) - Math.sin(box.rot) * (point.x - end.x)), `${what}: it lies along the line from its end to the point`).toBeLessThan(1e-9);
    }
    return { tip: inFrame(l, point.x, point.y), ends: [inFrame(l, endA.x, endA.y), inFrame(l, endB.x, endB.y)] };
  }

  for (const [name, l, o, w] of LANES) {
    it(`${name}: a lane's two at the first frame, on the way and at release`, () => {
      const { arm, long, room } = law(l, o, w);
      expect(arm, 'a guard').toBeGreaterThan(0);
      expect(room, 'a guard').toBeGreaterThan(0);
      const tips: number[] = [];
      for (const p of [0, 0.37, 1]) {
        const got = paint(l.card, p, OPEN_TWO, o, w);
        expect(got.ok).toBe(true);
        expect(got.fill.length).toBe(0);
        expect(got.all.slice(0, got.dark.length), 'every dark part first').toEqual(got.dark);
        expect(got.dark.length).toBe(CHEVRON.count * 5);
        expect(got.pale.length).toBe(CHEVRON.count * 5);
        const dark = runs(got.dark, CHEVRON.count).map((five, k) => read(l, five, w.pale + w.surround * 2, `share ${p}, chevron ${k}, its surround`));
        const pale = runs(got.pale, CHEVRON.count).map((five, k) => read(l, five, w.pale, `share ${p}, chevron ${k}`));
        pale.forEach((c, k) => {
          const what = `share ${p}, chevron ${k}`;
          expect(dark[k], `${what}: the surround about the line's own places`).toEqual(c);
          expect(c.tip[1], `${what}: the point on the middle line`).toBeCloseTo(0, CLOSE);
          expect(c.ends.map(([, b]) => b), `${what}: an arm to each side, so far aside`).toEqual([expect.closeTo(-arm, CLOSE), expect.closeTo(arm, CLOSE)]);
          for (const [a] of c.ends) expect(c.tip[0] - a, `${what}: the fixture's lean`).toBeCloseTo(long, CLOSE);
          expect(pale[0]!.tip[0] - c.tip[0], `${what}: a set gap behind the first`).toBeCloseTo(CHEVRON.gapL * k, CLOSE);
        });
        tips.push(pale[0]!.tip[0]);
        const hind = pale[CHEVRON.count - 1]!;
        // No part of a line's middle comes nearer the painted outline than keeps its surround clear of the pale edge.
        for (const c of pale) for (const [a, b] of [c.tip, ...c.ends]) expect(beyond(l, a, b), `share ${p}: inside the room`).toBeLessThanOrEqual(room + HAIR);
        if (p === 0) for (const [a, b] of hind.ends) expect(beyond(l, a, b), 'the first frame: the hindmost arm ends as far back as they may lie').toBeCloseTo(room, CLOSE);
        if (p === 1) expect(beyond(l, pale[0]!.tip[0], 0), 'release: the lead point as far on as it may lie').toBeCloseTo(room, CLOSE);
      }
      expect(tips[1]! - tips[0]!, 'the point travels evenly with the share').toBeCloseTo((tips[2]! - tips[0]!) * 0.37, CLOSE);
    });
  }

  it('the train: a unit again at every step behind the lead one, for as long as it stands whole at the attacker\'s end; never more than the named most', () => {
    for (const [name, l, o, w] of LANES) {
      const step = CHEVRON.stepOf * (l.r + o) * 2;
      const tipOf = (g: Got): number[] => runs(g.pale, g.pale.length / 5).map((five) => inFrame(l, five[4]!.x, five[4]!.y)[0]);
      const from = tipOf(paint(l.card, 0, OPEN_TWO, o, w))[0]!;
      for (const p of [0, 0.2, 0.55, 1]) {
        const got = paint(l.card, p, OPEN_TRAIN, o, w);
        expect(got.ok).toBe(true);
        const tips = tipOf(got);
        const lead = tips[0]!;
        let units = 0;
        while (units < CHEVRON.trainMost && lead - step * units >= from - step * CHEVRON.hair) units++;
        expect(tips.length, `${name}, share ${p}: so many units of two`).toBe(units * CHEVRON.count);
        tips.forEach((tip, i) => expect(tip, `${name}, share ${p}, chevron ${i}`).toBeCloseTo(lead - step * Math.floor(i / CHEVRON.count) - CHEVRON.gapL * (i % CHEVRON.count), CLOSE));
        if (p === 0) expect(units, 'the first frame: the lead unit alone').toBe(1);
      }
    }
  });

  it('the train: where the lead point has run a whole count of steps, the unit that stands just whole at the attacker\'s end is laid', () => {
    const o = O;
    for (const steps of [1, 3, 7]) {
      const probe = lane(0, 0, 0, 4, 0.3, true);
      const step = CHEVRON.stepOf * (probe.r + o) * 2;
      const tipOf = (g: Got): number => g.pale[4]!.x;
      const run = tipOf(paint(probe.card, 1, OPEN_TWO)) - tipOf(paint(probe.card, 0, OPEN_TWO));
      // A lane longer by what the run lacks of so many steps: at release the lead point has run them, to the rounding of a sum.
      const l = lane(0, 0, 0, 4 + steps * step - run, 0.3, true);
      expect(tipOf(paint(l.card, 1, OPEN_TWO)) - tipOf(paint(l.card, 0, OPEN_TWO)), 'a guard').toBeCloseTo(steps * step, CLOSE);
      expect(paint(l.card, 1, OPEN_TRAIN).pale.length, `${steps} steps`).toBe((steps + 1) * CHEVRON.count * 5);
    }
  });

  it('the train on a lane so long that more would stand: the named most and no more', () => {
    const l = lane(-40, 3, 0.2, 90, 0, true);
    const got = paint(l.card, 1, OPEN_TRAIN);
    expect(got.pale.length).toBe(CHEVRON.trainMost * CHEVRON.count * 5);
    expect(got.dark.length).toBe(CHEVRON.trainMost * CHEVRON.count * 5);
  });
});

describe('MARKS 222: the filled look on the test\'s own lanes and lines (chevrons.ts, sharp)', () => {
  const BROAD: Lines = { dark: 0.1, pale: 0.1, surround: 0.05 };
  /** A little way along the lane, in L: far more than the sums' last bits, far less than a line. */
  const ON = 1e-4;
  const LANES: [string, Laid, number, Lines][] = [
    ['a square-ended lane of 0.5 L', lane(2.1, -1.3, 0.4, 5, 0.5, true), O, W],
    ['a round-ended lane of 0.5 L', lane(-3, 4, -2, 5, 0.5, false), O, W],
    ['a round-ended lane as thin as a line', lane(0.5, 0.5, 2.9, 3, 0, false), O, W],
    ['a short round-ended lane: the two as near as their surrounds let', lane(1, -4, 0.8, 0.9, 0.3, false), O, W],
    ['a square-ended lane as thin as a line, broad lines: the chevron narrowed to keep its surround inside them', lane(5, 5, -0.9, 4, 0, true, 0.3), O, BROAD],
    ['a round-ended lane of 0.05 L, broad lines', lane(-2, -2, 1.7, 4, 0.05, false), O, BROAD],
    ['a square-ended rectangle narrower than the chevron\'s surround is broad (its corners round)', lane(4, 1, 0.15, 3.5, 0.15, true), O, W],
    ['a round-ended lane whose chevron is just 1 L to each side', lane(-1, 2, 1.1, 5, 1.5, false), 0.5, W],
    ['a square-ended lane of 0.83 L, broad lines: a chevron that just holds its pale line and a thin fill', lane(3, -2, -0.6, 5, 0.83, true), O, BROAD],
  ];
  /** The law's sums, done by the test. */
  function law(l: Laid, o: number, w: Lines): { g: number; half: number; thick: number; nose: number; grown: number; step: number } {
    const g = o - w.dark - w.pale;
    const half = Math.min(CHEVRON.fillBroadOf * (l.r + o), l.r + g - w.surround);
    return { g, half, thick: (CHEVRON.fillLineOf * half * 2) / SIN, nose: w.surround / SIN, grown: half + w.surround, step: CHEVRON.stepOf * (l.r + o) * 2 };
  }
  /** A place of the lane's frame inside the chevron with its point at `x`, `half` to each side, an arm `thick` along the lane. */
  const inChevron = (a: number, b: number, x: number, half: number, thick: number): boolean => half > 0 && thick > 0 && Math.abs(b) <= half && a <= x - Math.abs(b) / TAN && a >= x - thick - Math.abs(b) / TAN;

  for (const [name, l, o, w] of LANES) {
    it(`${name}: a lane's two: how broad, where they stand at the first frame and at release, how far apart`, () => {
      const { g, half, thick, nose, grown, step } = law(l, o, w);
      expect(half, 'a guard').toBeGreaterThan(w.pale);
      const seen: number[] = [];
      for (const p of [0, 0.37, 1]) {
        const got = paint(l.card, p, TWO, o, w);
        expect(got.ok).toBe(true);
        expect(got.all, 'every fill first, then every surround, then every pale line').toEqual([...got.fill, ...got.dark, ...got.pale]);
        const pale = runs(got.pale, CHEVRON.count).map((parts) => reachOf(l, parts));
        const dark = runs(got.dark, CHEVRON.count).map((parts) => reachOf(l, parts));
        pale.forEach((c, k) => {
          const what = `share ${p}, chevron ${k}`;
          expect(c.across, `${what}: half its breadth`).toBeCloseTo(half, CLOSE);
          expect(c.most - c.least, `${what}: from its point to its hindmost corners`).toBeCloseTo(half / TAN + thick, CLOSE);
          expect(dark[k]!.across, `${what}: its surround to each side`).toBeCloseTo(grown, CLOSE);
          expect(dark[k]!.most - c.most, `${what}: its surround's point ahead of its own`).toBeCloseTo(nose, CLOSE);
          expect(c.least - dark[k]!.least, `${what}: its surround's hindmost corners behind its own`).toBeCloseTo(nose + w.surround / TAN, CLOSE);
        });
        // The surround's point and its two corners behind it, and its two hindmost corners.
        const point = dark[0]!.most;
        const front: [number, number][] = [[point, 0], [point - grown / TAN, grown], [point - grown / TAN, -grown]];
        const back = dark[CHEVRON.count - 1]!.least;
        for (const [a, b] of [...front, [back, grown], [back, -grown]] as [number, number][]) expect(beyond(l, a, b), `share ${p}: inside the two edge lines`).toBeLessThanOrEqual(g + HAIR);
        if (p === 1) expect(Math.max(...front.map(([a, b]) => beyond(l, a, b))), 'release: as far on as it may stand').toBeCloseTo(g, CLOSE);
        if (p === 1) expect(Math.max(...front.map(([a, b]) => beyond(l, a + ON, b))), 'release: a little further on and it would stand beyond the lines').toBeGreaterThan(g + ON / 4);
        if (p === 0) expect(beyond(l, back, grown), 'the first frame: as far back as they may stand').toBeCloseTo(g, CLOSE);
        seen.push(pale[0]!.most, pale[0]!.most - pale[1]!.most);
      }
      const run = seen[4]! - seen[0]!;
      expect(seen[2]! - seen[0]!, 'the point travels evenly with the share').toBeCloseTo(run * 0.37, CLOSE);
      // A step apart where the lead one then still travels the named count of steps; else the second's surround's front on the back of the first's.
      const near = thick + nose * 2;
      const apart = seen[1]!;
      for (const k of [3, 5]) expect(seen[k]!, 'as far apart at every share').toBeCloseTo(apart, CLOSE);
      if (Math.abs(apart - step) < 1e-6) expect(run, 'a step apart: the lead one travels the named count of steps').toBeGreaterThanOrEqual(CHEVRON.runOf * step - HAIR);
      else {
        expect(apart, 'as near as their surrounds let').toBeCloseTo(near, CLOSE);
        expect(run + near - step, 'for a step apart it would travel too little').toBeLessThan(CHEVRON.runOf * step);
      }
    });

    it(`${name}: place by place: the fill laid once inside the pale line, the pale line all round inside the outline, the surround all round outside it, nothing beyond`, () => {
      const { half, thick, nose } = law(l, o, w);
      const s = w.surround;
      const e = w.pale;
      const got = paint(l.card, 0.5, TWO, o, w);
      const tips = runs(got.pale, CHEVRON.count).map((parts) => reachOf(l, parts).most);
      type Kind = 'fill' | 'edge' | 'dark' | 'none';
      const kindAt = (a: number, b: number): Kind => {
        let kind: Kind = 'none';
        for (const x of tips) {
          if (inChevron(a, b, x - e / SIN, half - e, thick - (2 * e) / SIN)) return 'fill';
          if (inChevron(a, b, x, half, thick)) return 'edge';
          if (inChevron(a, b, x + nose, half + s, thick + nose * 2)) kind = 'dark';
        }
        return kind;
      };
      const off = Math.min(s, e) / 50;
      const each = half / 23;
      const read: Record<Kind, number> = { fill: 0, edge: 0, dark: 0, none: 0 };
      for (let a = tips[1]! - half / TAN - thick - nose - s * 2 + each * 0.317; a < tips[0]! + nose + s * 2; a += each) {
        for (let b = -half - s * 3 + each * 0.713; b < half + s * 3; b += each) {
          const kind = kindAt(a, b);
          // A place on a line of the law is not read.
          if ([[off, 0], [-off, 0], [0, off], [0, -off]].some(([da, db]) => kindAt(a + da!, b + db!) !== kind)) continue;
          const [x, y] = onGround(l, a, b);
          const is = [count(got.fill, x, y), count(got.pale, x, y), count(got.dark, x, y)];
          const where = `at ${a.toFixed(4)}, ${b.toFixed(4)}: the law says ${kind}`;
          if (kind === 'fill') expect(is, where).toEqual([1, 0, 0]);
          else if (kind === 'edge') { expect(is[1], where).toBeGreaterThan(0); expect(is[2], where).toBe(0); }
          else if (kind === 'dark') { expect(is[2], where).toBeGreaterThan(0); expect([is[0], is[1]], where).toEqual([0, 0]); }
          else expect(is, where).toEqual([0, 0, 0]);
          read[kind]++;
        }
      }
      // Lines so broad that the pale line holds nothing in: no place of the fill's, and the pale line is the whole chevron.
      const holds = thick - (2 * e) / SIN > each * 3;
      for (const kind of ['fill', 'edge', 'dark', 'none'] as const) {
        if (kind === 'fill' && !holds) expect(read.fill, 'a guard: lines too broad to hold a fill in').toBe(0);
        else expect(read[kind], `a guard: places of the kind ${kind} were read`).toBeGreaterThan(10);
      }
    });
  }

  it('a chevron too small to hold its pale line is laid whole, once, and no fill under it; its surround stands all round', () => {
    // The test's own: a pale line so broad that two of it along the lane are more than an arm.
    const w: Lines = { dark: 0.01, pale: 0.2, surround: 0.02 };
    for (const l of [lane(1, 1, 0.5, 4, 0, true, 0.2), lane(-2, 3, -1.9, 3, 0.02, false)]) {
      const { half, thick, nose } = law(l, O, w);
      expect(half - w.pale, 'a guard: the line fits across').toBeGreaterThan(0);
      expect(thick - (w.pale / SIN) * 2, 'a guard: and not along').toBeLessThan(0);
      const got = paint(l.card, 0.5, TWO, O, w);
      expect(got.ok).toBe(true);
      expect(got.fill.length, 'no fill').toBe(0);
      const tips = runs(got.pale, CHEVRON.count).map((parts) => reachOf(l, parts).most);
      const each = half / 19;
      let inside = 0;
      let about = 0;
      for (let a = tips[1]! - half / TAN - thick - nose * 2; a < tips[0]! + nose * 2; a += each) {
        for (let b = -half - w.surround * 3 + each * 0.37; b < half + w.surround * 3; b += each) {
          const at = (x: number, grow: number): boolean => inChevron(a, b, x + grow / SIN, half + grow, thick + (grow / SIN) * 2);
          const [x, y] = onGround(l, a, b);
          const where = `at ${a.toFixed(4)}, ${b.toFixed(4)}`;
          if (tips.some((tip) => at(tip, -0.002))) { expect(count(got.pale, x, y), `${where}: pale, once`).toBe(1); inside++; }
          else if (!tips.some((tip) => at(tip, 0.002))) {
            expect(count(got.pale, x, y), `${where}: no pale outside the outline`).toBe(0);
            if (tips.some((tip) => at(tip, w.surround - 0.002))) { expect(count(got.dark, x, y), `${where}: the surround`).toBeGreaterThan(0); about++; }
            else if (!tips.some((tip) => at(tip, w.surround + 0.002))) expect(count(got.dark, x, y), `${where}: nothing beyond the surround`).toBe(0);
          }
        }
      }
      expect(inside, 'a guard').toBeGreaterThan(40);
      expect(about, 'a guard').toBeGreaterThan(20);
    }
  });

  it('the train: one again at every step for as long as it stands whole at the attacker\'s end; on a lane so long that more would stand, the named most', () => {
    for (const [name, l, o, w] of LANES) {
      const { step } = law(l, o, w);
      const tipsOf = (g: Got, n: number): number[] => runs(g.pale, n).map((parts) => reachOf(l, parts).most);
      const each = paint(l.card, 0, TRAIN, o, w).pale.length;
      const from = tipsOf(paint(l.card, 0, TRAIN, o, w), 1)[0]!;
      for (const p of [0, 0.3, 1]) {
        const got = paint(l.card, p, TRAIN, o, w);
        const tips = tipsOf(got, got.pale.length / each);
        let units = 0;
        while (units < CHEVRON.trainMost && tips[0]! - step * units >= from - step * CHEVRON.hair) units++;
        expect(tips.length, `${name}, share ${p}`).toBe(units);
        tips.forEach((tip, j) => expect(tip, `${name}, share ${p}, chevron ${j}`).toBeCloseTo(tips[0]! - step * j, CLOSE));
      }
    }
    const long = lane(-40, 3, 0.2, 90, 0, true);
    const one = paint(long.card, 0, TRAIN).pale.length;
    expect(paint(long.card, 1, TRAIN).pale.length).toBe(CHEVRON.trainMost * one);
    expect(paint(long.card, 1, { ...TRAIN, groups: 'threes' }).pale.length).toBe(CHEVRON.trainMost * one);
    expect(paint(long.card, 1, { ...TRAIN, groups: 'lead' }).pale.length).toBe(CHEVRON.groupOf * one);
  });
});
