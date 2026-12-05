// The Skull-Banner Warchief's standard (game-plan/boss-cards/LA1-borderland-keep.md, the section Skull-Banner
// Warchief (Warlord): "a tall standard topped by a horned ox skull, a teal and white banner hanging from a
// crossbar"; "Painted apart: the standard (its own layer, planted or carried)"; "At rest the banner ripples and
// the skull's jaw rattles"). In the rules it is a body of its own (src/sim/boss/warlord.ts, `tend`;
// src/sim/boss/role.ts, `addPart`): a part of the boss, of his look and of the form `part`, a circle about the
// pole's foot, at the banner's place while planted and at his place while he holds it up (the Rallying Roar).
// The scene lays it as an item of its own, and this file paints that item.
//
// WHAT THE ITEM SAYS, AND WHAT IT DOES NOT (src/scenes/level/model.ts): its place, its size (the circle's
// radius), the flash of a hit and whether it is a target now. A part has no word of its state: the item does
// not say whether the standard is planted, held up or lying toppled (asked of the contract's builder through
// the lead, Dec 5, 2026; the lead's answer of 6:31 AM MT: "until then it is drawn standing where the rules put
// it, your pick"). So:
//   - it STANDS, wherever the rules put it, and its banner ripples through the three planted keys;
//   - the toppled key (`lie-1` of the part) is painted and in the part, and no state of the game shows it today;
//   - it is drawn WHOLE while it is no target (the flag `untargetable`): the big bodies' painter fades such a
//     body to the contour's strength (./painter.ts), and the standard is no target for most of a fight (held
//     up, toppled, after it fell in this loop), so that reading would show a pale standard the fight long.
// It keeps no memory and reads no clock but the sink's: the same run gives the same pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { buildData } from '../../../sim/contract/data';
import { FLAG } from '../../index';
import { edgeAndShadow, hitLookOf, reducedHitTint } from '../plan';
import type { FrameBook } from '../regular';
import { SHADOW_FRAME } from '../regular';
import type { PartName } from './plan';
import { bigTimes, landOf, partKeys } from './plan';
import { layShape } from './shape';

/** The part of assets-src/ that holds its keys. Its pack, look and form are the part's own (keys.json). */
export const STANDARD_PART: PartName = 'body-la1-warchief-standard';

/** The clip of the planted standard, as the part names it. */
const STAND = 'stand';

export interface StandardBody {
  /** The boss's id in the data: the item's `look` (a part is drawn by its boss's body, role.ts). */
  readonly id: string;
  readonly part: string;
  /** The radius of the target circle the keys were painted for, in L: a standard the rules made a larger target is drawn larger by the same share. */
  readonly radiusL: number;
  /** The keys of the ripple in the order they are shown, from 1. */
  readonly ripple: readonly number[];
  /** How long each key of the ripple stands, in ticks. */
  readonly hold: number;
  /** The share of the shared shadow's frame it wears. */
  readonly shadowShare: number;
}

/**
 * The ripple: out and back, so the cloth never jumps from its last key to its first. `keys` painted keys give
 * 1, 2, ... keys, ... 2 (three keys: 1, 2, 3, 2).
 */
export function rippleOf(keys: number): readonly number[] {
  const out: number[] = [];
  for (let k = 1; k <= keys; k++) out.push(k);
  for (let k = keys - 1; k > 1; k--) out.push(k);
  return out;
}

/**
 * The standard as it is drawn.
 *  - Its size: the data's radius of the planted standard (`warchief.standard_radius_L`, the circle the rules
 *    test about the pole's foot, src/sim/boss/warlord-la1.ts) is the size the keys are drawn at as painted; the
 *    keys are cut at the Warchief's own scale (assets-src/body-la1-warchief-standard/RECIPE.md).
 *  - Its ripple. PICK (the card: "At rest the banner ripples and the skull's jaw rattles", no rate): each key
 *    stands the longest a boss's picture may stand still (`boss_max_still_s`, the time the Warchief's own rest
 *    gives each of its keys). To undo: another time here.
 *  - Its shadow. PICK (game-plan/BALANCE-feel.md l.222 gives the one shadow of every enemy and no size for a
 *    thing that is no body): as wide as its target circle. To undo: another share here.
 */
export function standardBody(part: PartName): StandardBody {
  const keys = partKeys(part);
  const radiusL = buildData().number('warchief.standard_radius_L');
  return {
    id: keys.look,
    part,
    radiusL,
    ripple: rippleOf(keys.clips[STAND] ?? 0),
    hold: bigTimes(landOf(keys.look)).hold,
    shadowShare: (2 * radiusL) / edgeAndShadow().shadowWL,
  };
}

/** The key the standard shows at the moment `now`: `stand-<n>`; null where the part holds no planted key. */
export function standardKeyAt(body: StandardBody, now: number): string | null {
  const n = body.ripple.length;
  if (n === 0) return null;
  const step = body.hold > 0 ? Math.floor(Math.max(0, now) / body.hold) : 0;
  return `${STAND}-${body.ripple[step % n]!}`;
}

const WHITE = 0xffffff;

/**
 * The painter. The standard never turns: a planted pole does not face the rider, so the item's `facing` is not
 * read and the banner hangs to the side it was painted on.
 */
export function standardPainter(body: StandardBody, frames: FrameBook): WorldPainter {
  const look = edgeAndShadow(), tint = reducedHitTint();
  return (item: WorldItem, sink: WorldSink): void => {
    const now = sink.now ?? 0;
    const key = standardKeyAt(body, now);
    if (key === null) return;
    const f = frames(`${body.part}/${key}`);
    if (!f) return;
    const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
    const shadow = frames(SHADOW_FRAME);
    if (shadow) sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * body.shadowShare * scale, shadow.hL * body.shadowShare * scale, 0, look.shadowRgb, look.shadowAlpha, shadow.ax, shadow.ay);
    sink.picture(`${body.part}/${key}`, item.x, item.y, f.wL * scale, f.hL * scale, 0, WHITE, 1, f.ax, f.ay);
    const edge = frames(`${body.part}/edge-${key}`);
    if (edge) sink.picture(`${body.part}/edge-${key}`, item.x, item.y, edge.wL * scale, edge.hL * scale, 0, WHITE, 1, edge.ax, edge.ay);
    // the hit, as the big bodies' painter lays it (./painter.ts): the white shape; under `reduced` the tint for its own time; under `off` nothing
    if ((item.flags & FLAG.flash) !== 0) {
      const hit = hitLookOf(sink.flashing);
      const shown = hit === 'white' || (hit === 'tint' && (item.hitAt === undefined || now - item.hitAt < tint.ticks));
      if (shown) layShape(sink, frames, body.part, key, f, (p) => [p.wL * scale, p.hL * scale], item.x, item.y, 0, hit === 'tint' ? tint.rgb : WHITE, hit === 'tint' ? tint.alpha : 1);
    }
  };
}
