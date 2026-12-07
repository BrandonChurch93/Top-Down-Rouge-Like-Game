// THE FADE AT A CUT END OF A MARK'S EDGE LINES (the lead's order of Dec 7, 2026, 3:12 AM MT: "where a line of
// a mark is cut at a box (the knight, the maker) it ends square today, a stump. The cut ends in a fade over
// a short length, the length named where your other lengths are named (no bare number in the code), red
// first"). The lines are those of the edges' listing above the weapons (src/world/marks/paint.ts, edgesOf;
// tests/world/marks/edges.test.ts), left out of the knight's box and of the maker's as ruled on Dec 6, 2026,
// 10:03 PM MT. The length and the steps are the PICK EDGE_FADE of src/world/marks/numbers.ts.
//
// THE LAW ASKED, of every shape a mark has:
//   (1) NOTHING in a box, as before (never over the rider, never over the maker's painted body);
//   (2) farther from every box than the fade's length the lines are WHOLE, at full strength;
//   (3) nearer, the lines are laid still, at one strength a step: step k of the steps, counted from the box,
//       at k parts of the steps + 1, each on an equal share of the length, so a line is never stronger nearer
//       a box than farther from it; how far a place lies from a box is measured straight out from its sides
//       (its corners stay square);
//   (4) with two boxes a place wears the weaker of the two;
//   (5) both lines fade, and a hole's side line with them; the accent of a strike's first tick is worn by the
//       faded dark edge as by the whole one;
//   (6) no place of a faded line holds two parts of one colour: a translucent part twice is darker;
//   (7) a box farther from the lines than the length changes nothing: the whole lines, part for part;
//   (8) a faded part of the dark edge never lies on the pale line. The whole dark edge runs under the pale
//       one to its middle (paint.ts, darkWide) and the pale one covers it at full strength; a FADED dark part
//       there is covered by a faded pale one alone and shows through it: laid on the mark's own lines, with
//       no weapon's look between, the listing then darkens the outer half of the mark's pale line along
//       every fade (found on the dev lay of the worst rim, MARKS 110: 809 pixels of the pale line darker by
//       a fifth to a quarter at 14 bodies, computer, STATED), and on a strike's first tick, when both lines
//       are pale, lays that half twice. So: where the whole pale line lies, a faded stretch holds ONE part,
//       the pale line's.
// THE RED: laid BEFORE the painter (red first). No picture is read: the parts are asked place by place
// (raster.ts). The sizes and places here are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { cardOf, paintNumbers, widths } from '../../../src/world/marks/index';
import { ACCENT_TICKS, EDGE_FADE, SPENT, STRIP } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { grid, inPart, item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L; the tick a strike went live and a moment well after it; how
// far inside a box's side a place is asked (L); the lattice's step and how far a place lies from a line's
// sides and from a step's border to be judged, in shares of the pale line's width; how near two strengths
// are one; how far past the grown mark and the fade's length the lattice reaches (L).
const POINT_L = 1 / 80;
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const BESIDE = 1e-6;
const STEP_SHARE = 1 / 3;
const DEEP_SHARE = 0.3;
const SAME = 1e-9;
const PAST = 0.3;
// How far beside a place the parts are asked again where the place itself lies on the very side two pieces
// of a cut share (none on it, or both), in L, and how much of that the second way moves.
const SIDE = 1e-7;
const SKEW = 0.37;
const MAKER = 31;

const N = paintNumbers();
const W = widths(N, POINT_L, true);
const IVORY = parseInt(settingWord('edge_ivory_rgb').slice(1), 16);

const STEPS = EDGE_FADE.steps;
/** The fade's length for these widths, in L: so many breadths of the two lines together. */
const lengthOf = (w: { dark: number; pale: number }): number => EDGE_FADE.inLines * (w.dark + w.pale);
const LENGTH = lengthOf(W);
/** The strength of the step k, counted from the box; past the last step the line is whole. */
const strengthOf = (k: number): number => (k > STEPS ? 1 : k / (STEPS + 1));
/** How far about a mark's card the lattice reaches: the grown outline, the fade's length and some more. */
const REACH = N.outsetL + LENGTH + PAST;

const AT = { x: 10.3, y: 8.1 } as const;
const LIVE: Partial<WorldItem> = { form: 'live', t: 1, liveAt: LIVE_AT };
const SHAPES: Record<string, WorldItem> = {
  'a ring': item('hazard', { look: 'ring.Heavy', ...AT, size: 1.5, size2: 0.6, ...LIVE }),
  'a ring with its gap': item('hazard', { look: 'sector.Heavy', ...AT, size: 1.5, size2: 0.6, angle: 2.2, arc: 2.75, ...LIVE }),
  'a disk': item('hazard', { look: 'circle.Hit', ...AT, size: 0.9, ...LIVE }),
  'a cone': item('hazard', { look: 'sector.Hit', ...AT, size: 1.5, angle: 0.5, arc: 0.6, ...LIVE }),
  'a lane with square ends': item('hazard', { look: 'capsule.Heavy', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3, ...LIVE }),
  'a lane with round ends': { ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3, ...LIVE }), mark: 'boltLine' } as WorldItem,
};

