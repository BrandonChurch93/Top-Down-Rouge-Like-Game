// WHICH MARKS HOLD THE TOLL'S TWO SIGNS, HOW BROAD THEIR DARK STRIPES ARE AND WHERE THEY END, AND WHERE THE
// CHILD SAYS NO (src/world/marks/toll.ts, `tollRoom` and `tollSigns`), asked of the child itself with the
// test's own cards and widths. toll-signs.test.ts (MARKS 206) asks the signs through the whole painter at the
// game's own widths, of the one card that wears them and on ways that cross no half turn: there no fan is a
// near miss of the notched disk, no width is nothing, no number is none, a share is never under none or over
// one, and the dark stripes are asked by where their paint shows, not by their breadth in numbers.
//
// FOUND BY THE MUTATION SWEEP (run for MARKS 214, judged in MARKS 217; out/work/marks/a20/results/
// toll.ts.jsonl): of 239 changed copies of toll.ts, 63 passed every fast test of the marks' list that
// reaches the file, and 2 ran out of time (l.67 and l.68, a loop's test turned: it never ends). No fault of
// paint is found: on the one card that wears the signs none of the 63 shows. The plainest of them: the dark
// stripes' breadth with `* 2` turned to `* 3` (l.93, l.94) passed, and the two loops that bring an angle
// into a half turn (l.67, l.68) were run by no test at all.
//
// THE LAW ASKED is the file's own word, each quoted in its test's name: "a fan wider than a half turn with
// no hole (a disk with a notch)"; "a dark stripe that holds it with the surround's breadth on both sides";
// "as broad as a dot and its surround on both sides"; "`under`: how far outside the card's own sides the
// print's paint runs under its edge lines ... a stripe ends there"; "one on the mark's own way"; "To both
// sides alike"; "with its surround inside the two edge lines"; "It never throws".
// THE FILE'S OWN LINES, in no word of it and held here as the code draws them, each said so in its test's
// name: an edge line of no breadth; a surround of none; a share of the run under none, over one or no
// number.
//
// NO PAINTER IS CHANGED: a held law, not a cure. The cards, their places and the widths are the test's own
// and no number of the game; the dots' size, step and rows are read by name.
//
// MEASURED (Dec 10, 2026; out/work/marks/a20/results/toll.ts.kill.jsonl; each of the 63 copies that lived
// laid in a copy of the tree and this file alone run on it): green at its first run on the true file. 29 of
// the 63 fail a test of it (four of them by never ending: the loops of l.67 and l.68 with their step taken
// out or turned); 34 live:
//   l.49, 12: 4 (`+` to `-` inside `Number.isFinite`): both a number or neither. 8 (the guards of the
//     data's dot, step, gap and rows, and the three `||` between them): TOLL_SIGNS holds no number of none.
//   l.53, l.57, l.67, l.68, l.69, l.88 (`mid > under`), l.101, l.104, 8 (a `>` and its `>=`, a `<` and its
//     `<=`): the two differ only where both sides are the same number to the last bit; not asked.
//   l.69, 1 (`Math.max(0, d - card.r)` to `Math.min`): a dot's middle never lies beyond the rim.
//   l.71, 4 (which side the place lies beside): the file asks only the side the angle grows to and lays
//     the other as its mirror.
//   l.74, 1 (the foot on the fan's side held no nearer the middle than 1 L): a place within `most` of the
//     fan has its foot farther out than that, the stripes standing no nearer than TOLL_SIGNS.fromL.
//   l.88, 1 (`under > 0` to `>= 0`): the angle of no run is none.
//   l.89, 2 (`run > 0` to `>= 0`, `run < 1` to `<= 1`): a share of none is none and of one is one.
//   l.93, l.96, 2 (`line !== null` to true): shapes.ts `arcLine` lays no line of no radius.
//   l.99, l.105, l.106, 3 (a dot's turn 0 to 1): a disc turned is the same disc.
// NO SLOW TEST of the list reaches any of the 63, by the map of MARKS 213.
import { describe, expect, it, vi } from 'vitest';
import { TOLL_SIGNS } from '../../../src/world/marks/numbers';
import { tollRoom, tollSigns } from '../../../src/world/marks/toll';
import type { TollRoom } from '../../../src/world/marks/toll';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const TURN = Math.PI * 2;
const HALF = Math.PI / 2;
const CLOSE = 9;
const { dotL: DOT, rowGapL: GAP, fromL: FROM, back: BACK } = TOLL_SIGNS;

