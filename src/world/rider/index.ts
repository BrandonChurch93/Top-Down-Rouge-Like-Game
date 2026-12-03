// The painted rider: the knight on the Destrier, laid in layers in the place of the scene's stand-in
// (kind `rider`). Painted keys: the horse's body and legs (six of a gallop, two of a halt), the mane and the
// tail (three each), the knight's upper body with his lance (one), the cape streaming (three) and hanging
// (three); kit/03 l.96, game-plan/ENEMIES-animation.md l.36. The code picks the keys by the tick of the rules
// and by the rider's speed, lifts and leans the knight with the horse's stride, mirrors and squashes the turn
// (`facing_flip_s`), throws him back on a hit (`rider_hit_recoil_L` over `rider_hit_recoil_s`), and lays the
// contact shadow and the outline pair (LR323, LR113, LR114; game-plan/BALANCE-feel.md, Mounted rider edge and
// contact shadow).
//
// It keeps no memory and reads no clock but `sink.now`: the same run gives the same pictures, live or replayed.
// Where the layers join is rig.json, made from the pictures by assets-src/rider/build-rig.py.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { proseNumber, settingNumber } from '../../data/index';
import { stepHz } from '../../sim/contract/ticks';
import * as world from '../index';
import { lineColour, lineNumber, regularClipTable } from '../bodies/plan';
import rigJson from './rig.json';

/** A frame's size in L and its anchor as shares of it (the sheets' `frameInfo`). */
export type FrameBook = (name: string) => { wL: number; hL: number; ax: number; ay: number } | null;

export const PACK = 'common';
export const MOUNT = 'mount-destrier';
export const KNIGHT = 'rider';
/** The contact shadow every body stands on (assets-src/body-common/, made by code). */
export const SHADOW_FRAME = 'body-common/shadow';

/** Where the layers join on one key of the horse; `rise` (L) and `lean` (radians) are the knight's on that key. */
interface Join { seat: number[]; withers: number[]; poll: number[]; dock: number[]; maneRot: number; rise: number; lean: number }
const RIG = rigJson as unknown as {
  gallop: string[]; halt: string[]; states: Record<string, Join>;
  mane: string[]; tail: string[]; cape: string[]; capeHang: string[]; collar: number[];
  haltTurn: { tail: number; swing: number; cape: number };
};

const WHITE = 0xffffff;
const PER_CENT = 100;
/** A whole turn of a swing, in radians: a unit of angle, not a number of the game. */
const TURN = Math.PI * 2;
/** The middle of a tick, as a share of it: where the turn's width is read, so that no picture lays a width of nothing. */
const MID_TICK = 0.5;
/** How many times a layer's shape is laid round its place for a line of the hurt's outline: a count of lays, not a number of the game. */
const RING_LAYS = 12;

/** What the rider's painter reads of the plan, each by its name. */
export interface RiderPlan {
  /** Keys a second of the gallop and of the halt. */
  gallopRate: number;
  haltRate: number;
  /** `knight_ride_speed_L_s`: the speed at which the cape streams level. */
  rideSpeed: number;
  /** `facing_flip_s`, `rider_hit_recoil_s` in ticks; `rider_hit_recoil_L`. */
  flipTicks: number;
  recoilTicks: number;
  recoilL: number;
  /** `reduce_motion_rider_hit_jolt_L`: the throw of a hit while Reduce Motion is on (GAME-PLAN-settings.md l.97). */
  steadyJoltL: number;
  shadowWL: number;
  shadowRgb: number;
  shadowAlpha: number;
  /** The share a rider at no health is drawn at. */
  downAlpha: number;
  /** The hurt's outline (kit/addenda/012-sizes-and-lengths.md, rule 7); see `riderPlan`. */
  hurt: HurtPlan;
}