type Sink = { -readonly [K in keyof WorldSink]: WorldSink[K] };

/** The parts of the edges' listing of a mark (every field of the first, `line` and `edges`: the contract) on a sink with these words more. */
function edges(mark: WorldItem, now: number, more: Partial<WorldSink>, with_: Partial<WorldItem> = {}): Part[] {
  const got = recorder(POINT_L, now);
  const sink = got.sink as Sink;
  sink.flashing = 'on';
  Object.assign(sink, more);
  hazard({ ...mark, ...with_, line: true, edges: true } as WorldItem, sink);
  return got.parts;
}

const boxAbout = (x: number, y: number, half: number, wide: number): LaidBox => ({ x0: x - half, y0: y - wide, x1: x + half, y1: y + wide });
/** How far a place lies outside a box, straight out from its sides; 0 in it. */
const outOf = (b: LaidBox, x: number, y: number): number => Math.max(b.x0 - x, x - b.x1, b.y0 - y, y - b.y1, 0);
const rider = (box: LaidBox | null): Partial<WorldSink> => ({ riderBox: () => box, coverBox: () => null }) as Partial<WorldSink>;
const both = (riderBox: LaidBox | null, makerBox: LaidBox | null): Partial<WorldSink> => ({ riderBox: () => riderBox, laidBox: () => makerBox, coverBox: () => null }) as Partial<WorldSink>;
const NO_RIDER = rider(null);

/** Three boxes about a mark as a body's that stands on it: across its middle, on its rim, over its top (edges.test.ts). */
function boxesOn(mark: WorldItem): LaidBox[] {
  const card = cardOf(mark);
  return [
    boxAbout(card.x, card.y, card.r * 0.35, card.r + 0.3),
    boxAbout(card.x + card.r * 0.8, card.y + 0.1, 0.45, 0.6),
    { x0: card.x - 0.21, y0: card.y - card.r - 1, x1: card.x + 0.37, y1: card.y + 0.05 },
  ];
}

/** The parts that lie on a place, asked of many places: each part's reach worked once. */
function lister(parts: readonly Part[]): (x: number, y: number) => Part[] {
  const far = parts.map((p) => {
    const r = Math.max(Math.abs(p.sx), Math.abs(p.sy));
    return { p, r2: r * r };
  });
  return (x, y) => {
    const on: Part[] = [];
    for (const { p, r2 } of far) {
      const dx = x - p.x;
      const dy = y - p.y;
      if (dx * dx + dy * dy > r2) continue;
      if (inPart(p, x, y)) on.push(p);
    }
    return on;
  };
}

