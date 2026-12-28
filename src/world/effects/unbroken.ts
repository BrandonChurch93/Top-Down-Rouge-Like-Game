// THE UNBROKEN CHARGE (the fusion of the Knight's Lance and the Iron Bulwark): what the game draws of it.
// The mapper's row O961 ("the Unbroken Charge has no look and its tells draw nothing"); the look's sheet of
// Dec 5, 2026 (assets-src/fx-unbroken/proof/, six parts) and the lead's rulings on it of Dec 5, 2026, 2:05 AM
// MT: "BUILD from these pieces, no take"; the wave THROWN with the WARM RING; the wind-ups paint nothing; the
// look is listed (held down inside a danger mark by the scene's sink); the thrust untinted.
// KEPT PIECES ALONE, each already in the common pack: the Lance's thrust (fx-lance) and the Bulwark's wave
// (fx-bulwark). No take, no new frame.
//
// What the plan says of its look (all there is):
//   game-plan/GAME-PLAN-systems.md l.223: "Facing, and around the knight | Shielded while galloping; each
//     lance hit sends a shockwave."
//   game-plan/BALANCE-weapons.md l.1099: "Keeps from the Lance: jab and couched thrust on the facing ...
//     From the Bulwark: the shockwave and the block."; l.1100: "one wave round the knight (one per attack,
//     not per foe)"; l.1239: "Unbroken Charge as Lance and Bulwark"; l.1208: the six fusions hold their
//     light down inside a danger mark.
//   game-plan/SOUND.md l.346 (W072): "the lance lands and the shield answers ... a deep plate-backed boom
//     leaving on all sides with a warm ring of bronze inside it".
//
// THE SHIELD'S FLASH ON A BLOCK is here since Dec 12, 2026 (the keeper's row O2951): the scene lists one item
// for it from the rules' beat `block` (src/scenes/level/kinds.ts, CHARGE_BLOCK: the fusion's look, a sector,
// the state `block`, at the knight, `angle` his facing, `t` the share of its life gone), and `unbrokenBlock`
// below lays the sheet's crescent on it (the sheet's U4 and U7).
// THE SHIELD READY WHILE COUCHED is NOT here: the rules lay no shape that says the block would take the next
// hit (that lies in the weapon's own bag: the ride clock and the block's own wait). What they lay in the
// phase `armed` is the couched LANE, a capsule on the couch clock (src/sim/weapons/unbroken_charge.ts l.53 to
// l.71): a shield drawn on it would promise a block that does not come and hide one that does. The sheet's
// painter of the ready shield stays under dev/ (dev/unbroken.ts) until the rules say it.
// THE COUCHED LANE LAYS NOTHING (CHARGE_ARMED; weapons.ts, chargeOf): the plan gives the couch no look
// (game-plan/BALANCE-weapons.md l.193, l.1099 to l.1101: a clock and a longer thrust), and a thrust drawn on
// a lane that hits nothing is one thing read as another (tests/world/effects/unbroken-couched.test.ts).
// NO FOE'S MARK is drawn by the wave's piece: its soft outer edge lies past the circle that hits (measured
// on the sheet: 1.09 to 1.12 of it; the rim itself on the circle), which on the rider's own weapon is the
// rim's claim and on a foe's mark would be a fault (the lead's word of the same mail).
//
// A function of its item and of the sink: no clock of the wall, no random number, no memory. No length, speed
// or time of the game is typed here: every figure below is a share.
import type { WorldItem, WorldPainter } from '../../contracts/world';
import { edgeAndShadow } from '../bodies/plan';
import { flareShare, paintUnder } from './flare';
import { PULSE_PART, WINGS } from './mutations';
import { BULWARK, BULWARK_PART, bulwarkWave } from './open';
import { LANCE } from './starters';
import type { EffectSettings, FrameBook, SettingsOf } from './steel';
import { CHARGE_ARMED, CHARGE_BLOCK, UNBROKEN_CHARGE, lightLeft } from './weapons';

export { CHARGE_ARMED, CHARGE_BLOCK };

/** The look: the fusion's id of the data, as the rules name its shapes (src/sim/weapons/unbroken_charge.ts). */
export const CHARGE_LOOK = UNBROKEN_CHARGE;

/** The fusion hits the entire capsule immediately. Skip only the tip's travel,
 * before the Lance's fade and afterimage begin. Leave ordinary Lance alone. */
export function unbrokenLance(thrust: WorldPainter): WorldPainter {
  return (item, sink) => {
    if (item.look !== CHARGE_LOOK) return thrust(item, sink);
    if (item.state === CHARGE_ARMED || item.state === 'tell') return;
    thrust(item.t < LANCE.outBy ? { ...item, t: LANCE.outBy } : item, sink);
  };
}

