// THE LEAST RING THAT WEARS THE DIVE'S PAIR, THE RIM'S TWO CLOSED ENDS IN NUMBERS, AND WHERE THE CHILD SAYS
// NO (src/world/marks/dive.ts: `diveRoom`, `rimStroke`, `rimCaps`, `headSurround`), asked of the child itself
// with the test's own cards and widths. dive.test.ts (MARKS 190 on) asks the form through the whole painter
// at the game's own widths: there the one small ring asked is far too small, the closed ends are a sixteenth
// of an L broad and are asked by where their paint shows, no width is nothing and no number is none.
//
// FOUND BY THE MUTATION SWEEP (MARKS 217; out/work/marks/a20/results/dive.ts.jsonl): of 239 changed
// copies of dive.ts, 53 passed every fast test of the marks' list that reaches the file. No fault of paint
// is found: at the game's widths none of the 53 shows. The plainest of them: the closed ends laid INSIDE
// the break instead of beyond its edge (l.81, `+` to `-`) passed, the ends being 0.06 L broad; and the
// guards of `rimStroke`, `rimCaps` and `headSurround` were asked by no fast test.
// TWO NUMBERS OF THE FILE ARE READ BY NOTHING (l.97, `ux` and `uy` of a head): found, named in the record,
// not taken out here (the sweep is tests alone).
//
// THE LAW ASKED is the file's own word, each quoted in its test's name: "a whole round mark (no hole) on
// which the break and the pair with its surrounds each take no more than DIVE.mostTurn of a turn"; "One of
// the rim's lines with the break ... `short`: how far inside the break's edge its two ends stop, as a share
// of a closed end"; "The two closed ends of the rim at the break: each the whole breadth `wide` of the two
// lines from the painted outline in, inside the rim's end"; "THE ROUND DARK SURROUND OF AN ARROWHEAD"; "It
// never throws".
// THE FILE'S OWN LINES, in no word of it and held here as the code draws them, each said so in its test's
// name: an edge line of no breadth; a surround of none; the break counted WITH its two closed ends against
// the most turn; a rim or a closed end of no radius, no breadth or no angle.
//
// NO PAINTER IS CHANGED: a held law, not a cure. The rings, their places and the widths are the test's own
// and no number of the game (edge lines of 2 L are no line of the game: they are what brings the break's
// clause to say no while the pair has its run); the pair's size, step and most turn are read by name.
//
// MEASURED (Dec 10, 2026; out/work/marks/a20/results/dive.ts.kill.jsonl; each of the 53 copies that lived
// laid in a copy of the tree and this file alone run on it): green at its first run on the true file. 34 of
// the 53 fail a test of it; 19 live:
//   l.46, 6: 4 (`+` to `-` inside `Number.isFinite`): both a number or neither. 2 (the last clause, a ring
//     whose inside is no broader than half an arrowhead: `>` to `>=`, `/ 2` to `/ 3`): on such a ring the
//     pair's circle is no number or under none, and l.50 says no.
//   l.50, 4 (the whole line taken out, `>` to `>=`, `+` to `-`, `/ 2` to `/ 3`): a guard behind a guard:
//     where it says no the pair's run takes more than the most turn (or is no number), and l.56 says no.
//   l.56, 2 (`<=` to `<`, twice): exactly the most turn; the same number to the last bit, not asked.
//   l.74, 1 (`FOOT + Math.PI` to `-`): the same way, a whole turn apart.
//   l.89, 2 (`turn > 0` to `>= 0`; home at share 0 turned to share 1): home is home a whole turn on.
//   l.94, 1 (`+` to `-`): the same two places, laid in the other order.
//   l.97, 2 (`ux`, `uy`): read by nothing.
//   l.122, 1 (a corner's turn 0 to 1): a disc turned is the same disc.
// The slow tests: the reach map (MARKS 213's) names one for l.122 alone (quake-wired.test.ts), and it is
// green on that copy too; no slow test reaches the other 18.
import { describe, expect, it, vi } from 'vitest';
import { DIVE } from '../../../src/world/marks/numbers';
import { diveRoom, headSurround, rimCaps, rimStroke } from '../../../src/world/marks/dive';
import type { DiveRoom } from '../../../src/world/marks/dive';
import { share } from '../../../src/world/marks/shapes';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const TURN = Math.PI * 2;
const RAD = Math.PI / 180;
const CLOSE = 9;
const LONG = DIVE.headLongL;
const ACROSS = DIVE.headAcrossL;
const MOST = TURN * DIVE.mostTurn;
const FOOT = DIVE.breakAtDeg * RAD;