interface Seen { inside: number; whole: number; steps: number[]; clear: number; colours: Set<number> }

/**
 * Hold lines cut by boxes against the same lines whole, place by place, by the law above: nothing in a
 * box, each step's strength between, the whole lines beyond the length, and no line where the whole had
 * none. Gives what it saw: the places in a box, the places of each step and of the whole line, the clear
 * places, and the colours it met at a strength under 1.
 */
function held(mark: WorldItem, whole: readonly Part[], cut: readonly Part[], boxes: readonly LaidBox[], length = LENGTH, w = W): Seen {
  const wholeAt = reader(whole);
  const listed = lister(cut);
  const twice = (on: readonly Part[]): boolean => new Set(on.map((p) => p.colour)).size < on.length;
  /** The parts on a place; where it lies on a side two pieces share, the parts beside it. A true lap or a true gap has a breadth and is still met. */
  const cutAt = (x: number, y: number): Part[] => {
    const on = listed(x, y);
    if (on.length > 0 && !twice(on)) return on;
    const a = listed(x + SIDE, y + SIDE * SKEW);
    const b = listed(x - SIDE, y - SIDE * SKEW);
    if (on.length === 0) return a.length > 0 && b.length > 0 ? a : on;
    return twice(a) || twice(b) ? on : a;
  };
  const d = w.pale * DEEP_SHARE;
  const about: readonly (readonly [number, number])[] = [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [d, -d], [-d, d], [-d, -d]];
  const seen: Seen = { inside: 0, whole: 0, steps: Array.from({ length: STEPS + 1 }, () => 0), clear: 0, colours: new Set() };
  const faults: string[] = [];
  const each = length / STEPS;
  const slack = w.pale * STRIP.rimOff + d;
  for (const [x, y] of grid(cardOf(mark), REACH, w.pale * STEP_SHARE)) {
    if (faults.length > 8) break;
    const out = Math.min(...boxes.map((b) => outOf(b, x, y)));
    const on = cutAt(x, y);
    if (out === 0) {
      if (boxes.some((b) => x > b.x0 + BESIDE && x < b.x1 - BESIDE && y > b.y0 + BESIDE && y < b.y1 - BESIDE)) {
        seen.inside++;
        if (on.length !== 0) faults.push(`a line inside a box at (${x}, ${y})`);
      }
      continue;
    }
    const here = wholeAt(x, y) > 0;
    const near = about.map(([dx, dy]) => wholeAt(x + dx, y + dy) > 0);
    if (!here && !near.some(Boolean)) {
      seen.clear++;
      if (on.length !== 0) faults.push(`a line off the whole lines at (${x}, ${y})`);
      continue;
    }
    if (!here || !near.every(Boolean)) continue;
    // The step the place lies in, counted from the box; a place beside a step's border is not judged.
    const k = Math.ceil(out / each);
    const border = Math.min(out - (k - 1) * each, k * each - out);
    if (k <= STEPS + 1 && border < slack) continue;
    const want = strengthOf(k);
    if (on.length === 0) {
      faults.push(`no line ${out.toFixed(4)} L from a box at (${x}, ${y})`);
      continue;
    }
    for (const p of on) if (Math.abs(p.alpha - want) > SAME) faults.push(`a strength of ${p.alpha}, not ${want}, ${out.toFixed(4)} L from a box at (${x}, ${y})`);
    if (k > STEPS) {
      seen.whole++;
      continue;
    }
    seen.steps[k]!++;
    const once = new Set<number>();
    for (const p of on) {
      seen.colours.add(p.colour);
      if (once.has(p.colour)) faults.push(`two faded parts of one colour at (${x}, ${y})`);
      once.add(p.colour);
    }
  }
  expect(faults).toEqual([]);
  return seen;
}

