// THE OGRE'S SHUFFLE DUST (the plan, game-plan/boss-cards/LA1-borderland-keep.md l.37, Wrong Foot, Sees: "the Ogre never strafes. It
// turns to face the rider on heavy shuffle steps, one step for every 30 degrees ... Every step kicks a puff of dust and makes the
// chains swing, and the third quick step plants a boot across the other."; l.41, key poses: "1, a fast shuffle step, dust under the
// boot"; l.233: "Ogre shuffle dust ... To be drawn"; the mapper's row O1459; the lead's orders of Dec 7, 2026: 8:42 AM MT, "look T AS
// IT IS (ruled 7:55 AM) for shuffleDust", and 12:39 PM MT, "the throw cut to about 1.2 radii ... the grey edge kept. BUILD IT").
// WHAT THE SCENE HANDS (src/scenes/level/kinds.ts, RING_SHUFFLE_DUST; src/contracts/world.ts, `look` and `facing`): for each step
// one ring of the look `shuffleDust`: `x`, `y` his ground point on the step's tick, never moved after; `size` his radius; `angle` his
// bearing to the rider on that tick; `facing` the sign of his turn on that tick (1 as the angle grows); `stateSince` the step's tick;
// `t` the share gone of the step's own cue (B016), so that the picture and the sound end together; `flags` 0, under Reduce motion
// too; the same item under every word of Flashing. Listed under the danger marks and under the bodies, over the floor.
// THE LOOK IS THE KICK WITH THE DARK EDGE, THROWN TO THE NEAR SIDE, as the lead ruled it on the sheets and the films (assets-src/fx-ogre/):
//   5:57 AM MT: "the cloud SOFT at its rim from its first tick (no hard disc), no wider than his two boots, strongest on the step and
//     thinned to nothing by its end, so that what is left behind him is a thinning puff and not a patch"; "(b) YES: the dust stays
//     where the step fell"; "(c) YES: under Reduce Motion the cloud whole, the clods dropped".
//   6:47 AM MT: "(a) YES, the clods OUT ... (b) YES: the pale shape alone for the first third of the life, the piece in after it";
//     "it is a cue, so it must be found at a glance". 9:44 AM MT: "no flash, and nothing that reads as a danger mark".
//   9:50 AM MT: "THE CAUSE of the Ogres dust lying low (laid by the middle of the frame, the anchors of the pack lie below it): the
//     cure YES". 10:39 AM MT: "(a) YES, offer B (the kick with the dark edge colour under it) with the anchor cure ... (b) YES, the
//     puff always thrown to the near side. (c) NO, agreed: three are never seen together and nothing is built for it."
//   12:39 PM MT: "RULED: (a) YES, the throw cut to about 1.2 radii, to his near side; (b) YES, the grey edge kept. BUILD IT ... (the
//     highest point of the puff no higher above his ground point than your measure of the offer; laid by its anchor; under the sweep
//     of the knight and under a bolt on the ground, as ruled) ... Named faults that stay: an even grey edge softer than the outline
//     of the bodies; like the pale swirls of the floor on a still." Working picks, not approved.
//   The look T before it (7:55 AM MT, "T AS IT IS", landed with round T57 at 36397b64) is no longer laid.
// THE DARK EDGE is the bodies' own (game-plan/BALANCE-feel.md l.214, read through src/world/bodies/plan.ts, edgeAndShadow): its
// colour and its whole breadth, never typed here. It is paint, laid by no adding.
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

/** THE LOOK, each a PICK of the ruled sheets and films (none a number of the game; the plan names no measure of the puff: game-plan/boss-cards/LA1-borderland-keep.md l.37). */
export const SHUFFLE_DUST = {
  /** The stepping boot stands this share of his radius from his ground point, on the side he swings to (across his bearing); the ground is seen from above at a slant, so a way across it is this flat. */
  side: 0.45, flat: 0.8,
  /** THE THROW: from the boot out to this share of his radius from his ground point (the lead's "about 1.2 radii", 12:39 PM, (a); the film's offer threw to 1.7), arrived by this share of the life. */
  to: 1.2, by: 1 / 3,
  /** THE TOP: no point of the puff higher above his ground point than this share of his radius: the measure of the offer on its film (assets-src/fx-ogre/proof/trip-film-measures.json, N_highest_px_above_his_ground_point_radii_worst, the worse of the two windows). Where the throw alone would lay it higher, it is laid lower by so much. */
  top: 0.33,
  /** The thick piece gives way to the thin one over this share of the life. */
  thickTo: 0.5,
  /** His two boots' span, a share of his radius (measured on the first film's twin: the lead's "no wider than his two boots"); the puff never wider than `wide` of his radius, born `born` of that breadth. */
  boots: 1.6, wide: 1.25, born: 0.8,
  /** Whole until this share of the life, then thinned evenly to nothing by its end. */
  hold: 0.5,
  /** THE DARK EDGE under it: so many copies of the shape round a turn, each this strong, pushed out by this many of the bodies' whole dark edge. */
  edgeCopies: 8, edgeAlpha: 0.5, edgeOut: 1,
  /** The pale shape over the edge: its colour; laid so many times, each this strong on the step, so that the puff's inside stays pale over the dark under it. */
  pale: 0xe8dcc4, paleTimes: 4, paleAlpha: 1,
  /** The piece over it: this strong on the step; in from this share of the life (the first third is the shape's alone) and whole by this share (an even coming-in shows no pop). */
  piece: 0.8, pieceFrom: 1 / 3, pieceBy: 1 / 2,
} as const;

