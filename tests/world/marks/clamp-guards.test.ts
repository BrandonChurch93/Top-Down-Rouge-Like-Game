// THE CLAMP BOX'S TWO SEAMS, WHERE THE CHILD SAYS NO AND WHERE ITS LINES ARE DRAWN (src/world/marks/clamp.ts,
// `laneClamp`), asked of the child itself with a recording layer. clamp.test.ts (MARKS 198) asks the seams
// through the whole painter at the game's own widths: there the fixture's distance from the painted side is
// always the nearer of the two, no width is nothing, no number is none, and a share is never under none or
// over one. So the child's own guards and the second of its two firsts were asked by no test.
//
// FOUND BY THE MUTATION SWEEP (MARKS 213's map, judged in MARKS 214; out/work/marks/a20/results/
// clamp.ts.jsonl): of 170 changed copies of clamp.ts, 41 passed every fast test of the marks' list that
// reaches the file, and every one of the 41 stands in a guard or a border of `laneClamp`: its five lines
// that say no (l.44, 45, 47, 54, 60), the second first place with `- thick` turned to `+ thick` (l.58: a
// seam's surround then lies OVER the side's pale edge line wherever the edge lines are broad), and the
// holding of the share between none and one (l.71). No fault of paint is found: at the game's widths and
// with the scene's shares none of them shows.
//
// THE LAW ASKED is the file's own word: "False, and nothing laid, where the lane can hold no such form: ends
// that are not square, no breadth, a number that is none, no run, or a seam shorter than the data's least
// where it first stands"; "THEIR RUN: from `sideL` inside the painted side (no nearer than the surround on
// the side's pale edge line) to edge on edge on the middle line at release"; "A lane's Clamp at the share
// `p` of its tell (0 to 1)"; "It never throws."
// THE FILE'S OWN LINES, in no word of it and held here as the code draws them, each said so in its test's
// name: a box of no length; edge lines broader than the paint is grown; a share under none, over one or no
// number.
//
// NO PAINTER IS CHANGED: a held law, not a cure. The boxes, their places, and the widths are the test's own
// and no number of the game; the Clamp's distances and its least length are read by name.
//
// MEASURED (Dec 10, 2026; out/work/marks/a20/results/clamp.ts.kill.jsonl; each of the 41 copies that lived
// laid in a copy of the tree and this file alone run on it): RED IN ONE OF 11 AT ITS FIRST RUN on the true
// file, by the test's own fault (its short box was reckoned with a length under none; the box is now said
// by its rectangle); green since. 30 of the 41 fail a test of it; 11 live:
//   l.44, 3 (`||` to `&&` between the four places of the box): a place that is no number makes the box's
//     length no number, and l.47 turns that away; the line bars nothing more for a place.
//   l.45, 3 (`+` to `-` inside `Number.isFinite(outset + lines + line + surround)`): a sum and a difference
//     of the same numbers are both a number or neither, short of numbers too great to add.
//   l.60 and l.70, 2 (`>=` to `>`: a run of exactly one pale line, a seam of exactly the least length): the
//     two differ only where both sides are the same number to the last bit; not asked.
//   l.67, 1 (`over > 0` to `>= 0`): where the surround's outer side lies ON the card's side the corner's
//     round leaves the whole flat length, so both ways give the same length.
//   l.71, 2 (`p > 0` to `>= 0`, `p < 1` to `<= 1`): a share of none is none and a share of one is one
//     either way.
// THE SLOW TEST that reaches the file, marks.test.ts, was asked of the 11 that live and of four more that
// this file fails (l.44, the whole line, its first two `||` and `r > 0`): it fails none of the 15.
import { describe, expect, it, vi } from 'vitest';
import { CLAMP } from '../../../src/world/marks/numbers';
import { laneClamp } from '../../../src/world/marks/clamp';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Lane = Extract<Card, { kind: 'lane' }>;
const CLOSE = 9;
/** The test's own widths, in L: how far the paint is grown, the two edge lines' breadth, a pale line, the surround. */
interface Widths { outset: number; lines: number; line: number; surround: number }
/** Thin lines: the fixture's distance from the painted side is the nearer first. */
const THIN: Widths = { outset: 0.06, lines: 0.03, line: 0.02, surround: 0.01 };
/** Broad lines: the surround on the side's pale edge line is the nearer first. */
const BROAD: Widths = { outset: 0.25, lines: 0.2, line: 0.02, surround: 0.01 };
/** Paint grown far past the card and no edge line: a seam has room on a card of no breadth or no length. */
const FAR: Widths = { outset: 1, lines: 0, line: 0.02, surround: 0 };

