// THE OGRE'S SHUFFLE DUST (the plan, game-plan/boss-cards/LA1-borderland-keep.md l.37, Wrong Foot, Sees: "the Ogre never strafes. It
// turns to face the rider on heavy shuffle steps, one step for every 30 degrees ... Every step kicks a puff of dust and makes the
// chains swing, and the third quick step plants a boot across the other."; l.41, key poses: "1, a fast shuffle step, dust under the
// boot"; l.233: "Ogre shuffle dust ... To be drawn"; the mapper's row O1459; the lead's order of Dec 7, 2026, 8:42 AM MT: "look T AS
// IT IS (ruled 7:55 AM) for shuffleDust").
// WHAT THE SCENE HANDS (src/scenes/level/kinds.ts, RING_SHUFFLE_DUST; src/contracts/world.ts, `look` and `facing`): for each step
// one ring of the look `shuffleDust`: `x`, `y` his ground point on the step's tick, never moved after; `size` his radius; `angle` his
// bearing to the rider on that tick; `facing` the sign of his turn on that tick (1 as the angle grows); `stateSince` the step's tick;
// `t` the share gone of the step's own cue (B016), so that the picture and the sound end together; `flags` 0, under Reduce motion
// too; the same item under every word of Flashing. Listed under the danger marks and under the bodies, over the floor.
// THE LOOK IS T, as the lead ruled it on the two sheets and the film of the dev page (assets-src/fx-ogre/ on the painter's branch):
//   5:57 AM MT: "the cloud SOFT at its rim from its first tick (no hard disc), no wider than his two boots, strongest on the step and
//     thinned to nothing by its end, so that what is left behind him is a thinning puff and not a patch"; "(b) YES: the dust stays
//     where the step fell"; "(c) YES: under Reduce Motion the cloud whole, the clods dropped".
//   6:47 AM MT: "(a) YES, the clods OUT ... (b) YES: the pale shape alone for the first third of the life, the piece in after it";
//     "ONE stronger strength of your pick (strength alone; the breadth stays within his two boots, the rim soft)".
//   7:55 AM MT: "THE OGRES DUST: T AS IT IS, for the scenes row. W IS DROPPED".
// NO TAKE AND NO NEW FRAME: the two pieces are the steel part's kept dust (`fx-steel/dust-1` thick, `fx-steel/dust-2` thin: the pack
// every land shares), the dust the game lays at a death's feet (steel.ts). The soft rim is the piece's own: its SHAPE laid in the pale
// colour (WorldSink.shapeOf: the frame's own alpha in one colour, made at the draw) under the piece itself. The pack holds each piece
// at ONE size: none is laid larger than its own.
// THE SETTINGS. Reduce motion: the cloud whole, as ruled (5:57 AM, (c)); the item carries no bit of it and this painter reads none.
// Flashing reduced and off: the same lay (game-plan/GAME-PLAN-settings.md l.36 names pulses of light and bright flashes; this is
// paint, laid by no adding, and the scene lists "the same item under every word of Flashing").
// No number of the game is typed here: the place, the radius and the life are the item's; what stands in SHUFFLE_DUST is the LOOK
// alone, shares of his radius, of the life or of a strength, each a PICK of the ruled sheets. Nothing here reads a clock or a random
// number, and nothing reads the state: two steps differ by their own items alone.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { PART } from './steel';
import type { FrameBook } from './steel';
import { edgeAndShadow } from '../bodies/plan';

/** The scene's word for the ring of a shuffle step (src/scenes/level/kinds.ts, RING_SHUFFLE_DUST): typed here, not imported, since the scene builds on this folder; tests/world/effects/shuffle-dust.test.ts holds the two equal. */
export const SHUFFLE_DUST_LOOK = 'shuffleDust';
/** The two kept pieces: the thick one on the step, giving way to the thin one. */
export const SHUFFLE_DUST_FRAMES: readonly string[] = [`${PART}/dust-1`, `${PART}/dust-2`];

const WHITE = 0xffffff;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Out fast, then slower: a thing thrown. */
const thrown = (t: number): number => 1 - (1 - t) * (1 - t);

