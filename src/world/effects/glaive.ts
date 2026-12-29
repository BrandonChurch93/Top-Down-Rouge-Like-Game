/**
 * THE RIME GLAIVE IN FLIGHT (game-plan/BALANCE-weapons.md l.527: out, a turn, and back to the hand, "once per
 * leg"; game-plan/SOUND.md l.295: "flung flat from the hand"). THE LEAD'S RULING of Dec 6, 2026, 4:30 AM MT on
 * the sheet of 4:25 AM MT (assets-src/fx-glaive/proof): "RIME GLAIVE: B, the short haft (169 px of the haft out,
 * the head untouched). ... The trace twice as wide over a 1 px dark edge: yes ... The chips on the way back stay
 * as drawn. The icon on a card stays the whole cut; only the body in flight is B." NOT RULED and not built (his
 * point 4, a row of the Phase 3 list): the broad arc of ice of the plan's draft picture.
 * HIS RULING of 5:22 AM MT on the trace as built: "MY 4:30 RULING CHANGED: twice as wide over a dark edge was
 * wrong: as built the three bars in their dark boxes read as dashes of the interface ... T52, by code, no frame,
 * no megabyte: each stroke a sliver pointed at both ends (widest at its middle, no square end), a pale core in
 * the blade's own deep blue, fading toward the tail; NO black edge. If the pale floor of land 5 eats it, the
 * deep blue grows, not a box."
 *
 * The item the scene hands (src/scenes/level/model.ts, shapes: the rules' circle `glaive<n>` with `flight`,
 * src/sim/weapons/rime_glaive.ts): x, y = the glaive's ground point; x2, y2 = the knight's shown place in the
 * same picture (kit/REQUESTS.md R48); size = the hit radius, Area in it; stateSince = the tick it was thrown;
 * endAt, keptUntil = a shape the rules have let go. ITS WAY: the contract's line (B) of T52 (src/contracts/
 * world.ts l.368 to 372 on agent/contract-t52: on a flown circle `size2` is the length of its last step in L and
 * `angle` that step's way; the scene's T52 rev, model.ts: "it.size2 = Math.hypot(seen.dx, seen.dy)"). On the main
 * of T51 no way is told (`size2` 0), and this painter lays the glaive and its shadow ALONE; with the way told it
 * lays the trace behind a glaive that flies away from the knight and the chips behind one that flies to him.
 *
 * THE PICTURE is the weapon's own icon cut shorter in the haft by script (assets-src/fx-glaive/cut_flight.py; the
 * lead's rule of the haft, see hatchets.ts). The trace is flat slivers (two of the scene's unit triangles base
 * to base) and the chips flat triangles in the blade's own colours as the scripts read them: no frame more for
 * them (the common pack's room, the sheets builder's count). On the ruled sheet the chips were corners cut from the blade's own paint; a triangle of its
 * two colours is what a painter can lay of that with no frame.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { settingNumber, settingNumbers } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { eased, layShotShadow, saddleOfTheRig } from './hatchets';
import { hatchetGrip } from '../rider/index';
import { ringLeft } from './pyre';
import type { FrameBook } from './steel';
import { planShadow } from './stones';
import type { StoneShadow } from './stones';

export const GLAIVE_LOOK = 'rime_glaive';
export const GLAIVE_PART = 'fx-glaive';
/** The radius the part is cut for (assets-src/fx-glaive/part.json, size.setting). */
export const GLAIVE_PART_SETTING = 'w_glaive_radius_L';
export const GLAIVE_FRAME = `${GLAIVE_PART}/flight`;

// Frostpeak's base sheet stays loaded through a weapon-sheet retry. The
// Huskarl's lifted crescent and wrapped haft clear the fur in this pose.
const frostSteel = 'field-la5/enemy_la5_icebound_huskarl_strike';
function frostBlade(part: NonNullable<PictureSink['part']>, x: number, y: number,
  radius: number, turn: number, alpha: number): void {
  // 189 x 192. Turn the outer corner (5,15) about the short grip (41,40)
  // onto the same rotating tip that sheds the return chips.
  const [tx, ty] = GLAIVE_CUT.tip;
  const px = radius * Math.hypot(tx, ty) / Math.hypot(36, 25);
  const rot = turn + Math.atan2(ty, tx) - Math.atan2(-25, -36);
  // Split at the socket to exclude the shoulder below the grip.
  part(frostSteel, x, y, 189*px, 192*px, rot, 0x9deaff, alpha, 41/189, 40/192, false,
    x - 41*px, y - 32*px, x - 14*px, y + 23*px);
  // Repeat the exposed binding down the haft, ending inside the shadow.
  for (let i = 0; i < 3; i++) {
    const u = 41 - 17*i, v = 40 - 9*i;
    part(frostSteel, x, y, 189*px, 192*px, rot, WHITE, alpha, u/189, v/192, false,
      x + (27-u)*px, y + (23-v)*px, x + (45-u)*px, y + (47-v)*px);
  }
}

