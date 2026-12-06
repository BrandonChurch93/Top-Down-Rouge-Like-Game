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
// capsule's round one, which touches the wall from inside (src/sim/boss/warlord.ts, rowOf). No rim.
// Every look is laid in thin layers of one strength so that no step of it is a ruled line.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { paintNumbers } from '../../marks/numbers';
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
 * from `lo` to `hi` of the half depth (-1 the row's back, 1 its front).
 *
 * `grown` false: the capsule's own ground (the end at the gap square: from the aisle's edge), each layer as
 * far as its deeper long edge meets the capsule's round far end.
 * `grown` true: that ground GROWN by `mark_paint_outset_L` (read from the marks' numbers), as the marks'
 * painter grows every danger mark ("how far the card's shape is grown", src/world/marks/numbers.ts): the
 * band's back and its end at the gap then lie on the drawn edges of the side's own mark, and its front is
 * where the knight's body is first struck. The square end's BACK corner is rounded by the same outset, as
 * the mark's own corner there is, so that no corner of the band stands outside the mark; its front corner
 * is square, the mark's edge beside the aisle running straight on before the row.
 */
export function musterBandTrial(look: MusterLook, grown = false): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const r = item.size;
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const long = Math.hypot(dx, dy);
    if (!(r > 0)) return;
    const numbers = paintNumbers(sink.highlightAttacks, sink.markPalette);
    const q = grown ? numbers.outsetL : 0;
    const R = r + q;
    // across the march, outward from the aisle; where the capsule is a disc (no length) the way across is the march's turned a quarter
    const mx = Math.cos(item.angle), my = Math.sin(item.angle);
    const ux = long > 0 ? dx / long : -my, uy = long > 0 ? dy / long : mx;
    const colour = look === 'C' ? numbers.palette.bright : MUSTER_TRIAL.pale;
    const n = MUSTER_TRIAL.layers;
    const a = each(MUSTER_TRIAL.alpha[look], n);
    const rot = Math.atan2(uy, ux);
    for (let i = 0; i < n; i++) {
      const s = n > 1 ? i / (n - 1) : 0;
      const lo = look === 'A' ? -1 + MUSTER_TRIAL.softA * s : -1 + 2 * MUSTER_TRIAL.softBack * s;
      const hi = look === 'A' ? 1 - MUSTER_TRIAL.softA * s : 1 - MUSTER_TRIAL.softFront * s;
      if (!(hi > lo)) continue;
      // the layer's deeper long edge, in L from the row's middle line
      const deep = Math.max(Math.abs(lo), Math.abs(hi)) * R;
      // its end at the gap: the aisle's edge (the first middle less the radius), less the outset; where the layer's back edge lies in the rounded back corner, as far in as the corner's round
      const over = Math.max(0, -lo * R - r);
      const near = -r - q + (q > 0 ? q - Math.sqrt(Math.max(0, q * q - over * over)) : 0);
      // its end at the wall: the (grown) capsule's round far end at the deeper edge
      const far = long + Math.sqrt(Math.max(0, R * R - deep * deep));
      if (!(far > near)) continue;
      const mid = ((lo + hi) / 2) * R, at = (near + far) / 2;
      sink.add('box', item.x + ux * at + mx * mid, item.y + uy * at + my * mid, far - near, ((hi - lo) / 2) * R * 2, rot, colour, a);
    }
  };
}
