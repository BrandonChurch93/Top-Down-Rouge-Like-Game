// THE BOLT OF SEVERAL PIECES AS ONE LINE (the lead's rulings of Dec 6, 2026, 12:29 PM MT, point 3, and
// 1:00 PM MT, point 5; src/sim/contract/types.ts, Hazard.pieceOf: "It is for the picture alone: the scene
// and the painters may draw the pieces as one thing"; the scene builder's field, his words of Dec 6, 2026,
// 1:37 PM MT: every piece of a bent bolt in its tell carries `boltPath`, x then y in L, the mouth, each
// joint once, the far tip, the same list on every piece; numbers.ts, BOLT_ONE). ONE CHILD THAT CAN BE LEFT
// OUT: paint.ts asks it of a round-ended lane's tell that is asked to wear it (by name, or by the lever),
// and where it answers null the piece is painted whole, as before.
//
// A painter is asked one item at a time and "keeps no memory between askings and reads nothing but its
// item and its sink" (src/contracts/world.ts, WorldPainter). So a piece lays ITS SHARE of the one line: it
// finds its own place in the list by its two ends and is cut straight at each joint on the line through the
// joint that halves the bend (hole.ts, lessOf: what cuts a mark's paint cuts every part of it, and lays no
// line along the cut). Two pieces of one breadth are each other's picture in that line, so together their
// shares are the two capsules as one shape: the wash lies once, the outline runs round the outer side of
// the bend and meets in a corner on the inner side, and the front of each ends on the cut.
// WHERE THE CUT IS TRUE: where each of the two pieces is long enough that the other holds all the cut takes
// (its length times the cosine of half the bend is no less than the painted half breadth). A sharper bend,
// or a shorter piece, is left uncut on both sides: both pieces read the same list and say the same.
// It reads no clock and keeps nothing. It never throws.
import type { WorldItem } from '../../contracts/world';
import { lessOf, type Cutter } from './hole';
import { BOLT_ONE } from './numbers';
import type { Card } from './shapes';

/** The places of a list, x then y: how many numbers a place is. */
const PLACE = 2;

/**
 * What cuts a piece's paint down to its share of its line: one cut for each of its two joints the line can
 * be parted at, none where it has none. Null where the item is no piece of a line this file can read: a
 * card that is no round-ended lane, a list that is no list of three places or more, each a number, or a
 * piece whose two ends are not two neighbours of its list.
 * `grown`: how far the mark is painted beyond its card, in L.
 */
export function boltShare(it: WorldItem, card: Card, grown: number): Cutter[] | null {
  if (card.kind !== 'lane' || card.square) return null;
  const list: unknown = (it as { boltPath?: unknown }).boltPath;
  if (!Array.isArray(list) || list.length < PLACE * 3 || list.length % PLACE !== 0) return null;
  for (const v of list as unknown[]) if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  const path = list as readonly number[];
  const r = card.r;
  if (!(r > 0) || !Number.isFinite(r) || !(grown >= 0)) return null;
  const pieces = path.length / PLACE - 1;
  // A piece of the list: its way and the length of its middle line. The list's two outer places lie half
  // the breadth beyond the outer pieces' middle lines (the scene's: the mouth and the tip).
  const piece = (k: number): { ux: number; uy: number; len: number; ax: number; ay: number; bx: number; by: number } | null => {
    const ax = path[k * PLACE]!;
    const ay = path[k * PLACE + 1]!;
    const bx = path[(k + 1) * PLACE]!;
    const by = path[(k + 1) * PLACE + 1]!;
    const full = Math.hypot(bx - ax, by - ay);
    if (!(full > 0)) return null;
    const ux = (bx - ax) / full;
    const uy = (by - ay) / full;
    const from = k === 0 ? r : 0;
    const to = k === pieces - 1 ? r : 0;
    const len = full - from - to;
    if (!(len > 0)) return null;
    return { ux, uy, len, ax: ax + ux * from, ay: ay + uy * from, bx: bx - ux * to, by: by - uy * to };
  };
  const near = (a: number, b: number): boolean => Math.abs(a - b) <= BOLT_ONE.meetL;
  let own = -1;
  let me: ReturnType<typeof piece> = null;
  for (let k = 0; k < pieces && own < 0; k++) {
    const p = piece(k);
    if (p && near(p.ax, card.x) && near(p.ay, card.y) && near(p.bx, card.x2) && near(p.by, card.y2)) {
      own = k;
      me = p;
    }
  }
  if (own < 0 || !me) return null;
  const cuts: Cutter[] = [];
  const painted = r + grown;
  // Whether the line can be parted at the joint of two pieces: by half the length of the sum of their two ways.
  const parts = (a: { len: number }, b: { len: number }, m: number): boolean => m > 0 && (Math.min(a.len, b.len) * m) / 2 >= painted;
  if (own > 0) {
    const before = piece(own - 1);
    if (before) {
      const mx = before.ux + me.ux;
      const my = before.uy + me.uy;
      // What lies behind the joint is the neighbour's.
      if (parts(before, me, Math.hypot(mx, my))) cuts.push(lessOf([[mx, my, mx * me.ax + my * me.ay]]));
    }
  }
  if (own < pieces - 1) {
    const after = piece(own + 1);
    if (after) {
      const mx = me.ux + after.ux;
      const my = me.uy + after.uy;
      // What lies beyond the joint is the neighbour's.
      if (parts(me, after, Math.hypot(mx, my))) cuts.push(lessOf([[-mx, -my, -(mx * me.bx + my * me.by)]]));
    }
  }
  return cuts;
}