/** The hurt's outline, each number by its name: widths in L, colours 0xRRGGBB, the stopgap's length in ticks. */
export interface HurtPlan {
  /** How far outside the paint the rig's own dark edge ends: where the outline's pale line begins. */
  fromL: number;
  /** The pale line's width at its least and at the tick of the hit. */
  leastL: number;
  peakL: number;
  /** The dark line outside the pale one. */
  rimL: number;
  pale: number;
  dark: number;
  /** `safety_after_hit_s` in ticks: the outline's length where the item carries no `endAt` (the stopgap). */
  safetyTicks: number;
  /** `reduce_motion_rider_hit_tint_s` in ticks: how long the steady tint of Reduce Motion stands in the recoil's place. */
  tintTicks: number;
}

let plan: RiderPlan | null = null;
export function riderPlan(): RiderPlan {
  if (plan) return plan;
  const clips = regularClipTable();
  const hz = stepHz();
  plan = {
    // PICK (game-plan/ENEMIES-animation.md l.36 gives the mount painted gallop keys and no rate of its own;
    // game-plan/ENEMIES-behaviours.md, The animation set, row Move: `regular_move_pose_rate_per_s`): the
    // gallop steps its keys at the Sprint rate of the regulars' walk, the halt at their idle's rate.
    gallopRate: clips.movePoseRate.Sprint,
    haltRate: clips.idlePoseRate,
    rideSpeed: settingNumber('knight_ride_speed_L_s'),
    flipTicks: settingNumber('facing_flip_s') * hz,
    recoilTicks: settingNumber('rider_hit_recoil_s') * hz,
    recoilL: settingNumber('rider_hit_recoil_L'),
    steadyJoltL: proseNumber('reduce_motion_rider_hit_jolt_L'),
    shadowWL: lineNumber('contact_shadow_w_L'),
    shadowRgb: lineColour('contact_shadow_rgb'),
    shadowAlpha: lineNumber('contact_shadow_alpha_pct') / PER_CENT,
    // PICK (game-plan/BALANCE-feel.md l.214 names one share of alpha, the contour's; the plan gives the fallen
    // rider none): the rider at no health is drawn at that share, as the bodies draw one that cannot be hit.
    downAlpha: lineNumber('edge_contour_alpha_pct') / PER_CENT,
    hurt: {
      // Rule 7 gives the least width (`edge_dark_L`) and leaves colour and strength to the painter.
      // PICK (game-plan/BALANCE-feel.md l.214 and l.215, the rig's own two lines; l.217, `not a larger
      // dangerous-looking outline`; kit/06-ASSETS.md l.318, the danger colour on no body): the outline is the
      // rig's own pair laid once more round him, outside his dark edge: a pale line in `edge_ivory_rgb` and,
      // outside it, a dark line in `edge_dark_rgb` as wide as the ivory companion (`edge_ivory_L`), so that the
      // pale line reads on a pale floor as on a dark one. The pale line is `edge_dark_L` wide at its least and
      // that and the rig's whole edge pair (`edge_dark_L` and `edge_ivory_L`) wider at the tick of the hit.
      // To change it for Brandon's eye: these lines, each a name of the plan.
      fromL: lineNumber('edge_dark_L') - lineNumber('edge_dark_inside_L'),
      leastL: lineNumber('edge_dark_L'),
      peakL: lineNumber('edge_dark_L') + lineNumber('edge_dark_L') + lineNumber('edge_ivory_L'),
      rimL: lineNumber('edge_ivory_L'),
      pale: lineColour('edge_ivory_rgb'),
      dark: lineColour('edge_dark_rgb'),
      safetyTicks: settingNumber('safety_after_hit_s') * hz,
      tintTicks: proseNumber('reduce_motion_rider_hit_tint_s') * hz,
    },
  };
  return plan;
}

