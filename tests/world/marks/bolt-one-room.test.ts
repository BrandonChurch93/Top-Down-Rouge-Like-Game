/**
 * bolt-one.ts, THE LINE AN ITEM IS A PIECE OF: what the reader of a bent bolt's list takes and what it turns
 * away, asked of the file's own two doors (boltShare, boltFront) with this test's own figures. No picture is
 * painted here, so the file is quick.
 *
 * WHY IT STANDS (MARKS 224): the sweep changed bolt-one.ts 603 times, one small change each. The file's own
 * tests (bolt-one.test.ts, bolt-told.test.ts) paint whole lines and read the pictures; they let the changes
 * named below pass. Each row here names the line of bolt-one.ts it holds.
 *
 * WHAT NO ROW HOLDS, AND WHY (the changes that pass every test of the list and this file, by the line of
 * bolt-one.ts as it stood at 9638dc94; the tool's own numbers of them in the record, MARKS 224):
 *
 * THE SAME TO BOTH DOORS, whatever the list (32 changes):
 * - l.101, a piece of no length let by: its length less the round ends is then nothing or no number, and
 *   l.107 turns it away.
 * - l.114, l.115, the card on no piece: its place in the list is then below every count, and both doors
 *   turn it away at their own first test (l.190, l.291).
 * - l.117, l.119, none over said as "above none" or "one and above"; the ground's count "above the count
 *   over": the count that falls out is the one the else gives.
 * - l.132 to l.134, the three numbers a line of pieces begins with: a list has two pieces at least
 *   (l.87), so the first piece writes the chord and the first joint the sine and the cosine.
 * - l.153, a bend of nothing: the chord over nothing is without end, the same as the else.
 * - l.170, two ways that sum to nothing: nothing times a length does not reach a paint broader than
 *   nothing, and a card's breadth is above nothing (l.91).
 * - l.203, the test that a piece comes after: where none comes, the list hands nothing and l.205 stops.
 * - l.246, a ray's root equal to the farthest so far; l.253, a root of a number below nothing, which is
 *   no number and is not taken; l.257, a ray along the piece divides by nothing, which is not taken.
 * - l.309, l.351, the side of a bend of nothing: its turn has no length, so the corner is never read.
 * - l.316, l.352, l.353, times the side or over the side: the side is one or one below nothing.
 * - l.324, a share of nothing or of one read by the other arm: the same number.
 * - l.336, the head at a piece's very start or end, and the sign of how far it is before the start: the
 *   square of it is the same.
 * - l.339, "before" read as "before or at" where the piece is not the head's own.
 *
 * NOT MET BY ANY LINE LAID HERE, NOT PROVEN (2): l.355, a head line of no length in a turn: the ray from
 * the fill's inner corner crossed the fill at every bend, joint and share of this file's turn row.
 *
 * AT ONE EXACT FIGURE ONLY (13): "more than" against "at least" where the two sides are sums with a
 * tangent, a square root or a millionth in them, and no figures of mine make them equal to the last bit:
 * l.140, l.148 (two), l.151, l.163, l.167, l.243, l.253, l.321, l.334, l.342, l.357 (two). At l.357 the
 * head stands exactly on the line that halves the bend: the earlier piece says "full" and the later
 * "none" there, and the change says "turn" with a cut along that same line: the same fill, another word.
 */
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { boltFront, boltShare, type BoltFront } from '../../../src/world/marks/bolt-one';
import type { Cutter } from '../../../src/world/marks/hole';
import { BOLT_ONE } from '../../../src/world/marks/numbers';
import { cardOf } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';
import { item } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The half breadth of this test's bolts, in L: a number a float holds exactly. */
const R = 0.25;
/** How far its paint lies beyond its card, in L. */
const GROWN = 0.5;
/** Half the side of the small square a cutter is asked about, in L. */
const DOT = 0.001;

