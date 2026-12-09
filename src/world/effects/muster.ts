// THE PALE BAND OF THE MUSTER LINE (card W4, game-plan/ENEMIES-bosses.md l.519 to l.528).
//
// THE PLAN (l.524): "the row of six spectral guards in the land's guard looks (pale and see-through, no rim)
// marches broadside across the whole ring ... The row hurts (Hit) along its whole length, between the guards
// as well as on them; the gap does not. The guards stand evenly spaced outside the gap and the pale wash
// joins them into one unbroken band; where the round wall cuts the row short, those beyond the wall do not
// show. Behind the row the mark clears as the row passes."
//
// THE ITEM (the scene builder's row of Dec 6, 2026, 3:24 PM MT and its answer of 4:15 PM MT): on every tick a
// side of the row is live the scene lists ONE item a side, kind `burst`, look 'muster.band', form 'live':
//   x, y    the capsule's FIRST middle as the rules hold it (src/sim/boss/warlord.ts, rowOf): the end at the gap;
//   x2, y2  its SECOND middle: the end at the wall;
//   size    the capsule's radius: half the row's depth on that tick;
//   angle   the march's way, in radians;
//   t       the share of the march run (not read here: the band is the tick's shape as it stands);
//   value   1 or -1 (ASKED of the scene's builder, Dec 6, 2026, 4:50 PM MT): which way out from the gap, where
//           the rules have cut a side's capsule to a disc and its two middles say no way; none is read as 1;
// listed after every danger mark of the ground and before every body.
//
// RULED by the lead, Dec 6, 2026, 4:51 PM MT, on the sheet of assets-src/fx-muster/proof/ (look B, grown):
// "(1) KEEP, your pick: pale steel as the plan says (ENEMIES-bosses.md l.524); the red of the mark under it
// carries the danger, the band says where the row stands. It is judged again from a ride with the guards and
// the ring wall; if it then reads as his own harmless light, the colour is opened again. (2) YES, your pick:
// build B grown, red first; it rides a round after the scene lists the row, and after my look at a still of
// the game with the wall. The straight cut at the gap: leave it as asked."
//
// WHAT IS LAID: the capsule's ground GROWN as the marks' painter grows every danger mark by
// `mark_paint_outset_L` ("how far the card's shape is grown", src/world/marks/numbers.ts), where the side's
// own mark runs straight:
//   - its FRONT by the whole outset: where the mark's own front would lie;
//   - its END AT THE GAP by the outset less the mark's dark edge and its pale edge (the marks' own `widths`,
//     src/world/marks/paint.ts: the two edges lie inside the grown shape): it meets the inside of the mark's
//     edge beside the aisle and covers no line of it. The end is SQUARE over the band's whole depth, however
//     thin the row is on a tick: the aisle is "one clear aisle 2.1 L wide" (l.522), its edge one straight line;
//   - its BACK not at all: the capsule's own back. The mark's corner at the gap is round from there back, and
//     a square end grown into it would stand over the mark's two edges and past them; the band is at its
//     weakest there;
//   - its END AT THE WALL the capsule's round end, grown at the front alone. The rules lay the stand-in
//     capsule's far tip ON the wall on the row's middle line, at both ends (src/sim/boss/warlord.ts, rowOf;
//     the lead's ruling of Dec 8, 2026, 6:12 AM MT, built in de73a091: no longer drawn in to touch the wall
//     from inside), so the round end lies in part beyond the round wall; the band's picture is cut at the
//     round wall by the scene (its builder's e46f260c: THE ROUND WALL'S CUT of this file, where that sha
//     is joined).
// No rim, no colour of the danger palette, no picture: boxes of one pale steel in thin layers of one
// strength, strong at the front and nothing at the back, which says which way the row marches.
//
// THE ROUND WALL'S CUT (the lead's order of Dec 8, 2026, 6:12 AM MT and his lending of these lines to the
// scene's builder of 6:32 AM MT; plan l.524: "where the round wall cuts the row short, those beyond the wall
// do not show"): the scene says the locked ring's fence on the band (src/contracts/world.ts,
// WorldItem.paintCut), and the layers are laid through the marks' own cut (src/world/marks/wall-cut.ts,
// wallsOf; hole.ts, cutSink), as the marks' painter ends a danger mark there: nothing of the band is painted
// beyond the wall. A layer the cut does not meet is laid as it came, number for number, and so is every
// layer of a band that carries no such word.
//
// WHAT IT READS: the item and the sink's screen (the marks' own numbers of the paint). No clock, no tick, no
// frame of a pack, no state; it changes nothing. It does not move of itself: it stands where the rules' row
// stands on the tick. PICK: it is NOT dimmed by the player's Effect brightness and is the same under Reduce
// Motion and with Flashing off: it says where a row hurts, as a danger mark does, and nothing of it flashes.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { allOf, cutSink, type Cutter } from '../marks/hole';
import { STRIP, paintNumbers } from '../marks/numbers';
import { widths } from '../marks/paint';
import { wallsOf } from '../marks/wall-cut';
import { REACH } from './reach';

