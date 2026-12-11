// The controller's shake: from a step's events and the setting `gamepad_vibration`, which shake is asked, how
// strong and how long, and the asking of it of a controller's own actuator (W3C Gamepad, `vibrationActuator`).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.53: "Enables controller rumble on hits, boss slams, chest opens
// and evolutions; inactive when hardware has no haptics." l.18: "Every setting takes effect immediately without
// restarting a run." game-plan/BALANCE-feel.md l.530: "Enables controller rumble on hits, chests, and boss
// slams". The plan names the four kinds and no strength and no length of a controller's shake.
//
// NO NUMBER IS TYPED HERE (the app's builder's word of Dec 10, 2026, 8:51 PM MT: no number of the game is typed
// by hand, a pick or not). A shake reads the rows the CAMERA'S shake reads (src/scenes/level/kinds.ts,
// `shakeNumbers`, `riderHitShakeL`): its strength is the row's amount as a share of the camera's ceiling
// (`camera_shake_max_L`), no more than the camera's own most (`camera_shake_trauma_max`), and its length is the
// camera's decay (`camera_shake_decay_s`). Which row a kind reads is `rumbleRow`.
//
// No clock is read here: a length is told to the actuator, which counts it itself, and what still runs is
// counted in the ticks the events carry.
import { proseNumber, settingNumber } from '../../data/index';
import type { ProseValueName } from '../../data/views';
import { ticksOf } from '../../sim/contract/index';
import type { SimEvent } from '../../sim/contract/index';

/** The setting the Controls group shows as `Controller vibration` (a flag). */
export const RUMBLE_SETTING = 'gamepad_vibration';

/** The four kinds the plan names (l.53). */
export const RUMBLE_KINDS = ['hit', 'bossSlam', 'chestOpen', 'evolution'] as const;
export type RumbleKind = (typeof RUMBLE_KINDS)[number];
/** A shake asked: `strength` from 0 to 1 as the actuator takes it, `seconds` its length. */
export interface Shake { kind: RumbleKind; strength: number; seconds: number }

/**
 * The kind of shake an event of the rules asks, or none.
 * PICKS (the plan says "hits" and "boss slams" and names no event):
 * - a HIT is a hit that lands on the knight (`riderHit`), not a hit of his weapons on a foe: those come by the
 *   hundred in a second of a late ride and would be one unbroken hum. To undo: add `enemyHit` here.
 * - a BOSS SLAM is a hit on the knight of class Heavy or Crushing, whoever deals it, as the camera's shake
 *   reads it (src/scenes/level/kinds.ts `riderHitShakeL`; game-plan/SOUND.md l.259: "when the hit is of class
 *   Heavy (20%) or Crushing (35%), such as a boss slam"). A strike that lands on nobody shakes nothing, as it
 *   shakes no camera. To undo: read the body that dealt it.
 * - a CHEST OPENS at `chestOpened`; an EVOLUTION is `evolved`. A fusion (`fused`) is not named by the plan and
 *   asks none. To undo: add it beside `evolved`.
 */
export function rumbleKind(event: SimEvent): RumbleKind | null {
  switch (event.type) {
    case 'riderHit': return event.class === 'Heavy' || event.class === 'Crushing' ? 'bossSlam' : 'hit';
    case 'chestOpened': return 'chestOpen';
    case 'evolved': return 'evolution';
    default: return null;
  }
}

/**
 * The row of the data whose amount an event's shake reads (in L, a move of the camera), or none.
 * - A hit on the knight reads the row the camera's shake reads for the hit's class, row for row as
 *   `riderHitShakeL` (src/scenes/level/kinds.ts) has it: a Graze and a Hit the rider's amount
 *   (game-plan/BALANCE-feel.md l.177), a Heavy the low end and a Crushing the high end of a boss's slam
 *   (game-plan/SOUND.md l.259). tests/app/rumble.test.ts holds the two readers to one answer.
 * PICK (game-plan/GAME-PLAN-settings.md l.53 asks a controller's shake at "chest opens and evolutions" and
 * names no strength and no length; game-plan/BALANCE-feel.md l.177 names a shake of the camera for a light hit,
 * a hit on the rider and a boss's slam, none for a chest or an evolution; ruled a working pick by the lead,
 * Dec 10, 2026, 9:51 PM MT, "no row of their own is invented by the build"): a chest opening and an evolution
 * read the row of a plain hit on the knight, `camera_shake_rider_hit_L`. To undo: name another row in the two
 * lines below, or, once the plan has rows of their own, those.
 */
