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
//   - its pole is drawn BESIDE the rules' place and not on it (`standardPainter`): the rules plant it on the very
//     spot the Warchief stands on and hold it at his place through the Roar, so a pole drawn on that spot stands
//     through his middle and its banner hides his head (SEEN Dec 5, 2026, on the clips of his fight);
//   - the toppled key (`lie-1` of the part) is painted and in the part, and no state of the game shows it today;
//   - it is drawn WHOLE while it is no target (the flag `untargetable`): the big bodies' painter fades such a
//     body to the contour's strength (./painter.ts), and the standard is no target for most of a fight (held
//     up, toppled, after it fell in this loop), so that reading would show a pale standard the fight long.
// HIS STRONGER FORM'S STANDARD (the card, l.131: "Stronger form EN10-2, drawn: the standard with three crossbars
// and three banners one above the other"): the part holds it planted, key for key the plain standard's ripple
// (`dreadstand`), and toppled (`dreadlie`, shown by no state of the game today, as `lie`). It shows where the
// item says the stronger picture (src/contracts/world.ts, WorldItem.picture; ./big.ts, STRONGER_PICTURE) and
// the book holds the key; else the plain standard, key by key ("A painter that has no further picture of a
// body draws its first"). The scene gives a part no picture today (src/scenes/level/model.ts, pictureOf: "a
// child and a part say nothing"): asked of the lead with the stronger form's own asking.
// It keeps no memory and reads no clock but the sink's: the same run gives the same pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { buildData } from '../../../sim/contract/data';
import { FLAG } from '../../index';
import { edgeAndShadow, hitLookOf, reducedHitTint } from '../plan';
import { STRONGER_PICTURE } from './big';
import type { FrameBook } from '../regular';
import { SHADOW_FRAME } from '../regular';
import type { PartName } from './plan';
import { bigTimes, landOf, partKeys } from './plan';
import { layShape } from './shape';

/** The part of assets-src/ that holds its keys. Its pack, look and form are the part's own (keys.json). */
export const STANDARD_PART: PartName = 'body-la1-warchief-standard';

/** The clip of the planted standard, as the part names it, and the stronger form's (the three-tier standard). */
const STAND = 'stand';
const STRONGER_STAND = 'dreadstand';
/** What every key of the stronger form's standard wears before its name (`dreadstand-1`, `dreadlie-1`). */
const STRONGER_KEY = 'dread';

/** A key of the part that the stronger form alone shows: no key of the plain standard. */
export function strongerStandardKey(key: string): boolean {
  return key.startsWith(STRONGER_KEY);
}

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
  /** The part holds the stronger form's planted standard, key for key the plain one's. */
  readonly stronger: boolean;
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
  const further = keys.clips[STRONGER_STAND];
  if (further !== undefined && further !== keys.clips[STAND]) throw new Error(`The part ${part} holds ${further} keys of the clip ${STRONGER_STAND}; the stronger form's standard ripples through the plain one's ${keys.clips[STAND] ?? 0} of ${STAND}`);
  return {
    id: keys.look,
    part,
    radiusL,
    ripple: rippleOf(keys.clips[STAND] ?? 0),
    hold: bigTimes(landOf(keys.look)).hold,
    shadowShare: (2 * radiusL) / edgeAndShadow().shadowWL,
    stronger: further !== undefined,
  };
}

/**
 * The key the standard shows at the moment `now`: `stand-<n>`, or `dreadstand-<n>` of the same ripple where
 * `strong` asks the stronger form's standard and the part holds it; null where the part holds no planted key.
 */
export function standardKeyAt(body: StandardBody, now: number, strong = false): string | null {
  const n = body.ripple.length;
  if (n === 0) return null;
  const step = body.hold > 0 ? Math.floor(Math.max(0, now) / body.hold) : 0;
  return `${strong && body.stronger ? STRONGER_STAND : STAND}-${body.ripple[step % n]!}`;
}

const WHITE = 0xffffff;

/**
 * The painter.
 * WHERE THE POLE IS DRAWN. PICK (the card: he "plants the standard with a stamp"; the approved EN5-2 and the
 * entry's two planted keys hold the pole upright in front of his boots, the skull's middle 0.43 to 0.53 L before
 * the mark of his feet, MEASURED on entry-3 and entry-4; his tells clench the far fist before his chest about
 * a post that is not drawn): the pole's foot stands on the rim of the item's own circle (its `size`, the
 * circle the rules test about the standard, `warchief.standard_radius_L`), on the side the item faces, and the
 * picture is mirrored with it, as the key that carried it in was. A standing body faces the rider
 * (src/scenes/level/bodies.ts), as the Warchief does, so the pole stands before him and inside its own
 * target. WHAT A FRESH EYE WOULD FAULT: a planted pole that changes sides when the knight rides past it; the
 * cure is the rules' word, the part told to face (Enemy.facing) the way he faced when he planted it, asked of
 * the lead. To undo: `side` 0 below, and the pole stands on the rules' place again.
 */
export function standardPainter(body: StandardBody, frames: FrameBook): WorldPainter {
  const look = edgeAndShadow(), tint = reducedHitTint();
  return (item: WorldItem, sink: WorldSink): void => {
    const now = sink.now ?? 0;
    const plain = standardKeyAt(body, now);
    if (plain === null) return;
    // the stronger form's standard where the item says the stronger picture and the book holds its key: else the plain one's key
    const further = item.picture === STRONGER_PICTURE ? standardKeyAt(body, now, true) : null;
    const key = further !== null && frames(`${body.part}/${further}`) ? further : plain;
    const f = frames(`${body.part}/${key}`);
    if (!f) return;
    const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
    const side = item.facing < 0 ? -1 : 1;
    const x = item.x + side * body.radiusL * scale;
    const shadow = frames(SHADOW_FRAME);
    if (shadow) sink.picture(SHADOW_FRAME, x, item.y, shadow.wL * body.shadowShare * scale, shadow.hL * body.shadowShare * scale, 0, look.shadowRgb, look.shadowAlpha, shadow.ax, shadow.ay);
    sink.picture(`${body.part}/${key}`, x, item.y, f.wL * scale * side, f.hL * scale, 0, WHITE, 1, f.ax, f.ay);
    const edge = frames(`${body.part}/edge-${key}`);
    if (edge) sink.picture(`${body.part}/edge-${key}`, x, item.y, edge.wL * scale * side, edge.hL * scale, 0, WHITE, 1, edge.ax, edge.ay);
    // the hit, as the big bodies' painter lays it (./painter.ts): the white shape; under `reduced` the tint for its own time; under `off` nothing
    if ((item.flags & FLAG.flash) !== 0) {
      const hit = hitLookOf(sink.flashing);
      const shown = hit === 'white' || (hit === 'tint' && (item.hitAt === undefined || now - item.hitAt < tint.ticks));
      if (shown) layShape(sink, frames, body.part, key, f, (p) => [p.wL * scale * side, p.hL * scale], x, item.y, 0, hit === 'tint' ? tint.rgb : WHITE, hit === 'tint' ? tint.alpha : 1);
    }
  };
}