/** The moment of the rider, as R9 of kit/REQUESTS.md asks the scene to give it; each absent until then. */
export interface RiderMoment {
  /** L a second; 0 at a halt. Absent: the scene does not say, and he is drawn at a gallop. */
  speed: number | undefined;
  /** The tick of the last hit, and the direction away from who dealt it (the item's `angle`). */
  hitAt: number | undefined;
  /** The tick the facing last changed. */
  since: number | undefined;
  /**
   * The tick of the facing change before `since`: the item's `sinceBefore` (kit/REQUESTS.md R22; the scene gives
   * it from his second turn on). Absent, a turn starts from the old facing's full width.
   */
  before: number | undefined;
  /**
   * The tick a whole flip to his facing would have begun for him to stand where he stands: the item's
   * `turnFrom` (src/contracts/world.ts; the scene gives it from his first turn on). With it a third turn inside
   * a second starts where the second stood, which `sinceBefore` alone cannot tell; where an item carries none
   * the painter goes by `before`.
   */
  from: number | undefined;
  /**
   * The tick the safety his last hit began ends (the rules' `rider.safetyUntil` as that hit set it:
   * `safety_after_hit_s` or `lord_hit_grace_s`): the item's `endAt`, asked of the scene (kit/REQUESTS.md R63;
   * the scene's builder's SCENE 29 gives it wherever it gives `hitAt`). Absent where the scene gives none:
   * the outline then ends `safety_after_hit_s` after `hitAt` (HurtPlan).
   */
  end: number | undefined;
  /**
   * True while Reduce Motion is on: the outline holds one width and he is not thrown (GAME-PLAN-settings.md
   * l.96, l.97; addendum 012 rule 7). The scene's word for it (R63, SCENE 29) is the bit `reduceMotion` of the
   * item's `flags`.
   */
  steady: boolean;
  /**
   * True while the hit's steady tint stands (GAME-PLAN-settings.md l.97, `a steady 0.15 s outline tint`; the
   * scene's builder times it by `reduce_motion_rider_hit_tint_s` and says it by a bit of the item's `flags`,
   * asked of it Dec 3, 2026, 12:14 PM MT). Absent on a tree whose `FLAG` names no such bit: the painter then
   * times it itself while `steady` (HurtPlan.tintTicks, the stopgap).
   */
  tint: boolean | undefined;
}
export function momentOf(item: WorldItem): RiderMoment {
  // PICK, a stopgap (the lead's word of 9:41 AM MT, Dec 3, 2026; kit/REQUESTS.md R63): on a tree whose scene
  // gives no `endAt` the outline lasts `safety_after_hit_s` from `hitAt`, and on a tree whose `FLAG`
  // (src/world/sheets/words.ts, the sheets' owner's) holds no `reduceMotion` no item is steady: he pulses and is
  // thrown under every setting. The bit is read by its name and never typed here, so both end by themselves
  // when the scene's rev and the sheets' word are on one tree. To undo then: the cast below, for `world.FLAG`'s own name.
  const bit = (world.FLAG as { reduceMotion?: number }).reduceMotion;
  // PICK, a stopgap of the same kind (the lead's word of 12:10 PM MT, Dec 3, 2026: the scene carries the steady
  // state of the hit's tint and reads `reduce_motion_rider_hit_tint_s`; the painter draws it): until `FLAG`
  // names that bit the painter times the tint itself under Reduce Motion. To undo then: this cast for the
  // bit's own name, and `tintTicks` out of HurtPlan.
  const tintBit = (world.FLAG as { hitTint?: number }).hitTint;
  return {
    speed: item.speed, hitAt: item.hitAt, since: item.since, before: item.sinceBefore,
    from: item.turnFrom, end: item.endAt,
    steady: bit !== undefined && (item.flags & bit) !== 0,
    tint: tintBit === undefined ? undefined : (item.flags & tintBit) !== 0,
  };
}

/** There and back over a row of keys: 0, 1, 2, 1, 0, 1, ... */
export function pingPong(step: number, keys: number): number {
  if (keys < 2) return 0;
  const lap = (keys - 1) * 2;
  const at = ((Math.floor(step) % lap) + lap) % lap;
  return at < keys ? at : lap - at;
}

/** What is laid of the rig at a moment: the keys, the turn's width and the throw of a hit. */
export interface RiderPose {
  halted: boolean;
  state: string;
  mane: string;
  tail: string;
  /** The cape's key: one of the streaming three at a gallop, one of the hanging three at a halt. */
  cape: string;
  /** The turn of the tail and of the cape about their roots, for a rider looking right. */
  tailRot: number;
  capeRot: number;
  /** From -1 to 1: the facing times the share of the squash flip. */
  width: number;
  /** The throw of a hit, in L. */
  dx: number;
  dy: number;
  /** The width of the pale line of the hurt's outline, in L; 0 where none is laid. */
  hurt: number;
}

