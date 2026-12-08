// THE MARKS' EDGES OVER THE WEAPONS' EFFECTS (the lead's order of Dec 6, 2026, 10:03 PM MT: "the cuts arc
// stays over the bodies, and the two edge lines of every danger mark are drawn above every weapon shape ...
// YOUR PART: of that item paint the dark outer and the pale inner line alone, no fill, no front, less the
// makers box and the knights box (never over the rider, never whole over the lords own body)"; the plan,
// game-plan/ENEMIES-lords.md l.31: "draw marks above weapon effects, never over the rider"; the two edges,
// GAME-PLAN-settings.md l.118: "a dark outer edge and a pale inner edge painted inward"; the contract's
// word, src/contracts/world.ts, WorldItem.edges and WorldSink.riderBox, named to the marks' painter by the
// contract builder at 11:13 PM MT). The scene lists every mark that hurts ONCE MORE after the last
// weapon's shape; on that listing `edges` is true and `line` is true too.
//
// THE LAW ASKED (src/world/marks/paint.ts, hazard), of every shape a mark has, in its tell, in its strike,
// on the strike's first tick, spent, and as a patch:
//   (1) the two edge lines of the mark and nothing else: the parts the FIRST listing lays last, part for
//       part, from its dark outer edge on: no wash, no fill, no front. So the lines of a picture are equal
//       with and without a weapon's shape between the two listings (the order's acceptance);
//   (2) `edges` is read BEFORE `line`: an item with both is the edges' listing, not a second pale line;
//   (3) NEVER OVER THE RIDER: nothing of either line inside the box of the sink's `riderBox()`; a sink
//       WITHOUT that word, NOTHING of an item with `edges` (the contract's sentence);
//   (4) off the maker's painted body: nothing of either line inside the box of `laidBox(maker)`;
//   (5) cut by its hole and its walls as the mark is; a hole's sides wear the strip's thin line;
//   (6) a throw never stops the picture, and nothing is laid in the place of an item that threw.
//   PICKS, each said in the report:
//     - `riderBox()` null (no picture of the knight laid): the edges whole (the contract: "what the painter
//       does then is its own"), as the pale line is whole where the maker is gone;
//     - a maker and a sink with no `laidBox`: NOTHING, as the pale line's rule 4 (addendum 029);
//     - a box whose numbers are no numbers, the rider's or the maker's: NOTHING; a box with no width or
//       no height cuts nothing (the same PICK as the pale line's);
//     - the strike's first tick: the edges' listing wears the accent the first listing wears (the dark
//       edge laid pale), or it would paint the accent out of every picture;
//     - the hole's two sides are an edge of the mark: laid as the first listing lays them last.
// THE RED: laid BEFORE the painter (red first). No picture is read: the parts are held against the first
// listing's own and asked place by place (raster.ts). The sizes and places here are the test's own and
// reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { MARK_ROWS, cardOf, painterFaults, paintNumbers, widths } from '../../../src/world/marks/index';
import { ACCENT_TICKS, SPENT, STRIP, dangerPalette } from '../../../src/world/marks/numbers';
import { hazard, warning } from '../../../src/world/marks/paint';
import { grid, item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L; the tick a strike went live and a moment well after it; how
// far inside a box's side a place is asked (L); the lattice's step and how far a place lies from a line's
// sides to be judged, in shares of the pale line's width; how far about a mark the lattice reaches (L).
const POINT_L = 1 / 80;
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const BESIDE = 1e-6;
const STEP_SHARE = 1 / 5;
const DEEP_SHARE = 0.3;
const REACH = 0.25;
const TELL_T = 0.4;
const MAKER = 31;
// How far beside a place a line is asked again where none lies on the place itself, in L, and how much of
// that the second way moves: a place of the lattice may lie on the very side two pieces of a cut share.
const SIDE = 1e-7;
const SKEW = 0.37;
// A line of the edges' listing is laid whole, or in a fade at a box at a strength above nothing (the lead's
// order of Dec 7, 2026, 3:12 AM MT; numbers.ts, EDGE_FADE; edge-fade.test.ts holds the fade's own law).
// HOW NEAR A BOX A PLACE OF A LINE MAY BE BARE, in breadths of the two lines together: since the cure of
// Dec 7, 2026, 5:20 AM MT (the fading box) a line ends SQUARE TO ITSELF where its breadth first meets a box
// (src/world/marks/edge-ends.ts, covered), no longer along the box's own side, so where a line meets a box
// aslant, or passes its corner, the places of that stretch beside the box are bare: none farther from the
// box than the line is broad, the way off a ring a straight part may lie and the sliver a fade's end is
// drawn in by. Farther than this from every box a place of the whole lines wears a line.
const BARE_BREADTHS = 2;

const N = paintNumbers();
const W = widths(N, POINT_L, true);
const TOL = W.pale * STRIP.rimOff;
const BARE = BARE_BREADTHS * (W.dark + W.pale);
/** The plan's ivory, the line of a hole's sides (hole.test.ts), by its name of the data. */
const IVORY = parseInt(settingWord('edge_ivory_rgb').slice(1), 16);

const AT = { x: 10.3, y: 8.1 } as const;
const SHAPES: Record<string, WorldItem> = {
  'a ring': item('hazard', { look: 'ring.Heavy', ...AT, size: 1.5, size2: 0.6 }),
  'a ring with its gap': item('hazard', { look: 'sector.Heavy', ...AT, size: 1.5, size2: 0.6, angle: 2.2, arc: 2.75 }),
  'a disk': item('hazard', { look: 'circle.Hit', ...AT, size: 0.9 }),
  'a cone': item('hazard', { look: 'sector.Hit', ...AT, size: 1.5, angle: 0.5, arc: 0.6 }),
  'a lane with square ends': item('hazard', { look: 'capsule.Heavy', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3 }),
  'a lane with round ends': { ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3 }), mark: 'boltLine' } as WorldItem,
};