/** A straight line of four places along x, two L apart: three pieces. */
const FOUR = [0, 0, 2, 0, 4, 0, 6, 0];
/** Its three pieces' middle lines, from x to x: the outer two end the half breadth short of the list's ends. */
const ENDS: readonly (readonly [number, number])[] = [[R, 2], [2, 4], [4, 6 - R]];

/** A piece as the scene lists one: a capsule from (x, 0) to (x2, 0) with a list on it. */
function piece(x: number, x2: number, list: unknown, r = R, more: Partial<WorldItem> = {}): WorldItem {
  return { ...item('hazard', { id: 1, look: 'capsule.Hit', form: 'tell', t: 0.5, x, y: 0, x2, y2: 0, size: r, ...more }), boltPath: list } as WorldItem;
}
/** What the file says of a piece: its cuts, or null where it reads no line. */
function share(it: WorldItem, card: Card = cardOf(it)): Cutter[] | null {
  return boltShare(it, card, GROWN);
}
/** Whether a cut takes the place: nothing of a small square about it is left. */
function takes(cut: Cutter, x: number, y: number): boolean {
  return cut.parts([x - DOT, y - DOT, x + DOT, y - DOT, x + DOT, y + DOT, x - DOT, y + DOT], 0).length === 0;
}
/** A bent line: its list, and each piece's middle line from end to end. */
interface Bent { list: number[]; ends: [number, number, number, number][]; r: number }
/**
 * A line from the origin along x (or the way `from`, radians), each piece's middle line so long (`lens`) and turned so far from the one
 * before it (`bends`, radians; the first turns nothing). The list's two outer places lie the half breadth
 * beyond the outer middle lines, as the scene lays them.
 */
function bent(lens: readonly number[], bends: readonly number[], r: number, from = 0): Bent {
  const ends: [number, number, number, number][] = [];
  let x = 0;
  let y = 0;
  let way = from;
  lens.forEach((len, k) => {
    way += k === 0 ? 0 : bends[k - 1]!;
    const bx = x + Math.cos(way) * len;
    const by = y + Math.sin(way) * len;
    ends.push([x, y, bx, by]);
    x = bx;
    y = by;
  });
  const list: number[] = [-Math.cos(from) * r, -Math.sin(from) * r];
  for (let k = 1; k < ends.length; k++) list.push(ends[k]![0], ends[k]![1]);
  list.push(x + Math.cos(way) * r, y + Math.sin(way) * r);
  return { list, ends, r };
}
/** How many cuts each piece of a bent line gets, first to last (null: the piece reads no line). */
function cutsOf(line: Bent, grown = GROWN): (number | null)[] {
  return line.ends.map(([x, y, x2, y2]) => {
    const it = { ...item('hazard', { id: 1, look: 'capsule.Hit', form: 'tell', t: 0.5, x, y, x2, y2, size: line.r }), boltPath: line.list } as WorldItem;
    return boltShare(it, cardOf(it), grown)?.length ?? null;
  });
}
/**
 * A SHORT EVEN LINE: four pieces whose places lie 0.6 L apart, the half breadth 0.1 L, so the paint's half
 * breadth is 0.6 L (GROWN): no piece is long enough for the rule of an uneven line (half the sum of two
 * pieces' ways times the shorter one reaches the paint's half breadth only at a straight joint between two
 * inner pieces), so a joint is parted here by the rule of an even line on a circle alone.
 */
const SHORT = { chord: 0.6, r: 0.1, bend: 0.3 } as const;
const shortLine = (bends: readonly number[]): Bent => bent([SHORT.chord - SHORT.r, SHORT.chord, SHORT.chord, SHORT.chord - SHORT.r], bends, SHORT.r);