/** The test's own widths, in L: the dark and the pale edge line, a sign's surround; how far the paint is grown; how far it runs under the edge lines. */
interface Lines { dark: number; pale: number; surround: number }
const THIN: Lines = { dark: 0.06, pale: 0.03, surround: 0.03 };
const OUT = 0.47;
const UNDER = 0.395;
const AT = { x: 3, y: -2 };
type Fan = Extract<Card, { kind: 'wedge' }>;
const fan = (r: number, half: number, dir = 0.3, hole = 0): Fan => ({ kind: 'wedge', ...AT, r, hole, dir, half });
const DISK = fan(6, 0.8 * Math.PI);
const round: Card = { kind: 'round', ...AT, r: 6, hole: 0 };
const lane: Card = { kind: 'lane', ...AT, x2: AT.x + 6, y2: AT.y, r: 3 };

const room = (card: Card, w: Lines = THIN, outsetL = OUT): TollRoom | null => tollRoom(card, outsetL, w);
const held = (name: string, card: Card, w: Lines = THIN, outsetL = OUT): TollRoom => {
  const r = room(card, w, outsetL);
  expect(r, name).not.toBeNull();
  return r as TollRoom;
};

interface Piece { who: 'dark' | 'pale'; shape: string; x: number; y: number; sx: number; sy: number; rot: number }
function laid(card: Card, run: number | null, r: TollRoom, under = UNDER, w: Lines = THIN): Piece[] {
  const pieces: Piece[] = [];
  const layer = (who: 'dark' | 'pale'): Lay => (shape, x, y, sx, sy, rot) => { pieces.push({ who, shape, x, y, sx, sy, rot }); };
  tollSigns(card, { run }, r, layer('dark'), layer('pale'), under, w);
  return pieces;
}
const far = (p: Piece): number => Math.hypot(p.x - AT.x, p.y - AT.y);
/** The straight pieces of one stripe: those of one layer whose middles lie at the radius `r`. */
const stripe = (pieces: Piece[], who: 'dark' | 'pale', r: number): Piece[] => pieces.filter((p) => p.who === who && p.shape === 'box' && Math.abs(far(p) - r) < 1e-9);
/** Half the angle a stripe of straight pieces covers about the way `dir` (each piece's turn is its way plus a quarter turn). */
const reach = (boxes: Piece[], dir: number): number => {
  expect(boxes.length).toBeGreaterThan(1);
  const ways = boxes.map((p) => p.rot - HALF);
  const each = ways[1] - ways[0];
  expect((ways[0] + ways[ways.length - 1]) / 2, 'the stripe is even about the mark\'s way').toBeCloseTo(dir, CLOSE);
  return (ways[ways.length - 1] - ways[0] + each) / 2;
};
/** A dot by its distance from the middle and its angle from the way `dir`, within a half turn. */
const dots = (pieces: Piece[], dir: number): [number, number][] => pieces.filter((p) => p.shape === 'disc').map((p) => {
  let a = Math.atan2(p.y - AT.y, p.x - AT.x) - dir;
  a = ((a % TURN) + TURN) % TURN;
  return [far(p), a > Math.PI ? a - TURN : a];
});