/**
 * True while the hit's steady tint is drawn: under Reduce Motion only, by the scene's word where the item can
 * carry it, else by the stopgap's count. PICK (GAME-PLAN-settings.md l.97 is Reduce Motion's line; l.36 asks
 * of `reduced` no tint): where the moment is not steady the tint changes nothing, since the one pulse stands
 * at its widest over those ticks already, and a held width would end in a cut. To undo: the first line.
 */
export function tinted(m: RiderMoment, now: number, h: HurtPlan): boolean {
  if (!m.steady) return false;
  if (m.tint !== undefined) return m.tint;
  return m.hitAt !== undefined && now >= m.hitAt && now < m.hitAt + h.tintTicks;
}

/**
 * The hurt's outline at a moment (kit/addenda/012-sizes-and-lengths.md, rule 7): laid from the tick of the hit
 * to the end of the safety that hit began, never thinner than `edge_dark_L`. PICK (game-plan/GAME-PLAN-systems.md
 * l.106, `a visible outline pulse`; the rule leaves its strength to the painter): one pulse a hit. It stands
 * widest on the tick of the hit and draws in to its least width as the safety runs out, fast at first and
 * slowly at the last, so its width tells how much of the safety is left; on the tick the safety ends it is
 * gone. It changes its width only and never its brightness, so it is no flash (GAME-PLAN-systems.md l.608).
 * PICK (rule 7: with Reduce Motion on it `holds one strength from its start to its end ... and line 97 stands
 * as written`; GAME-PLAN-settings.md l.97, `rider hit recoil becomes a steady 0.15 s outline tint`; the lead's
 * word of 12:10 PM MT, Dec 3, 2026: build the two steps, marked PICK, named to the manager): two steady steps
 * and a cut between them, no pulse. `steady` (Reduce Motion): the outline at its least width, `edge_dark_L`,
 * from the hit to the safety's end, one strength. While the hit's tint stands (`tinted`): the widest width,
 * the one full motion has on the tick of the hit, steady, in the recoil's place. So the line ends at its
 * thinnest, as full motion's does. To undo: the two lines below that return `peakL` and `leastL`.
 */
export function hurtWidth(m: RiderMoment, now: number, h: HurtPlan): number {
  if (m.hitAt === undefined) return 0;
  const end = m.end !== undefined ? m.end : m.hitAt + h.safetyTicks;
  if (!(now >= m.hitAt && now < end)) return 0;
  if (tinted(m, now, h)) return h.peakL;
  if (m.steady) return h.leastL;
  const left = (end - now) / (end - m.hitAt);
  return h.leastL + (h.peakL - h.leastL) * left * left;
}