/** THE LOOK, each a PICK of the ruled sheets (none a number of the game; the plan names no measure of the puff: game-plan/boss-cards/LA1-borderland-keep.md l.37). */
export const SHUFFLE_DUST = {
  /** The stepping boot stands this share of his radius from his ground point, on the side he swings to (across his bearing); the ground is seen from above at a slant, so a way across it is this flat. */
  side: 0.45, flat: 0.8,
  /** The dust is left behind the boot by this share of his radius over its life, and rises by this share. */
  back: 0.5, rise: 0.2,
  /** The thick piece gives way to the thin one over this share of the life. */
  thickTo: 0.5,
  /** Never wider than this share of his radius (under his two boots' span, measured on the film's twin: the lead's "no wider than his two boots"), born this share of that breadth. */
  wide: 1.6, born: 0.7,
  /** The pale shape under the piece: its colour; laid so many times, each this strong on the step (the "ONE stronger strength", strength alone). */
  pale: 0xe8dcc4, times: 2, paleAlpha: 1,
  /** The piece over it: this strong on the step; in from this share of the life (the first third is the pale shape's alone) and whole by this share (an even coming-in shows no pop). */
  piece: 0.8, pieceFrom: 1 / 3, pieceBy: 1 / 2,
} as const;

/**
 * A SCRATCH FOR ONE SHEET, NOT THE GAME (the lead's order of Dec 7, 2026, 9:44 AM MT: "ONE sheet of the trip in the game ... with at
 * most two offers of yours by which the three steps are told apart and found at a glance among the knights own effects ...; no flash,
 * and nothing that reads as a danger mark"; NOTHING BUILT: this branch rides in no round). The sheet's script names the offer on the
 * dev page; the game names none and lays T as ruled.
 *   A, THE KICK: T's own pale soft puff, but thrown OUT from the stepping boot past his rim (T leaves it back under him, where three
 *      steps lie on one another and under the ring at his feet), smaller, held whole for the first part of its life and then gone
 *      quickly: each step a beat at its own place round him, a twelfth of a turn on from the last (the rules' own steps).
 *   B, THE KICK WITH THE GAME'S DARK EDGE: A, and under it the same shape in the bodies' dark edge colour pushed out round a turn by
 *      the bodies' whole dark edge (game-plan/BALANCE-feel.md l.214, read by src/world/bodies/plan.ts): paint, never light.
 * Every value is a PICK of this sheet (a share of his radius, of the life or of a strength); none is a number of the game.
 */
export const SHUFFLE_OFFER = {
  /** Thrown from the boot (T's `side`) to this share of his radius from his ground point, across his bearing, arrived by this share of the life. */
  to: 1.7, by: 1 / 3,
  /** This wide (a share of his radius), born this share of it. */
  wide: 1.25, born: 0.8,
  /** Whole until this share of the life, then thinned evenly to nothing by its end. */
  hold: 0.5,
  /** B: the dark edge's copies round a turn, each this strong, pushed out by this many of the bodies' whole dark edge. */
  edgeCopies: 8, edgeAlpha: 0.5, edgeOut: 1,
  /** B: the pale shape laid this many times over the edge, so that the puff's inside stays pale over the dark under it. */
  paleTimes: 4,
} as const;
/**
 * N, FOR ONE FILM (the lead's ruling of Dec 7, 2026, 10:39 AM MT on the sheet: "(a) YES, offer B (the kick with the dark edge colour under it) with the
 * anchor cure, and ONE film of the three steps by the games page before any build ... (b) YES, the puff always thrown to the near side"): B, and
 *   THE ANCHOR CURE: each piece laid by its frame's own anchor as the pack holds it (FrameFacts ax, ay), not by the frame's middle;
 *   THE NEAR SIDE: the way the puff is thrown is the stepping boot's own way across the screen, and DOWN the screen whichever boot stepped (the
 *     boot's way with its part up the screen turned over, a PICK of this film: so each step still lies a twelfth of a turn on from the last, and
 *     none lies behind his body).
 * M: N with the pieces laid by the frame's middle (no anchor cure), so that the film's script can measure on the drawn pictures what the cure
 * alone moves. A scratch like A and B: read only where the dev page names it.
 */
/** The offer the sheet's script named on the dev page: none in the game. */
const offerNamed = (): string => String((globalThis as { __shuffleDustOffer?: string }).__shuffleDustOffer ?? '');