export function rumbleRow(event: SimEvent): ProseValueName | null {
  switch (event.type) {
    case 'riderHit': return event.class === 'Crushing' ? 'camera_shake_boss_slam_max_L' : event.class === 'Heavy' ? 'camera_shake_boss_slam_min_L' : 'camera_shake_rider_hit_L';
    case 'chestOpened': return 'camera_shake_rider_hit_L';
    case 'evolved': return 'camera_shake_rider_hit_L';
    default: return null;
  }
}

/**
 * The shake one event asks, or none: the amount of its row as a share of the camera's ceiling, no more than
 * the camera's most, for the camera's decay. The share goes to both motors of the actuator (`shakePad`).
 */
export function rumbleShake(event: SimEvent): Shake | null {
  const kind = rumbleKind(event);
  const row = rumbleRow(event);
  if (kind === null || row === null) return null;
  const strength = Math.min(proseNumber(row) / settingNumber('camera_shake_max_L'), proseNumber('camera_shake_trauma_max'));
  return { kind, strength, seconds: settingNumber('camera_shake_decay_s') };
}

/**
 * The shake a step's events ask while the setting is on: one, the strongest of the step (PICK: an actuator
 * plays one effect at a time; of two of one strength the first stands). Off asks none.
 */
export function rumbleOf(events: readonly SimEvent[], on: boolean): Shake | null {
  if (!on) return null;
  let best: Shake | null = null;
  for (const event of events) {
    const shake = rumbleShake(event);
    if (shake !== null && (best === null || shake.strength > best.strength)) best = shake;
  }
  return best;
}

/** What is read of a controller here: whether it is attached and its actuator, where it has one. */
export interface ShakenPad {
  connected: boolean;
  vibrationActuator?: { playEffect?: (type: 'dual-rumble', params: { startDelay: number; duration: number; weakMagnitude: number; strongMagnitude: number }) => unknown } | null;
}
/** Whole thousandths in a second: a unit of time (the actuator counts a length in them), not a number of the game. */
const MS_PER_S = 1000;

/** The controller asked: the first attached one of the browser's list, the one the page reads the buttons of (src/app/game.ts `pollPad`). */
export function padToShake<P extends ShakenPad>(pads: readonly (P | null)[]): P | null {
  return pads.find((p): p is P => p !== null && p.connected) ?? null;
}

/**
 * Asks a shake of a controller's own actuator: both motors at the strength, at once, for the length. Whether
 * it was asked. "Inactive when hardware has no haptics" (l.53): no controller, one gone, one with no actuator
 * or with one that cannot play is asked nothing, and nothing is thrown; an actuator's refusal is let go.
 * PICK (the W3C Gamepad extension's `playEffect` of `dual-rumble` is the one way asked; a browser that has only
 * an older way shakes nothing). To undo: a second way beside this one.
 */
export function shakePad(pad: ShakenPad | null | undefined, shake: Shake | null): boolean {
  if (shake === null || pad === null || pad === undefined || !pad.connected) return false;
  const actuator = pad.vibrationActuator;
  if (actuator === null || actuator === undefined || typeof actuator.playEffect !== 'function') return false;
  try {
    const answer = actuator.playEffect('dual-rumble', { startDelay: 0, duration: shake.seconds * MS_PER_S, weakMagnitude: shake.strength, strongMagnitude: shake.strength });
    // The answer is a promise that a browser may refuse (a page out of sight, a controller gone meanwhile).
    if (answer instanceof Promise) answer.catch(() => undefined);
    return true;
  } catch {
    return false;
  }
}

/**
 * The page's one call, step by step: the step's events, whether the setting is on, the browser's controllers.
 * Gives the shake that was asked of a controller, or none.
 * PICK (an actuator's new effect ends the one before it): a weaker shake is not asked while a stronger one
 * still runs, so a graze does not cut a slam short; an equal or a stronger one is asked at once. What still
 * runs is counted in ticks, from the tick of the event that asked it. To undo: ask every shake.
 */
export function rumbler(): (events: readonly SimEvent[], on: boolean, pads: readonly (ShakenPad | null)[]) => Shake | null {
  let running: { strength: number; from: number; until: number } | null = null;
  return (events, on, pads) => {
    const shake = rumbleOf(events, on);
    if (shake === null) return null;
    const tick = events.reduce((last, e) => Math.max(last, e.tick), 0);
    // A ride begun anew counts its ticks anew: what ran in the ride before runs no more.
    if (running !== null && (tick >= running.until || tick < running.from)) running = null;
    if (running !== null && shake.strength < running.strength) return null;
    if (!shakePad(padToShake(pads), shake)) return null;
    running = { strength: shake.strength, from: tick, until: tick + ticksOf(shake.seconds) };
    return shake;
  };
}