describe('the fade is named and short (numbers.ts, EDGE_FADE)', () => {
  it('a length in breadths of the two lines and a count of steps, each a number above 0; the length no longer than the mark\'s own outset is deep', () => {
    expect(EDGE_FADE.inLines).toBeGreaterThan(0);
    expect(Number.isInteger(EDGE_FADE.steps)).toBe(true);
    expect(EDGE_FADE.steps).toBeGreaterThan(0);
    // Short: a mark is grown by its outset about its card, and the fade is no longer than that.
    expect(LENGTH).toBeLessThanOrEqual(N.outsetL);
    // Each step is at least as long as the two lines are broad: narrower, a step would be a sliver of some pixels.
    expect(LENGTH / STEPS).toBeGreaterThanOrEqual(W.dark + W.pale - SAME);
  });
});

describe('a line cut at the knight\'s box ends in a fade (the lead\'s order of Dec 7, 2026, 3:12 AM MT)', () => {
  for (const [shape, mark] of Object.entries(SHAPES)) {
    it(`${shape}: nothing in his box, the whole lines beyond the fade's length, and between them each step at its strength, weaker toward the box`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      expect(whole.length).toBeGreaterThan(0);
      const steps = Array.from({ length: STEPS + 1 }, () => 0);
      const colours = new Set<number>();
      let wholeSeen = 0;
      for (const box of boxesOn(mark)) {
        const cut = edges(mark, LATER, rider(box));
        const seen = held(mark, whole, cut, [box]);
        expect(seen.clear).toBeGreaterThan(0);
        wholeSeen += seen.whole;
        seen.steps.forEach((n, k) => { steps[k]! += n; });
        for (const c of seen.colours) colours.add(c);
        // Every strength laid is the whole line's or a step's own.
        const allowed = Array.from({ length: STEPS + 1 }, (_, i) => strengthOf(i + 1));
        for (const p of cut) expect(allowed.some((a) => Math.abs(a - p.alpha) <= SAME), `a strength of ${p.alpha}`).toBe(true);
      }
      expect(wholeSeen, 'places of the whole lines beyond the length were asked').toBeGreaterThan(0);
      for (let k = 1; k <= STEPS; k++) expect(steps[k], `places of the step ${k} were asked`).toBeGreaterThan(0);
      // Both lines fade: the dark edge and the pale one.
      expect(colours).toEqual(new Set([N.edge, N.palette.bright]));
    });

    it(`${shape}: a box farther from the lines than the fade's length changes nothing; one nearer that touches no line fades and takes none`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      const card = cardOf(mark);
      const span = (card.kind === 'lane' ? Math.hypot(card.x2 - card.x, card.y2 - card.y) : 0) + card.r + N.outsetL;
      const far = boxAbout(card.x - span - LENGTH - 0.5, card.y, 0.5 - BESIDE, 0.6);
      expect(edges(mark, LATER, rider(far))).toEqual(whole);
      // A box whose side stands half the length left of a round mark's leftmost place: it holds no place of a line.
      const side = card.x - card.r - N.outsetL;
      const nearBox: LaidBox = { x0: side - LENGTH / 2 - PAST / 2, y0: card.y - span - 1, x1: side - LENGTH / 2, y1: card.y + span + 1 };
      const cut = edges(mark, LATER, rider(nearBox));
      const seen = held(mark, whole, cut, [nearBox]);
      expect(seen.inside).toBeGreaterThan(0);
      if (card.kind === 'round') {
        // A round mark's rim reaches its left side: the fade is on it though the box takes nothing.
        expect(cut.some((p) => p.alpha < 1)).toBe(true);
        expect(seen.steps.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
      }
    });
  }
});