/** Where the stepping boot stands on the drawn ground: across his bearing, on the side of his turn. `wx`, `wy`: the unit way the boot went on that step (on the ground, not yet made flat). */
export function shuffleBoot(x: number, y: number, r: number, bearing: number, way: number): { x: number; y: number; wx: number; wy: number } {
  const sign = way < 0 ? -1 : 1;
  const wx = -Math.sin(bearing) * sign, wy = Math.cos(bearing) * sign;
  return { x: x + wx * r * SHUFFLE_DUST.side, y: y + wy * r * SHUFFLE_DUST.side * SHUFFLE_DUST.flat, wx, wy };
}

/** The painter of one shuffle step's dust: the ring of the look `shuffleDust`. */
export function shuffleDust(book: FrameBook): WorldPainter {
  const D = SHUFFLE_DUST;
  return (item: WorldItem, sink: WorldSink): void => {
    const t = clamp01(item.t), r = item.size;
    if (!(r > 0) || t >= 1) return;
    const boot = shuffleBoot(item.x, item.y, r, item.angle, item.facing);
    const mirror = item.facing < 0;
    const offer = offerNamed();
    if (offer === 'A' || offer === 'B' || offer === 'N' || offer === 'M') {
      const edged = offer !== 'A', near = offer === 'N' || offer === 'M', byAnchor = offer === 'N';
      const O = SHUFFLE_OFFER;
      const gone = thrown(clamp01(t / O.by));
      const side = mix(D.side, O.to, gone);
      const ox = item.x + boot.wx * r * side, oy = item.y + (near ? Math.abs(boot.wy) : boot.wy) * r * side * D.flat;
      const strength = t < O.hold ? 1 : (1 - t) / (1 - O.hold);
      const thickO = 1 - clamp01(t / D.thickTo);
      const wideO = r * O.wide * mix(O.born, 1, gone);
      const pieceInO = clamp01((t - D.pieceFrom) / (D.pieceBy - D.pieceFrom));
      const edge = edgeAndShadow();
      const out = (edge.darkInsideL + edge.darkOutsideL) * O.edgeOut;
      for (const [name, share] of [[SHUFFLE_DUST_FRAMES[0]!, thickO], [SHUFFLE_DUST_FRAMES[1]!, 1 - thickO]] as const) {
        const f = book(name);
        if (!f || !(share > 0)) continue;
        const w = Math.min(wideO, f.wL), h = (w * f.hL) / f.wL, sx = mirror ? -w : w;
        const ax = byAnchor ? f.ax : 0.5, ay = byAnchor ? f.ay : 0.5;
        if (sink.shapeOf) {
          if (edged) for (let i = 0; i < O.edgeCopies; i++) {
            const a = (i / O.edgeCopies) * Math.PI * 2;
            sink.shapeOf(name, ox + Math.cos(a) * out, oy + Math.sin(a) * out, sx, h, 0, edge.darkRgb, O.edgeAlpha * share * strength, ax, ay);
          }
          for (let i = 0; i < (edged ? O.paleTimes : D.times); i++) sink.shapeOf(name, ox, oy, sx, h, 0, D.pale, D.paleAlpha * share * strength, ax, ay);
        }
        if (pieceInO > 0) sink.picture(name, ox, oy, sx, h, 0, WHITE, D.piece * share * strength * pieceInO, ax, ay);
      }
      return;
    }
    const out = thrown(t), left = 1 - t;
    const thick = 1 - clamp01(t / D.thickTo);
    const bx = boot.x - boot.wx * r * D.back * out, by = boot.y - boot.wy * r * D.back * out * D.flat - r * D.rise * out;
    const wide = r * D.wide * mix(D.born, 1, out);
    const pieceIn = clamp01((t - D.pieceFrom) / (D.pieceBy - D.pieceFrom));
    for (const [name, share] of [[SHUFFLE_DUST_FRAMES[0]!, thick], [SHUFFLE_DUST_FRAMES[1]!, 1 - thick]] as const) {
      const f = book(name);
      if (!f || !(share > 0)) continue;
      // never larger than the pack holds it
      const w = Math.min(wide, f.wL), h = (w * f.hL) / f.wL, sx = mirror ? -w : w;
      // a sink that cannot make a shape (one that measures, one that cuts a picture) is laid the piece alone: never a fault
      if (sink.shapeOf) for (let i = 0; i < D.times; i++) sink.shapeOf(name, bx, by, sx, h, 0, D.pale, D.paleAlpha * share * left, 0.5, 0.5);
      if (pieceIn > 0) sink.picture(name, bx, by, sx, h, 0, WHITE, D.piece * share * left * pieceIn, 0.5, 0.5);
    }
  };
}