/** A mark in a state: its tell, its strike well after the first tick, the strike's first tick. */
const STATES: Record<string, { more: Partial<WorldItem>; now: number }> = {
  'in its tell': { more: { form: 'tell', t: TELL_T }, now: LATER },
  'in its strike': { more: { form: 'live', t: 1, liveAt: LIVE_AT }, now: LATER },
  'on the first tick of its strike': { more: { form: 'live', t: 1, liveAt: LIVE_AT }, now: LIVE_AT },
};
const LIVE: Partial<WorldItem> = { form: 'live', t: 1, liveAt: LIVE_AT };

type Sink = { -readonly [K in keyof WorldSink]: WorldSink[K] };

/** What a painter lays of an item on a sink with these words more, and how often the wash was asked. */
function laid(paint: (it: WorldItem, sink: WorldSink) => void, it: WorldItem, now: number, more: Partial<WorldSink> = {}): { parts: Part[]; washes: number } {
  const got = recorder(POINT_L, now);
  const sink = got.sink as Sink;
  let washes = 0;
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes++; got.parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  sink.flashing = 'on';
  Object.assign(sink, more);
  paint(it, sink);
  return { parts: got.parts, washes };
}

/** The item as the scene lists it last: every field of the first, with `line` and `edges` (the contract). */
const last = (it: WorldItem, more: Partial<WorldItem> = {}): WorldItem => ({ ...it, ...more, line: true, edges: true }) as WorldItem;
/** Its second listing, the pale line (R123). */
const second = (it: WorldItem, more: Partial<WorldItem> = {}): WorldItem => ({ ...it, ...more, line: true }) as WorldItem;
/** The same mark spent: of the first listing the two edge lines alone (spent.test.ts). */
const shell = (it: WorldItem): WorldItem => ({ ...it, seen: SPENT.word }) as WorldItem;

const boxAbout = (x: number, y: number, half: number, wide: number): LaidBox => ({ x0: x - half, y0: y - wide, x1: x + half, y1: y + wide });
const inBox = (b: LaidBox, x: number, y: number, by: number): boolean => x > b.x0 + by && x < b.x1 - by && y > b.y0 + by && y < b.y1 - by;
/** A sink that says the knight's box, and counts the askings. */
const rider = (box: LaidBox | null, asked: { n: number } = { n: 0 }): Partial<WorldSink> => ({ riderBox: () => { asked.n++; return box; }, coverBox: () => null }) as Partial<WorldSink>;
/** A sink that says the knight's box and a maker's. */
const both = (riderBox: LaidBox | null, makerBox: LaidBox | null, asked: number[] = []): Partial<WorldSink> => ({ ...rider(riderBox), laidBox: (id: number) => { asked.push(id); return makerBox; } });
/** No picture of the knight is laid: the edges whole (the PICK above). */
const NO_RIDER = rider(null);