export function poseAt(item: WorldItem, now: number, p: RiderPlan = riderPlan(), m: RiderMoment = momentOf(item)): RiderPose {
  const down = (item.flags & world.FLAG.down) !== 0;
  const halted = down || m.speed === 0;
  const seconds = now / stepHz();
  let state: string, mane: string, tail: string, cape: string, tailRot = 0, capeRot = 0;
  if (halted) {
    const step = down ? 0 : seconds * p.haltRate;
    state = RIG.halt[Math.floor(step) % RIG.halt.length]!;
    mane = RIG.mane[0]!;
    tail = RIG.tail[pingPong(step, RIG.tail.length)]!;
    cape = RIG.capeHang[pingPong(step + 1, RIG.capeHang.length)]!;
    // the tail is turned down and the cape is the painted hanging one; both swing a little by the tick, so a
    // halt is never a still picture
    const swing = down ? 0 : Math.sin(seconds * p.haltRate / RIG.halt.length * TURN) * RIG.haltTurn.swing;
    tailRot = RIG.haltTurn.tail + swing;
    capeRot = -swing;
  } else {
    const step = seconds * p.gallopRate;
    state = RIG.gallop[Math.floor(step) % RIG.gallop.length]!;
    mane = RIG.mane[pingPong(step, RIG.mane.length)]!;
    tail = RIG.tail[pingPong(step + 1, RIG.tail.length)]!;
    cape = RIG.cape[pingPong(step / 2, RIG.cape.length)]!;
    // between gallop and halt the cape and the tail fall with the speed the rules give him (they bring him to a
    // stand over `rider_stop_s` and up over `rider_accel_s`): at the whole riding speed they stream level, at
    // none they lie as the hanging ones do. Read off the item alone: the painter keeps nothing.
    if (m.speed !== undefined && p.rideSpeed > 0 && m.speed < p.rideSpeed) {
      const slack = 1 - m.speed / p.rideSpeed;
      capeRot = RIG.haltTurn.cape * slack;
      tailRot = RIG.haltTurn.tail * slack;
    }
  }
  // the squash flip: the width runs from the old facing through nothing to the new one over `facing_flip_s`.
  // It steps by the whole tick of the rules and is read at the middle of that tick, so the steps stand evenly
  // either side of nothing and no picture lays a rider of no width: the least is one part in `flipTicks` of his
  // width. The scene draws between ticks too (the draw's alpha: `sink.now` is then no whole number), and a
  // width that ran on between the ticks passed through nothing there (MEASURED by Q1, seed 20261202, tick 151
  // and a half: every layer but the shadow at width 0); so the flip does not run between ticks.
  // A turn begun while the turn before it was not done starts where that one stood, and runs back at the same
  // pace: no jump of width on the tick of the second turn.
  let width: number = item.facing;
  if (m.since !== undefined && p.flipTicks > 0) {
    let from = -item.facing;
    let begun = m.since;
    if (m.from !== undefined) {
      // the scene's own count of where he stands: one plain flip from that tick, however many turns lie in it
      begun = m.from;
    } else if (m.before !== undefined) {
      const done = (m.since - m.before) / p.flipTicks;
      if (done >= 0 && done < 1) from = item.facing * (1 - 2 * done);
    }
    const t = (Math.floor(now) - begun + MID_TICK) / p.flipTicks;
    const w = from + item.facing * 2 * t;
    if (Math.floor(now) >= m.since && w * item.facing < 1) width = w;
  }
  // the hit: thrown `rider_hit_recoil_L` away from who dealt it, back in place over `rider_hit_recoil_s`
  let dx = 0, dy = 0;
  if (m.steady) {
    // with Reduce Motion on the throw is the plan's own for it, `reduce_motion_rider_hit_jolt_L`, held steady
    // for as long as the tint stands in the recoil's place (GAME-PLAN-settings.md l.97)
    if (tinted(m, now, p.hurt)) {
      dx = Math.cos(item.angle) * p.steadyJoltL;
      dy = Math.sin(item.angle) * p.steadyJoltL;
    }
  } else if (m.hitAt !== undefined && p.recoilTicks > 0) {
    const t = (now - m.hitAt) / p.recoilTicks;
    if (t >= 0 && t < 1) {
      const far = p.recoilL * (1 - t);
      dx = Math.cos(item.angle) * far;
      dy = Math.sin(item.angle) * far;
    }
  }
  // a rider at no health has no safety to show
  const hurt = down ? 0 : hurtWidth(m, now, p.hurt);
  return { halted, state, mane, tail, cape, tailRot, capeRot, width, dx, dy, hurt };
}

/**
 * The cape's two looks, kept side by side by name until Brandon has seen them as a pair against KN1-1 (the
 * lead's ruling of 5:07 AM MT, Dec 3, 2026). `edged`: the cape wears the rig's outline where it is the rig's
 * outer shape, and the rig passes the plan's number (BALANCE-feel.md l.217; proof/contrast.json). `bare`: the
 * cape with its own painted dark line only, as KN1-1's, which fails that number where the cape is the contour.
 * Both are laid from the same keys; nothing is painted anew for either.
 */
export type CapeLook = 'edged' | 'bare';
/** THE ONE LINE: the cape the game lays. Write 'bare' here to turn on the cape without the edge. */
export const CAPE: CapeLook = 'edged';

