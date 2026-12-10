// WHICH MARKS HOLD THE SHOCKWAVE'S TICKS, WHERE THE CIRCLES FIRST STAND, AND WHERE THE CHILD SAYS NO
// (src/world/marks/shock.ts, `ticksRoom` and `shockTicks`), asked of the child itself with the test's own
// cards and widths. shock-ticks.test.ts (MARKS 194, 197) asks the ticks through the whole painter at the
// game's own widths: there a cone is too small for a run whatever the child says, no mark has a hole broad
// enough for its pale line to stand farther out than where the ticks stand clear of one another, no width
// is nothing, no number is none, and a share is never under none or over one.
//
// FOUND BY THE MUTATION SWEEP (run for MARKS 214, judged in MARKS 217; out/work/marks/a20/results/
// shock.ts.jsonl): of 217 changed copies of shock.ts, 74 passed every fast test of the marks' list that
// reaches the file, and 2 ran out of time (l.78, `rows--` taken out or turned: on a ring too short for
// three circles the loop never ends; they are asked of no new test). No fault of paint is found: at the
// game's widths and on the game's marks none of the 74 shows.
// ONE FAULT OF THE CHILD IS FOUND AND IS NOT CURED HERE (the sweep is tests alone, by the lead's order):
// `ticksRoom` turns away a place, a radius, a hole, an outset and a surround that is no number, but NOT an
// arc's way (`dir`) nor its half angle. MEASURED Dec 10, 2026: an arc of a ring whose way is no number or
// without end is given a room and its arrowheads are laid at places that are no number (21 of 21); one
// whose half is no number wears a whole ring's 24 ways. No test of this file holds that conduct; the row is
// named to the keeper.
// MARKS 218 (the lead's YES of mp174, 10:44 AM MT Dec 10): CURED. The test "an arc of a ring or a notched
// disk whose way or half angle is no number or without end says no" was written first and was red on the
// file as it stood; shock.ts now asks the two with the other numbers. The counts under MEASURED below are
// of the file before the cure.
//
// THE LAW ASKED is the file's own word, each quoted in its test's name: "a round mark, a ring with a gap or
// an arc of a ring (a wedge with a hole, or wider than a half turn)"; "A ring too short for three wears two,
// or one"; "at the run's first step its surround stands on the hole's pale line, or, farther out, where the
// two corners of its base with their surround stand inside its own share of the band's angle"; "The hole's
// pale line, its inner side (none where the hole is painted closed)"; "It never throws".
// THE FILE'S OWN LINES, in no word of it and held here as the code draws them, each said so in its test's
// name: an edge line of no breadth; a surround of none; an arc whose angle is under none; an arc narrower
// than a step; a share of the run under none, over one or no number.
//
// NO PAINTER IS CHANGED: a held law, not a cure. The cards, their places and the widths are the test's own
// and no number of the game; the ticks' step, size, rows and gap are read by name.
//
// MEASURED (Dec 10, 2026; out/work/marks/a20/results/shock.ts.kill.jsonl; each of the 74 copies that lived
// laid in a copy of the tree and this file alone run on it): green at its first run on the true file. 37 of
// the 74 fail a test of it; 37 live:
//   l.42, 1 (the lane's own line taken out): a lane has no hole, so l.47 turns it away.
//   l.47, 10: 5 (`+` to `-` inside `Number.isFinite`): a sum and a difference of the same numbers are both
//     a number or neither. 5 (the guards of the data's step, length and breadth, and the two `||` between
//     them): SHOCK_TICKS holds no number of none; not asked.
//   l.49, 2 (`&&` to `||`; `<` to `<=`): the first differs only on an arc with a hole whose half is no
//     number (the fault above: the copy says no there, the file does not); the second where the half is
//     exactly a half turn, and twice that is the whole turn either way.
//   l.50, 1 (`span > 0` to `>= 0`): an arc of no angle has nowhere its tick stands clear, and l.80 says no.
//   l.52, 3 and l.54, l.56, 3 (`whole` to false; the hair of 1e-9 doubled; `between / 2` to `* 2` in the
//     margin of a whole ring): the data's step divides the turn, so the two ways give the same count and
//     the same step to the last bit, and the margin is not the least of the three.
//   l.58, 1 (`-HALF` to `HALF`): the same ways as a set, laid from 6 o'clock on (the step divides a half
//     turn); the same picture.
//   l.72, 3 (the lean under a quarter turn): the lean is at most half the data's step.
//   l.77, 7 (the data's rows and gap: none, a part of one, not whole): SHOCK_TICKS holds 3 and 0.45.
//   l.78 and l.80, 4 (`>=` to `>`, twice: a run of exactly the least; `*` to `/` on the least run in
//     heads, twice: the data's is 1).
//   l.90, 2 (`run > 0` to `>= 0`, `run < 1` to `<= 1`): a share of none is none and of one is one.
// The slow tests: the reach map (MARKS 213's) names one for the 37 (quake-wired.test.ts): it is green on
// each of the 37 copies too (results/shock.ts.heavy.jsonl).
import { describe, expect, it, vi } from 'vitest';
import { SHOCK_TICKS } from '../../../src/world/marks/numbers';
import { shockTicks, ticksRoom } from '../../../src/world/marks/shock';
import type { TicksRoom } from '../../../src/world/marks/shock';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const TURN = Math.PI * 2;
const HALF = Math.PI / 2;
const RAD = Math.PI / 180;
const CLOSE = 9;
const STEP = SHOCK_TICKS.stepDeg * RAD;
const LONG = SHOCK_TICKS.headLongL;
const ACROSS = SHOCK_TICKS.headAcrossL;
const GAP = SHOCK_TICKS.rowGapL;