const edgesOf = (it: WorldItem, now: number, more: Partial<WorldSink> = NO_RIDER, with_: Partial<WorldItem> = {}): Part[] => laid(hazard, last(it, with_), now, more).parts;

/** The last parts of a list, as many as another has. */
const tail = (parts: readonly Part[], n: number): Part[] => parts.slice(parts.length - n);

/** Hold lines cut by boxes against the same lines whole, place by place: nothing in a box, the same lines outside them (farther than BARE). */
function held(mark: WorldItem, whole: readonly Part[], cut: readonly Part[], boxes: readonly LaidBox[]): { inside: number; deep: number; clear: number; taken: number } {
  const wholeAt = reader(whole);
  const cutAt = reader(cut);
  const d = W.pale * DEEP_SHARE;
  const about: readonly (readonly [number, number])[] = [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [d, -d], [-d, d], [-d, -d]];
  let inside = 0;
  let deep = 0;
  let clear = 0;
  let taken = 0;
  const faults: string[] = [];
  for (const [x, y] of grid(cardOf(mark), REACH, W.pale * STEP_SHARE)) {
    if (boxes.some((b) => inBox(b, x, y, BESIDE))) {
      inside++;
      if (wholeAt(x, y) > 0) taken++;
      if (cutAt(x, y) !== 0) faults.push(`a line inside a box at (${x}, ${y})`);
      continue;
    }
    if (boxes.some((b) => inBox(b, x, y, -(Math.max(TOL, BARE) + d)))) continue;
    const here = wholeAt(x, y) > 0;
    const near = about.map(([dx, dy]) => wholeAt(x + dx, y + dy) > 0);
    if (here && near.every(Boolean)) {
      deep++;
      if (!(cutAt(x, y) > 0) && !(cutAt(x + SIDE, y + SIDE * SKEW) > 0 && cutAt(x - SIDE, y - SIDE * SKEW) > 0)) faults.push(`no line outside the boxes at (${x}, ${y})`);
    } else if (!here && !near.some(Boolean)) {
      clear++;
      if (cutAt(x, y) !== 0) faults.push(`a line off the whole lines at (${x}, ${y})`);
    }
  }
  expect(faults).toEqual([]);
  return { inside, deep, clear, taken };
}

/** Three boxes about a mark as a body's that stands on it: across its middle, on its rim, over its top. */
function boxesOn(mark: WorldItem): LaidBox[] {
  const card = cardOf(mark);
  return [
    boxAbout(card.x, card.y, card.r * 0.35, card.r + 0.3),
    boxAbout(card.x + card.r * 0.8, card.y + 0.1, 0.45, 0.6),
    { x0: card.x - 0.21, y0: card.y - card.r - 1, x1: card.x + 0.37, y1: card.y + 0.05 },
  ];
}

/** A box that holds the grown mark whole. */
function boxOver(mark: WorldItem): LaidBox {
  const card = cardOf(mark);
  const reach = (card.kind === 'lane' ? Math.hypot(card.x2 - card.x, card.y2 - card.y) : 0) + card.r + N.outsetL + 0.2;
  return boxAbout(card.x, card.y, reach, reach);
}

