// THE UNBROKEN CHARGE (the fusion of the Knight's Lance and the Iron Bulwark): THE PAINTER OF A SHEET.
// The lead's order of Dec 4, 2026, 9:30 PM MT (the mapper's row O961): "the Unbroken Charge has no look and
// its tells draw nothing (no line of src/world/effects names it): a sheet of its look from the plans own
// words first, by script from kept pieces where they serve, before any take". This file stands under dev/:
// src/world/effects/index.ts names no line of it and the game loads none. The dev page (dev.ts, chargeHere)
// lays stand-ins of the shapes the rules lay for the fusion (src/sim/weapons/unbroken_charge.ts) in a COPY of
// the state's list and names this painter for the look `unbroken_charge`. KEPT PIECES ALONE, every one
// already in the common pack: the Lance's thrust (fx-lance), the Bulwark's wave (fx-bulwark), one crescent
// of the steel line's pulse (fx-pulse) and the guard's spark (fx-steel). No take, no new frame.
//
// What the plan says of its look (all there is):
//   game-plan/GAME-PLAN-systems.md l.223: "Facing, and around the knight | Shielded while galloping; each
//     lance hit sends a shockwave."
//   game-plan/BALANCE-weapons.md l.1099: "Keeps from the Lance: jab and couched thrust on the facing ...
//     From the Bulwark: the shockwave and the block."; l.1100: "one wave round the knight (one per attack,
//     not per foe). While couched, the shield blocks one enemy hit every `f_unbroken_block_every_s`
//     (Shielded while galloping); not couched, it does not block."; l.1101: "Couched lane 6.0 L";
//     l.1239: "Unbroken Charge as Lance and Bulwark"; l.1208: the six fusions hold their light down inside
//     a danger mark.
//   game-plan/SOUND.md l.346 (W072): "the lance lands and the shield answers ... a deep plate-backed boom
//     leaving on all sides with a warm ring of bronze inside it".
//
// Every painter is a function of its item, of the words the page hands it and of the sink: no clock of the
// wall, no random number, no memory. No length, speed or time of the game is typed here: every figure below
// is a share (of the wave's radius, of the knight's body, of a turn, of a light).
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { proseNumber, settingNumber } from '../../../data/index';
import { flareShare, paintUnder } from '../flare';
import { BULWARK, BULWARK_PART, BULWARK_PART_SETTING, bulwarkWave } from '../open';
import { LANCE_PART_SETTING, lanceThrust } from '../starters';
import { PULSE_PART, WINGS } from '../mutations';
import { PART as STEEL_PART } from '../steel';
import type { EffectSettings, FrameBook, SettingsOf } from '../steel';
import { lightLeft, listed } from '../weapons';
import { edgeAndShadow } from '../../bodies/plan';

const TURN = Math.PI * 2;
const WHITE = 0xffffff;

/** The look: the fusion's id of the data, as the rules name its shapes (unbroken_charge.ts l.140). */
export const CHARGE_LOOK = 'unbroken_charge';

/** The words the page hands the sheet's painter: the offers of the sheet, side by side. */
export interface ChargeWords {
  /** `whole`: the Bulwark's ring laid on the rules' circle as it is listed (the whole radius on every tick of the hit span); `thrown`: the ring's front run out by the painter, as the Bulwark's own front runs. */
  wave: 'whole' | 'thrown';
  /** The warm ring inside the wave (SOUND.md l.346). */
  warm: boolean;
  /** The share of the block's flash that is gone; under 0: no block on this tick. */
  block: number;
  /** The fusion's light held down inside a danger mark (BALANCE-weapons.md l.1208): the scene's sink does it for a painter that says the word. */
  dim: boolean;
  /** The dark edge round the ready crescent (U7); absent: laid. `false`: the crescent as the sheet of Dec 5 showed it, for a still to be laid beside. */
  edge?: boolean;
}
export const CHARGE_WORDS: ChargeWords = { wave: 'thrown', warm: true, block: -1, dim: true };