/** The scene's words of the item (its answer of Dec 6, 2026, 4:15 PM MT). */
export const MUSTER_BAND_KIND = 'burst';
export const MUSTER_BAND_LOOK = 'muster.band';
export const MUSTER_BAND_FORM = 'live';

/** The band's own numbers: PICKS of the sheet (assets-src/fx-muster/, the mail of 4:50 PM MT), each one setting; the plan gives "pale and see-through, no rim" and no number. */
export const MUSTER = {
  /** PICK M1, RULED KEEP: the pale of the effects' other held light (reach.ts, REACH.colour: pale steel, no red in it; the plan l.524 "pale"). */
  colour: REACH.colour,
  /** PICK M2: the wash's strength where every layer lies: the Greatsword's fill's own (reach.ts, REACH.alpha; the lead's of 2:14 PM MT: at 0.5 "the stones read through it"). */
  alpha: REACH.alpha,
  /**
   * PICK M3: it is laid in this many thin layers of one strength, so that no step of it is a ruled line: none stronger than a thirtieth, as the
   * reach's fill (reach.ts, REACH.layers). The sheet's trial wore 20 (each 0.034, a hair over the thirtieth); the shape of the rise is the same.
   */
  layers: REACH.layers,
  /** PICK M4: the front comes up over this share of half the depth (a front that is found) ... */
  softFront: 0.12,
  /** ... and the back over this share of the WHOLE depth (strong at the front, nothing at the back: which way it marches). */
  softBack: 0.8,
} as const;

/** A band no word cuts. */
const NO_CUT: readonly Cutter[] = [];

/** The strength of one of `n` layers that together make `whole`. */
function each(whole: number, n: number): number {
  const a = whole < 0 ? 0 : whole > 1 ? 1 : whole;
  return 1 - Math.pow(1 - a, 1 / n);
}

/**
 * The painter of the band. A layer is a box across the march, from the end at the gap to the end at the wall;
 * along the march each layer begins a little after the one before it and ends a little before it.
 */
export function musterBand(): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const r = item.size;
    if (!(r > 0)) return;
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const long = Math.hypot(dx, dy);
    const numbers = paintNumbers(sink.highlightAttacks, sink.markPalette);
    const w = widths(numbers, sink.pointL, true, sink.pixelL);
    // how far the front is grown, and how far the end at the gap is (less the mark's two edges)
    const q = numbers.outsetL;
    const qe = Math.max(0, q - w.dark - w.pale);
    const back = -r, front = r + q, depth = front - back;
    // the march's way, and the way out from the gap: from the first middle to the second; where the two are one place (a disc), the march's
    // way turned a quarter, times the item's `value`
    const mx = Math.cos(item.angle), my = Math.sin(item.angle);
    const side = item.value < 0 ? -1 : 1;
    const ux = long > 0 ? dx / long : -my * side, uy = long > 0 ? dy / long : mx * side;
    const rot = Math.atan2(uy, ux);
    const n = MUSTER.layers;
    const a = each(MUSTER.alpha, n);
    // how far past the second middle the round far end reaches at a place along the march
    const round = (y: number): number => Math.sqrt(Math.max(0, (y < 0 ? back * back : front * front) - y * y));
    // the end at the gap: the aisle's edge (the first middle less the radius), less what it is grown by there
    const near = -r - qe;
    // what cuts the band's paint (the round wall's cut, above): a round cut may lie off its circle as far as the marks' own does
    const off = w.pale * STRIP.rimOff;
    const cuts = item.paintCut ? wallsOf(item, false, r + q, off) : NO_CUT;
    if (cuts === null) return;
    const into = cuts.length > 0 ? cutSink(sink, allOf(cuts), off) : sink;
    for (let i = 0; i < n; i++) {
      const s = n > 1 ? i / (n - 1) : 0;
      const lo = back + MUSTER.softBack * s * depth;
      const hi = front - (MUSTER.softFront * s * depth) / 2;
      if (!(hi > lo)) continue;
      // the end at the wall: the round far end at the layer's edge that lies farther from the middle line
      const far = long + Math.min(round(lo), round(hi));
      if (!(far > near)) continue;
      const mid = (lo + hi) / 2, along = (near + far) / 2;
      into.add('box', item.x + ux * along + mx * mid, item.y + uy * along + my * mid, far - near, hi - lo, rot, MUSTER.colour, a);
    }
  };
}