describe('the edges\' listing is the mark\'s two edge lines and nothing else (the order of 10:03 PM MT; GAME-PLAN-settings.md l.118)', () => {
  for (const [shape, base] of Object.entries(SHAPES)) {
    for (const [state, { more, now }] of Object.entries(STATES)) {
      it(`${shape} ${state}: the parts the first listing lays last, from its dark edge on, and nothing else`, () => {
        const mark = { ...base, ...more } as WorldItem;
        const first = laid(hazard, mark, now);
        // The two lines by a way of their own: the same mark spent is the two edge lines alone (spent.test.ts).
        const lines = laid(hazard, shell(mark), now).parts;
        expect(lines.length).toBeGreaterThan(0);
        const want = tail(first.parts, lines.length);
        const got = laid(hazard, last(mark), now, NO_RIDER);
        expect(got.parts).toEqual(want);
        expect(got.washes, 'the wash is never asked for the edges').toBe(0);
        for (const p of got.parts) expect(p.alpha).toBe(1);
        // Less than the mark and more than its pale line: the dark edge is in it.
        expect(got.parts.length).toBeLessThan(first.parts.length);
        expect(got.parts.length).toBeGreaterThan(laid(hazard, second(mark), now).parts.length);
        if (now === LATER) {
          // Off the first tick the dark edge wears its own colour: the lines are the shell's, part for part.
          expect(got.parts).toEqual(lines);
          expect(new Set(got.parts.map((p) => p.colour))).toEqual(new Set([N.edge, N.palette.bright]));
          expect(got.parts[0]!.colour).toBe(N.edge);
          expect(got.parts[got.parts.length - 1]!.colour).toBe(N.palette.bright);
        } else {
          // The accent of a strike's first tick: the first listing lays its dark edge pale, and so do the edges.
          expect(new Set(got.parts.map((p) => p.colour))).toEqual(new Set([N.palette.bright]));
          expect(got.parts).not.toEqual(lines);
        }
      });
    }

    it(`${shape}: \`edges\` is read before \`line\`: the item with both is no second pale line`, () => {
      const mark = { ...base, ...LIVE } as WorldItem;
      const pale = laid(hazard, second(mark), LATER, NO_RIDER).parts;
      const got = edgesOf(mark, LATER);
      expect(got).not.toEqual(pale);
      expect(got.filter((p) => p.colour === N.edge).length).toBeGreaterThan(0);
      // Its pale parts are the pale line's own, part for part.
      expect(got.filter((p) => p.colour === N.palette.bright)).toEqual(pale);
      // An item that says `edges` and no `line` (none of the scene's) is the edges' still.
      expect(laid(hazard, { ...mark, edges: true } as WorldItem, LATER, NO_RIDER).parts).toEqual(got);
    });

    it(`${shape} spent: the edges are the shell's two lines, in its tell, in its strike and on its first tick alike`, () => {
      for (const { more, now } of Object.values(STATES)) {
        const mark = shell({ ...base, ...more } as WorldItem);
        const want = laid(hazard, mark, now).parts;
        expect(want.length).toBeGreaterThan(0);
        expect(edgesOf(mark, now)).toEqual(want);
        expect(new Set(want.map((p) => p.colour))).toEqual(new Set([N.edge, N.palette.bright]));
      }
    });
  }

  it('with the flashing off no accent is worn: the edges of the first tick are the edges of every other', () => {
    for (const base of Object.values(SHAPES)) {
      const mark = { ...base, ...LIVE } as WorldItem;
      const off = { ...NO_RIDER, flashing: 'off' };
      expect(edgesOf(mark, LIVE_AT, off)).toEqual(edgesOf(mark, LATER, off));
      expect(edgesOf(mark, LIVE_AT, off)).toEqual(tail(laid(hazard, mark, LIVE_AT, off).parts, edgesOf(mark, LATER, off).length));
    }
  });

  it('they change with the settings that change the two edges: the palette in use and the attacks highlighted', () => {
    const words = ['default', 'red_green', 'blue_yellow'];
    expect(words).toContain(settingWord('danger_mark_palette'));
    for (const base of Object.values(SHAPES)) {
      const mark = { ...base, form: 'tell', t: TELL_T } as WorldItem;
      for (const word of words) {
        for (const highlightAttacks of [false, true]) {
          const sets = { markPalette: word, highlightAttacks };
          const n = paintNumbers(highlightAttacks, word);
          const want = laid(hazard, shell(mark), LATER, sets).parts;
          const got = edgesOf(mark, LATER, { ...NO_RIDER, ...sets });
          expect(got, `${word}, highlight ${highlightAttacks}`).toEqual(want);
          expect(new Set(got.map((p) => p.colour))).toEqual(new Set([n.edge, dangerPalette(word).bright]));
        }
      }
      expect(edgesOf(mark, LATER, { ...NO_RIDER, highlightAttacks: true })).not.toEqual(edgesOf(mark, LATER, { ...NO_RIDER, highlightAttacks: false }));
    }
  });

  it('a lingering patch: the edges are the two lines its first listing lays last; a patch of a cast, its share of the field\'s', () => {
    const one = { ...item('hazard', { look: 'circle.Hit', ...AT, size: 0.9, ...LIVE, endAt: LIVE_AT + 400 }), mark: 'patch' } as WorldItem;
    const first = laid(hazard, one, LATER).parts;
    // The patch's two lines are the two lines of the same disk with no word, spent.
    const lines = laid(hazard, shell({ ...one, mark: undefined } as WorldItem), LATER).parts;
    expect(tail(first, lines.length)).toEqual(lines);
    expect(edgesOf(one, LATER)).toEqual(lines);
    // A patch stays and is never spent: with the word its edges are the same.
    expect(edgesOf(shell(one), LATER)).toEqual(lines);
    // A cast of two: each lays its share of the union's outline alone.
    const discs = [{ x: AT.x, y: AT.y, r: 0.9 }, { x: AT.x + 1.1, y: AT.y + 0.2, r: 0.9 }];
    const cast = discs.map((d) => ({ ...one, x: d.x, y: d.y, cast: discs }) as WorldItem);
    for (const mark of cast) {
      const whole = laid(hazard, mark, LATER).parts;
      const got = edgesOf(mark, LATER);
      expect(got.length).toBeGreaterThan(0);
      expect(got).toEqual(tail(whole, got.length));
      expect(new Set(got.map((p) => p.colour))).toEqual(new Set([N.edge, N.palette.bright]));
      expect(got[0]!.colour).toBe(N.edge);
      // The whole dark edge is in it: the part before it in the first listing is none of the edge's colour at full strength.
      const before = whole[whole.length - got.length - 1]!;
      expect(before.colour === N.edge && before.alpha === 1).toBe(false);
      expect(got).not.toEqual(edgesOf(one, LATER));
    }
  });

  it('the first listing and the pale line are painted as they always were, whatever the sink says of the knight\'s box', () => {
    for (const base of Object.values(SHAPES)) {
      const mark = { ...base, ...LIVE } as WorldItem;
      const asked = { n: 0 };
      const box = rider(boxOver(mark), asked);
      expect(laid(hazard, mark, LATER, box).parts).toEqual(laid(hazard, mark, LATER).parts);
      expect(laid(hazard, second(mark), LATER, box).parts).toEqual(laid(hazard, second(mark), LATER).parts);
      expect(asked.n).toBe(0);
    }
  });
});

