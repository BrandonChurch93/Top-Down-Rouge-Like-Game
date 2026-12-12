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
// THE SHIELD (ready while couched, and its flash on a block) is NOT here: the rules lay no shape for it and
// the scene lists none; the lead asked the scene's builder for the two seams on Dec 5, 2026, 2:05 AM MT. The
// sheet's painter of it stays under dev/ (dev/unbroken.ts) until the seams stand.
// NO FOE'S MARK is drawn by the wave's piece: its soft outer edge lies past the circle that hits (measured
// on the sheet: 1.09 to 1.12 of it; the rim itself on the circle), which on the rider's own weapon is the
// rim's claim and on a foe's mark would be a fault (the lead's word of the same mail).
//
// A function of its item and of the sink: no clock of the wall, no random number, no memory. No length, speed
// or time of the game is typed here: every figure below is a share.
import type { WorldItem, WorldPainter } from '../../contracts/world';
import { flareShare, paintUnder } from './flare';
import { WINGS } from './mutations';
import { BULWARK, BULWARK_PART, bulwarkWave } from './open';
import type { EffectSettings, FrameBook, SettingsOf } from './steel';
import { UNBROKEN_CHARGE, lightLeft } from './weapons';

/** The look: the fusion's id of the data, as the rules name its shapes (src/sim/weapons/unbroken_charge.ts). */
export const CHARGE_LOOK = UNBROKEN_CHARGE;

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

function clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }

/**
 * The fusion's wave: a circle of the rules at the knight (x, y), `size` the WHOLE radius the wave reaches,
 * `t` the share of its hit span (unbroken_charge.ts lists the whole circle on every tick of the span).
 * U1 (BALANCE-weapons.md l.1239 "as Lance and Bulwark"): THE FRONT IS RUN OUT BY THE PAINTER, evenly over the
 * circle's listed life, from the Bulwark's own start (`fromL`: the data's `w_bulwark_wave_from_L`, as
 * src/sim/weapons/iron_bulwark.ts starts its wave) to the rules' circle; once the list let the circle go
 * (`endAt`) the ring stands on the whole circle and goes out with the shape's light (weapons.ts, lightLeft).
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
    ring({ ...item, size: front }, sink);
    const light = left * settings(sink).brightness;
    left = 1;
    const f = book(name);
    if (!f || !(paintedL > 0)) return;
    const late = clamp01((t - BULWARK.fadeFrom) / (1 - BULWARK.fadeFrom));
    const a = (1 - late * (1 - BULWARK.fadeTo)) * light;
    if (!(a > 0)) return;
    const k = (front * CHARGE_WAVE.warmAt) / paintedL;
    const share = flareShare(sink);
    sink.picture(name, item.x, item.y, f.wL * k, f.hL * k, 0, WINGS.tint, paintUnder(a * CHARGE_WAVE.warmBody, a * CHARGE_WAVE.warmGlow, share), f.ax, f.ay, false);
    // the light, added: not laid under `flashing` reduced or off (flare.ts; game-plan/GAME-PLAN-settings.md l.36); with `on` at its share, the paint raised (FLARE)
    if (share > 0) sink.picture(name, item.x, item.y, f.wL * k, f.hL * k, 0, WINGS.tint, a * CHARGE_WAVE.warmGlow * share, f.ax, f.ay, true);
  };
}