/**
 * How the hurt's outline meets the hit's white shape while the item carries `flash` (RIDER 11). `pale`: as it
 * was, the white shape whole, and the outline's pale line lies against it: at the size of the game the two read
 * as one fatter white shape for the flash's ticks (kit/FAULTS.md, one thing reads as another). `edge`: each
 * layer's own dark edge (its `edge-` key, the rig's one outline) is laid over its white shape, so the white
 * shape keeps his contour and the pair of lines lies as on every other tick.
 * A third way was tried and is not kept: the pair turned for the flash's ticks, dark inside and pale outside
 * (it reads worse: the heaviest thing on him, and the pair jumps back at the flash's end). The three beside
 * each other: assets-src/rider/proof, `Hurt outline in the flash three ways`.
 * PICK (the painter's, RIDER 11): `edge` reads best. It is NOT the one laid: it changes the look of the hit's
 * white shape, which Brandon holds (the lead's ruling of 12:10 PM MT, Dec 3, 2026: "bring the still of
 * both"). Under the setting `reduced`, and under Reduce Motion unless `off`,
 * the knight's item carries no flash (GAME-PLAN-settings.md l.36), and neither way is seen.
 */
export type FlashLine = 'pale' | 'edge';
/** THE ONE LINE: write 'edge' here to keep the rig's dark edge over the hit's white shape. */
export const FLASH_LINE: FlashLine = 'pale';

/**
 * The painter. `frames` answers a frame's size and anchor (the sheets' `frameInfo`); `cape` is one of the two
 * looks; `hurt` false lays no outline of the hurt (the proof's still of the flash as it was, dev/level.ts);
 * `line` is one of the two ways the outline meets the white shape (FlashLine).
 */
export function riderPainter(frames: FrameBook, cape: CapeLook = CAPE, hurt = true, line: FlashLine = FLASH_LINE): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const p = riderPlan();
    const pose = poseAt(item, sink.now ?? 0, p);
    const join = RIG.states[pose.state];
    if (!join || !frames(`${MOUNT}/horse-${pose.state}`)) return;
    const alpha = (item.flags & world.FLAG.down) !== 0 ? p.downAlpha : 1;
    const flash = (item.flags & world.FLAG.flash) !== 0;
    const w = pose.width;
    const side = w < 0 ? -1 : 1;
    // the shadow stays on the rider's place on the ground; the throw of a hit moves the picture only (LR69)
    const shadow = frames(SHADOW_FRAME);
    if (shadow) {
      const k = p.shadowWL / shadow.wL;
      sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * k, shadow.hL * k, 0, p.shadowRgb, p.shadowAlpha * alpha, shadow.ax, shadow.ay);
    }
    const x0 = item.x + pose.dx, y0 = item.y + pose.dy;
    const one = (name: string, at: readonly number[], rot: number, add = false): void => {
      const f = frames(name);
      if (f) sink.picture(name, x0 + at[0]! * w, y0 + at[1]!, f.wL * w, f.hL, rot * side, WHITE, alpha, f.ax, f.ay, add ? true : undefined);
    };
    const layer = (part: string, key: string, at: readonly number[], rot: number, edged: boolean): void => {
      one(`${part}/${key}`, at, rot);
      if (edged) one(`${part}/edge-${key}`, at, rot);
    };
    // the knight rides the stride: lifted out of the saddle by the key's `rise`, leaning by its `lean` about
    // his seat; the cape hangs from his collar, which leans with him
    const seat = [join.seat[0]!, join.seat[1]! - join.rise];
    const cos = Math.cos(join.lean), sin = Math.sin(join.lean);
    const collar = [seat[0]! + RIG.collar[0]! * cos - RIG.collar[1]! * sin, seat[1]! + RIG.collar[0]! * sin + RIG.collar[1]! * cos];
    const here = [0, 0];
    if (hurt && pose.hurt > 0) {
      // the hurt's outline, on his own picture and under it: every layer's own shape (its `flash-` frame, the
      // key in white) laid RING_LAYS times round its place, first in the dark line's colour as far out as the
      // dark line ends, then in the pale line's as far as the pale line ends. All the dark ones lie under all
      // the pale ones, so the two lines run round the whole rig and none crosses him; his layers then cover
      // all of it but what stands outside his own edge. Laid whole (no share of alpha): the lays lie over each
      // other, and a share would show where.
      const h = p.hurt;
      const ring = (far: number, tint: number): void => {
        const lay = (name: string, at: readonly number[], rot: number): void => {
          const f = frames(name);
          if (!f) return;
          for (let i = 0; i < RING_LAYS; i++) {
            const a = (i / RING_LAYS) * TURN;
            sink.picture(name, x0 + at[0]! * w + Math.cos(a) * far, y0 + at[1]! + Math.sin(a) * far, f.wL * w, f.hL, rot * side, tint, 1, f.ax, f.ay);
          }
        };
        lay(`${MOUNT}/flash-${pose.tail}`, join.dock, pose.tailRot);
        lay(`${MOUNT}/flash-horse-${pose.state}`, here, 0);
        lay(`${MOUNT}/flash-${pose.mane}`, join.poll, join.maneRot);
        lay(`${KNIGHT}/flash-${pose.cape}`, collar, pose.capeRot);
        lay(`${KNIGHT}/flash-knight`, seat, join.lean);
      };
      ring(h.fromL + pose.hurt + h.rimL, h.dark);
      ring(h.fromL + pose.hurt, h.pale);
    }
    layer(MOUNT, pose.tail, join.dock, pose.tailRot, true);
    layer(MOUNT, `horse-${pose.state}`, here, 0, true);
    layer(MOUNT, pose.mane, join.poll, join.maneRot, true);
    // the cape wears the rig's one outline where it is the rig's outer shape (the plan's pass number is measured
    // on the whole contour); its edge key holds none where the horse lies under it (BALANCE-feel.md l.212).
    // The look `bare` lays the cape without it (CapeLook, above)
    layer(KNIGHT, pose.cape, collar, pose.capeRot, cape === 'edged');
    layer(KNIGHT, 'knight', seat, join.lean, true);
    if (flash) {
      const lit = (part: string, key: string, at: readonly number[], rot: number, edged: boolean): void => {
        one(`${part}/flash-${key}`, at, rot);
        if (edged && line === 'edge' && hurt && pose.hurt > 0) one(`${part}/edge-${key}`, at, rot);
      };
      lit(MOUNT, pose.tail, join.dock, pose.tailRot, true);
      lit(MOUNT, `horse-${pose.state}`, here, 0, true);
      lit(MOUNT, pose.mane, join.poll, join.maneRot, true);
      lit(KNIGHT, pose.cape, collar, pose.capeRot, cape === 'edged');
      lit(KNIGHT, 'knight', seat, join.lean, true);
    }
  };
}