/** The test's own widths, in L: the dark and the pale edge line, an arrowhead's surround. */
interface Lines { dark: number; pale: number; surround: number }
const THIN: Lines = { dark: 0.06, pale: 0.03, surround: 0.03 };
const OUT = 0.47;
const AT = { x: 3, y: -2 };
type Round = Extract<Card, { kind: 'round' }>;
const round = (r: number, hole = 0): Round => ({ kind: 'round', ...AT, r, hole });
const RING = round(2);

const room = (card: Card, w: Lines = THIN, outsetL = OUT): DiveRoom | null => diveRoom(card, outsetL, w);
const held = (name: string, card: Card, w: Lines = THIN, outsetL = OUT): DiveRoom => {
  const r = room(card, w, outsetL);
  expect(r, name).not.toBeNull();
  return r as DiveRoom;
};
/** The ring (grown by no outset) on which the pair's middles ride the circle of the radius `at`. */
const ringFor = (at: number, w: Lines): Round => round(Math.hypot(at + ACROSS / 2, LONG / 2) + w.surround + w.dark + w.pale);
/** The angle the pair takes with its surrounds, on the circle `at`. */
const pairRun = (at: number, w: Lines): number => (DIVE.pairStepL + LONG + w.surround * 2) / at;

interface Piece { shape: string; x: number; y: number; sx: number; sy: number; rot: number; p0: number | undefined; p1: number | undefined }
const layer = (): { lay: Lay; pieces: Piece[] } => {
  const pieces: Piece[] = [];
  return { pieces, lay: (shape, x, y, sx, sy, rot, p0, p1) => { pieces.push({ shape, x, y, sx, sy, rot, p0, p1 }); } };
};
/** Two ways are one way: a whole turn apart or none. */
const sameWay = (a: number, b: number): boolean => Math.abs(Math.cos(a) - Math.cos(b)) < 1e-9 && Math.abs(Math.sin(a) - Math.sin(b)) < 1e-9;

