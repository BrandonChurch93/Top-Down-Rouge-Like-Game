// THE DASHES OF A PREVIEW BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `preview`): the
// sheet of the look of a mark shown as a preview (the keeper's rows O1476 and O1910; the lead's ruling of
// Dec 10, 2026, 3:24 PM MT: "Make that sheet first ... the scene builder lays the word on the item after my
// yes on it").
//
// THE PLAN (game-plan/GAME-PLAN-settings.md l.177 to l.180): "its outline alone, at the footprint it will
// have when live (the card's shape grown by `mark_paint_outset_L`), drawn in separate dashes, with no wash,
// no solid edge and no front"; "Each dash is a piece of the mark's own edge: the dark outer line and the
// pale inner line at their usual widths, in the colours of `danger_mark_palette`"; "`mark_preview_dash_L`
// is 0.30 L and `mark_preview_gap_L` is 0.20 L, measured along the outline of the live footprint"; "A dash
// is centred on every corner of the live footprint's outline: on a round corner on the middle of its arc
// ... The run from the middle of one corner dash to the middle of the next is cut into whole periods (one
// dash and one gap), as many as come nearest to 0.50 L each and at least one, and the dash and the gap of
// that run are scaled together to fill it"; "The dashes stand still."
//
// HOW: the item has no word that says a preview today (the scene's pick, src/scenes/level/model.ts,
// toldShare: the mark at the first moment of its tell), so this page's painter stands on the line of every
// mark (dev/own-mark.ts) and is told by the page which hazards are previews, by their ids. Of such a one it
// lays the mark's own two edge lines and nothing else (paint.ts, paintSpent: "its two edge lines as
// `paintDanger` lays them, and nothing inside them") through a sink that takes the gaps away (hole.ts,
// cutSink and lessOf: the cut the walls and the hole use). So a dash is a piece of the live mark's edge,
// number for number, and the gaps are cut square across it.
// WHAT IT DOES NOT DO, said on the sheet: an outline with no corner (a disk, a ring, a round-ended lane) is
// laid as the game lays it today (the two attacks of the plan have none); no hollow tick is laid (the
// painter lays no tick by the beat today); a wall cuts nothing here (the page has none).
// No file of the game reads this one. The two lengths are the data's, by their names.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import { cutSink, lessOf, allOf, type Cutter } from '../hole';
import { paintNumbers } from '../numbers';
import { cardOf, paintSpent, widths } from '../paint';
import { laneFrame, wedgeBuild, type Card } from '../shapes';
import { overOwnMark } from './own-mark';

const HALF = Math.PI / 2;
/** The page's own, no number of the game: the most of an arc that one cut takes, in radians. */
const ARC_MOST = Math.PI / 12;

type Side = [number, number, number];

/** A piece of an outline: straight from a to b, or round about c. `turn`: +1 where the inside lies toward an arc's middle, -1 where away from it. */
type Piece =
  | { kind: 'line'; ax: number; ay: number; bx: number; by: number; inx: number; iny: number; long: number; corner: false }
  | { kind: 'arc'; cx: number; cy: number; r: number; from: number; span: number; turn: 1 | -1; long: number; corner: boolean };

const line = (ax: number, ay: number, bx: number, by: number, inx: number, iny: number): Piece => ({ kind: 'line', ax, ay, bx, by, inx, iny, long: Math.hypot(bx - ax, by - ay), corner: false });
const arc = (cx: number, cy: number, r: number, from: number, span: number, turn: 1 | -1, corner: boolean): Piece => ({ kind: 'arc', cx, cy, r, from, span, turn, long: Math.abs(span) * r, corner });

/**
 * The outline of a card grown by `g`, as the painter grows it (shapes.ts: a true offset, its corners round),
 * once round; null for a shape with no corner and for one this page does not lay.
 */