describe('never over the rider (ENEMIES-lords.md l.31; WorldSink.riderBox)', () => {
  for (const [shape, base] of Object.entries(SHAPES)) {
    const mark = { ...base, ...LIVE } as WorldItem;

    it(`${shape}: a sink without the word, NOTHING of an item with \`edges\`, whatever else it says`, () => {
      expect(laid(hazard, last(mark), LATER).parts).toEqual([]);
      expect(laid(hazard, last(mark), LATER, { laidBox: () => null }).parts).toEqual([]);
      expect(laid(hazard, last(mark, { maker: MAKER }), LATER, { laidBox: () => null }).parts).toEqual([]);
      expect(laid(hazard, { ...mark, edges: true } as WorldItem, LATER).parts).toEqual([]);
    });

    it(`${shape}: no picture of the knight laid (null), the edges whole; his box clear of the mark, the same`, () => {
      const asked = { n: 0 };
      const whole = edgesOf(mark, LATER, rider(null, asked));
      expect(asked.n).toBeGreaterThan(0);
      expect(whole.length).toBeGreaterThan(0);
      expect(edgesOf(mark, LATER, rider(boxAbout(AT.x + 40, AT.y - 40, 0.4, 0.6)))).toEqual(whole);
    });

    it(`${shape}: his box across the lines, nothing of either line in the box and the same lines outside it`, () => {
      const whole = edgesOf(mark, LATER);
      let cutSome = 0;
      for (const box of boxesOn(mark)) {
        const cut = edgesOf(mark, LATER, rider(box));
        for (const p of cut) {
          expect([N.edge, N.palette.bright]).toContain(p.colour);
          expect(p.alpha).toBeGreaterThan(0);
          expect(p.alpha).toBeLessThanOrEqual(1);
        }
        const seen = held(mark, whole, cut, [box]);
        expect(seen.deep, 'places of the lines outside the box were asked').toBeGreaterThan(0);
        expect(seen.clear).toBeGreaterThan(0);
        if (seen.taken > 0) cutSome++;
      }
      expect(cutSome, 'a box of the test takes a part of the whole lines').toBeGreaterThan(0);
    });

    it(`${shape}: the grown mark whole inside his box, nothing laid`, () => {
      expect(edgesOf(mark, LATER, rider(boxOver(mark)))).toEqual([]);
    });

    it(`${shape}: a box that is no box (no width, no height) cuts nothing; one whose numbers are no numbers lays NOTHING`, () => {
      const whole = edgesOf(mark, LATER);
      expect(edgesOf(mark, LATER, rider({ x0: AT.x, y0: AT.y - 9, x1: AT.x, y1: AT.y + 9 }))).toEqual(whole);
      expect(edgesOf(mark, LATER, rider({ x0: AT.x - 9, y0: AT.y, x1: AT.x + 9, y1: AT.y }))).toEqual(whole);
      expect(edgesOf(mark, LATER, rider({ x0: Number.NaN, y0: AT.y - 1, x1: AT.x + 1, y1: AT.y + 1 }))).toEqual([]);
      expect(edgesOf(mark, LATER, rider({ x0: AT.x - 1, y0: AT.y - 1, x1: Number.POSITIVE_INFINITY, y1: AT.y + 1 }))).toEqual([]);
    });
  }

  it('the sink\'s box is read and not kept: the same object with other numbers at the next asking cuts by the new numbers', () => {
    const mark = { ...SHAPES['a disk']!, ...LIVE } as WorldItem;
    const own = { x0: 0, y0: 0, x1: 0, y1: 0 };
    const sinkOf = (b: LaidBox): Partial<WorldSink> => ({ riderBox: () => Object.assign(own, b), coverBox: () => null }) as Partial<WorldSink>;
    const a = boxAbout(AT.x - 0.9, AT.y, 0.5, 0.5);
    const b = boxAbout(AT.x + 0.9, AT.y, 0.5, 0.5);
    const first = edgesOf(mark, LATER, sinkOf(a));
    const then = edgesOf(mark, LATER, sinkOf(b));
    expect(first).toEqual(edgesOf(mark, LATER, rider(a)));
    expect(then).toEqual(edgesOf(mark, LATER, rider(b)));
    expect(first).not.toEqual(then);
    // One object for both words (the contract: "the sink's own, used again at the next asking"): each box cuts by the numbers of its own asking.
    const made = { ...mark, maker: MAKER } as WorldItem;
    const oneObject: Partial<WorldSink> = { riderBox: () => Object.assign(own, a), laidBox: () => Object.assign(own, b), coverBox: () => null } as Partial<WorldSink>;
    const got = edgesOf(made, LATER, oneObject);
    expect(got).toEqual(edgesOf(made, LATER, both(a, b)));
    expect(got).not.toEqual(first);
    expect(got).not.toEqual(then);
  });
});