describe('MARKS 217: the least ring that wears the Dive\'s pair, the rim\'s closed ends and where the child says no (dive.ts), found by the mutation sweep', () => {
  it('"It never throws": a place, a radius, an outset or a surround that is no number or without end says no', () => {
    expect(room(RING), 'the ground').not.toBeNull();
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(room({ ...RING, x: bad }), `x ${bad}`).toBeNull();
      expect(room({ ...RING, y: bad }), `y ${bad}`).toBeNull();
      expect(room({ ...RING, r: bad }), `r ${bad}`).toBeNull();
      expect(room(RING, THIN, bad), `outset ${bad}`).toBeNull();
      expect(room(RING, { ...THIN, surround: bad }), `surround ${bad}`).toBeNull();
    }
  });

  it('the code\'s own line: an edge line of no breadth or under none says no, each alone; a surround under none says no, and a surround of none is a surround', () => {
    for (const bad of [0, -0.01, Number.NaN]) {
      expect(room(RING, { ...THIN, dark: bad }), `dark ${bad}`).toBeNull();
      expect(room(RING, { ...THIN, pale: bad }), `pale ${bad}`).toBeNull();
    }
    expect(room(RING, { ...THIN, surround: -0.01 }), 'a surround under none').toBeNull();
    const bare = held('a surround of none', RING, { ...THIN, surround: 0 });
    expect(bare.at).toBeCloseTo(Math.sqrt((2 + OUT - THIN.dark - THIN.pale) ** 2 - (LONG / 2) ** 2) - ACROSS / 2, CLOSE);
  });

  it('the code\'s own line: a ring whose edge lines are broader than the ring itself (its inside under none) wears none, however broad the surround', () => {
    const w: Lines = { dark: 0.01, pale: 5, surround: 1.2 };
    // Past the inside turned over, the pair would have a circle, a run and a break that all fit.
    const inside = 4 - w.dark - w.pale;
    expect(inside).toBeLessThan(0);
    const at = Math.sqrt((inside - w.surround) ** 2 - (LONG / 2) ** 2) - ACROSS / 2;
    expect(at).toBeGreaterThan(ACROSS / 2 + w.surround);
    expect(pairRun(at, w)).toBeLessThan(MOST);
    expect((DIVE.breakL + 2 * w.dark) / 4).toBeLessThan(MOST);
    expect(room(round(4), w, 0)).toBeNull();
  });

  it('"the pair with its surrounds ... no more than DIVE.mostTurn of a turn": the least ring that wears it, a hair either side, with a surround and with none', () => {
    for (const w of [{ ...THIN, surround: 0 }, { ...THIN, surround: 0.1 }]) {
      const least = (DIVE.pairStepL + LONG + w.surround * 2) / MOST;
      const over = ringFor(least * 1.01, w);
      expect(pairRun(least * 1.01, w)).toBeLessThan(MOST);
      const has = held(`a surround of ${w.surround}: a hair over the least`, over, w, 0);
      expect(has.at).toBeCloseTo(least * 1.01, CLOSE);
      expect(has.step).toBeCloseTo(DIVE.pairStepL / has.at, CLOSE);
      const under = ringFor(least * 0.99, w);
      expect(pairRun(least * 0.99, w)).toBeGreaterThan(MOST);
      expect(room(under, w, 0), `a surround of ${w.surround}: a hair under the least`).toBeNull();
    }
    // With no surround the least circle the pair rides is under twice an arrowhead's breadth.
    expect((DIVE.pairStepL + LONG) / MOST * 1.01).toBeLessThan(ACROSS * 2);
  });

  it('the code\'s own line: the break WITH its two closed ends takes no more than the most turn: with edge lines broad enough a ring says no though the pair has its run', () => {
    const w: Lines = { dark: 2, pale: 0.03, surround: 0 };
    const at = (outline: number): number => Math.sqrt((outline - w.dark - w.pale) ** 2 - (LONG / 2) ** 2) - ACROSS / 2;
    const taken = (outline: number): number => (DIVE.breakL + 2 * w.dark) / outline;
    expect(taken(2.7)).toBeGreaterThan(MOST);
    expect(pairRun(at(2.7), w)).toBeLessThan(MOST);
    expect(room(round(2.7), w, 0), 'the break and its ends too long').toBeNull();
    expect(taken(2.9)).toBeLessThan(MOST);
    expect((DIVE.breakL * 1.5 + 2 * w.dark) / 2.9).toBeGreaterThan(MOST);
    const has = held('the break and its ends just short enough', round(2.9), w, 0);
    expect(has.breakHalf).toBeCloseTo(DIVE.breakL / 2 / 2.9, CLOSE);
    expect(has.capRad).toBeCloseTo(w.dark / 2.9, CLOSE);
  });

  it('"One of the rim\'s lines with the break": one part, from the break\'s one edge round to the other, short of them by the said share of a closed end; nothing of no radius or no breadth', () => {
    const ring = held('the ring', RING);
    for (const short of [0, 0.5, 1]) {
      const { lay, pieces } = layer();
      rimStroke(lay, RING, OUT, 0.09, ring, short);
      expect(pieces.length).toBe(1);
      const p = pieces[0]!;
      expect([p.shape, p.x, p.y, p.sx, p.sy]).toEqual(['sector', AT.x, AT.y, 2 + OUT, 2 + OUT]);
      expect(sameWay(p.rot, FOOT + Math.PI), 'its middle lies across the mark from the break').toBe(true);
      expect(p.p0).toBeCloseTo(Math.PI - ring.breakHalf - short * ring.capRad, CLOSE);
      expect(p.p1).toBe(share((2 + OUT - 0.09) / (2 + OUT)));
    }
    const none = (name: string, card: Round, g: number, wide: number): void => {
      const { lay, pieces } = layer();
      rimStroke(lay, card, g, wide, ring);
      expect(pieces, name).toEqual([]);
    };
    none('an outer radius of none', RING, -2, 0.09);
    none('an outer radius under none', RING, -2.1, 0.09);
    none('an outer radius that is no number', RING, Number.NaN, 0.09);
    none('no breadth', RING, OUT, 0);
    none('a breadth under none', RING, OUT, -0.01);
    none('a breadth that is no number', RING, OUT, Number.NaN);
    // A ring of under 1 L has its rim.
    const small = layer();
    rimStroke(small.lay, round(0.5), 0.1, 0.09, ring);
    expect(small.pieces.length).toBe(1);
  });

  it('"The two closed ends of the rim at the break ... inside the rim\'s end": each a part as broad as the angle of a closed end, from the break\'s edge AWAY from the break; nothing of no radius, no breadth or no closed end', () => {
    const ring = held('the ring', RING);
    const { lay, pieces } = layer();
    rimCaps(lay, RING, OUT, 0.09, ring);
    expect(pieces.length).toBe(2);
    pieces.forEach((p, k) => {
      const side = k === 0 ? -1 : 1;
      expect([p.shape, p.x, p.y, p.sx, p.sy]).toEqual(['sector', AT.x, AT.y, 2 + OUT, 2 + OUT]);
      expect(p.rot).toBeCloseTo(FOOT + side * (ring.breakHalf + ring.capRad / 2), CLOSE);
      expect(p.p0).toBeCloseTo(ring.capRad / 2, CLOSE);
      expect(p.p1).toBe(share((2 + OUT - 0.09) / (2 + OUT)));
      // Its nearer edge is the break's edge, and none of it lies in the break.
      expect(Math.abs(p.rot - FOOT) - (p.p0 as number)).toBeCloseTo(ring.breakHalf, CLOSE);
    });
    const none = (name: string, card: Round, outsetL: number, wide: number, r: DiveRoom = ring): void => {
      const got = layer();
      rimCaps(got.lay, card, outsetL, wide, r);
      expect(got.pieces, name).toEqual([]);
    };
    none('an outer radius of none', RING, -2, 0.09);
    none('an outer radius under none', RING, -2.1, 0.09);
    none('an outer radius that is no number', RING, Number.NaN, 0.09);
    none('no breadth', RING, OUT, 0);
    none('a breadth under none', RING, OUT, -0.01);
    none('a breadth that is no number', RING, OUT, Number.NaN);
    none('a closed end of no angle', RING, OUT, 0.09, { ...ring, capRad: 0 });
    none('a closed end under none', RING, OUT, 0.09, { ...ring, capRad: -0.01 });
    none('a closed end that is no number', RING, OUT, 0.09, { ...ring, capRad: Number.NaN });
    const small = layer();
    rimCaps(small.lay, round(0.5), 0.1, 0.09, ring);
    expect(small.pieces.length).toBe(2);
  });

  it('"THE ROUND DARK SURROUND OF AN ARROWHEAD": three sides and three corners of the surround\'s breadth; with a surround of none, under none or no number nothing is laid', () => {
    const { lay, pieces } = layer();
    headSurround(lay, 1, 2, 0.4, LONG, ACROSS, 0.03);
    expect(pieces.filter((p) => p.shape === 'box').length).toBe(3);
    expect(pieces.filter((p) => p.shape === 'disc').length).toBe(3);
    expect(pieces.length).toBe(6);
    for (const p of pieces) {
      if (p.shape === 'box') expect(p.sy).toBeCloseTo(0.06, CLOSE);
      else expect([p.sx, p.sy]).toEqual([0.03, 0.03]);
    }
    for (const bad of [0, -0.01, Number.NaN]) {
      const got = layer();
      headSurround(got.lay, 1, 2, 0.4, LONG, ACROSS, bad);
      expect(got.pieces, `a surround of ${bad}`).toEqual([]);
    }
  });
});