export function outlineOf(card: Card, g: number): Piece[] | null {
  if (!(g > 0)) return null;
  if (card.kind === 'lane') {
    if (!card.square) return null;
    const { len, turn, reach } = laneFrame(card);
    const ux = Math.cos(turn);
    const uy = Math.sin(turn);
    const at = (a: number, b: number): [number, number] => [card.x + ux * a - uy * b, card.y + uy * a + ux * b];
    const a0 = -reach;
    const a1 = len + reach;
    const r = card.r;
    const out: Piece[] = [];
    // The far end, the left side back, the near end, the right side on; a corner between each two.
    const corners: [number, number, number][] = [[a1, r, turn], [a0, r, turn + HALF], [a0, -r, turn + HALF * 2], [a1, -r, turn + HALF * 3]];
    const sides: [[number, number], [number, number], [number, number]][] = [
      [[a1, r + g], [a0, r + g], [0, -1]],
      [[a0 - g, r], [a0 - g, -r], [1, 0]],
      [[a0, -r - g], [a1, -r - g], [0, 1]],
      [[a1 + g, -r], [a1 + g, r], [-1, 0]],
    ];
    for (let k = 0; k < 4; k++) {
      const [ca, cb, from] = corners[k]!;
      const [cx, cy] = at(ca, cb);
      out.push(arc(cx, cy, g, from, HALF, 1, true));
      const [p, q, n] = sides[k]!;
      const [ax, ay] = at(p[0], p[1]);
      const [bx, by] = at(q[0], q[1]);
      out.push(line(ax, ay, bx, by, ux * n[0] - uy * n[1], uy * n[0] + ux * n[1]));
    }
    return out;
  }
  if (card.kind === 'wedge') {
    if (card.ring || card.pad !== undefined || wedgeBuild(card, g) !== 'band') return null;
    const { x, y, r, hole, dir, half } = card;
    const lo = dir - half;
    const hi = dir + half;
    const p = (rad: number, way: number): [number, number] => [x + Math.cos(way) * rad, y + Math.sin(way) * rad];
    const out: Piece[] = [];
    // The rim from the low side to the high one; the corner; the high side inward; the corner; the hole's
    // arc back; the corner; the low side outward; the corner.
    out.push(arc(x, y, r + g, lo, hi - lo, 1, false));
    const [hx, hy] = p(r, hi);
    out.push(arc(hx, hy, g, hi, HALF, 1, true));
    const nhx = -Math.sin(hi);
    const nhy = Math.cos(hi);
    const [qx, qy] = p(hole, hi);
    out.push(line(hx + nhx * g, hy + nhy * g, qx + nhx * g, qy + nhy * g, -nhx, -nhy));
    out.push(arc(qx, qy, g, hi + HALF, HALF, 1, true));
    out.push(arc(x, y, hole - g, hi, lo - hi, -1, false));
    const [sx, sy] = p(hole, lo);
    out.push(arc(sx, sy, g, lo + HALF * 2, HALF, 1, true));
    const nlx = Math.sin(lo);
    const nly = -Math.cos(lo);
    const [tx, ty] = p(r, lo);
    out.push(line(sx + nlx * g, sy + nly * g, tx + nlx * g, ty + nly * g, -nlx, -nly));
    out.push(arc(tx, ty, g, lo - HALF, HALF, 1, true));
    return out;
  }
  return null;
}

/** The gaps of an outline as stretches along it, from its first piece's start: [from, to], `to` may pass the whole length. */
export function gapsAlong(pieces: readonly Piece[], dash: number, gap: number): { whole: number; gaps: [number, number][]; runs: { long: number; periods: number }[] } {
  let whole = 0;
  const mids: number[] = [];
  for (const q of pieces) {
    if (q.corner) mids.push(whole + q.long / 2);
    whole += q.long;
  }
  const gaps: [number, number][] = [];
  const runs: { long: number; periods: number }[] = [];
  const period = dash + gap;
  if (mids.length === 0 || !(period > 0)) return { whole, gaps, runs };
  const of = dash / period;
  for (let k = 0; k < mids.length; k++) {
    const from = mids[k]!;
    const to = k + 1 < mids.length ? mids[k + 1]! : mids[0]! + whole;
    const long = to - from;
    const n = Math.max(1, Math.round(long / period));
    const each = long / n;
    runs.push({ long, periods: n });
    for (let j = 0; j < n; j++) gaps.push([from + each * (j + of / 2), from + each * (j + 1 - of / 2)]);
  }
  return { whole, gaps, runs };
}