describe('off the maker\'s painted body (the order: "never whole over the lords own body"; WorldSink.laidBox)', () => {
  for (const [shape, base] of Object.entries(SHAPES)) {
    const mark = { ...base, ...LIVE } as WorldItem;
    const whole = (): Part[] => edgesOf(mark, LATER);

    it(`${shape}: no maker, the edges whole and no maker's box asked`, () => {
      const asked: number[] = [];
      expect(edgesOf(mark, LATER, both(null, boxOver(mark), asked))).toEqual(whole());
      expect(asked).toEqual([]);
    });

    it(`${shape}: a maker and a sink with no \`laidBox\`, NOTHING; a maker that is gone (null), the edges whole`, () => {
      expect(edgesOf(mark, LATER, NO_RIDER, { maker: MAKER })).toEqual([]);
      // The id 0 is an id: a reader never takes it for an absent maker.
      expect(edgesOf(mark, LATER, NO_RIDER, { maker: 0 })).toEqual([]);
      const asked: number[] = [];
      expect(edgesOf(mark, LATER, both(null, null, asked), { maker: MAKER })).toEqual(whole());
      expect(new Set(asked)).toEqual(new Set([MAKER]));
    });

    it(`${shape}: the maker's box across the lines, nothing of either line in it; with the knight's box too, nothing in either`, () => {
      const boxes = boxesOn(mark);
      let cutSome = 0;
      for (const box of boxes) {
        const cut = edgesOf(mark, LATER, both(null, box), { maker: MAKER });
        if (held(mark, whole(), cut, [box]).taken > 0) cutSome++;
        // The maker's box cuts as the knight's does: the same box said by either word, the same parts.
        expect(cut).toEqual(edgesOf(mark, LATER, rider(box)));
      }
      expect(cutSome).toBeGreaterThan(0);
      const two = [boxes[1]!, boxes[2]!];
      const cut = edgesOf(mark, LATER, both(two[0]!, two[1]!), { maker: MAKER });
      const seen = held(mark, whole(), cut, two);
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.deep).toBeGreaterThan(0);
    });

    it(`${shape}: the grown mark whole inside its maker's box, nothing laid; a maker's box of no numbers, NOTHING`, () => {
      expect(edgesOf(mark, LATER, both(null, boxOver(mark)), { maker: MAKER })).toEqual([]);
      expect(edgesOf(mark, LATER, both(null, { x0: Number.NaN, y0: AT.y - 1, x1: AT.x + 1, y1: AT.y + 1 }), { maker: MAKER })).toEqual([]);
      expect(edgesOf(mark, LATER, both(null, { x0: AT.x, y0: AT.y - 9, x1: AT.x, y1: AT.y + 9 }), { maker: MAKER })).toEqual(whole());
    });
  }
});

