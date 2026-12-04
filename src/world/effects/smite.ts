// The spark of a hit that took the Smite bonus (kit/REQUESTS.md R76; the scene's look `smite` of a spark,
// src/scenes/level/kinds.ts, SPARK_SMITE, from the scene's rev 8 on): "a short burst of rays at the hit"
// (game-plan/GAME-PLAN-systems.md l.177, the row Smite, Holy).
//
// The item it answers (src/scenes/level/model.ts, onEvent, enemyHit): kind `spark`, look `smite`; x, y = the
// place of the hit, on the ground under the body; size = the scene's size of a loose thing, the same for every
// hit; angle = the way of the blow; t = the share of the spark's life spent.
//
// The painter is a function of its item and of nothing else: no clock of the wall, no random number, no memory.
// Every piece it lays is the gold starburst of assets-src/fx-rings/ (generated, gpt_image_2_6_flare; no new
// frame): squeezed thin and laid twice at a right angle for a cross of four rays, and once whole and small
// for a round heart.
//
// THE CURE C (the manager's BUILD-36B: "the body's white flash over the rays' first ticks, and a gold burst
// that reads as one more gold spark"; the lead's YES of Dec 3, 2026, 9:17 PM MT, on the sheet of
// assets-src/fx-rings/proof/, "The Smite at brightness 100 ... three cures"):
//   1. Light added to a white body is nothing: for the ticks the body's white flash stands (the plan's
//      HitFlash_s; the bodies' painter's, src/world/bodies/plan.ts hitLookOf) the rays are laid as PAINT under
//      their light, and held whole, so that the Smite is seen from the tick of the hit.
//   2. A plain hit is a round spray; the Smite is a cross: told by its shape, not by its colour. Held against
//      the approved FX5-4_m1 (Holy death, moment 1: the four-pointed star on each hound) and FX5-3 (Holy
//      attack: the star at its heart).
// The rays pass the body's outline for a spark's life: a hit's effect in the air ("a short burst of rays at
// the hit"), as FX5-4_m1 carries its star's rays past the body; game-plan/LEAD-RULINGS.md l.415, LR328 (3), is
// a rule of harmless cues (the lead's reading of 9:17 PM MT).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { FrameBook, SettingsOf } from './steel';
import { LOOK, shareOf } from './steel';
import { REDUCE_MOTION, RINGS_PART } from './rings';

/** The look of the scene's spark these rays answer (src/scenes/level/kinds.ts, SPARK_SMITE). */
export const SMITE = 'smite';
/** The piece: the gold starburst of the rings' part. */
export const SMITE_FRAME = `${RINGS_PART}/burst`;

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const QUARTER = TURN / 4;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

// PICKS of the look, every one a share (of the radius the hit's pieces are painted for, of the spark's life,
// of the piece's height, of a turn): no length, speed or time of the game stands here.
export const SMITE_LOOK = {
  /** The four rays from tip to tip at their widest, in the radius the hit's pieces are painted for (a plain hit's spark is about 3 of them: fx-steel, LOOK.hitScale). */
  long: 7,
  /** A ray: the starburst squeezed to this share of its height. */
  thin: 0.2,
  /** The round heart from tip to tip, in the same radius: smaller than a plain hit's spark, so that the cross is the shape that is read. */
  heart: 2.6,
  /** The cross shoots out: this share of its width on the tick of the hit, the whole at `out` of the life. */
  from: 0.45,
  out: 0.5,
  /** Held whole until this share of the spark's life (the ticks the body's white flash stands, as the sheet shows them), then fading to the end of the life. */
  holds: 0.4,
  /** The paint under the light: its opacity while the rays are held, and the share of the life after `holds` by which it is gone (no paint on a body whose flash is over). */
  paint: 0.85,
  paintGone: 0.2,
  /** The heart stands at one of this many turns, by the item's id: two hits on one body do not lie rib on rib. */
  turns: 12,
} as const;

/**
 * The Smite's rays. `unitL`: the radius the hit's pieces are painted for (the same number the plain spark is
 * given), so that the cross stands where a plain spark stands (LOOK.hitLift above the hit's place, on the chest)
 * and is sized beside it. No piece is laid larger than it is painted.
 * The player's settings: every piece's opacity, the paint's as the light's, is multiplied by `vfx_brightness_pct`
 * with no floor (game-plan/BALANCE-weapons.md l.1209); the word of `flashing` is not read, the rays stay with it
 * off (BUILD-36B 3 (c)); an item that carries the bit of Reduce Motion: the cross does not shoot out, it stands
 * whole from the tick of the hit and only fades.
 * The paint is laid by this painter alone, which answers the look `smite` alone: the scene names that look where
 * the rules' event says smite (src/scenes/level/model.ts, onEvent, enemyHit), a hit on an elite, a boss or a lord.
 */
export function smiteSpark(book: FrameBook, settings: SettingsOf, unitL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const t = clamp01(item.t);
    const f = book(SMITE_FRAME);
    if (!f || !(f.wL > 0) || t >= 1) return;
    const bright = clamp01(settings(sink).brightness);
    if (bright <= 0) return;
    // Under Reduce Motion (the bit on the item: rings.ts, REDUCE_MOTION; the lead's order of Dec 3, 2026, 2:40 PM MT
    // for the field's lights, "under Reduce Motion it does not grow or travel") the cross stands at its whole width
    // from the tick of the hit and only fades.
    const s = (item.flags & REDUCE_MOTION) !== 0 ? 1 : clamp01(t / SMITE_LOOK.out);
    const grown = SMITE_LOOK.from + (1 - SMITE_LOOK.from) * (1 - (1 - s) * (1 - s));
    // Held whole through the body's flash, then fading to the end of the spark's life.
    const left = t <= SMITE_LOOK.holds ? 1 : 1 - (t - SMITE_LOOK.holds) / (1 - SMITE_LOOK.holds);
    const light = left * (2 - left) * bright;
    // The paint: whole while the rays are held, quickly gone after; dimmed by the slider as the light is.
    const paint = SMITE_LOOK.paint * clamp01(1 - (t - SMITE_LOOK.holds) / SMITE_LOOK.paintGone) * bright;
    const y = item.y - unitL * LOOK.hitLift;
    const lay = (across: number, squeeze: number, turn: number, alpha: number, add: boolean): void => {
      const k = Math.min(1, (across * unitL * grown) / f.wL);
      sink.picture(SMITE_FRAME, item.x, y, f.wL * k, f.hL * k * squeeze, turn, WHITE, alpha, f.ax, f.ay, add);
    };
    // the paint first, under every piece of light
    if (paint > 0) {
      lay(SMITE_LOOK.long, SMITE_LOOK.thin, 0, paint, false);
      lay(SMITE_LOOK.long, SMITE_LOOK.thin, QUARTER, paint, false);
    }
    if (light <= 0) return;
    lay(SMITE_LOOK.long, SMITE_LOOK.thin, 0, light, true);
    lay(SMITE_LOOK.long, SMITE_LOOK.thin, QUARTER, light, true);
    const rot = (Math.floor(shareOf(item.id, 1) * SMITE_LOOK.turns) / SMITE_LOOK.turns) * TURN;
    lay(SMITE_LOOK.heart, 1, rot, light, true);
  };
}