// PICKS U1 to U6 of the sheet, each with the plan's line above:
export const CHARGE = {
  /**
   * U1 (BALANCE-weapons.md l.1239 "as Lance and Bulwark"): the wave's front runs from the Bulwark's own start
   * (the data's view `w_bulwark_wave_from_L`, src/sim/weapons/iron_bulwark.ts l.74) to the rules' circle over
   * the circle's listed life, evenly, as the Bulwark's does; the rules of the fusion list the WHOLE circle on
   * every tick (unbroken_charge.ts l.118), so the running is the painter's. Nothing typed.
   */
  /** U2 (SOUND.md l.346 "a warm ring of bronze inside it"): the same ring once more inside the front, at this share of the front's radius, in the warm gold the holy line's wings are tinted (mutations.ts, WINGS.tint: a colour the game shows already), at these shares of the ring's own paint and light. */
  warmAt: 0.66,
  warmBody: 0.55,
  warmGlow: 0.5,
  /**
   * U3 (BALANCE-weapons.md l.1100 "While couched, the shield blocks ... (Shielded while galloping)"): while
   * the shield stands ready ONE crescent of the steel line's pulse stands before the knight on his facing:
   * its farthest paint this many of the knight's body radii from his middle, lifted this many of them over
   * his feet (the shield is at his chest, not on the floor), at this share of its paint. A broken arc that
   * touches him, no closed loop (game-plan/LEAD-RULINGS.md l.377). It stands; it does not turn or breathe.
   */
  shieldAt: 3.1,
  shieldLift: 1.5,
  shieldRest: 0.6,
  /** U4 (the same line; SOUND.md l.346 "the shield also blocks"): on a block the crescent stands at its whole paint with its light added, thrown out by this share of its radius over the flash and back to rest by the flash's end; the guard's spark (fx-steel, the spark a guarded hit shows) on the crescent's middle, this large of its painted size. */
  blockOut: 0.18,
  blockGlow: 0.9,
  sparkScale: 1.15,
  /**
   * U7 (the lead's order of Dec 5, 2026, 2:05 AM MT on the sheet's own fault, "the ready crescent all but lost on
   * a pale floor (give it the dark edge the game's bodies have, Brandon's pick of Dec 4 ...)"): THE DARK EDGE.
   * No new frame: under the crescent the same piece is laid `edgeCopies` times in the bodies' dark edge colour
   * (game-plan/BALANCE-feel.md l.214 `edge_dark_rgb`, read by src/world/bodies/plan.ts), each pushed out from
   * the crescent's place by `edgeOut` of the bodies' whole dark edge (`edge_dark_L`, the same line), evenly
   * round a turn, at `edgeAlpha` of the crescent's own paint: paint, never light, and not dimmed alone (it
   * follows the crescent's paint, so no edge stands where no crescent does).
   */
  edgeCopies: 12,
  edgeOut: 1,
  edgeAlpha: 1,
  /**
   * With the edge the crescent's own paint stands this far from its rest toward full. The copies of the edge lie
   * under the whole crescent, and a crescent at its rest's thin paint over them is a slate-grey blade (SEEN on the
   * stills of Dec 5, 3:58 AM MT: one thing reads as another): the bodies' edge is a dark line round a body of its
   * own colour, so the crescent over its edge is painted thicker.
   */
  edgeFill: 0.75,
  /** The middle of the pulse's first crescent as it was cut, a share of a turn clockwise on the screen from the right (assets-src/fx-pulse/pieces/index.json, firstMiddleDeg): a fact of the piece. */
  crescentAt: 47 / 360,
  /** Where on the crescent's radius its paint's middle lies, a share (the same file: nearestPx and farthestPx over radiusPx). */
  crescentMid: 0.82,
} as const;

function clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }

/** As weapons.ts `fading` (not exported): the painter's brightness is the player's times what is left of the shape's light after the rules' list let it go. */
function fading(settings: SettingsOf, make: (settings: SettingsOf) => WorldPainter): WorldPainter {
  let left = 1;
  const inner = make((sink): EffectSettings => {
    const s = settings(sink);
    return left === 1 ? s : { ...s, brightness: s.brightness * left };
  });
  return (item, sink): void => {
    left = lightLeft(item, sink);
    if (left > 0) inner(item, sink);
    left = 1;
  };
}

/**
 * The fusion's painter over a frame book. It reads the rules' shapes as they are laid today:
 *   a capsule, phase `live`: the thrust on its lane (x, y the knight; x2, y2 the lane's far end; size its half
 *     width; t the share of the hit window): THE LANCE'S THRUST, the same painter on the same pieces, as long
 *     as the lane the rules hit in (the jab's or the couched lane's), no longer;
 *   a circle, phase `live`: the wave (x, y the knight; size the WHOLE radius; t the share of the hit span):
 *     THE BULWARK'S RING, its front run out by the painter (`thrown`) or standing on the circle (`whole`),
 *     with the warm ring inside it;
 *   a sector, phase `armed`: THE SHIELD, READY (a shape the rules do NOT lay today: the sheet's offer of the
 *     seam; x, y the knight; angle his facing): one crescent before him;
 *   any shape of phase `tell`: NOTHING, as the parents' wind-ups (weapons.ts, notTell; the lead's order of
 *     Dec 3, 2026, 2:35 PM MT).
 * `bodyL`: the knight's body radius (`rider_body_radius_L`); `pulseL`: the radius the crescents were laid for.
 */
