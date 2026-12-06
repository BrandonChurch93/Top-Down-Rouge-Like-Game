// The pale line of a danger mark (kit/addenda/029-the-pale-line-of-a-danger-mark.md; kit/REQUESTS.md R123;
// src/contracts/world.ts, WorldItem.line, WorldItem.maker and WorldSink.laidBox). The scene lists a hazard's
// mark a second time, after the last body's things and before the first health mark, with `line` true; the
// marks' painter paints of that item the mark's pale edge and nothing else. Held here, of every shape a
// mark has, in its tell, in its strike and on the strike's first tick:
//   rule 2  the line is the mark's own pale edge a second time, part for part: the same parts, number for
//           number, that the first listing lays last, at the plan's width and in the colour of the palette
//           in use, and it changes with every setting that changes that edge;
//   rule 3  never the dark edge, the wash, the fill, a front nor the accent of a strike's first tick;
//   rule 4  cut by the box of the sink's `laidBox` about the maker's pictures; whole where the maker is gone
//           (an id and null); NO line for a mark with a maker where the sink lacks the word; and nothing
//           where the grown mark lies whole inside the box;
//   rule 6  a mark no body made (no `maker`) wears the line whole and asks no box;
//   rule 7  a holed mark wears the line on its outer edge and on the hole's edge alike; the lead's ruling of
//           Dec 4, 2026, 9:01 PM MT: "above the bodies each edge wears what it wears under them, part for
//           part: the outer edge the palette's pale colour, a hole's sides the strip's thin ivory line";
//   and the line ends at a wall as the mark does (WorldItem.paintCut).
// No picture is read: the line's parts are held against the first listing's own and asked place by place
// (raster.ts). The sizes and places here are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { MARK_ROWS, cardOf, painterFaults, paintNumbers, widths } from '../../../src/world/marks/index';
import { ACCENT_TICKS, STRIP, dangerPalette } from '../../../src/world/marks/numbers';
import { hazard, warning } from '../../../src/world/marks/paint';
import { grid, item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L; the tick a strike went live and a moment well after it; how
// far inside a box's side a place is asked (L); the lattice's step and how far a place lies from the
// line's sides to be judged, in shares of the line's width; how far about a mark the lattice reaches (L).
const POINT_L = 1 / 80;
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const BESIDE = 1e-6;
const STEP_SHARE = 1 / 5;
const DEEP_SHARE = 0.3;
const REACH = 0.25;
const TELL_T = 0.4;
// A map's wall of the test's own, in L: how far over the mark's middle its near side lies, half its depth and
// half its length.
const WALL_OVER = 0.2;
const WALL_DEEP = 3;
const WALL_LONG = 30;

const N = paintNumbers();
const W = widths(N, POINT_L, true);
const TOL = W.pale * STRIP.rimOff;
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

const second = (it: WorldItem, more: Partial<WorldItem> = {}): WorldItem => ({ ...it, ...more, line: true }) as WorldItem;
const lineOf = (it: WorldItem, now: number, more: Partial<WorldSink> = {}): Part[] => laid(hazard, second(it), now, more).parts;

/**
 * The parts the first listing lays LAST: all after its last part in the dark edge's colour. The order of a
 * danger mark is the wash, the front, the dark outer edge, the pale inner edge and, on a holed mark, the
 * line of the hole's sides (paint.ts, paintDanger and dangerOf), so what follows the dark edge is the pale
 * edge and the hole's line. Off the first tick alone: there the dark edge is laid pale.
 */
function lastOf(parts: readonly Part[], edge: number): Part[] {
  let at = -1;
  parts.forEach((p, i) => { if (p.colour === edge) at = i; });
  expect(at, 'the first listing lays its dark edge').toBeGreaterThanOrEqual(0);
  return parts.slice(at + 1);
}

const boxAbout = (x: number, y: number, half: number, wide: number): LaidBox => ({ x0: x - half, y0: y - wide, x1: x + half, y1: y + wide });
const inBox = (b: LaidBox, x: number, y: number, by: number): boolean => x > b.x0 + by && x < b.x1 - by && y > b.y0 + by && y < b.y1 - by;
const saying = (box: LaidBox | null, asked: number[] = []): Partial<WorldSink> => ({ laidBox: (id: number) => { asked.push(id); return box; } });

/** Hold a line cut by a box against the same line whole, place by place: nothing in the box, the same line outside it. */
function held(mark: WorldItem, whole: readonly Part[], cut: readonly Part[], box: LaidBox): { inside: number; deep: number; clear: number } {
  const wholeAt = reader(whole);
  const cutAt = reader(cut);
  const d = W.pale * DEEP_SHARE;
  const about: readonly (readonly [number, number])[] = [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [d, -d], [-d, d], [-d, -d]];
  let inside = 0;
  let deep = 0;
  let clear = 0;
  // The places that fault, each with its kind: held against none at the end (one asking, not one a place).
  const faults: string[] = [];
  for (const [x, y] of grid(cardOf(mark), REACH, W.pale * STEP_SHARE)) {
    if (inBox(box, x, y, BESIDE)) {
      inside++;
      if (cutAt(x, y) !== 0) faults.push(`line inside the box at (${x}, ${y})`);
      continue;
    }
    if (inBox(box, x, y, -(TOL + d))) continue;
    const here = wholeAt(x, y) > 0;
    const near = about.map(([dx, dy]) => wholeAt(x + dx, y + dy) > 0);
    if (here && near.every(Boolean)) {
      deep++;
      if (!(cutAt(x, y) > 0)) faults.push(`no line outside the box at (${x}, ${y})`);
    } else if (!here && !near.some(Boolean)) {
      clear++;
      if (cutAt(x, y) !== 0) faults.push(`line off the whole line at (${x}, ${y})`);
    }
  }
  expect(faults).toEqual([]);
  return { inside, deep, clear };
}

describe('the pale line is the mark\'s own pale edge a second time, part for part (addendum 029 rules 2 and 3)', () => {
  for (const [shape, base] of Object.entries(SHAPES)) {
    for (const [state, { more, now }] of Object.entries(STATES)) {
      it(`${shape} ${state}: the parts the first listing lays last, and nothing else`, () => {
        const mark = { ...base, ...more } as WorldItem;
        // Off the first tick the dark edge wears its own colour: the first listing is read there.
        const first = laid(hazard, mark, LATER);
        const want = lastOf(first.parts, N.edge);
        expect(want.length).toBeGreaterThan(0);
        const line = laid(hazard, second(mark), now);
        expect(line.parts).toEqual(want);
        expect(line.washes, 'the wash is never asked for the line').toBe(0);
        for (const p of line.parts) {
          expect(p.colour).toBe(N.palette.bright);
          expect(p.alpha).toBe(1);
        }
        // Less than the mark: the first listing lays more than the line does.
        expect(line.parts.length).toBeLessThan(first.parts.length);
      });
    }
  }

  it('the accent of a strike\'s first tick is not laid above a body: the line of that tick is the line of every other', () => {
    for (const base of Object.values(SHAPES)) {
      const mark = { ...base, form: 'live', t: 1, liveAt: LIVE_AT } as WorldItem;
      const firstTick = laid(hazard, mark, LIVE_AT).parts;
      const after = laid(hazard, mark, LATER).parts;
      // The test sees the accent: on the first tick the first listing lays more parts in the pale colour.
      const pale = (parts: readonly Part[]): number => parts.filter((p) => p.colour === N.palette.bright).length;
      expect(pale(firstTick)).toBeGreaterThan(pale(after));
      expect(lineOf(mark, LIVE_AT)).toEqual(lineOf(mark, LATER));
    }
  });

  it('it changes with the settings that change the pale edge: the palette in use and the width of the dark edge it lies inside', () => {
    const words = ['default', 'red_green', 'blue_yellow'];
    expect(words).toContain(settingWord('danger_mark_palette'));
    expect(new Set(words.map((word) => dangerPalette(word).bright)).size).toBeGreaterThan(1);
    for (const base of Object.values(SHAPES)) {
      const mark = { ...base, form: 'tell', t: TELL_T } as WorldItem;
      for (const word of words) {
        for (const highlightAttacks of [false, true]) {
          const sets = { markPalette: word, highlightAttacks };
          const n = paintNumbers(highlightAttacks, word);
          const want = lastOf(laid(hazard, mark, LATER, sets).parts, n.edge);
          const line = lineOf(mark, LATER, sets);
          expect(line, `${word}, highlight ${highlightAttacks}`).toEqual(want);
          for (const p of line) expect(p.colour).toBe(dangerPalette(word).bright);
        }
      }
      // The test sees a setting move the edge: with the attacks highlighted the dark edge is wider and the pale edge lies farther in.
      expect(lineOf(mark, LATER, { highlightAttacks: true })).not.toEqual(lineOf(mark, LATER, { highlightAttacks: false }));
    }
  });

  it('the first listing is painted as it always was, whatever maker it names and whatever the sink says of a box', () => {
    for (const base of Object.values(SHAPES)) {
      const mark = { ...base, form: 'live', t: 1, liveAt: LIVE_AT } as WorldItem;
      const plain = laid(hazard, mark, LATER).parts;
      const asked: number[] = [];
      expect(laid(hazard, { ...mark, maker: 31 } as WorldItem, LATER, saying(boxAbout(AT.x, AT.y, 9, 9), asked)).parts).toEqual(plain);
      expect(asked).toEqual([]);
    }
  });
});

describe('the line and the mark\'s maker (addendum 029 rules 4 and 6)', () => {
  const MAKER = 31;
  for (const [shape, base] of Object.entries(SHAPES)) {
    const mark = { ...base, form: 'live', t: 1, liveAt: LIVE_AT } as WorldItem;
    const whole = lineOf(mark, LATER);

    it(`${shape}: no maker, the line whole and no box asked`, () => {
      const asked: number[] = [];
      expect(lineOf(mark, LATER, saying(boxAbout(AT.x, AT.y, 9, 9), asked))).toEqual(whole);
      expect(asked).toEqual([]);
      expect(whole.length).toBeGreaterThan(0);
    });

    it(`${shape}: a maker and a sink without the word, NO line`, () => {
      expect(laid(hazard, second(mark, { maker: MAKER }), LATER).parts).toEqual([]);
      // The id 0 is an id: a reader never takes it for an absent maker.
      expect(laid(hazard, second(mark, { maker: 0 }), LATER).parts).toEqual([]);
    });

    it(`${shape}: a maker that is gone (the sink says null), the line whole`, () => {
      const asked: number[] = [];
      expect(laid(hazard, second(mark, { maker: MAKER }), LATER, saying(null, asked)).parts).toEqual(whole);
      expect(asked.length).toBeGreaterThan(0);
      expect(new Set(asked)).toEqual(new Set([MAKER]));
    });

    it(`${shape}: a maker whose box lies clear of the mark, the line as it is whole`, () => {
      const far = boxAbout(AT.x + 40, AT.y - 40, 0.4, 0.6);
      const got = laid(hazard, second(mark, { maker: MAKER }), LATER, saying(far)).parts;
      expect(got).toEqual(whole);
    });

    it(`${shape}: a maker whose box crosses the line, nothing of the line in the box and the same line outside it`, () => {
      const card = cardOf(mark);
      // A box about the mark's own place, as a body that stands where it struck, reaching over the rim on one side.
      const boxes: LaidBox[] = [
        boxAbout(card.x, card.y, card.r * 0.35, card.r + 0.3),
        boxAbout(card.x + card.r * 0.8, card.y + 0.1, 0.45, 0.6),
        { x0: card.x - 0.21, y0: card.y - card.r - 1, x1: card.x + 0.37, y1: card.y + 0.05 },
      ];
      let cutSome = 0;
      for (const box of boxes) {
        const cut = laid(hazard, second(mark, { maker: MAKER }), LATER, saying(box)).parts;
        for (const p of cut) {
          expect(p.colour).toBe(N.palette.bright);
          expect(p.alpha).toBe(1);
        }
        const seen = held(mark, whole, cut, box);
        expect(seen.deep, 'places of the line outside the box were asked').toBeGreaterThan(0);
        expect(seen.clear).toBeGreaterThan(0);
        const wholeAt = reader(whole);
        let taken = 0;
        for (const [x, y] of grid(card, REACH, W.pale * STEP_SHARE)) if (inBox(box, x, y, BESIDE) && wholeAt(x, y) > 0) taken++;
        if (taken > 0) cutSome++;
      }
      expect(cutSome, 'a box of the test takes a part of the whole line').toBeGreaterThan(0);
    });

    it(`${shape}: the grown mark whole inside its maker's box, nothing laid`, () => {
      const card = cardOf(mark);
      const reach = (card.kind === 'lane' ? Math.hypot(card.x2 - card.x, card.y2 - card.y) : 0) + card.r + N.outsetL + 0.2;
      expect(laid(hazard, second(mark, { maker: MAKER }), LATER, saying(boxAbout(card.x, card.y, reach, reach))).parts).toEqual([]);
    });

    it(`${shape}: a box that is no box (no width, no height) cuts nothing; one whose numbers are no numbers lays NO line`, () => {
      const lineWith = (box: LaidBox): Part[] => laid(hazard, second(mark, { maker: MAKER }), LATER, saying(box)).parts;
      expect(lineWith({ x0: AT.x, y0: AT.y - 9, x1: AT.x, y1: AT.y + 9 })).toEqual(whole);
      expect(lineWith({ x0: AT.x - 9, y0: AT.y, x1: AT.x + 9, y1: AT.y })).toEqual(whole);
      expect(lineWith({ x0: Number.NaN, y0: AT.y - 1, x1: AT.x + 1, y1: AT.y + 1 })).toEqual([]);
      expect(lineWith({ x0: AT.x - 1, y0: AT.y - 1, x1: Number.POSITIVE_INFINITY, y1: AT.y + 1 })).toEqual([]);
    });
  }

  it('the sink\'s box is read and not kept: the same object with other numbers at the next asking cuts by the new numbers', () => {
    const mark = { ...SHAPES['a disk']!, form: 'live', t: 1, liveAt: LIVE_AT, maker: MAKER } as WorldItem;
    const own = { x0: 0, y0: 0, x1: 0, y1: 0 };
    const sinkOf = (b: LaidBox): Partial<WorldSink> => ({ laidBox: () => Object.assign(own, b) });
    const a = boxAbout(AT.x - 1.4, AT.y, 0.5, 0.5);
    const b = boxAbout(AT.x + 1.4, AT.y, 0.5, 0.5);
    const first = lineOf(mark, LATER, sinkOf(a));
    const then = lineOf(mark, LATER, sinkOf(b));
    expect(first).toEqual(lineOf(mark, LATER, saying(a)));
    expect(then).toEqual(lineOf(mark, LATER, saying(b)));
    expect(first).not.toEqual(then);
  });
});

describe('the line of a mark that is cut (addendum 029 rule 7; WorldItem.hole and WorldItem.paintCut)', () => {
  const MAKER = 44;
  // A hole across the mark's middle, as the strip behind a stone (LA7-gloaming-glade.md l.53).
  const holeAt = (it: WorldItem): NonNullable<WorldItem['hole']> => {
    const c = cardOf(it);
    const along = c.r + 1.5;
    return { x: c.x - along * Math.cos(0.3), y: c.y - along * Math.sin(0.3), x2: c.x + along * Math.cos(0.3), y2: c.y + along * Math.sin(0.3), size: 0.22, size2: along, angle: 0.3 };
  };

  for (const [shape, base] of Object.entries(SHAPES)) {
    for (const [state, { more, now }] of Object.entries(STATES)) {
      it(`${shape} with a hole ${state}: the outer edge in the palette's pale colour and the hole's sides in the strip's ivory, as under the bodies`, () => {
        const bare = { ...base, ...more } as WorldItem;
        const mark = { ...bare, hole: holeAt(bare) } as WorldItem;
        const want = lastOf(laid(hazard, mark, LATER).parts, N.edge);
        const line = laid(hazard, second(mark), now);
        expect(line.parts).toEqual(want);
        expect(line.washes).toBe(0);
        const colours = new Set(line.parts.map((p) => p.colour));
        expect(colours).toEqual(new Set([N.palette.bright, IVORY]));
        for (const p of line.parts) expect(p.alpha).toBe(1);
        // The hole cuts the outer edge: it is not the whole mark's line with two sides added.
        const outer = line.parts.filter((p) => p.colour === N.palette.bright);
        expect(outer).not.toEqual(lineOf(bare, now));
      });
    }

    it(`${shape} cut at a ring wall: the line ends where the mark's own pale edge ends`, () => {
      const bare = { ...base, form: 'live', t: 1, liveAt: LIVE_AT } as WorldItem;
      const c = cardOf(bare);
      // A ring wall whose face crosses the mark: its middle beside the mark, its radius reaching the mark's middle.
      const paintCut = { ring: { x: c.x - 4, y: c.y, r: 4.2 } };
      const mark = { ...bare, paintCut } as WorldItem;
      const want = lastOf(laid(hazard, mark, LATER).parts, N.edge);
      const line = lineOf(mark, LATER);
      expect(line).toEqual(want);
      expect(line).not.toEqual(lineOf(bare, LATER));
      // Nothing of the line past the wall's face, but the round rim's slack.
      const at = reader(line);
      const off = W.pale * STRIP.rimOff + W.pale * DEEP_SHARE;
      let past = 0;
      const faults: string[] = [];
      for (const [x, y] of grid(c, REACH, W.pale * STEP_SHARE)) {
        if (Math.hypot(x - paintCut.ring.x, y - paintCut.ring.y) <= paintCut.ring.r + off) continue;
        past++;
        if (at(x, y) !== 0) faults.push(`line past the wall's face at (${x}, ${y})`);
      }
      expect(faults).toEqual([]);
      expect(past).toBeGreaterThan(0);
    });

    // The lead's ruling of Dec 6, 2026, 12:02 and 12:04 AM MT (a Demolition Sapper's fuse circle past the upper
    // wall of land 1's level 3, its pale line running on over the wall's face): "the pale line is cut at a maps
    // wall as the paint is"; "the scene hands the map walls as boxes in WorldItem.paintCut.boxes on the LINES
    // item alone". The painter's half: a line's item with such a box lays nothing in the wall's body.
    it(`${shape} with a map's wall among paintCut.boxes: nothing of the line lies in the wall's body, and beside it the line is the whole line's`, () => {
      const bare = { ...base, form: 'live', t: 1, liveAt: LIVE_AT } as WorldItem;
      const c = cardOf(bare);
      // The test's own: a wall along x whose near side crosses the mark a little above its middle; its body
      // lies up the screen from there, deeper than the mark reaches, and longer than the mark is wide.
      const side = c.y - WALL_OVER;
      const paintCut = { boxes: [{ x: c.x - WALL_LONG, y: side - WALL_DEEP, x2: c.x + WALL_LONG, y2: side - WALL_DEEP, size: WALL_DEEP, size2: WALL_LONG + WALL_DEEP, angle: 0 }] };
      const mark = { ...bare, paintCut } as WorldItem;
      const line = lineOf(mark, LATER);
      const whole = lineOf(bare, LATER);
      expect(line).not.toEqual(whole);
      // Between its round ends, which lie far off the mark, the wall's body is this box (the capsule's two long sides).
      const body: LaidBox = { x0: c.x - WALL_LONG, y0: side - WALL_DEEP * 2, x1: c.x + WALL_LONG, y1: side };
      const seen = held(mark, whole, line, body);
      expect(seen.inside, 'places in the wall\'s body were asked').toBeGreaterThan(0);
      expect(seen.deep, 'places of the line beside the wall were asked').toBeGreaterThan(0);
      expect(seen.clear).toBeGreaterThan(0);
      // The whole line did run on into the wall's body: the test would hold nothing of a mark that never reached it.
      const was = reader(whole);
      let ranOn = 0;
      for (const [x, y] of grid(c, REACH, W.pale * STEP_SHARE)) if (inBox(body, x, y, BESIDE) && was(x, y) > 0) ranOn++;
      expect(ranOn).toBeGreaterThan(0);
      // And the first listing with the same word ends its pale edge there too: the line is that edge, part for part.
      expect(line).toEqual(lastOf(laid(hazard, mark, LATER).parts, N.edge));
    });

    it(`${shape} with a hole and a maker's box: both lines end at the box`, () => {
      const bare = { ...base, form: 'live', t: 1, liveAt: LIVE_AT } as WorldItem;
      const mark = { ...bare, hole: holeAt(bare) } as WorldItem;
      const c = cardOf(bare);
      const whole = lineOf(mark, LATER);
      const box = boxAbout(c.x + 0.2, c.y - 0.1, c.r * 0.5, c.r + 0.4);
      const cut = laid(hazard, second(mark, { maker: MAKER }), LATER, saying(box)).parts;
      const seen = held(mark, whole, cut, box);
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.deep).toBeGreaterThan(0);
      // The test sees the hole's line in the box: whole, its ivory crosses the box.
      const ivoryAt = reader(whole.filter((p) => p.colour === IVORY));
      let ivoryIn = 0;
      for (const [x, y] of grid(c, REACH, W.pale * STEP_SHARE)) if (inBox(box, x, y, BESIDE) && ivoryAt(x, y) > 0) ivoryIn++;
      expect(ivoryIn).toBeGreaterThan(0);
      expect(laid(hazard, second(mark, { maker: MAKER }), LATER).parts).toEqual([]);
    });
  }
});