describe('the maker\'s box fades as the knight\'s; with both, a place wears the weaker of the two', () => {
  for (const [shape, mark] of Object.entries(SHAPES)) {
    it(`${shape}: the same box said by either word, the same parts; two boxes, the law of both`, () => {
      const boxes = boxesOn(mark);
      for (const box of boxes) expect(edges(mark, LATER, both(null, box), { maker: MAKER })).toEqual(edges(mark, LATER, rider(box)));
      const two = [boxes[1]!, boxes[2]!];
      const whole = edges(mark, LATER, NO_RIDER);
      const cut = edges(mark, LATER, both(two[0]!, two[1]!), { maker: MAKER });
      const seen = held(mark, whole, cut, two);
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.whole).toBeGreaterThan(0);
      expect(seen.steps.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
    });
  }
});

describe('all that the edges\' listing lays fades alike', () => {
  const holeAt = (it: WorldItem): NonNullable<WorldItem['hole']> => {
    const c = cardOf(it);
    const along = c.r + 1.5;
    return { x: c.x - along * Math.cos(0.3), y: c.y - along * Math.sin(0.3), x2: c.x + along * Math.cos(0.3), y2: c.y + along * Math.sin(0.3), size: 0.22, size2: along, angle: 0.3 };
  };

  it('a mark with a hole: the hole\'s side line in the strip\'s ivory fades with the two', () => {
    for (const bare of [SHAPES['a disk']!, SHAPES['a lane with square ends']!]) {
      const mark = { ...bare, hole: holeAt(bare) } as WorldItem;
      const c = cardOf(bare);
      const whole = edges(mark, LATER, NO_RIDER);
      const box = boxAbout(c.x + 0.2, c.y - 0.1, c.r * 0.5, c.r * 0.6);
      const cut = edges(mark, LATER, rider(box));
      const seen = held(mark, whole, cut, [box]);
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.colours.has(IVORY), 'the hole\'s line was met at a step\'s strength').toBe(true);
    }
  });

  it('the first tick of a strike: the faded dark edge wears the accent as the whole one', () => {
    for (const mark of Object.values(SHAPES)) {
      const whole = edges(mark, LIVE_AT, NO_RIDER);
      expect(new Set(whole.map((p) => p.colour))).toEqual(new Set([N.palette.bright]));
      const box = boxesOn(mark)[1]!;
      const cut = edges(mark, LIVE_AT, rider(box));
      const faded = cut.filter((p) => p.alpha < 1);
      expect(faded.length).toBeGreaterThan(0);
      expect(new Set(cut.map((p) => p.colour))).toEqual(new Set([N.palette.bright]));
    }
  });

  it('a spent strike: its shell\'s two lines fade the same', () => {
    for (const bare of [SHAPES['a disk']!, SHAPES['a cone']!]) {
      const mark = { ...bare, seen: SPENT.word } as WorldItem;
      const whole = edges(mark, LATER, NO_RIDER);
      const box = boxesOn(mark)[1]!;
      const seen = held(mark, whole, edges(mark, LATER, rider(box)), [box]);
      expect(seen.steps.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
      expect(seen.colours).toEqual(new Set([N.edge, N.palette.bright]));
    }
  });

  it('the attacks highlighted: the lines are broader and the fade as much longer', () => {
    const mark = SHAPES['a ring']!;
    const sets = { highlightAttacks: true };
    const n = paintNumbers(true);
    const w = widths(n, POINT_L, true);
    expect(lengthOf(w)).toBeGreaterThan(LENGTH);
    const whole = edges(mark, LATER, { ...NO_RIDER, ...sets });
    const box = boxesOn(mark)[1]!;
    const seen = held(mark, whole, edges(mark, LATER, { ...rider(box), ...sets }), [box], lengthOf(w), w);
    for (let k = 1; k <= STEPS; k++) expect(seen.steps[k]).toBeGreaterThan(0);
    expect(seen.whole).toBeGreaterThan(0);
  });
});