describe('the edges of a mark that is cut (WorldItem.hole and WorldItem.paintCut)', () => {
  // A hole across the mark's middle, as the strip behind a stone (LA7-gloaming-glade.md l.53).
  const holeAt = (it: WorldItem): NonNullable<WorldItem['hole']> => {
    const c = cardOf(it);
    const along = c.r + 1.5;
    return { x: c.x - along * Math.cos(0.3), y: c.y - along * Math.sin(0.3), x2: c.x + along * Math.cos(0.3), y2: c.y + along * Math.sin(0.3), size: 0.22, size2: along, angle: 0.3 };
  };

  for (const [shape, base] of Object.entries(SHAPES)) {
    for (const [state, { more, now }] of Object.entries(STATES)) {
      it(`${shape} with a hole ${state}: the two lines cut by the hole and the hole's sides in the strip's ivory, as the first listing lays them last`, () => {
        const bare = { ...base, ...more } as WorldItem;
        const mark = { ...bare, hole: holeAt(bare) } as WorldItem;
        const first = laid(hazard, mark, now).parts;
        const lines = laid(hazard, shell(mark), now).parts;
        const got = laid(hazard, last(mark), now, NO_RIDER);
        expect(got.parts).toEqual(tail(first, lines.length));
        expect(got.washes).toBe(0);
        if (now === LATER) expect(got.parts).toEqual(lines);
        const colours = new Set(got.parts.map((p) => p.colour));
        expect(colours).toEqual(new Set(now === LATER ? [N.edge, N.palette.bright, IVORY] : [N.palette.bright, IVORY]));
        for (const p of got.parts) expect(p.alpha).toBe(1);
        // The hole cuts the two lines: they are not the whole mark's with two sides added.
        expect(got.parts.filter((p) => p.colour !== IVORY)).not.toEqual(edgesOf(bare, now));
      });
    }

    it(`${shape} cut at a ring wall: the edges end where the mark's own end`, () => {
      const bare = { ...base, ...LIVE } as WorldItem;
      const c = cardOf(bare);
      // A ring wall whose face crosses the mark: its middle beside the mark, its radius reaching the mark's middle.
      const paintCut = { ring: { x: c.x - 4, y: c.y, r: 4.2 } };
      const mark = { ...bare, paintCut } as WorldItem;
      const want = laid(hazard, shell(mark), LATER).parts;
      const got = edgesOf(mark, LATER);
      expect(got).toEqual(want);
      expect(got).not.toEqual(edgesOf(bare, LATER));
      // Nothing of the lines past the wall's face, but the round rim's slack.
      const at = reader(got);
      const off = W.pale * STRIP.rimOff + W.pale * DEEP_SHARE;
      let past = 0;
      const faults: string[] = [];
      for (const [x, y] of grid(c, REACH, W.pale * STEP_SHARE)) {
        if (Math.hypot(x - paintCut.ring.x, y - paintCut.ring.y) <= paintCut.ring.r + off) continue;
        past++;
        if (at(x, y) !== 0) faults.push(`a line past the wall's face at (${x}, ${y})`);
      }
      expect(faults).toEqual([]);
      expect(past).toBeGreaterThan(0);
    });

    it(`${shape} with a hole and the knight's box: the two lines and the hole's line end at the box`, () => {
      const bare = { ...base, ...LIVE } as WorldItem;
      const mark = { ...bare, hole: holeAt(bare) } as WorldItem;
      const c = cardOf(bare);
      const whole = edgesOf(mark, LATER);
      const box = boxAbout(c.x + 0.2, c.y - 0.1, c.r * 0.5, c.r + 0.4);
      const cut = edgesOf(mark, LATER, rider(box));
      const seen = held(mark, whole, cut, [box]);
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.deep).toBeGreaterThan(0);
      // The test sees the hole's line in the box: whole, its ivory crosses the box.
      const ivoryAt = reader(whole.filter((p) => p.colour === IVORY));
      let ivoryIn = 0;
      for (const [x, y] of grid(c, REACH, W.pale * STEP_SHARE)) if (inBox(box, x, y, BESIDE) && ivoryAt(x, y) > 0) ivoryIn++;
      expect(ivoryIn).toBeGreaterThan(0);
    });
  }
});