describe('the line is never more than the line', () => {
  const MAKER = 9;
  const guardedHazard = MARK_ROWS.find(([kind]) => kind === 'hazard')![2];
  const guardedWarning = MARK_ROWS.find(([kind]) => kind === 'warning')![2];

  it('a throw of the sink\'s word never stops the picture and lays nothing above the bodies', () => {
    const mark = second({ ...SHAPES['a disk']!, form: 'live', t: 1, liveAt: LIVE_AT }, { maker: MAKER });
    const throwing: Partial<WorldSink> = { laidBox: () => { throw new Error('the test\'s sink cannot say'); } };
    let got: Part[] = [{ shape: 'box', x: 0, y: 0, sx: 0, sy: 0, rot: 0, colour: 0, alpha: 0, p0: 0, p1: 0 }];
    expect(() => { got = laid(guardedHazard, mark, LATER, throwing).parts; }).not.toThrow();
    expect(got).toEqual([]);
    expect(painterFaults().some((f) => f.includes('the test\'s sink cannot say'))).toBe(true);
  });

  it('a look the marks have no shape for wears the line of the plain circle painted under the bodies', () => {
    const odd = item('hazard', { look: 'no-such-shape.Hit', ...AT, size: 1.3, form: 'live', t: 1, liveAt: LIVE_AT });
    const want = lastOf(laid(hazard, odd, LATER).parts, N.edge);
    expect(want.length).toBeGreaterThan(0);
    expect(lineOf(odd, LATER)).toEqual(want);
  });

  it('a mark with numbers that are no numbers lays no line and throws nothing', () => {
    const bad = second(item('hazard', { look: 'circle.Hit', x: Number.NaN, y: AT.y, size: 1.3, form: 'live', t: 1 }));
    let got: Part[] = [];
    expect(() => { got = laid(guardedHazard, bad, LATER).parts; }).not.toThrow();
    for (const p of got) expect(p.colour).toBe(N.palette.bright);
  });

  it('PICK: an item of the row warning that carries the word lays nothing (the addendum lists the row hazard alone: "warnings stay as built")', () => {
    const looks: Partial<WorldItem>[] = [
      { look: 'circle.Hit' },
      { look: 'capsule.Heavy', x2: AT.x + 3, y2: AT.y + 1 },
      { look: 'neutral', shape: 'circle' },
      { look: 'solid', shape: 'capsule', x2: AT.x + 1.5, y2: AT.y },
      { look: 'entry' },
    ];
    for (const more of looks) {
      const mark = item('warning', { ...AT, size: 0.9, form: 'tell', t: TELL_T, ...more });
      expect(laid(warning, mark, LATER).parts.length, `the test's warning "${more.look}" is painted on its first listing`).toBeGreaterThan(0);
      expect(laid(warning, second(mark), LATER).parts, more.look).toEqual([]);
      expect(laid(guardedWarning, second(mark), LATER).parts, more.look).toEqual([]);
    }
  });
});