// THE LIST OF BOXES (the lead's order of Dec 7, 2026, 3:12 AM MT, row (2): "both lines are to be left out of
// the box of EVERY body laid in the picture and of every health mark (addendum 029 rules 3 and 5: today the
// rim crosses the foes and their bars) ... your cut then reads a list of boxes where it reads two today,
// each end with the fade"; src/contracts/world.ts, WorldSink.coverBox: "A painter walks i from 0 until
// null"; "Absent: the one who lays cannot say, and the marks' painter then lays NOTHING of an item with
// `edges`"; "The box is the sink's own, used again at the next asking: read it, do not keep it").
describe('a faded part of the dark edge never lies on the pale line (law 8)', () => {
  for (const [shape, mark] of Object.entries(SHAPES)) {
    it(`${shape}: where the whole pale line lies, a faded stretch holds one part, the pale line's; on a strike's first tick too`, () => {
      const d = W.pale * DEEP_SHARE;
      const about: readonly (readonly [number, number])[] = [[0, 0], [d, 0], [-d, 0], [0, d], [0, -d]];
      for (const now of [LATER, LIVE_AT]) {
        // The whole pale line: the parts the listing lays second, in the pale colour, with nobody's box.
        const whole = edges(mark, LATER, NO_RIDER);
        const paleAt = reader(whole.filter((p) => p.colour === N.palette.bright));
        let asked = 0;
        const faults: string[] = [];
        for (const box of boxesOn(mark)) {
          const listed = lister(edges(mark, now, rider(box)).filter((p) => p.alpha < 1));
          for (const [x, y] of grid(cardOf(mark), REACH, W.pale * STEP_SHARE)) {
            if (faults.length > 8) break;
            // Deep in the pale line's breadth alone: a place beside its sides is not judged.
            if (!about.every(([dx, dy]) => paleAt(x + dx, y + dy) > 0)) continue;
            const on = listed(x, y);
            if (on.length === 0) continue;
            asked++;
            if (on.length !== 1) faults.push(`${on.length} faded parts on the pale line at (${x}, ${y})`);
            else if (now === LATER && on[0]!.colour !== N.palette.bright) faults.push(`a faded part of another colour on the pale line at (${x}, ${y})`);
          }
        }
        expect(asked, 'places of a faded stretch of the pale line were asked').toBeGreaterThan(0);
        expect(faults).toEqual([]);
      }
    });
  }
});

