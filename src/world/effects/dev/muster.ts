// THE PALE BAND OF THE MUSTER LINE: A SHEET'S TRIALS, NOTHING OF THEM IN THE GAME.
//
// The scene builder's row of Dec 6, 2026, 3:24 PM MT and its answer of 4:15 PM MT: on every tick a side of the
// row of card W4 is live the scene will list ONE item a side, kind `burst`, look 'muster.band', form 'live':
//   x, y    the capsule's FIRST middle as the rules hold it, the end at the gap;
//   x2, y2  its SECOND middle, the end at the wall;
//   size    the capsule's radius: half the row's depth on that tick;
//   angle   the march's way, in radians;
//   t       the share of the march run;
// listed after every danger mark of the ground and before every body.
//
// THE PLAN (game-plan/ENEMIES-bosses.md l.524): "the row of six spectral guards in the land's guard looks (pale
// and see-through, no rim) marches broadside across the whole ring ... The row hurts (Hit) along its whole
// length, between the guards as well as on them; the gap does not. The guards stand evenly spaced outside the
// gap and the pale wash joins them into one unbroken band; where the round wall cuts the row short, those
// beyond the wall do not show. Behind the row the mark clears as the row passes."
//
// WHAT IS LAID: the capsule's own ground and no more of it, but for the end at the gap, which is SQUARE: the
// two corners between the capsule's round first end and the aisle's edge are filled, so that the aisle's
// edge is one straight line (the aisle is "one clear aisle 2.1 L wide", l.522). The far end stays the
// capsule's round one. In the rules the stand-in capsule's far tip lies ON the wall on the row's middle
// line, at both ends (src/sim/boss/warlord.ts, rowOf; the lead's ruling of Dec 8, 2026, 6:12 AM MT, built in
// de73a091: no longer drawn in to touch the wall from inside), and the game's band is cut at the round wall
// by the scene (its builder's e46f260c); a trial of this sheet cuts nothing. The page's own row (dev.ts,
// musterHere, by dev/muster-row.ts) is laid as the rules lay it since that ruling: its far tip ON the wall.
// No rim.
// Every look is laid in thin layers of one strength so that no step of it is a ruled line.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { paintNumbers } from '../../marks/numbers';
import { widths } from '../../marks/paint';
import { REACH } from '../reach';

export type MusterLook = 'A' | 'B' | 'C';

/** The trials' own numbers: picks of the sheet, each one setting. */
export const MUSTER_TRIAL = {
  /** A and B: the pale of the effects' other held light (reach.ts, REACH.colour: pale steel, no red in it). C: the palette's bright colour, read from the marks' numbers. */
  pale: REACH.colour,
  /** The wash's strength where every layer lies. */
  alpha: { A: 0.4, B: 0.5, C: 0.5 } as Record<MusterLook, number>,
  layers: 20,
  /** A: each of the two long edges comes up over this share of the half depth. */
  softA: 0.35,
  /** B and C: the front comes up over this share of the half depth (a front that is found) ... */
  softFront: 0.12,
  /** ... and the back over this share of the WHOLE depth (strong at the front, nothing at the back: which way it marches). */
  softBack: 0.8,
} as const;

function each(whole: number, n: number): number {
  const a = whole < 0 ? 0 : whole > 1 ? 1 : whole;
  return 1 - Math.pow(1 - a, 1 / n);
}

/**
 * One trial of the band over the scene's item. A layer is a box across the march; along the march it lies
 * from `lo` to `hi` (-1 the band's back, 1 its front).
 *
 * `grown` false: the capsule's own ground (the end at the gap square: from the aisle's edge), each layer as
 * far as its deeper long edge meets the capsule's round far end.
 * `grown` true: that ground GROWN, as the marks' painter grows every danger mark by `mark_paint_outset_L`
 * ("how far the card's shape is grown", src/world/marks/numbers.ts), where the side's own mark runs straight:
 *   - its FRONT by the whole outset: where the mark's own front would lie;
 *   - its END AT THE GAP by the outset less the mark's dark edge and its pale edge (the marks' own `widths`,
 *     src/world/marks/paint.ts: the two edges lie inside the grown shape): it meets the inside of the mark's
 *     edge beside the aisle and covers no line of it;
 *   - its BACK not at all: the capsule's own back. The mark's corner at the gap is round from there back, and
 *     a square end grown into it would stand over the mark's two edges and past them; every look is at its
 *     weakest there.
 * So the end at the gap is square over the band's whole depth, however thin the row is on a tick.
 */
export function musterBandTrial(look: MusterLook, grown = false): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const r = item.size;
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const long = Math.hypot(dx, dy);
    if (!(r > 0)) return;
    const numbers = paintNumbers(sink.highlightAttacks, sink.markPalette);
    const w = widths(numbers, sink.pointL, true, sink.pixelL);
    // how far the front is grown, and how far the back and the end at the gap are (less the mark's two edges)
    const q = grown ? numbers.outsetL : 0;
    const qe = grown ? Math.max(0, numbers.outsetL - w.dark - w.pale) : 0;
    const back = -r, front = r + q;
    // across the march, outward from the aisle: from the first middle to the second. Where the rules have cut the capsule to a disc (a side
    // too short for the row: its two middles are one place) the item's two places say no way out: it is the march's way turned a quarter,
    // (-sin, cos) of `angle`, times the item's `value` (1 or -1). ASKED of the scene's builder; with no value a disc's band is drawn as of 1.
    const mx = Math.cos(item.angle), my = Math.sin(item.angle);
    const side = item.value < 0 ? -1 : 1;
    const ux = long > 0 ? dx / long : -my * side, uy = long > 0 ? dy / long : mx * side;
    const colour = look === 'C' ? numbers.palette.bright : MUSTER_TRIAL.pale;
    const n = MUSTER_TRIAL.layers;
    const a = each(MUSTER_TRIAL.alpha[look], n);
    const rot = Math.atan2(uy, ux);
    const at = (f: number): number => back + ((f + 1) / 2) * (front - back);
    // how far past the second middle the round far end reaches at a place along the march
    const round = (y: number): number => Math.sqrt(Math.max(0, (y < 0 ? back * back : front * front) - y * y));
    for (let i = 0; i < n; i++) {
      const s = n > 1 ? i / (n - 1) : 0;
      const lo = at(look === 'A' ? -1 + MUSTER_TRIAL.softA * s : -1 + 2 * MUSTER_TRIAL.softBack * s);
      const hi = at(look === 'A' ? 1 - MUSTER_TRIAL.softA * s : 1 - MUSTER_TRIAL.softFront * s);
      if (!(hi > lo)) continue;
      // its end at the gap: the aisle's edge (the first middle less the radius), less what it is grown by there
      const near = -r - qe;
      // its end at the wall: the round far end at the layer's edge that lies farther from the middle line
      const far = long + Math.min(round(lo), round(hi));
      if (!(far > near)) continue;
      const mid = (lo + hi) / 2, along = (near + far) / 2;
      sink.add('box', item.x + ux * along + mx * mid, item.y + uy * along + my * mid, far - near, hi - lo, rot, colour, a);
    }
  };
}