/**
 * The picture's own facts, MEASURED by the cut (assets-src/fx-glaive/pieces/flight.json; held to it by
 * tests/world/effects/glaive.test.ts): `ownRad` the turn of the line from its butt to its top in the picture,
 * `tip` where the blade's tip stands from the point it turns about, in hit radii; the blade's pale ice and its
 * cyan, the two colours cut.py read off the blade; `deep` the blade's deep blue, read off the picture in flight by
 * assets-src/fx-glaive/deep.py (pieces/deep.json).
 */
export const GLAIVE_CUT = { ownRad: -0.725866, tip: [0.729129, -0.591404] as readonly [number, number], pale: 0xfdffff, cyan: 0x4dd0ec, deep: 0x126295 } as const;

/** THE PICKS of the look, each on the ruled sheet (assets-src/fx-glaive/sheet.py l.60 to l.75) but where said, and none a number of the game. */
export const GLAIVE = {
  /** The share of the height a shot flies at (`shot_flight_height_L`) the glaive flies at. */
  low: 0.5,
  /** Whole turns a second of the rules' ticks. */
  turnsASecond: 3,
  /** A glaive thrown from the saddle is on its lane, its shadow whole, this many L from the knight; it rises to the saddle the same way as it comes home. */
  easeL: 1,
  /** The discs the shadow's soft edge is made of (as the bolts', shots.ts). */
  shadowDiscs: 3,
  /** The ticks between the starts of two slivers of the trace. */
  dashEvery: 4,
  /** The ticks of flight a sliver is long, tip to tip (less than the ticks between two: they do not touch). */
  dashOn: 3.4,
  /** The ticks a sliver lasts, thinning: the trace fades toward its tail. */
  traceTicks: 18,
  /** A sliver's width at its middle, where it is widest, in L (the lead, 5:22 AM MT: if a pale floor eats it, this grows; no box). */
  traceL: 0.1,
  /** The share of a sliver its pale heart is, in width and in length: the deep blue stands all round it. */
  traceCore: 0.5,
  /**
   * RULED by the lead on the sliver's sheet (Dec 6, 2026, 5:47 AM MT: "the newest whole, the oldest at half its length and half its breadth, even
   * steps between"): the share of its length and of its breadth a sliver is left at the tick it is gone. It shrinks about its middle, a tick's
   * part every tick from the tick it was drawn whole, so no sliver steps down a rank at once.
   */
  traceTail: 1 / 2,
  /** The ticks between two chips shed on the way back. */
  chipEvery: 3,
  /** The ticks a chip lasts: it falls to the ground, then thins. */
  chipTicks: 20,
  /** The size in L of the square of the blade a chip is a corner of; the corner itself is about half of it across. */
  chipL: 0.2,
  /** The share of that square a chip's triangle is across. */
  chipShare: 0.5,
  /** The share of its life in which a chip falls to the ground. */
  chipFall: 0.6,
  /** The share of its life over which a chip thins at its end. */
  chipThin: 0.3,
  /** How far a chip drifts to the side and along the ground as it falls, in L. */
  chipDrift: [0.3, 0.2] as readonly [number, number],
} as const;

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
/** A share from 0 to 1 that is the same for the same two whole numbers: no chance in a chip (the golden share, folded). */
const shareOf = (n: number, salt: number): number => { const v = (n * 0.6180339887498949 * (salt * 2 + 1) + salt * 0.137) % 1; return v < 0 ? v + 1 : v; };

/**
 * The L a glaive flies in a tick, STATED: the data's speed of the first rank over the rules' ticks in a second
 * (`w_glaive_speed_L_s`). The rules' own step (rank, Fletching) is not handed to a painter; by it the trace and
 * the chips reckon where the glaive was some ticks ago, so at a higher speed they lie a little closer to it than
 * it flew. The glaive itself and its shadow are laid on the rules' own place.
 */
export function glaiveStepL(): number {
  const first = settingNumbers('w_glaive_speed_L_s')[0] ?? 0;
  const ticks = ticksOf(1);
  return ticks > 0 ? first / ticks : 0;
}

/**
 * The painter of one glaive. `partRadiusL`: the radius the part is cut for (GLAIVE_PART_SETTING).
 * `ticksASecond`: the rules' ticks in a second. `stepL`: glaiveStepL(). This file reads no clock.
 */