/** The test's own widths, in L: the dark and the pale edge line, a tick's surround; and how far the paint is grown. */
interface Lines { dark: number; pale: number; surround: number }
const THIN: Lines = { dark: 0.06, pale: 0.03, surround: 0.03 };
const OUT = 0.47;
const AT = { x: 3, y: -2 };
const round = (r: number, hole = 0): Extract<Card, { kind: 'round' }> => ({ kind: 'round', ...AT, r, hole });
const wedge = (r: number, hole: number, dir: number, half: number): Card => ({ kind: 'wedge', ...AT, r, hole, dir, half });
const lane: Card = { kind: 'lane', ...AT, x2: AT.x + 6, y2: AT.y, r: 3 };

const room = (card: Card, w: Lines = THIN, outsetL = OUT): TicksRoom | null => ticksRoom(card, outsetL, w);
/** A room that must be there. */
const held = (name: string, card: Card, w: Lines = THIN, outsetL = OUT): TicksRoom => {
  const r = room(card, w, outsetL);
  expect(r, name).not.toBeNull();
  return r as TicksRoom;
};
/** Where the LAST circle stands at the run's first step. */
const last = (r: TicksRoom): number => r.from - (r.rows - 1) * r.gap;
/** Where ticks a step apart first stand clear of one another, with the surround `s`. */
const clear = (s: number, lean = STEP / 2): number => LONG / 2 + (ACROSS / 2 + s) / Math.sin(lean);
/** An angle brought into one turn from 12 o'clock. */
const turned = (a: number): number => (((a + HALF) % TURN) + TURN) % TURN;

interface Piece { who: 'dark' | 'pale'; shape: string; x: number; y: number; sx: number; sy: number; rot: number }
function laid(card: Card, run: number, r: TicksRoom, surround = THIN.surround): Piece[] {
  const pieces: Piece[] = [];
  const layer = (who: 'dark' | 'pale'): Lay => (shape, x, y, sx, sy, rot) => { pieces.push({ who, shape, x, y, sx, sy, rot }); };
  shockTicks(card, run, r, layer('dark'), layer('pale'), surround);
  return pieces;
}