interface Piece { who: 'dark' | 'pale'; shape: string; x: number; y: number; sx: number; sy: number; rot: number }
function laid(card: Lane, p: number, w: Widths = THIN, stepped = false): { said: boolean; pieces: Piece[] } {
  const pieces: Piece[] = [];
  const layer = (who: 'dark' | 'pale'): Lay => (shape, x, y, sx, sy, rot) => { pieces.push({ who, shape, x, y, sx, sy, rot }); };
  const said = laneClamp(card, p, layer('dark'), layer('pale'), w.outset, w.lines, w.line, w.surround, { stepped });
  return { said, pieces };
}
/** A box with square ends along the x axis from its first place: `len` between its two ends, `r` half its breadth. */
const box = (len: number, r: number, more: Partial<Lane> = {}): Lane => ({ kind: 'lane', x: 1, y: -2, x2: 1 + len, y2: -2, r, square: true, ...more });
const BOX = box(3, 0.4);

const none = (name: string, card: Lane, p = 0.5, w: Widths = THIN): void => {
  const { said, pieces } = laid(card, p, w);
  expect(said, name).toBe(false);
  expect(pieces, name).toEqual([]);
};
const some = (name: string, card: Lane, p = 0.5, w: Widths = THIN): Piece[] => {
  const { said, pieces } = laid(card, p, w);
  expect(said, name).toBe(true);
  expect(pieces.map((q) => q.who), name).toEqual(['dark', 'dark', 'pale', 'pale']);
  for (const q of pieces) for (const v of [q.x, q.y, q.sx, q.sy, q.rot]) expect(Number.isFinite(v), name).toBe(true);
  return pieces;
};
/** How far a seam's middle stands from the middle line of a box along the x axis. */
const off = (q: Piece, card: Lane): number => Math.abs(q.y - card.y);
const thick = (w: Widths): number => w.line / 2 + w.surround;