/** How far the fill of this test's bolts lies beyond their cards, in L. */
const UNDER = 0.3;
/** What the file says of the one fill and the one head line at a piece, the whole line told so far. */
function frontOf(line: Bent, k: number, told: unknown, more: Partial<WorldItem> = {}, under = UNDER, grown = GROWN): BoltFront | null {
  const [x, y, x2, y2] = line.ends[k]!;
  const it = { ...item('hazard', { id: 1, look: 'capsule.Hit', form: 'tell', t: 0.5, x, y, x2, y2, size: line.r, ...more }), boltPath: line.list, boltTold: told } as WorldItem;
  return boltFront(it, cardOf(it), grown, under);
}
/** How long each piece's middle line is, and the sum. */
const lensOf = (line: Bent): number[] => line.ends.map(([x, y, x2, y2]) => Math.hypot(x2 - x, y2 - y));
const wholeOf = (line: Bent): number => lensOf(line).reduce((a, b) => a + b, 0);
/** How far a place lies from a piece's middle line. */
function offPiece(line: Bent, k: number, px: number, py: number): number {
  const [x, y, x2, y2] = line.ends[k]!;
  const len = Math.hypot(x2 - x, y2 - y);
  const ux = (x2 - x) / len;
  const uy = (y2 - y) / len;
  const along = Math.min(len, Math.max(0, (px - x) * ux + (py - y) * uy));
  return Math.hypot(px - x - ux * along, py - y - uy * along);
}
/**
 * THE HEAD IN A TURN, measured by this test (the plan's rule in the head of boltFront): at the joint before
 * the piece `j`, `done` of the turn made. The head turns about the inner corner of the fill, evenly, from
 * square across the piece before the joint (at that corner's own place along it) to square across the piece
 * after. Its line runs from the corner out across the two pieces: how far, this test finds by walking in
 * along the ray from outside until a place lies in one of the two pieces' fills.
 */
function turnOf(line: Bent, j: number, done: number, under = UNDER): { told: number; x: number; y: number; way: number; across: number; fx: number; fy: number } {
  const big = line.r + under;
  const [ax, ay, jx, jy] = line.ends[j - 1]!;
  const [, , bx, by] = line.ends[j]!;
  const wa = Math.atan2(jy - ay, jx - ax);
  let bend = Math.atan2(by - jy, bx - jx) - wa;
  while (bend > Math.PI) bend -= Math.PI * 2;
  while (bend <= -Math.PI) bend += Math.PI * 2;
  const half = Math.abs(bend) / 2;
  const side = bend >= 0 ? 1 : -1;
  const mid = wa + bend / 2;
  const cx = jx - Math.sin(mid) * side * (big / Math.cos(half));
  const cy = jy + Math.cos(mid) * side * (big / Math.cos(half));
  const way = wa + bend * done;
  const dx = Math.sin(way) * side;
  const dy = -Math.cos(way) * side;
  const inside = (t: number): boolean => Math.min(offPiece(line, j - 1, cx + dx * t, cy + dy * t), offPiece(line, j, cx + dx * t, cy + dy * t)) <= big + 1e-9;
  const step = big / 4000;
  let lo = (big * 3) / Math.cos(half);
  while (lo > 0 && !inside(lo)) lo -= step;
  let hi = lo + step;
  for (let n = 0; n < 60; n++) {
    const m = (lo + hi) / 2;
    if (inside(m)) lo = m;
    else hi = m;
  }
  const lens = lensOf(line);
  const z = big * Math.tan(half);
  const h = lens.slice(0, j).reduce((a, b) => a + b, 0) - z + done * z * 2;
  return { told: (h + big) / (wholeOf(line) + big * 2), x: cx + (dx * lo) / 2, y: cy + (dy * lo) / 2, way, across: lo, fx: Math.cos(way), fy: Math.sin(way) };
}

/** The `k`th piece of the line of four places. */
const ofFour = (k: number, more: Partial<WorldItem> = {}, list: unknown = FOUR): WorldItem => piece(ENDS[k]![0], ENDS[k]![1], list, R, more);