describe('the edges are never more than the edges', () => {
  const guardedHazard = MARK_ROWS.find(([kind]) => kind === 'hazard')![2];
  const guardedWarning = MARK_ROWS.find(([kind]) => kind === 'warning')![2];
  const disk = { ...SHAPES['a disk']!, ...LIVE } as WorldItem;

  it('a throw of either word of the sink never stops the picture and lays nothing above the weapons', () => {
    const throwing: Partial<WorldSink>[] = [
      { riderBox: () => { throw new Error('the test\'s sink cannot say the knight'); }, coverBox: () => null } as Partial<WorldSink>,
      { ...NO_RIDER, laidBox: () => { throw new Error('the test\'s sink cannot say the maker'); } },
    ];
    for (const more of throwing) {
      for (const mark of [last(disk, { maker: MAKER }), { ...disk, maker: MAKER, edges: true } as WorldItem]) {
        let got: Part[] = [{ shape: 'box', x: 0, y: 0, sx: 0, sy: 0, rot: 0, colour: 0, alpha: 0, p0: 0, p1: 0 }];
        expect(() => { got = laid(guardedHazard, mark, LATER, more).parts; }).not.toThrow();
        expect(got).toEqual([]);
      }
    }
    expect(painterFaults().some((f) => f.includes('the test\'s sink cannot say the knight'))).toBe(true);
    expect(painterFaults().some((f) => f.includes('the test\'s sink cannot say the maker'))).toBe(true);
  });

  it('a look the marks have no shape for wears the edges of the plain circle painted under the bodies', () => {
    const odd = item('hazard', { look: 'no-such-shape.Hit', ...AT, size: 1.3, ...LIVE });
    const want = laid(hazard, shell(odd), LATER).parts;
    expect(want.length).toBeGreaterThan(0);
    expect(edgesOf(odd, LATER)).toEqual(want);
  });

  it('a mark with numbers that are no numbers throws nothing and lays no wash', () => {
    const bad = last(item('hazard', { look: 'circle.Hit', x: Number.NaN, y: AT.y, size: 1.3, form: 'live', t: 1 }));
    let got = { parts: [] as Part[], washes: 0 };
    expect(() => { got = laid(guardedHazard, bad, LATER, NO_RIDER); }).not.toThrow();
    expect(got.washes).toBe(0);
    for (const p of got.parts) expect([N.edge, N.palette.bright]).toContain(p.colour);
  });

  it('an item of the row warning that carries the word lays nothing (the contract: "never a `warning`")', () => {
    const looks: Partial<WorldItem>[] = [
      { look: 'circle.Hit' },
      { look: 'capsule.Heavy', x2: AT.x + 3, y2: AT.y + 1 },
      { look: 'neutral', shape: 'circle' },
      { look: 'solid', shape: 'capsule', x2: AT.x + 1.5, y2: AT.y },
      { look: 'entry' },
    ];
    for (const more of looks) {
      const mark = item('warning', { ...AT, size: 0.9, form: 'tell', t: TELL_T, ...more });
      expect(laid(warning, mark, LATER, NO_RIDER).parts.length, `the test's warning "${more.look}" is painted on its first listing`).toBeGreaterThan(0);
      for (const listed of [last(mark), { ...mark, edges: true } as WorldItem]) {
        expect(laid(warning, listed, LATER, NO_RIDER).parts, more.look).toEqual([]);
        expect(laid(guardedWarning, listed, LATER, NO_RIDER).parts, more.look).toEqual([]);
      }
    }
  });
});
