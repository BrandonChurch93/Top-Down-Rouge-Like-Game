// The spark of a hit that took the Smite bonus (kit/REQUESTS.md R76; the scene's look `smite` of a spark,
// src/scenes/level/kinds.ts, SPARK_SMITE, from the scene's rev 8 on): "a short burst of rays at the hit"
// (game-plan/GAME-PLAN-systems.md l.177, the row Smite, Holy).
//
// The item it answers (src/scenes/level/model.ts, onEvent, enemyHit): kind `spark`, look `smite`; x, y = the
// place of the hit, on the ground under the body; size = the scene's size of a loose thing, the same for every
// hit; angle = the way of the blow; t = the share of the spark's life spent.
//
// The painter is a function of its item and of nothing else: no clock of the wall, no random number, no memory.
// The rays are the gold starburst of assets-src/fx-rings/ (generated, gpt_image_2_6_flare), laid as light on
// the body that was hit: glow on a body, not on the floor (game-plan/LEAD-RULINGS.md l.415, LR328 (3)).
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
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

// PICKS of the look, every one a share (of the radius the hit's pieces are painted for, of the spark's life,
// of a turn): no length, speed or time of the game stands here.
export const SMITE_LOOK = {
  /** The rays from tip to tip at their widest, in the radius the hit's pieces are painted for (a plain hit's spark is about 3 of them: fx-steel, LOOK.hitScale). */
  across: 4.6,
  /** The rays shoot out: this share of their width on the tick of the hit, the whole at `out` of the life. */
  from: 0.45,
  out: 0.5,
  /** A short burst: whole on the tick of the hit, gone by this share of the spark's life. */
  ends: 0.85,
  /** The rays stand at one of this many turns, by the item's id: two hits on one body do not lie rib on rib. */
  turns: 12,
} as const;

/**
 * The Smite's rays. `unitL`: the radius the hit's pieces are painted for (the same number the plain spark is
 * given), so that the rays stand where a plain spark stands (LOOK.hitLift above the hit's place, on the chest)
 * and are sized beside it. They dim with `vfx_brightness_pct` and are never laid larger than they are painted.
 * An item that carries the bit of Reduce Motion: the rays do not shoot out, they stand whole and fade as they do without it.
 */
export function smiteSpark(book: FrameBook, settings: SettingsOf, unitL: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const t = clamp01(item.t);
    const f = book(SMITE_FRAME);
    if (!f || !(f.wL > 0) || t >= SMITE_LOOK.ends) return;
    // Under Reduce Motion (the bit on the item: rings.ts, REDUCE_MOTION; the lead's order of Dec 3, 2026, 2:40 PM MT
    // for the field's lights, "under Reduce Motion it does not grow or travel") the rays stand at their whole width
    // from the tick of the hit and only fade.
    const s = (item.flags & REDUCE_MOTION) !== 0 ? 1 : clamp01(t / SMITE_LOOK.out);
    const grown = SMITE_LOOK.from + (1 - SMITE_LOOK.from) * (1 - (1 - s) * (1 - s));
    const k = Math.min(1, (SMITE_LOOK.across * unitL * grown) / f.wL);
    const left = 1 - t / SMITE_LOOK.ends;
    const alpha = left * (2 - left) * settings(sink).brightness;
    if (alpha <= 0) return;
    const rot = (Math.floor(shareOf(item.id, 1) * SMITE_LOOK.turns) / SMITE_LOOK.turns) * TURN;
    sink.picture(SMITE_FRAME, item.x, item.y - unitL * LOOK.hitLift, f.wL * k, f.hL * k, rot, WHITE, alpha > 1 ? 1 : alpha, f.ax, f.ay, true);
  };
}