describe('MARKS 217: which marks hold the Toll\'s two signs, their dark stripes and where the child says no (toll.ts, tollRoom, tollSigns), found by the mutation sweep', () => {
  it('"a fan wider than a half turn with no hole (a disk with a notch)": a fan of a half turn or less wears none, nor a disk with no notch, a ring, a round mark or a lane', () => {
    const q = DOT / 2 + THIN.surround;
    const disk = held('a disk with a notch of 72 degrees', DISK);
    expect(disk.rows.length).toBe(BACK);
    disk.rows.forEach((r, k) => expect(r, `row ${k}`).toBeCloseTo(6 - q - k * GAP, CLOSE));
    expect(disk.from).toBe(FROM);
    expect(disk.stop).toBeCloseTo(6 - q - BACK * GAP, CLOSE);
    expect(disk.most).toBeCloseTo(OUT - THIN.dark - THIN.pale - q, CLOSE);
    expect(room(fan(6, 0.45 * Math.PI)), 'a fan of 162 degrees').toBeNull();
    expect(room(fan(6, HALF)), 'exactly a half turn').toBeNull();
    expect(room(fan(6, Math.PI)), 'a disk with no notch').toBeNull();
    expect(room(fan(6, 4)), 'a half over a half turn').toBeNull();
    expect(room(fan(6, Number.NaN)), 'a half that is no number').toBeNull();
    expect(room(fan(6, 0.8 * Math.PI, 0.3, 1)), 'a ring with a notch').toBeNull();
    expect(room(round)).toBeNull();
    expect(room(lane)).toBeNull();
  });

  it('"It never throws": a place, a radius, a way or an outset that is no number or without end says no', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(room({ ...DISK, x: bad }), `x ${bad}`).toBeNull();
      expect(room({ ...DISK, y: bad }), `y ${bad}`).toBeNull();
      expect(room({ ...DISK, r: bad }), `r ${bad}`).toBeNull();
      expect(room({ ...DISK, dir: bad }), `dir ${bad}`).toBeNull();
      expect(room(DISK, THIN, bad), `outset ${bad}`).toBeNull();
    }
  });

  it('the code\'s own line: an edge line of no breadth or under none says no, each alone; a surround under none or no number says no, and a surround of none is a surround', () => {
    for (const bad of [0, -0.01, Number.NaN]) {
      expect(room(DISK, { ...THIN, dark: bad }), `dark ${bad}`).toBeNull();
      expect(room(DISK, { ...THIN, pale: bad }), `pale ${bad}`).toBeNull();
    }
    expect(room(DISK, { ...THIN, surround: -0.01 }), 'a surround under none').toBeNull();
    expect(room(DISK, { ...THIN, surround: Number.NaN }), 'a surround that is no number').toBeNull();
    const bare = held('a surround of none', DISK, { ...THIN, surround: 0 });
    expect(bare.rows[0]).toBeCloseTo(6 - DOT / 2, CLOSE);
  });

  it('"with its surround inside the two edge lines": where the paint is grown too little for a dot with its surround inside the two edge lines the mark wears none', () => {
    const q = DOT / 2 + THIN.surround;
    const least = THIN.dark + THIN.pale + q;
    expect(room(DISK, THIN, least - 0.01), 'an outset a hair too small').toBeNull();
    expect(room(DISK, THIN, 0), 'no outset').toBeNull();
    const just = held('an outset a hair over', DISK, THIN, least + 0.01);
    expect(just.most).toBeCloseTo(0.01, CLOSE);
  });

  it('a round mark and a lane: the signs lay nothing', () => {
    const disk = held('the disk', DISK);
    expect(laid(DISK, 0.5, disk).length).toBeGreaterThan(0);
    expect(laid(round, 0.5, disk)).toEqual([]);
    expect(laid(lane, 0.5, disk)).toEqual([]);
  });

  it('"a dark stripe that holds it with the surround\'s breadth on both sides", "as broad as a dot and its surround on both sides": the breadths in numbers, and the pale line the game\'s', () => {
    const w: Lines = { dark: 0.06, pale: 0.03, surround: 0.05 };
    const disk = held('the disk', DISK, w);
    const pieces = laid(DISK, 0.5, disk, UNDER, w);
    const line = disk.from + (disk.stop - disk.from) * 0.5;
    const one = stripe(pieces, 'dark', line);
    expect(one.length).toBeGreaterThan(1);
    for (const p of one) expect(p.sy).toBeCloseTo(w.pale + 2 * w.surround, CLOSE);
    const pale = stripe(pieces, 'pale', line);
    expect(pale.length).toBeGreaterThan(1);
    for (const p of pale) expect(p.sy).toBeCloseTo(w.pale, CLOSE);
    for (const r of disk.rows) {
      const row = stripe(pieces, 'dark', r);
      expect(row.length).toBeGreaterThan(1);
      for (const p of row) expect(p.sy).toBeCloseTo(DOT + 2 * w.surround, CLOSE);
    }
    // The darks first, then the pales.
    const firstPale = pieces.findIndex((p) => p.who === 'pale');
    expect(pieces.slice(firstPale).every((p) => p.who === 'pale')).toBe(true);
  });

  it('"a stripe ends there": a stripe covers the card\'s own angle and, where the print\'s paint runs under its edge lines, that far over each side; with no such run, or one under none, the card\'s own angle alone', () => {
    const disk = held('the disk', DISK);
    const line = disk.from + (disk.stop - disk.from) * 0.5;
    for (const under of [0, -0.1]) {
      const pieces = laid(DISK, 0.5, disk, under);
      expect(reach(stripe(pieces, 'dark', line), DISK.dir), `the one stripe, under ${under}`).toBeCloseTo(DISK.half, CLOSE);
      expect(reach(stripe(pieces, 'pale', line), DISK.dir), `its pale line, under ${under}`).toBeCloseTo(DISK.half, CLOSE);
      for (const r of disk.rows) expect(reach(stripe(pieces, 'dark', r), DISK.dir), `a dotted stripe, under ${under}`).toBeCloseTo(DISK.half, CLOSE);
    }
    const pieces = laid(DISK, 0.5, disk, UNDER);
    expect(reach(stripe(pieces, 'dark', line), DISK.dir)).toBeCloseTo(DISK.half + Math.asin(UNDER / line), CLOSE);
    for (const r of disk.rows) expect(reach(stripe(pieces, 'dark', r), DISK.dir)).toBeCloseTo(DISK.half + Math.asin(UNDER / r), CLOSE);
  });

  it('the code\'s own line: a share of the run under none or no number stands as none, and over one as one; with no share the one stripe is not laid and the dotted stripes are', () => {
    const disk = held('the disk', DISK);
    const first = laid(DISK, 0, disk);
    const end = laid(DISK, 1, disk);
    expect(first).not.toEqual(end);
    expect(stripe(first, 'pale', disk.from).length).toBeGreaterThan(1);
    expect(stripe(end, 'pale', disk.stop).length).toBeGreaterThan(1);
    expect(laid(DISK, -0.5, disk), 'a share under none').toEqual(first);
    expect(laid(DISK, Number.NaN, disk), 'no number').toEqual(first);
    expect(laid(DISK, Number.NEGATIVE_INFINITY, disk), 'under none without end').toEqual(first);
    expect(laid(DISK, 2, disk), 'a share over one').toEqual(end);
    expect(laid(DISK, Number.POSITIVE_INFINITY, disk), 'over one without end').toEqual(end);
    const none = laid(DISK, null, disk);
    expect(none.filter((p) => p.who === 'pale' && p.shape === 'box')).toEqual([]);
    expect(none.filter((p) => p.shape === 'disc')).toEqual(first.filter((p) => p.shape === 'disc'));
    for (const r of disk.rows) expect(stripe(none, 'dark', r)).toEqual(stripe(first, 'dark', r));
    expect(none.filter((p) => p.who === 'dark').length).toBe(disk.rows.reduce((n, r) => n + stripe(first, 'dark', r).length, 0));
  });

  it('"one on the mark\'s own way ... To both sides alike": the dots are the same about the mark\'s way whatever the way, across a half turn and with a way said a whole turn more or less', () => {
    const disk = held('the disk', DISK);
    const want = dots(laid(DISK, 0.5, disk), DISK.dir);
    expect(want.length).toBeGreaterThan(40);
    // Both sides alike, and as far round as the fan: the farthest dot of each row stands within a step of the fan's side.
    for (const r of disk.rows) {
      const row = want.filter(([d]) => Math.abs(d - r) < 1e-9).map(([, a]) => a);
      expect(Math.max(...row)).toBeCloseTo(-Math.min(...row), CLOSE);
      expect(Math.max(...row)).toBeGreaterThan(DISK.half - TOLL_SIGNS.stepL / r);
    }
    for (const dir of [DISK.dir + TURN, DISK.dir - TURN, 2.5, -2.5, Math.PI, -Math.PI, 3 * TURN + 1, -3 * TURN - 1]) {
      const got = dots(laid({ ...DISK, dir }, 0.5, disk), dir);
      expect(got.length, `the way ${dir}`).toBe(want.length);
      got.forEach(([d, a], k) => {
        expect(d, `the way ${dir}, dot ${k}`).toBeCloseTo(want[k][0], CLOSE);
        expect(Math.abs(a - want[k][1]) < 1e-7 || Math.abs(Math.abs(a - want[k][1]) - TURN) < 1e-7, `the way ${dir}, dot ${k}: ${a} against ${want[k][1]}`).toBe(true);
      });
    }
  });
});