export function rimeGlaive(book: FrameBook, partRadiusL: number, ticksASecond: number, stepL: number, shadow: () => StoneShadow = planShadow): WorldPainter {
  const [seatX, seatY] = saddleOfTheRig();
  // Only a preview without flight history needs a fallback throw limit.
  const longest = Math.max(0, ...settingNumbers('w_glaive_throw_L'));
  return (item: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): void => {
    if (item.shape !== 'circle' || !(item.size > 0) || !(partRadiusL > 0) || !(ticksASecond > 0)) return;
    const f = book(GLAIVE_FRAME);
    const part = !f && sink.part;
    if (!f && (!part || !book(frostSteel))) return;
    const left = ringLeft(item, sink);
    if (!(left > 0)) return;
    const r = item.size;
    const now = sink.now ?? item.stateSince ?? 0;
    const age = Math.max(0, now - (item.stateSince ?? now));
    const lift = settingNumber('shot_flight_height_L') * GLAIVE.low;
    const kx = item.x2, ky = item.y2;
    // Project the saddle offset onto the blade's bearing. A hard left/right
    // flip jumps across the seat when the rider crosses a returning throw.
    const distance = Math.hypot(item.x - kx, item.y - ky);
    const side = distance > 0 ? (item.x - kx) / distance : 1;
    const mounted = item.glaivePose;
    const blocked = item.state === 'blocked';
    const bearing = mounted?.bearing ?? (blocked ? item.angle : 0);
    // Freeze the blade where the rider actually caught it. Restarting at
    // the release angle would snap on any trip short of a whole turn.
    const turnAt = (a: number): number => {
      const ticks = blocked || item.state === 'catch' ? (item.until ?? now) + 1 - (item.stateSince ?? now) : a;
      return bearing + ((ticks / ticksASecond) * GLAIVE.turnsASecond % 1) * TURN - GLAIVE_CUT.ownRad;
    };
    let handX = seatX * side, handY = seatY;
    if (mounted) {
      // The upper body can finish a committed cut opposite the turning
      // mount. Seat the haft in the same forward glove as other throws.
      const grip = hatchetGrip(mounted.rider, now);
      if (grip) {
        const haft = turnAt(age) + GLAIVE_CUT.ownRad;
        handX = grip.x + r * .52 * Math.cos(haft);
        handY = grip.y + r * .52 * Math.sin(haft);
      }
    }
    /** Where a glaive whose ground point is (gx, gy) is drawn: at the saddle beside the knight, on its lane from the pick's length on. */
    const drawnAt = (gx: number, gy: number): { x: number; y: number; on: number } => {
      const on = blocked ? 1 : eased(GLAIVE.easeL > 0 ? Math.hypot(gx - kx, gy - ky) / GLAIVE.easeL : 1);
      return { x: gx + handX * (1 - on), y: gy + handY * (1 - on) - lift * on, on };
    };
    const at = drawnAt(item.x, item.y);
    layShotShadow(sink, item.x, item.y, r, left * at.on, shadow(), GLAIVE.shadowDiscs);
    // the way is told where the scene says the length of the glaive's last step (the contract's line (B)); the step the trace is laid by is that
    // one (Fletching speeds the flight), and never shorter than the data's: the tick a glaive turns in is a part step, and the trace does not leap for it
    const stepNow = Math.max(stepL, item.size2);
    if (item.size2 > 0 && stepL > 0) {
      const cos = Math.cos(item.angle), sin = Math.sin(item.angle);
      const away = cos * (item.x - kx) + sin * (item.y - ky) >= 0;
      // The last step can straddle the turn. The scene interpolates the
      // position but gives the whole tick's sinceTurn in arc. Reserve one
      // step, as for Rune Stones, rather than projecting a new leg backwards
      // through a wall. A one-frame preview has no flight history.
      const tracked = item.arc > 0 || (item.arc === 0 && item.until !== undefined &&
        item.stateSince !== undefined && item.until > item.stateSince);
      const history = tracked ? Math.max(0, item.arc - item.size2) : Infinity;
      /** The glaive's ground point `back` ticks ago, had it flown its way of now all the while. */
      const groundAt = (back: number): readonly [number, number] => [item.x - cos * stepNow * back, item.y - sin * stepNow * back];
      if (away) {
        // THE TRACE, on the way out alone: slivers where the glaive's middle passed, each thinning from the tick it was drawn
        for (let n = Math.max(0, Math.ceil((age - GLAIVE.traceTicks - GLAIVE.dashOn) / GLAIVE.dashEvery)); n * GLAIVE.dashEvery < age; n++) {
          const a0 = n * GLAIVE.dashEvery;
          const a1 = Math.min(a0 + GLAIVE.dashOn, age);
          const old = age - a1;
          if (a1 <= a0 || old >= GLAIVE.traceTicks || (age - a0) * stepNow > history) continue;
          const g0 = groundAt(age - a0), g1 = groundAt(age - a1);
          // a stroke is laid no farther back than the knight: the glaive did not fly from behind him
          if (cos * (g0[0] - kx) + sin * (g0[1] - ky) < 0) continue;
          const p0 = drawnAt(g0[0], g0[1]), p1 = drawnAt(g1[0], g1[1]);
          // a wake that dies: whole while it is drawn, then shorter and thinner by even parts to the pick's share at the tick it is gone
          const small = 1 - (1 - GLAIVE.traceTail) * (old / GLAIVE.traceTicks);
          const long = Math.hypot(p1.x - p0.x, p1.y - p0.y) * small;
          if (!(long > 0)) continue;
          const rot = Math.atan2(p1.y - p0.y, p1.x - p0.x);
          const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
          const alpha = (1 - old / GLAIVE.traceTicks) * left;
          // a sliver: two unit triangles base to base at its middle, one pointing the way it flew and one back (pointed at both ends, widest at its middle)
          const ux = Math.cos(rot), uy = Math.sin(rot);
          for (const [share, colour] of [[1, GLAIVE_CUT.deep], [GLAIVE.traceCore, GLAIVE_CUT.pale]] as const) {
            const half = (long * share) / 2, wide = GLAIVE.traceL * small * share;
            sink.add('tri', mx + (ux * half) / 2, my + (uy * half) / 2, half, wide, rot, colour, alpha);
            sink.add('tri', mx - (ux * half) / 2, my - (uy * half) / 2, half, wide, rot + Math.PI, colour, alpha);
          }
        }
      } else {
        // THE CHIPS, on the way back alone: one shed from the blade's tip on every pick's tick, fallen to the ground under where it was shed
        const fold = Math.abs(Math.trunc(item.id)) % 64;
        for (let n = Math.max(0, Math.ceil((age - GLAIVE.chipTicks) / GLAIVE.chipEvery)); n * GLAIVE.chipEvery <= age; n++) {
          const born = n * GLAIVE.chipEvery;
          const old = age - born;
          if (old < 0 || old >= GLAIVE.chipTicks || old * stepNow > history) continue;
          const g = groundAt(old);
          // The rider can gallop away from the turn. The blade's history
          // above, not distance to the moving hand, bounds the return.
          if (!tracked && Math.hypot(g[0] - kx, g[1] - ky) > longest) continue;
          const then = drawnAt(g[0], g[1]);
          const rot = turnAt(born);
          const tx = GLAIVE_CUT.tip[0] * r, ty = GLAIVE_CUT.tip[1] * r;
          const sx0 = then.x + tx * Math.cos(rot) - ty * Math.sin(rot), sy0 = then.y + tx * Math.sin(rot) + ty * Math.cos(rot);
          const key = n + fold * 7;
          const fall = Math.min(old / (GLAIVE.chipTicks * GLAIVE.chipFall), 1) ** 2;
          const cx = sx0 + (shareOf(key, 1) - 0.5) * GLAIVE.chipDrift[0] * fall;
          const cy = sy0 + (g[1] - sy0) * fall + (shareOf(key, 2) - 0.5) * GLAIVE.chipDrift[1] * fall;
          const size = GLAIVE.chipL * GLAIVE.chipShare * (0.7 + 0.6 * shareOf(key, 3));
          const turn = shareOf(key, 4) * TURN + old * 0.2 * (1 - fall);
          const alpha = Math.min(1, (GLAIVE.chipTicks - old) / (GLAIVE.chipTicks * GLAIVE.chipThin)) * left;
          sink.add('tri', cx, cy, size, size, turn, GLAIVE_CUT.cyan, alpha);
          sink.add('tri', cx, cy, size * 0.5, size * 0.5, turn, GLAIVE_CUT.pale, alpha);
        }
      }
    }
    const k = r / partRadiusL;
    // it turns with the clock on both sides of the knight: the scene hands no way of the throw, and a mirror by the
    // side of him the glaive is on would flip in mid flight as he rides past it
    if (f) sink.picture(GLAIVE_FRAME, at.x, at.y, f.wL * k, f.hL * k, turnAt(age), WHITE, left, f.ax, f.ay, false);
    else if (part) frostBlade(part, at.x, at.y, r, turnAt(age), left);
  };
}