/** What the sheets add to src/world/index.ts: read where it stands. */
interface Sheets {
  paint?(pack: string, kind: 'rider', look: string, form: string, painter: WorldPainter): void;
  frameInfo?: FrameBook;
  ANY?: string;
}

/**
 * What a proof page asked to see (dev/level.ts): kept, because the app's door names the painter anew with no
 * argument after the page has (src/world/index.ts, `installRider()`). The game asks nothing, and so lays the
 * cape of `CAPE`, the hurt's outline, and the line of `FLASH_LINE` in the flash.
 */
const shown: { cape: CapeLook; hurt: boolean; line: FlashLine } = { cape: CAPE, hurt: true, line: FLASH_LINE };

/**
 * Name the rider's painter for the pack `common` (kind `rider`, every look, every form). Safe twice; loads
 * nothing: its line stands in the register only while the pack's textures stand, and until then the scene
 * lays its stand-in. Answers how many lines were named. `cape`, `hurt` and `line` are a proof page's (see `shown`).
 */
export function installRider(register: Sheets = world as Sheets, cape?: CapeLook, hurt?: boolean, line?: FlashLine): number {
  if (cape !== undefined) shown.cape = cape;
  if (hurt !== undefined) shown.hurt = hurt;
  if (line !== undefined) shown.line = line;
  const { paint, frameInfo } = register;
  if (!paint || !frameInfo) return 0;
  const any = register.ANY ?? '*';
  paint(PACK, 'rider', any, any, riderPainter(frameInfo, shown.cape, shown.hurt, shown.line));
  return 1;
}