describe('the Clamp box\'s two seams, the child\'s own guards and lines (clamp.ts)', () => {
  it('the test asks something: its box holds the form at every share, with thin lines, broad lines and paint grown far', () => {
    for (const w of [THIN, BROAD, FAR]) for (const p of [0, 0.5, 1]) some(`at ${p}`, BOX, p, w);
    // Which first is the nearer: the fixture's distance with thin lines, the surround on the pale edge line with broad.
    expect(THIN.lines + thick(THIN)).toBeLessThan(CLAMP.sideL);
    expect(BROAD.lines + thick(BROAD)).toBeGreaterThan(CLAMP.sideL);
  });

  it('where a seam first stands: the fixture\'s distance inside the painted side, and with broad edge lines no nearer the side than its surround on the pale edge line', () => {
    const thin = some('thin', BOX, 0, THIN);
    for (const q of thin) expect(off(q, BOX)).toBeCloseTo(BOX.r + THIN.outset - CLAMP.sideL, CLOSE);
    const broad = some('broad', BOX, 0, BROAD);
    for (const q of broad) {
      // The dark's outer side lies on the inner side of the two edge lines, and not beyond it.
      expect(off(q, BOX) + thick(BROAD)).toBeCloseTo(BOX.r + BROAD.outset - BROAD.lines, CLOSE);
      expect(off(q, BOX)).toBeLessThan(BOX.r + BROAD.outset - CLAMP.sideL);
    }
    // One seam to each side of the middle line.
    expect(broad[0]!.y - BOX.y).toBeCloseTo(-(broad[1]!.y - BOX.y), CLOSE);
    expect(broad[0]!.y).not.toBeCloseTo(broad[1]!.y, 3);
  });

  describe('a lane that can hold no such form says so and nothing is laid', () => {
    it('no breadth: none, or under none, though the paint is grown so far that a seam would have its run', () => {
      some('the same widths on a box with breadth', BOX, 0.5, FAR);
      none('none', box(3, 0), 0.5, FAR);
      none('under none', box(3, -0.4), 0.5, FAR);
    });

    it('a number that is none: a place, the breadth, the way or the reach of the box, a length beyond numbers', () => {
      for (const [name, card] of [
        ['x', { ...BOX, x: Number.NaN }], ['y', { ...BOX, y: Number.NaN }], ['x2', { ...BOX, x2: Number.POSITIVE_INFINITY }], ['y2', { ...BOX, y2: Number.NaN }],
        ['r', box(3, Number.NaN)], ['r without end', box(3, Number.POSITIVE_INFINITY)], ['r without end, its reach said', box(3, Number.POSITIVE_INFINITY, { reach: 0.4 })],
        ['the way', box(3, 0.4, { way: Number.NaN })], ['the reach', box(3, 0.4, { reach: Number.NaN })], ['a reach without end', box(3, 0.4, { reach: Number.POSITIVE_INFINITY })],
        ['a length beyond numbers', { ...BOX, x: -Number.MAX_VALUE, x2: Number.MAX_VALUE }],
      ] as const) none(name, card);
      some('the way and the reach said', box(3, 0.4, { way: 0.3, reach: 0.4 }));
    });

    it('a number that is none: a width', () => {
      for (const key of ['outset', 'lines', 'line', 'surround'] as const) {
        none(`${key} no number`, BOX, 0.5, { ...THIN, [key]: Number.NaN });
        none(`${key} without end`, BOX, 0.5, { ...THIN, [key]: Number.POSITIVE_INFINITY });
      }
    });

    it('a width under nothing, and a pale line of no breadth; an outset, edge lines or a surround of nothing are taken', () => {
      none('the outset', BOX, 0.5, { ...THIN, outset: -0.01 });
      // The paint grown far enough that the edge lines under nothing leave it grown.
      none('the edge lines', BOX, 0.5, { ...THIN, lines: -0.01 });
      none('the surround', BOX, 0.5, { ...THIN, surround: -0.01 });
      none('the pale line under nothing', BOX, 0.5, { ...THIN, line: -0.02 });
      none('a pale line of no breadth', BOX, 0.5, { ...THIN, line: 0 });
      some('no outset and no edge line', BOX, 0.5, { ...THIN, outset: 0, lines: 0 });
      some('no edge line', BOX, 0.5, { ...THIN, lines: 0 });
      some('no surround', BOX, 0.5, { ...THIN, surround: 0 });
    });

    it('no run: a box so narrow that a seam\'s first place is less than a pale line from its last', () => {
      // The last place is half a line from the middle line; the first, with thin lines, the fixture's distance inside the painted side.
      const r = (run: number): number => THIN.line / 2 + run - THIN.outset + CLAMP.sideL;
      none('a run of half a line', box(3, r(THIN.line / 2)));
      none('no run at all', box(3, r(0)));
      none('the first place beyond the middle line', box(3, r(-THIN.line)));
      some('a run of two lines', box(3, r(THIN.line * 2)));
    });

    it('a seam shorter than the data\'s least where it first stands', () => {
      // On a box whose card's side the surround does not pass, a seam ends the fixture's distance from the painted
      // end. The box's rectangle ends at its two places (no reach beyond them), so its length is the test's to say.
      expect(CLAMP.endsL).toBeGreaterThan(THIN.lines + THIN.surround);
      const short = (long: number): Lane => box(long - 2 * (THIN.outset - CLAMP.endsL), BOX.r, { reach: 0, way: 0 });
      none('nine tenths of the least', short(CLAMP.leastLongL * 0.9));
      const pieces = some('eleven tenths of the least', short(CLAMP.leastLongL * 1.1));
      expect(pieces[2]!.sx).toBeCloseTo(CLAMP.leastLongL * 1.1, CLOSE);
    });

    it('the file\'s own line, in no word of it: edge lines broader than the paint is grown', () => {
      none('broader', BOX, 0.5, { ...THIN, lines: THIN.outset + 0.01 });
      some('as broad', BOX, 0.5, { ...THIN, lines: THIN.outset });
    });

    it('the file\'s own line, in no word of it: a box of no length, its two ends in one place and no reach beyond them', () => {
      const point = (reach: number): Lane => ({ kind: 'lane', x: 1, y: -2, x2: 1, y2: -2, r: 0.4, square: true, way: 0, reach });
      none('no length', point(0), 0.5, FAR);
      none('a reach under none is none', point(-0.5), 0.5, FAR);
      some('a reach beyond them', point(0.5), 0.5, FAR);
    });
  });

  it('the file\'s own line, in no word of it: a share under none stands as the first frame, a share over one as release, a share that is no number as the first frame', () => {
    for (const w of [THIN, BROAD]) {
      for (const stepped of [false, true]) {
        const first = laid(BOX, 0, w, stepped);
        const last = laid(BOX, 1, w, stepped);
        expect(first.said).toBe(true);
        expect(last.said).toBe(true);
        expect(laid(BOX, -0.5, w, stepped)).toEqual(first);
        expect(laid(BOX, Number.NaN, w, stepped)).toEqual(first);
        expect(laid(BOX, 2, w, stepped)).toEqual(last);
        expect(laid(BOX, Number.POSITIVE_INFINITY, w, stepped)).toEqual(last);
        // At release the two pale stretches lie edge to edge on the middle line: each half a line from it.
        for (const q of last.pieces) expect(off(q, BOX)).toBeCloseTo(w.line / 2, CLOSE);
        // And the first frame is not release.
        expect(off(first.pieces[0]!, BOX)).toBeGreaterThan(w.line * 2);
      }
    }
  });
});