describe('MARKS 217: which marks hold the Shockwave\'s ticks and where the child says no (shock.ts, ticksRoom, shockTicks), found by the mutation sweep', () => {
  it('"a wedge with a hole, or wider than a half turn": a cone wears none however large, and one of exactly a half turn none; a wider one and one with a hole wear them', () => {
    expect(room(wedge(9, 0, 0.5, 0.4 * Math.PI)), 'a cone of 144 degrees').toBeNull();
    expect(room(wedge(9, 0, 0.5, 27.5 * RAD)), 'a cone of 55 degrees').toBeNull();
    expect(room(wedge(9, 0, 0.5, HALF)), 'exactly a half turn').toBeNull();
    const wide = held('a wedge of 216 degrees', wedge(9, 0, 0.5, 0.6 * Math.PI));
    expect(wide.angles.length).toBe(Math.floor((1.2 * Math.PI) / STEP));
    expect(wide.rows).toBe(SHOCK_TICKS.rows);
    const arc = held('an arc of a ring of 72 degrees', wedge(9, 2, 0.5, 0.2 * Math.PI));
    expect(arc.angles.length).toBe(Math.floor((0.4 * Math.PI) / STEP));
  });

  it('a lane wears none, and the ticks lay nothing on a lane', () => {
    expect(room(lane)).toBeNull();
    const ring = held('a ring', round(9, 2));
    expect(laid(lane, 0.5, ring)).toEqual([]);
    expect(laid(round(9, 2), 0.5, ring).length).toBeGreaterThan(0);
  });

  it('"It never throws": a place, a radius, a hole, an outset or a surround that is no number or without end says no', () => {
    const ring = round(9, 2);
    expect(room(ring), 'the ground').not.toBeNull();
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(room({ ...ring, x: bad }), `x ${bad}`).toBeNull();
      expect(room({ ...ring, y: bad }), `y ${bad}`).toBeNull();
      expect(room({ ...ring, r: bad }), `r ${bad}`).toBeNull();
      expect(room({ ...ring, hole: bad }), `hole ${bad}`).toBeNull();
      expect(room(ring, THIN, bad), `outset ${bad}`).toBeNull();
      expect(room(ring, { ...THIN, surround: bad }), `surround ${bad}`).toBeNull();
    }
  });

  it('the code\'s own line: an edge line of no breadth or under none says no, each alone; a surround under none says no, and a surround of none is a surround', () => {
    const ring = round(9, 2);
    for (const bad of [0, -0.01, Number.NaN]) {
      expect(room(ring, { ...THIN, dark: bad }), `dark ${bad}`).toBeNull();
      expect(room(ring, { ...THIN, pale: bad }), `pale ${bad}`).toBeNull();
    }
    expect(room(ring, { ...THIN, surround: -0.01 }), 'a surround under none').toBeNull();
    const bare = held('a surround of none', ring, { ...THIN, surround: 0 });
    expect(bare.rows).toBe(SHOCK_TICKS.rows);
    expect(bare.to).toBeCloseTo(9 - LONG / 2, CLOSE);
  });

  it('MARKS 218, "It never throws": an arc of a ring or a notched disk whose way or half angle is no number or without end says no', () => {
    const arc = wedge(9, 2, 0.5, 0.2 * Math.PI);
    const notched = wedge(9, 0, 0.5, 0.8 * Math.PI);
    expect(room(arc), 'the arc as it is').not.toBeNull();
    expect(room(notched), 'the notched disk as it is').not.toBeNull();
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(room(wedge(9, 2, bad, 0.2 * Math.PI)), `an arc of a ring, way ${bad}`).toBeNull();
      expect(room(wedge(9, 2, 0.5, bad)), `an arc of a ring, half ${bad}`).toBeNull();
      expect(room(wedge(9, 0, bad, 0.8 * Math.PI)), `a notched disk, way ${bad}`).toBeNull();
      expect(room(wedge(9, 0, 0.5, bad)), `a notched disk, half ${bad}`).toBeNull();
      // A ring said as a wedge with no gap: its way is read by nothing, and is still to be a number.
      expect(room(wedge(9, 2, bad, Math.PI)), `a ring said as a wedge, way ${bad}`).toBeNull();
    }
  });

  it('the code\'s own line: an arc of a ring whose angle is under none says no', () => {
    expect(room(wedge(9, 2, 0.5, -0.2))).toBeNull();
    expect(room(wedge(9, 2, 0.5, 0))).toBeNull();
  });

  it('"an arc of a ring as many as it holds, centred": an arc narrower than a step wears one, on its middle way; an arc of exactly four steps wears four', () => {
    const one = held('an arc of 10 degrees', wedge(9, 2, 0.5, 5 * RAD));
    expect(one.angles.length).toBe(1);
    expect(one.angles[0]).toBeCloseTo(0.5, CLOSE);
    const four = held('an arc of four steps', wedge(9, 2, 0.5, 2 * STEP));
    expect(four.angles.length).toBe(4);
    four.angles.forEach((a, k) => expect(a, `tick ${k}`).toBeCloseTo(0.5 - 2 * STEP + STEP / 2 + k * STEP, CLOSE));
  });

  it('a ring said as a wedge with no gap is the round ring: as many, evenly round, one at 12 o\'clock, whatever way the wedge is said to face', () => {
    const ring = held('the round ring', round(9, 2));
    expect(ring.angles.length).toBe(Math.round(TURN / STEP));
    expect(ring.angles.some((a) => Math.min(turned(a), TURN - turned(a)) < 1e-9), '12 o\'clock on the round ring').toBe(true);
    for (const half of [Math.PI, 4]) {
      const said = held(`a wedge of half ${half}`, wedge(9, 2, 0.3, half));
      expect(said).toEqual(ring);
    }
  });

  it('"at the run\'s first step its surround stands on the hole\'s pale line": on a broad hole the last circle first stands the hole\'s two lines, the surround and half a tick outside the painted hole', () => {
    const broad = held('a hole of 3 L', round(9, 3));
    expect(broad.rows).toBe(SHOCK_TICKS.rows);
    expect(last(broad)).toBeCloseTo(3 - OUT + THIN.dark + THIN.pale + THIN.surround + LONG / 2, CLOSE);
    expect(last(broad)).toBeGreaterThan(clear(THIN.surround) + 1);
    expect(broad.gap).toBe(GAP);
    // A painted hole under 1 L, with lines broad enough to stand outside where the ticks stand clear.
    const lines: Lines = { dark: 0.3, pale: 0.2, surround: 0 };
    const small = held('a hole of 1.2 L', round(9, 1.2), lines);
    expect(1.2 - OUT).toBeLessThan(1);
    expect(last(small)).toBeCloseTo(1.2 - OUT + lines.dark + lines.pale + LONG / 2, CLOSE);
    expect(last(small)).toBeGreaterThan(clear(0) + 0.2);
  });

  it('"none where the hole is painted closed": with no hole, or a hole no broader than the paint is grown, the lines bound nothing however broad, and the last circle first stands where its ticks stand clear', () => {
    const plain = held('no hole, no surround', round(9), { ...THIN, surround: 0 });
    expect(last(plain)).toBeCloseTo(clear(0), CLOSE);
    const broadLines: Lines = { dark: 1.5, pale: 1.5, surround: 0.03 };
    const closed = held('no hole, lines of 1.5 L', round(9), broadLines);
    expect(last(closed)).toBeCloseTo(clear(0.03), CLOSE);
    const onIt = held('a hole of exactly the outset', round(9, 0.5), broadLines, 0.5);
    expect(last(onIt)).toBeCloseTo(clear(0.03), CLOSE);
    const under = held('a hole under the outset', round(9, 0.2), broadLines);
    expect(last(under)).toBeCloseTo(clear(0.03), CLOSE);
  });

  it('"A ring too short for three wears two, or one": and a ring on which one circle has no run of its own length says no, though a circle a gap nearer the middle would have it', () => {
    const base = clear(THIN.surround);
    const edge = (r: number): number => r - THIN.surround - LONG / 2;
    const run = LONG * SHOCK_TICKS.leastRunHeads;
    const rows = (r: number): number | null => room(round(r))?.rows ?? null;
    expect(edge(3.2) - base).toBeGreaterThan(run + 2 * GAP);
    expect(rows(3.2)).toBe(3);
    expect(edge(2.4) - base).toBeGreaterThan(run + GAP);
    expect(edge(2.4) - base).toBeLessThan(run + 2 * GAP);
    expect(rows(2.4)).toBe(2);
    expect(edge(2) - base).toBeGreaterThan(run);
    expect(edge(2) - base).toBeLessThan(run + GAP);
    expect(rows(2)).toBe(1);
    const two = held('two circles', round(2.4));
    expect(two.from).toBeCloseTo(base + GAP, CLOSE);
    const one = held('one circle', round(2));
    expect(one.from).toBeCloseTo(base, CLOSE);
    // No run for one; a run and more for a circle a gap nearer.
    expect(edge(1.6) - base).toBeLessThan(run);
    expect(edge(1.6) - base + GAP).toBeGreaterThan(run);
    expect(room(round(1.6))).toBeNull();
  });

  it('the code\'s own line: a share of the run under none or no number stands as none, and over one as one', () => {
    const card = round(9, 2);
    const ring = held('a ring', card);
    const first = laid(card, 0, ring);
    const end = laid(card, 1, ring);
    expect(first.length).toBeGreaterThan(0);
    expect(first).not.toEqual(end);
    expect(laid(card, -0.5, ring), 'a share under none').toEqual(first);
    expect(laid(card, Number.NaN, ring), 'no number').toEqual(first);
    expect(laid(card, Number.NEGATIVE_INFINITY, ring), 'under none without end').toEqual(first);
    expect(laid(card, 2, ring), 'a share over one').toEqual(end);
    expect(laid(card, Number.POSITIVE_INFINITY, ring), 'over one without end').toEqual(end);
    // The first circle's ticks' middles stand on `from` at none and on `to` at one.
    const far = (pieces: Piece[]): number => Math.max(...pieces.filter((p) => p.who === 'pale').map((p) => Math.hypot(p.x - AT.x, p.y - AT.y)));
    expect(far(first)).toBeCloseTo(ring.from, CLOSE);
    expect(far(end)).toBeCloseTo(ring.to, CLOSE);
    expect(first.filter((p) => p.who === 'pale').length).toBe(ring.rows * ring.angles.length);
  });
});