describe('the list of boxes: every body laid in the picture and every health mark (WorldSink.coverBox)', () => {
  /** A sink's words: no knight, and these boxes by the door, each answer an object of its own. */
  const cover = (boxes: readonly LaidBox[]): Partial<WorldSink> => ({ riderBox: () => null, coverBox: (i: number) => boxes[i] ?? null }) as Partial<WorldSink>;
  // A health mark's box over a body's: as broad as the body's box and a little more, thin, a little above it (L).
  const BAR_OVER = { more: 0.05, high: 0.08, gap: 0.06 } as const;
  const barOver = (b: LaidBox): LaidBox => ({ x0: b.x0 - BAR_OVER.more, y0: b.y0 - BAR_OVER.gap - BAR_OVER.high, x1: b.x1 + BAR_OVER.more, y1: b.y0 - BAR_OVER.gap });

  it('a sink with no coverBox cannot say the boxes: NOTHING of an item with edges, whatever else it says', () => {
    for (const mark of Object.values(SHAPES)) {
      expect(edges(mark, LATER, { riderBox: () => null } as Partial<WorldSink>)).toEqual([]);
      expect(edges(mark, LATER, { riderBox: () => boxesOn(mark)[1]!, laidBox: () => null } as Partial<WorldSink>, { maker: MAKER })).toEqual([]);
      // With the door and no box behind it: the lines whole.
      expect(edges(mark, LATER, cover([])).length).toBeGreaterThan(0);
    }
  });

  for (const [shape, mark] of Object.entries(SHAPES)) {
    it(`${shape}: bodies and their health marks across the lines, nothing of either line in any box, the fade at each`, () => {
      const whole = edges(mark, LATER, cover([]));
      const bodies = boxesOn(mark);
      const boxes = [...bodies, ...bodies.map(barOver)];
      const cut = edges(mark, LATER, cover(boxes));
      const seen = held(mark, whole, cut, boxes);
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.whole).toBeGreaterThan(0);
      expect(seen.steps.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
      // One box by the door is one box by the knight's word: the same parts.
      for (const box of bodies) expect(edges(mark, LATER, cover([box]))).toEqual(edges(mark, LATER, { riderBox: () => box, coverBox: () => null } as Partial<WorldSink>));
    });
  }

  it('the walk: from 0, each number once, to the first null and no further; an answer is read at once and not kept', () => {
    const mark = SHAPES['a ring']!;
    const boxes = boxesOn(mark);
    const asked: number[] = [];
    // The sink's ONE object, written again at every asking, as the view answers.
    const one: { x0: number; y0: number; x1: number; y1: number } = { x0: 0, y0: 0, x1: 0, y1: 0 };
    const sink: Partial<WorldSink> = {
      riderBox: () => null,
      coverBox: (i: number) => {
        asked.push(i);
        const b = boxes[i];
        if (!b) return null;
        one.x0 = b.x0; one.y0 = b.y0; one.x1 = b.x1; one.y1 = b.y1;
        return one;
      },
    } as Partial<WorldSink>;
    const cut = edges(mark, LATER, sink);
    expect(asked).toEqual(boxes.map((_, i) => i).concat(boxes.length));
    expect(cut).toEqual(edges(mark, LATER, cover(boxes)));
  });

  it('a door that never says null: the walk stops at the named most (numbers.ts, EDGE_FADE.mostBoxes) and NOTHING is laid', () => {
    const mark = SHAPES['a ring']!;
    const box = boxesOn(mark)[1]!;
    let asked = 0;
    const sink = { riderBox: () => null, coverBox: () => { asked += 1; return box; } } as Partial<WorldSink>;
    expect(edges(mark, LATER, sink)).toEqual([]);
    expect(asked).toBeGreaterThan(0);
    expect(asked).toBeLessThanOrEqual(EDGE_FADE.mostBoxes + 1);
  });

  it('with the knight\'s box and the maker\'s grown box too: the law of them all', () => {
    const mark = SHAPES['a disk']!;
    const [a, b, c] = boxesOn(mark) as [LaidBox, LaidBox, LaidBox];
    const whole = edges(mark, LATER, cover([]));
    const sink = { riderBox: () => a, laidBox: () => b, coverBox: (i: number) => (i === 0 ? c : i === 1 ? barOver(c) : null) } as Partial<WorldSink>;
    const boxes = [a, b, c, barOver(c)];
    const seen = held(mark, whole, edges(mark, LATER, sink, { maker: MAKER }), boxes);
    expect(seen.inside).toBeGreaterThan(0);
    expect(seen.steps.reduce((x, y) => x + y, 0)).toBeGreaterThan(0);
  });

  it('a box of the door whose numbers are no numbers: NOTHING; one with no width or no height cuts nothing; boxes far from the lines change nothing', () => {
    const mark = SHAPES['a ring']!;
    const whole = edges(mark, LATER, cover([]));
    const box = boxesOn(mark)[1]!;
    for (const bad of [{ ...box, x0: NaN }, { ...box, y1: Infinity }]) expect(edges(mark, LATER, cover([box, bad]))).toEqual([]);
    expect(edges(mark, LATER, cover([{ ...box, x1: box.x0 }, { ...box, y1: box.y0 }]))).toEqual(whole);
    const card = cardOf(mark);
    const far = Array.from({ length: 24 }, (_, i) => boxAbout(card.x + card.r + N.outsetL + LENGTH + 1 + i, card.y, 0.3, 0.4));
    expect(edges(mark, LATER, cover(far))).toEqual(whole);
  });
});