// PICKS of the wave, each with the plan's line (the sheet's U1 and U2):
export const CHARGE_WAVE = {
  /**
   * U2 (SOUND.md l.346 "a warm ring of bronze inside it"): the same ring once more inside the front, at this
   * share of the front's radius, in the warm gold the holy line's wings are tinted (mutations.ts, WINGS.tint:
   * a colour the game shows already), at these shares of the ring's own paint and light.
   */
  warmAt: 0.66,
  warmBody: 0.55,
  warmGlow: 0.5,
} as const;

const TURN = Math.PI * 2;
const WHITE = 0xffffff;

// PICKS of the block's flash (the sheet's U3, U4 and U7; src/world/effects/dev/unbroken.ts, CHARGE, holds the
// same numbers for the sheet and tests/world/effects/unbroken.test.ts holds the two equal). Every one a share.
export const CHARGE_SHIELD = {
  /**
   * U3 (BALANCE-weapons.md l.1100 "While couched, the shield blocks ... (Shielded while galloping)"): ONE
   * crescent of the steel line's pulse before the knight on his facing: its farthest paint this many of the
   * knight's body radii from his middle, lifted this many of them over his feet (the shield is at his chest,
   * not on the floor). A broken arc that touches him, no closed loop (game-plan/LEAD-RULINGS.md l.377).
   */
  at: 3.1,
  lift: 1.5,
  /** U4 (the same line; SOUND.md l.346 "the shield also blocks"): on a block the crescent stands at its whole paint with its light added at this share, thrown out by this share of its radius by the flash's middle and back by its end. */
  blockOut: 0.18,
  blockGlow: 0.9,
  /**
   * U7 (the lead's order of Dec 5, 2026, 2:05 AM MT: "give it the dark edge the game's bodies have"): under the
   * crescent the same piece this many times in the bodies' dark edge colour, each pushed out by this share of
   * the bodies' whole dark edge (game-plan/BALANCE-feel.md l.214, read by src/world/bodies/plan.ts), evenly
   * round a turn, at this share of the crescent's own paint. Paint, never light.
   */
  edgeCopies: 12,
  edgeOut: 1,
  edgeAlpha: 1,
  /** The middle of the pulse's first crescent as it was cut, a share of a turn clockwise on the screen from the right (assets-src/fx-pulse/pieces/index.json, firstMiddleDeg): a fact of the piece. */
  crescentAt: 47 / 360,
} as const;

function clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }

/**
 * How much of the block's flash stands at the share `t` of its life (1 whole, 0 nothing): it leaves evenly, so
 * the last picture the scene lists it on holds the least a life of that many ticks allows and no tick takes
 * more of it than another (kit/FAULTS.md, flicker or pop; the Thunder Bell's bolt, O2879, went the other way
 * first). PICK: the sheet's flash fell back to a READY crescent at its rest; no ready crescent is laid yet
 * (the head of this file), so the flash goes out whole. To undo once the rules say the shield ready: this
 * function and the weights in `unbrokenBlock`.
 */
export function blockStands(t: number): number {
  return 1 - clamp01(t);
}

/**
 * The shield's flash on a block: the scene's item (kinds.ts, CHARGE_BLOCK): x, y the knight's shown place,
 * `angle` his facing in radians, `t` the share of the flash's life gone (0 on the block's tick). One crescent
 * of the steel line's pulse before him on his facing over its dark edge, as paint; its light added over it
 * with Flashing on, at the light's share with the paint raised (flare.ts), NOT LAID under reduced and off,
 * where the paint stays. The weight of the leaving is laid after the paint's hold at 1 (open.ts, `twice`,
 * `stands`). NO SPARK of its own: the scene lists the spark of the guarded hit itself for the same ticks
 * (kinds.ts, CHARGE_BLOCK, "so the two end on one picture"), and the steel line's painter lays it; the sheet
 * laid one at the crescent's middle because its page listed none (PICK: one spark for one block).
 * `bodyL`: the knight's body radius (`rider_body_radius_L`); `pulseL`: the radius the crescents were laid for.
 */