/** What takes the two edge lines (as broad as `wide` inward of the outline) over the stretch from `s0` to `s1` of one piece. */
function takes(q: Piece, s0: number, s1: number, wide: number, more: number, out: Side[][]): void {
  if (q.kind === 'line') {
    const dx = (q.bx - q.ax) / q.long;
    const dy = (q.by - q.ay) / q.long;
    const along = dx * q.ax + dy * q.ay;
    const across = q.inx * q.ax + q.iny * q.ay;
    out.push([[dx, dy, along + s1], [-dx, -dy, -(along + s0)], [q.inx, q.iny, across + wide + more], [-q.inx, -q.iny, -across + more]]);
    return;
  }
  const sign = q.span >= 0 ? 1 : -1;
  const b0 = q.from + (sign * s0) / q.r;
  const b1 = q.from + (sign * s1) / q.r;
  const lo = Math.min(b0, b1);
  const hi = Math.max(b0, b1);
  const n = Math.max(1, Math.ceil((hi - lo) / ARC_MOST));
  const rIn = q.turn === 1 ? q.r - wide - more : q.r - more;
  const rOut = q.turn === 1 ? q.r + more : q.r + wide + more;
  for (let k = 0; k < n; k++) {
    const u0 = lo + ((hi - lo) * k) / n;
    const u1 = lo + ((hi - lo) * (k + 1)) / n;
    const mid = (u0 + u1) / 2;
    const mx = Math.cos(mid);
    const my = Math.sin(mid);
    const c0 = Math.cos(u0);
    const s0y = Math.sin(u0);
    const c1 = Math.cos(u1);
    const s1y = Math.sin(u1);
    const sides: Side[] = [
      [s0y, -c0, s0y * q.cx - c0 * q.cy],
      [-s1y, c1, -s1y * q.cx + c1 * q.cy],
      [mx, my, mx * q.cx + my * q.cy + rOut],
    ];
    if (rIn > 0) sides.push([-mx, -my, -(mx * q.cx + my * q.cy) - rIn * Math.cos((u1 - u0) / 2)]);
    out.push(sides);
  }
}

/** The cutters of the gaps of a card's outline: null where the outline has no corner or is not laid here. */
export function gapCutters(card: Card, g: number, wide: number, dash: number, gap: number): { cutters: Cutter[]; whole: number; gaps: number; runs: { long: number; periods: number }[] } | null {
  const pieces = outlineOf(card, g);
  if (pieces === null) return null;
  const { whole, gaps, runs } = gapsAlong(pieces, dash, gap);
  const more = wide / 2;
  const sides: Side[][] = [];
  for (const [from, to] of gaps) {
    // A gap may pass the outline's end: it goes on from its start.
    for (const [g0, g1] of to > whole ? (from >= whole ? [[from - whole, to - whole]] : [[from, whole], [0, to - whole]]) : [[from, to]]) {
      let s = 0;
      for (const q of pieces) {
        const a = Math.max(g0!, s);
        const b = Math.min(g1!, s + q.long);
        if (b > a) takes(q, a - s, b - s, wide, more, sides);
        s += q.long;
      }
    }
  }
  return { cutters: sides.map((s) => lessOf(s)), whole, gaps: gaps.length, runs };
}

let ids: ReadonlySet<number> | null = null;
let built: WorldPainter | null = null;
let handed = 0;
let last: { whole: number; gaps: number; runs: { long: number; periods: number }[] }[] = [];

const over: WorldPainter = (it: WorldItem, sink: WorldSink) => {
  if (built === null) return;
  if (ids === null || it.kind !== 'hazard' || !ids.has(it.id)) {
    built(it, sink);
    return;
  }
  const card = cardOf(it);
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const w = widths(n, sink.pointL, true, sink.pixelL);
  const cut = gapCutters(card, n.outsetL, w.dark + w.pale, settingNumber('mark_preview_dash_L'), settingNumber('mark_preview_gap_L'));
  if (cut === null) {
    built(it, sink);
    return;
  }
  handed++;
  const dashed = cut.cutters.length > 0 ? cutSink(sink, allOf(cut.cutters), w.pale / 4) : sink;
  // The item the scene lists a second time for the mark's pale line over the bodies: the game's own painter
  // of it, through the same cut. The mark itself: its two edge lines alone.
  if (it.line) built(it, dashed);
  else {
    last.push({ whole: cut.whole, gaps: cut.gaps, runs: cut.runs });
    paintSpent(card, dashed);
  }
};

/**
 * From now on lay the hazards of these ids as the plan's dashes (null: the game as built, a preview as the
 * mark at the first moment of its tell). To be called once the door was, and after the page's other views
 * of a mark: the last put stands.
 */
export function previewOver(of: ReadonlySet<number> | null): void {
  ids = of;
  last = [];
  if (of === null) return;
  const own = overOwnMark(over);
  if (own !== null) built = own;
}

/** How many marks the page laid as dashes since it began. */
export const previewsHanded = (): number => handed;

/** Of each mark laid as dashes since the last put: its outline's length in L, its gaps, and its runs from corner to corner. */
export const previewRuns = (): { whole: number; gaps: number; runs: { long: number; periods: number }[] }[] => last.map((r) => ({ ...r, runs: r.runs.map((x) => ({ ...x })) }));