export function chargePainter(book: FrameBook, settings: SettingsOf, words: () => ChargeWords, bodyL: number, pulseL: number): WorldPainter {
  const thrust = fading(settings, (s) => lanceThrust(book, s, settingNumber(LANCE_PART_SETTING)));
  const ring = fading(settings, (s) => bulwarkWave(book, s, settingNumber(BULWARK_PART_SETTING)));
  const waveName = `${BULWARK_PART}/wave`;
  const crescent = `${PULSE_PART}/crescent-1`;
  const spark = `${STEEL_PART}/guard-1`;
  const painter = (item: WorldItem, sink: WorldSink): void => {
    if (item.state === 'tell') return;
    const w = words();
    if (item.shape === 'capsule') { thrust(item, sink); return; }
    if (item.shape === 'circle') {
      if (!(item.size > 0)) return;
      const t = clamp01(item.t);
      const start = Math.min(proseNumber('w_bulwark_wave_from_L'), item.size);
      const front = w.wave === 'thrown' && item.endAt === undefined ? start + (item.size - start) * t : item.size;
      ring({ ...item, size: front }, sink);
      const f = book(waveName);
      const painted = settingNumber(BULWARK_PART_SETTING);
      if (!w.warm || !f || !(painted > 0)) return;
      const left = lightLeft(item, sink) * settings(sink).brightness;
      const late = clamp01((t - BULWARK.fadeFrom) / (1 - BULWARK.fadeFrom));
      const a = (1 - late * (1 - BULWARK.fadeTo)) * left;
      const k = (front * CHARGE.warmAt) / painted;
      if (a > 0) {
        // as the game lays it (unbroken.ts; flare.ts, FLARE): the light at its share with Flashing on, the paint under it raised; not laid under `reduced` and `off`
        const share = flareShare(sink);
        sink.picture(waveName, item.x, item.y, f.wL * k, f.hL * k, 0, WINGS.tint, paintUnder(a * CHARGE.warmBody, a * CHARGE.warmGlow, share), f.ax, f.ay, false);
        if (share > 0) sink.picture(waveName, item.x, item.y, f.wL * k, f.hL * k, 0, WINGS.tint, a * CHARGE.warmGlow * share, f.ax, f.ay, true);
      }
      return;
    }
    if (item.shape === 'sector' && item.state === 'armed') {
      const f = book(crescent);
      if (!f || !(bodyL > 0) || !(pulseL > 0)) return;
      const bright = clamp01(settings(sink).brightness);
      const hit = w.block >= 0 && w.block < 1;
      // out and back over the flash: thrown out by its middle, at rest again at its end
      const out = hit ? CHARGE.blockOut * 4 * w.block * (1 - w.block) : 0;
      const r = bodyL * CHARGE.shieldAt * (1 + out);
      const k = r / pulseL;
      const y = item.y - bodyL * CHARGE.shieldLift;
      const rot = item.angle - CHARGE.crescentAt * TURN;
      const rest = CHARGE.shieldRest;
      const thin = hit ? rest + (1 - rest) * (1 - w.block) : rest;
      const paint = w.edge !== false ? thin + (1 - thin) * CHARGE.edgeFill : thin;
      // U7: the dark edge first, under the crescent
      if (w.edge !== false) {
        const e = edgeAndShadow();
        const out = (e.darkInsideL + e.darkOutsideL) * CHARGE.edgeOut;
        for (let i = 0; i < CHARGE.edgeCopies; i++) {
          const at = (i / CHARGE.edgeCopies) * TURN;
          sink.picture(crescent, item.x + Math.cos(at) * out, y + Math.sin(at) * out, f.wL * k, f.hL * k, rot, e.darkRgb, paint * bright * CHARGE.edgeAlpha, f.ax, f.ay, false);
        }
      }
      sink.picture(crescent, item.x, y, f.wL * k, f.hL * k, rot, WHITE, paint * bright, f.ax, f.ay, false);
      if (!hit) return;
      sink.picture(crescent, item.x, y, f.wL * k, f.hL * k, rot, WHITE, CHARGE.blockGlow * (1 - w.block) * bright, f.ax, f.ay, true);
      const s = book(spark);
      if (!s) return;
      const mx = item.x + Math.cos(item.angle) * r * CHARGE.crescentMid, my = y + Math.sin(item.angle) * r * CHARGE.crescentMid;
      sink.picture(spark, mx, my, s.wL * CHARGE.sparkScale, s.hL * CHARGE.sparkScale, 0, WHITE, (1 - w.block) * bright, s.ax, s.ay, true);
    }
  };
  // the word is read when the painter is named: the page names it again for the other offer
  return words().dim ? listed(painter) : painter;
}