describe('bolt-one.ts: the list a piece is read on', () => {
  it('reads a whole line: each piece is cut at each joint it has', () => {
    const card = cardOf(ofFour(0));
    expect(card.kind).toBe('lane');
    expect(card.kind === 'lane' && card.square !== true && card.r === R).toBe(true);
    expect(share(ofFour(0))).toHaveLength(1);
    expect(share(ofFour(1))).toHaveLength(2);
    expect(share(ofFour(2))).toHaveLength(1);
    // The first piece's one cut takes what lies beyond its joint at x = 2 and leaves what lies before it.
    const cut = share(ofFour(0))![0]!;
    expect(takes(cut, 2.1, 0)).toBe(true);
    expect(takes(cut, 1.9, 0)).toBe(false);
  });

  it('reads a list of three places, the shortest line (l.87)', () => {
    const three = [0, 0, 2, 0, 4, 0];
    expect(share(piece(R, 2, three))).toHaveLength(1);
    expect(share(piece(2, 4 - R, three))).toHaveLength(1);
  });

  it('reads no list of two places, though the card lies on its one piece (l.87)', () => {
    expect(share(piece(R, 2 - R, [0, 0, 2, 0]))).toBeNull();
  });

  it('reads no list with a number over, three places and one number more (l.87)', () => {
    expect(share(piece(R, 2, [0, 0, 2, 0, 4, 0, 6]))).toBeNull();
    expect(share(piece(2, 4, [0, 0, 2, 0, 4, 0, 6, 0, 8]))).toBeNull();
  });

  it('reads nothing that is no list (l.87)', () => {
    expect(share(piece(R, 2, undefined))).toBeNull();
    expect(share(piece(R, 2, 'a line'))).toBeNull();
    expect(share(piece(R, 2, { length: 8, 0: 0, 1: 0, 2: 2, 3: 0, 4: 4, 5: 0, 6: 6, 7: 0 }))).toBeNull();
  });

  it('reads no list that holds a thing that is no number, on a piece the thing does not touch (l.88)', () => {
    // The first piece reads the first two places alone; the fault lies in the last place.
    expect(share(ofFour(0, {}, [0, 0, 2, 0, 4, 0, '6', 0]))).toBeNull();
    expect(share(ofFour(0, {}, [0, 0, 2, 0, 4, 0, Number.NaN, 0]))).toBeNull();
    expect(share(ofFour(0, {}, [0, 0, 2, 0, 4, 0, Number.POSITIVE_INFINITY, 0]))).toBeNull();
    expect(share(ofFour(0, {}, [0, 0, 2, 0, 4, 0, 6, null]))).toBeNull();
  });

  it('reads no line on a card of no breadth, of a breadth below none, or of one without end (l.91)', () => {
    // With no breadth the outer pieces' middle lines run to the list's ends: the card lies on such a piece.
    const none = piece(0, 2, FOUR, 0);
    expect(share(none, { ...cardOf(ofFour(0)), x: 0, r: 0 } as Card)).toBeNull();
    const middle = cardOf(ofFour(1));
    expect(share(ofFour(1), middle)).toHaveLength(2);
    expect(share(ofFour(1), { ...middle, r: -R } as Card)).toBeNull();
    expect(share(ofFour(1), { ...middle, r: Number.POSITIVE_INFINITY } as Card)).toBeNull();
    expect(share(ofFour(1), { ...middle, r: Number.NaN } as Card)).toBeNull();
  });

  it('holds an outer piece no longer than the half breadth as no piece: the middle one is cut at no joint (l.107, l.137)', () => {
    // Four places one L apart and a half breadth of one L: the first and the last piece have no length left.
    const short = [0, 0, 1, 0, 2, 0, 3, 0];
    expect(share(piece(1, 2, short, 1))).toEqual([]);
    // And it has no front: a line with a piece of no length is no line to the head (l.298).
    const none = piece(1, 2, short, 1, { boltTold: 0.5 } as Partial<WorldItem>);
    expect(boltFront(none, cardOf(none), GROWN, UNDER)).toBeNull();
    // The same list at a lesser breadth is a line of three pieces, and the middle one is cut at both joints.
    expect(share(piece(1, 2, short, R))).toHaveLength(2);
  });

  it('parts an even line on a circle at every joint, and one whose last bend is another at none (l.145, l.148)', () => {
    expect(cutsOf(shortLine([SHORT.bend, SHORT.bend, SHORT.bend]))).toEqual([1, 2, 2, 1]);
    // The last bend less: its sine and its cosine both differ.
    expect(cutsOf(shortLine([SHORT.bend, SHORT.bend, 0.2]))).toEqual([0, 0, 0, 0]);
    // The last bend the other way: its sine alone differs.
    expect(cutsOf(shortLine([SHORT.bend, SHORT.bend, -SHORT.bend]))).toEqual([0, 0, 0, 0]);
    // The last bend a half turn less the bend: its cosine alone differs.
    expect(cutsOf(shortLine([SHORT.bend, SHORT.bend, Math.PI - SHORT.bend]))).toEqual([0, 0, 0, 0]);
    // The middle bend another, the last as the first: the last alone would not tell.
    expect(cutsOf(shortLine([SHORT.bend, 0.2, SHORT.bend]))).toEqual([0, 0, 0, 0]);
  });

  it('parts an uneven line at a joint by half the sum of the two ways times the shorter piece (l.169, l.170)', () => {
    // The paint's half breadth is 0.75 L (R and GROWN). Three pieces of 0.8 L in one straight line that
    // lies along neither axis: each joint is parted, the sum of two like ways being twice the way.
    expect(cutsOf(bent([0.8, 0.8, 0.8], [0, 0], R, 1))).toEqual([1, 2, 1]);
    // Long pieces and a sharp bend, more than a third of a turn: half the sum is 0.45, and 4 L times it reaches.
    expect(cutsOf(bent([4, 4, 4], [2.2, -2.2], R))).toEqual([1, 2, 1]);
    // The shorter of the two pieces is the measure: 0.5 L beside 2 L is parted at no joint.
    expect(cutsOf(bent([0.5, 2, 0.5], [0, 0], R))).toEqual([0, 0, 0]);
    // A piece as long as the paint's half breadth exactly is long enough: places a float holds exactly.
    const exact = [0, 0, 1, 0, 1.75, 0, 2.5, 0, 3.5, 0];
    const ends = [[R, 1], [1, 1.75], [1.75, 2.5], [2.5, 3.5 - R]] as const;
    expect(ends.map(([x, x2]) => share(piece(x, x2, exact))?.length ?? null)).toEqual([1, 2, 2, 1]);
  });

  it('lays the head line in a turn from the fill\'s inner corner out across the two pieces of the bend (l.236 to l.262)', () => {
    // The fill beyond the card by UNDER, and by nothing: then the line across is shorter than one L (l.245, l.355).
    for (const [b, under] of [[1.05, UNDER], [-1.05, UNDER], [0.35, UNDER], [-0.35, UNDER], [1.75, UNDER], [-1.75, UNDER], [1.05, 0], [-0.35, 0], [-1.75, 0]] as const) {
      const line = bent([3, 3, 3, 3], [b, -b, b], R);
      for (const j of [1, 2, 3]) {
        for (const done of [0.02, 0.1, 0.3, 0.45, 0.55, 0.7, 0.9, 0.98]) {
          const own = turnOf(line, j, done, under);
          const say = `bend ${b}, fill ${under} beyond, joint ${j}, ${done} of the turn`;
          if (under === 0) expect(own.across, say).toBeLessThan(1);
          // The two pieces of the bend say the one line.
          for (const k of [j - 1, j]) {
            const f = frontOf(line, k, own.told, {}, under);
            expect(f, say).not.toBeNull();
            expect(f!.told, say).toBeCloseTo(own.told, 12);
            expect(f!.line, say).not.toBeNull();
            expect(f!.line!.across, say).toBeCloseTo(own.across, 6);
            expect(f!.line!.x, say).toBeCloseTo(own.x, 6);
            expect(f!.line!.y, say).toBeCloseTo(own.y, 6);
            expect(Math.cos(f!.line!.turn), say).toBeCloseTo(own.fx, 9);
            expect(Math.sin(f!.line!.turn), say).toBeCloseTo(own.fy, 9);
            // The earlier piece owns the first half of the turn, the later one the second: there the piece
            // lays its whole fill less what lies ahead of the head.
            const mine = k === j - 1 ? done < 0.5 : done > 0.5;
            expect(f!.fill, say).toBe(mine ? 'turn' : k === j - 1 ? 'full' : 'none');
            expect(f!.at, say).toBe(0);
            if (mine) {
              expect(takes(f!.ahead!, own.x + own.fx * 0.05, own.y + own.fy * 0.05), say).toBe(true);
              expect(takes(f!.ahead!, own.x - own.fx * 0.05, own.y - own.fy * 0.05), say).toBe(false);
            } else expect(f!.ahead, say).toBeNull();
          }
          // Every other piece: its whole fill behind the bend, none beyond it, and no line.
          for (let k = 0; k < line.ends.length; k++) {
            if (k === j - 1 || k === j) continue;
            expect(frontOf(line, k, own.told, {}, under), say).toEqual({ told: frontOf(line, k, own.told, {}, under)!.told, fill: k < j ? 'full' : 'none', at: 0, ahead: null, line: null });
          }
        }
      }
    }
  });

  it('parts an even line by its circle only while the paint lies within half the chord over the tangent of half the bend (l.153)', () => {
    // Three pieces whose places lie 2 L apart, each bent a twelfth of a turn: the circle inside the line
    // has a radius of 1 over tan(15 degrees), 3.73 L. No piece is long enough for the rule of an uneven
    // line at these breadths (2 L times cos(15 degrees) is 1.93 L).
    const arc = bent([2 - R, 2, 2 - R], [Math.PI / 6, Math.PI / 6], R);
    expect(cutsOf(arc, 3 - R)).toEqual([1, 2, 1]);
    expect(cutsOf(arc, 3.6)).toEqual([0, 0, 0]);
  });

  it('asks of an even line that BOTH its outer pieces reach past the inner corner, the first and the last (l.165, l.167)', () => {
    // Places 0.4 L apart and a half breadth of 0.25 L: an outer piece is 0.15 L long. The last place lies
    // half a millionth further, within what the file holds as even. The paint's half breadth times the
    // tangent of half the bend lies between the two outer lengths: the shorter one does not reach.
    const tan = Math.tan(Math.PI / 12);
    const uneven = bent([0.15, 0.4, 0.15 + 5e-7], [Math.PI / 6, Math.PI / 6], R);
    expect(cutsOf(uneven, (0.15 + 2.5e-7) / tan - R)).toEqual([0, 0, 0]);
    // The same paint on the line whose outer pieces are both the longer: parted at every joint.
    expect(cutsOf(bent([0.15 + 5e-7, 0.4, 0.15 + 5e-7], [Math.PI / 6, Math.PI / 6], R), (0.15 + 2.5e-7) / tan - R)).toEqual([1, 2, 1]);
  });

  it('reads no front on a line that cannot be parted at a joint, by the paint as it is grown (l.307)', () => {
    // Three pieces of 1 L at right angles: half the sum of two ways times 1 L is 0.707 L, and the paint's
    // half breadth is 0.75 L. The fill lies no further than the card, so the turns have room.
    const tight = bent([1, 1, 1], [Math.PI / 2, -Math.PI / 2], R);
    for (const k of [0, 1, 2]) expect(frontOf(tight, k, 0.5, {}, 0)).toBeNull();
    // The paint grown by nothing: parted, and a front at every piece.
    for (const k of [0, 1, 2]) expect(frontOf(tight, k, 0.5, {}, 0, 0)).not.toBeNull();
  });

  it('reads a front where the paint is grown by nothing, and none where the fill has no breadth (l.291, l.295)', () => {
    const line = bent([2 - R, 2, 2 - R], [0, 0], R);
    expect(frontOf(line, 1, 0.5, {}, UNDER, 0)).not.toBeNull();
    expect(frontOf(line, 1, 0.5, {}, UNDER, -0.01)).toBeNull();
    // The fill's half breadth is the card's and what lies under: at nothing and below it, no front.
    expect(frontOf(line, 1, 0.5, {}, -R)).toBeNull();
    expect(frontOf(line, 1, 0.5, {}, -1)).toBeNull();
  });

  it('reads no front where a piece is shorter than the turns at its two ends, each end its own (l.321)', () => {
    // A first piece of 0.5 L before a right angle, the fill's half breadth 0.75 L: the turn there takes
    // 0.75 L of each of its two pieces. The paint is grown by nothing, so the joint itself is parted.
    expect(frontOf(bent([0.5, 4, 4], [Math.PI / 2, 0.3], R), 1, 0.5, {}, 0.5, 0)).toBeNull();
    // A first piece of 1 L has the room.
    expect(frontOf(bent([1, 4, 4], [Math.PI / 2, 0.3], R), 1, 0.5, {}, 0.5, 0)).not.toBeNull();
  });

  it('holds the share told between none and whole (l.324, l.327)', () => {
    const line = bent([2 - R, 2, 2 - R], [0, 0], R);
    const big = R + UNDER;
    // None told, and less: the head stands at the very start of the first round end, a line of no length.
    for (const told of [0, -0.5]) {
      expect(frontOf(line, 0, told)).toEqual({ told: 0, fill: 'head', at: -big, ahead: null, line: null });
      expect(frontOf(line, 2, told)).toEqual({ told: 0, fill: 'none', at: 0, ahead: null, line: null });
    }
    // Whole, and more: every piece its whole fill and no line.
    for (const told of [1, 2]) for (const k of [0, 1, 2]) expect(frontOf(line, k, told)).toEqual({ told: 1, fill: 'full', at: 0, ahead: null, line: null });
  });

  it('lays the head line square across a straight piece: the fill\'s breadth on it, the round end\'s chord beyond it (l.336, l.337)', () => {
    const line = bent([2 - R, 2, 2 - R], [0, 0], R);
    const big = R + UNDER;
    const span = wholeOf(line) + big * 2;
    // One L along the first piece: a float holds each figure.
    const mid = frontOf(line, 0, (1 + big) / span)!;
    expect(mid.fill).toBe('head');
    expect(mid.at).toBeCloseTo(1, 12);
    expect(mid.line!.across).toBe(big * 2);
    expect(mid.line!.x).toBeCloseTo(1, 12);
    expect(mid.line!.y).toBe(0);
    expect(mid.line!.turn).toBe(0);
    // Half the fill's half breadth before the first piece, in its round end: the chord of the round there.
    const before = frontOf(line, 0, (big / 2) / span)!;
    expect(before.fill).toBe('head');
    expect(before.at).toBeCloseTo(-big / 2, 12);
    expect(before.line!.across).toBeCloseTo(big * Math.sqrt(3), 9);
    // As far beyond the last piece, in its round end.
    const after = frontOf(line, 2, (wholeOf(line) + big / 2 + big) / span)!;
    expect(after.fill).toBe('head');
    expect(after.at).toBeCloseTo(2 - R + big / 2, 9);
    expect(after.line!.across).toBeCloseTo(big * Math.sqrt(3), 9);
  });

  it('hands the head line to the piece it is on and to the pieces beside that one, and to no other (l.338, l.339)', () => {
    const line = bent([2 - R, 2, 2 - R], [0, 0], R);
    const big = R + UNDER;
    const span = wholeOf(line) + big * 2;
    // The head one L along the last piece.
    const far = (2 - R + 2 + 1 + big) / span;
    expect(frontOf(line, 0, far)).toEqual({ told: far, fill: 'full', at: 0, ahead: null, line: null });
    expect(frontOf(line, 1, far)!.fill).toBe('full');
    expect(frontOf(line, 1, far)!.at).toBe(0);
    expect(frontOf(line, 1, far)!.line!.across).toBe(big * 2);
    expect(frontOf(line, 2, far)!.fill).toBe('head');
    // The head one L along the first piece.
    const near = (1 + big) / span;
    expect(frontOf(line, 2, near)).toEqual({ told: near, fill: 'none', at: 0, ahead: null, line: null });
    expect(frontOf(line, 1, near)!.fill).toBe('none');
    expect(frontOf(line, 1, near)!.at).toBe(0);
    expect(frontOf(line, 1, near)!.line!.across).toBe(big * 2);
  });

  it('finds where a ray square to a piece leaves it by the piece\'s side (l.257)', () => {
    // The first piece lies along x and the line turns clockwise by more than a quarter turn. At the very
    // start of the turn the head's line is square to that piece, and it leaves the fill through the
    // piece's far side: its round ends and the piece after the joint are not met by it at all.
    const line = bent([3, 3, 3], [-1.75, 1.75], R);
    const own = turnOf(line, 1, 1e-9);
    const f = frontOf(line, 0, own.told)!;
    expect(f.line).not.toBeNull();
    expect(f.line!.across).toBeCloseTo((R + UNDER) * 2, 6);
  });

  it('reads the paint grown by nothing, and by no number below it (l.188)', () => {
    const it0 = ofFour(1);
    expect(boltShare(it0, cardOf(it0), 0)).toHaveLength(2);
    expect(boltShare(it0, cardOf(it0), -0.01)).toBeNull();
    expect(boltShare(it0, cardOf(it0), Number.NaN)).toBeNull();
  });

  it('finds a piece whose end lies off its place by the nearness of one end exactly, and none beyond it (l.112)', () => {
    // The middle piece of this line begins at the origin, so the distances are the numbers themselves.
    const list = [-2, 0, 0, 0, 2, 0, 4, 0];
    const on = piece(0, 2, list);
    expect(share(on)).toHaveLength(2);
    expect(share(piece(0, 2, list, R, { x: BOLT_ONE.meetL, y: BOLT_ONE.meetL }))).toHaveLength(2);
    expect(share(piece(0, 2, list, R, { x: -BOLT_ONE.meetL, y: -BOLT_ONE.meetL }))).toHaveLength(2);
    expect(share(piece(0, 2, list, R, { x: BOLT_ONE.meetL * 2 }))).toBeNull();
    expect(share(piece(0, 2, list, R, { y: -BOLT_ONE.meetL * 2 }))).toBeNull();
  });

  it('reads the count of pieces over up to the list\'s pieces: at that count no piece is on the line (l.117)', () => {
    for (const k of [0, 1, 2]) expect(share(ofFour(k, { boltOver: 3 }))).toBeNull();
    // One more than the pieces is no word: none is over.
    expect(share(ofFour(2, { boltOver: 4 }))).toHaveLength(1);
    // Two over: the last piece is the line's first and is cut at no joint.
    expect(share(ofFour(2, { boltOver: 2 }))).toEqual([]);
    expect(share(ofFour(1, { boltOver: 2 }))).toBeNull();
  });

  it('reads the piece the ground\'s line begins at up to the list\'s pieces (l.119)', () => {
    for (const k of [0, 1, 2]) expect(share(ofFour(k, { boltGround: 3 }))).toBeNull();
    expect(share(ofFour(2, { boltGround: 4 }))).toHaveLength(1);
    expect(share(ofFour(2, { boltGround: 2 }))).toEqual([]);
    // Below the count over it is no word: the line begins at the count over.
    expect(share(ofFour(1, { boltOver: 1, boltGround: 0 }))).toHaveLength(1);
    expect(share(ofFour(0, { boltOver: 1, boltGround: 0 }))).toBeNull();
  });
});