/** Where the stepping boot stands on the drawn ground: across his bearing, on the side of his turn. `wx`, `wy`: the unit way the boot went on that step (on the ground, not yet made flat). */
export function shuffleBoot(x: number, y: number, r: number, bearing: number, way: number): { x: number; y: number; wx: number; wy: number } {
  const sign = way < 0 ? -1 : 1;
  const wx = -Math.sin(bearing) * sign, wy = Math.cos(bearing) * sign;
  return { x: x + wx * r * SHUFFLE_DUST.side, y: y + wy * r * SHUFFLE_DUST.side * SHUFFLE_DUST.flat, wx, wy };
}

/**
 * The painter of one shuffle step's dust: the ring of the look `shuffleDust`.
 * THE NEAR SIDE: the puff goes the stepping boot's own way across the screen, and DOWN the screen whichever boot stepped (the boot's way
 * with its part up the screen turned over), so that none lies behind his body and each step still lies a twelfth of a turn on from the last.
 * THE ANCHOR: each piece is laid by its frame's own anchor as the pack holds it (FrameFacts ax, ay), not by the frame's middle.
 */
export function shuffleDust(book: FrameBook): WorldPainter {
  const D = SHUFFLE_DUST;
  return (item: WorldItem, sink: WorldSink): void => {
    const t = clamp01(item.t), r = item.size;
    if (!(r > 0) || t >= 1) return;
    const boot = shuffleBoot(item.x, item.y, r, item.angle, item.facing);
    const mirror = item.facing < 0;
    const gone = thrown(clamp01(t / D.by));
    const side = mix(D.side, D.to, gone);
    const strength = t < D.hold ? 1 : (1 - t) / (1 - D.hold);
    const thick = 1 - clamp01(t / D.thickTo);
    const wide = r * D.wide * mix(D.born, 1, gone);
    const pieceIn = clamp01((t - D.pieceFrom) / (D.pieceBy - D.pieceFrom));
    const edge = edgeAndShadow();
    const out = (edge.darkInsideL + edge.darkOutsideL) * D.edgeOut;
    // the pieces of this tick, none larger than the pack holds it; how far above its place the highest of them reaches, the edge with it
    const live: { name: string; share: number; sx: number; h: number; ax: number; ay: number }[] = [];
    let reach = 0;
    for (const [name, share] of [[SHUFFLE_DUST_FRAMES[0]!, thick], [SHUFFLE_DUST_FRAMES[1]!, 1 - thick]] as const) {
      const f = book(name);
      if (!f || !(share > 0)) continue;
      const w = Math.min(wide, f.wL), h = (w * f.hL) / f.wL;
      live.push({ name, share, sx: mirror ? -w : w, h, ax: f.ax, ay: f.ay });
      reach = Math.max(reach, f.ay * h + out);
    }
    // thrown the boot's way across the screen and down it; held lower where its top would pass the cap
    const ox = item.x + boot.wx * r * side;
    const oy = Math.max(item.y + Math.abs(boot.wy) * r * side * D.flat, item.y - r * D.top + reach);
    for (const p of live) {
      // a sink that cannot make a shape (one that measures, one that cuts a picture) is laid the piece alone: never a fault
      if (sink.shapeOf) {
        for (let i = 0; i < D.edgeCopies; i++) {
          const a = (i / D.edgeCopies) * Math.PI * 2;
          sink.shapeOf(p.name, ox + Math.cos(a) * out, oy + Math.sin(a) * out, p.sx, p.h, 0, edge.darkRgb, D.edgeAlpha * p.share * strength, p.ax, p.ay);
        }
        for (let i = 0; i < D.paleTimes; i++) sink.shapeOf(p.name, ox, oy, p.sx, p.h, 0, D.pale, D.paleAlpha * p.share * strength, p.ax, p.ay);
      }
      if (pieceIn > 0) sink.picture(p.name, ox, oy, p.sx, p.h, 0, WHITE, D.piece * p.share * strength * pieceIn, p.ax, p.ay);
    }
  };
}
