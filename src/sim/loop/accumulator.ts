// The accumulator of game-plan/BALANCE-feel.md, section 7 (l.412): a pure function. The page calls it once a
// picture with the picture's length and runs step() as often as it says. It reads no clock: the length of the
// frame is the caller's.
import { maxStepsPerFrame } from '../contract/index';
import type { SimData } from '../contract/index';

export interface FrameRules {
  /** sim_step_hz. */
  hz: number;
  /** sim_max_frame_dt_s: a longer frame counts as this long. */
  maxFrameS: number;
  /** The most ticks one picture runs: derived, sim_max_frame_dt_s times sim_step_hz (ruling O9). */
  maxSteps: number;
  /** pause_on_focus_loss. */
  pauseOnStall: boolean;
  /**
   * A single frame longer than this many seconds is a stall. The plan states the length in prose only
   * (game-plan/BALANCE-feel.md l.412) and no setting holds it, so the caller gives it; null for no stall rule.
   */
  stallS: number | null;
}

/** The rules of the accumulator, read from the data. The stall length is the caller's (see FrameRules.stallS). */
export function frameRules(data: SimData, stallS: number | null): FrameRules {
  return {
    hz: data.stepHz,
    maxFrameS: data.number('sim_max_frame_dt_s'),
    maxSteps: maxStepsPerFrame(),
    pauseOnStall: data.on('pause_on_focus_loss'),
    stallS,
  };
}

export interface FrameResult {
  /** How many times to call step() for this picture. */
  ticks: number;
  /** The part of a tick left over, from 0 to under 1: hand it to the next call. It is also the drawing's alpha between two states. */
  carry: number;
  /** True when the frame was longer than sim_max_frame_dt_s and was cut to it. */
  clamped: boolean;
  /**
   * True when the frame was a stall and pause_on_focus_loss is on: no tick runs, nothing is carried, and the
   * caller gives the sim the input `focusLost`, which pauses it (a stall is a focus lost on a page still
   * seen: game-plan/BALANCE-feel.md l.412; a page out of sight is `background`, which asks no switch).
   */
  stalled: boolean;
}

/**
 * One picture of `frameS` seconds, with `carry` left from the picture before (0 at the start).
 * The same frames give the same ticks, every time.
 */
export function frame(carry: number, frameS: number, rules: FrameRules): FrameResult {
  if (!Number.isFinite(frameS) || frameS < 0) throw new Error(`A frame's length must be zero or more seconds, got ${frameS}`);
  if (!(carry >= 0 && carry < 1)) throw new Error(`The carry is the part of a tick left over, from 0 to under 1, got ${carry}`);
  if (rules.pauseOnStall && rules.stallS !== null && frameS > rules.stallS) return { ticks: 0, carry: 0, clamped: true, stalled: true };
  const clamped = frameS > rules.maxFrameS;
  const total = carry + (clamped ? rules.maxFrameS : frameS) * rules.hz;
  const ticks = Math.min(Math.floor(total), rules.maxSteps);
  const rest = total - ticks;
  // What the cap leaves beyond one tick is dropped: the run slows down, it never spirals.
  return { ticks, carry: rest - Math.floor(rest), clamped, stalled: false };
}