export function unbrokenBlock(book: FrameBook, settings: SettingsOf, bodyL: number, pulseL: number): WorldPainter {
  const crescent = `${PULSE_PART}/crescent-1`;
  return (item: WorldItem, sink): void => {
    const f = book(crescent);
    if (!f || !(bodyL > 0) || !(pulseL > 0)) return;
    const t = clamp01(item.t);
    const left = blockStands(t);
    const bright = clamp01(settings(sink).brightness);
    if (!(left > 0) || !(bright > 0)) return;
    // out and back over the flash: thrown out by its middle, where it began by its end
    const out = CHARGE_SHIELD.blockOut * 4 * t * (1 - t);
    const k = (bodyL * CHARGE_SHIELD.at * (1 + out)) / pulseL;
    const y = item.y - bodyL * CHARGE_SHIELD.lift;
    const rot = item.angle - CHARGE_SHIELD.crescentAt * TURN;
    const e = edgeAndShadow();
    const push = (e.darkInsideL + e.darkOutsideL) * CHARGE_SHIELD.edgeOut;
    // THE EDGE LEAVES WITH THE CRESCENT (seen on the strip of Dec 12, 2026: each copy at the flash's share, the
    // copies stood together nearly whole to the last tick, a grey shape where the pale one had gone, then a pop):
    // each copy at the share whose `edgeCopies` laid one over another stand together at the flash's own share;
    // whole on the block's tick, as the waiting crescent's edge is.
    const edge = CHARGE_SHIELD.edgeAlpha * (1 - Math.pow(1 - left * bright, 1 / CHARGE_SHIELD.edgeCopies));
    for (let i = 0; i < CHARGE_SHIELD.edgeCopies; i++) {
      const at = (i / CHARGE_SHIELD.edgeCopies) * TURN;
      sink.picture(crescent, item.x + Math.cos(at) * push, y + Math.sin(at) * push, f.wL * k, f.hL * k, rot, e.darkRgb, edge, f.ax, f.ay, false);
    }
    const share = flareShare(sink);
    sink.picture(crescent, item.x, y, f.wL * k, f.hL * k, rot, WHITE, left * paintUnder(bright, bright * CHARGE_SHIELD.blockGlow, share), f.ax, f.ay, false);
    if (share > 0) sink.picture(crescent, item.x, y, f.wL * k, f.hL * k, rot, WHITE, left * bright * CHARGE_SHIELD.blockGlow * share, f.ax, f.ay, true);
  };
}

/**
 * The fusion's wave: a circle of the rules at the knight (x, y), `size` the WHOLE radius the wave reaches,
 * `t` the share of its hit span (unbroken_charge.ts lists the whole circle on every tick of the span).
 * Unlike Bulwark, the outer rim marks full reach immediately. Only the inner
 * bronze ring travels from the sheet's start over the hit span.
 * The ring is the Bulwark's own painter on its own piece; the warm ring is the same piece again inside it.
 * `paintedL`: the radius the piece was painted for (the part's setting).
 */
export function unbrokenWave(book: FrameBook, settings: SettingsOf, paintedL: number, fromL: number): WorldPainter {
  let left = 1;
  const ring = bulwarkWave(book, (sink): EffectSettings => {
    const s = settings(sink);
    return left === 1 ? s : { ...s, brightness: s.brightness * left };
  }, paintedL);
  const name = `${BULWARK_PART}/wave`;
  return (item: WorldItem, sink): void => {
    if (!(item.size > 0)) return;
    left = lightLeft(item, sink);
    if (!(left > 0)) { left = 1; return; }
    const t = clamp01(item.t);
    const start = Math.min(fromL > 0 ? fromL : 0, item.size);
    const front = item.endAt === undefined ? start + (item.size - start) * t : item.size;
    // A new shape has no previous position to interpolate. The scene gives
    // circles the displayed rider in x2/y2; a retained ring stays behind.
    const center = item.endAt === undefined && item.state === 'live'
      ? { ...item, x: item.x2, y: item.y2 } : item;
    ring(center, sink);
    const light = left * settings(sink).brightness;
    left = 1;
    const f = book(name);
    if (!f || !(paintedL > 0)) return;
    const late = clamp01((t - BULWARK.fadeFrom) / (1 - BULWARK.fadeFrom));
    const a = (1 - late * (1 - BULWARK.fadeTo)) * light;
    if (!(a > 0)) return;
    const k = (front * CHARGE_WAVE.warmAt) / paintedL;
    const share = flareShare(sink);
    sink.picture(name, center.x, center.y, f.wL * k, f.hL * k, 0, WINGS.tint, paintUnder(a * CHARGE_WAVE.warmBody, a * CHARGE_WAVE.warmGlow, share), f.ax, f.ay, false);
    // the light, added: not laid under `flashing` reduced or off (flare.ts; game-plan/GAME-PLAN-settings.md l.36); with `on` at its share, the paint raised (FLARE)
    if (share > 0) sink.picture(name, center.x, center.y, f.wL * k, f.hL * k, 0, WINGS.tint, a * CHARGE_WAVE.warmGlow * share, f.ax, f.ay, true);
  };
}
