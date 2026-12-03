// Time in whole ticks (LR86; game-plan/BALANCE-feel.md, section 7; work/PHASE-1-MAP.md, section 2, notes).
import { settingNumber } from '../../data/index';

/** Whole thousandths in a second: a unit of time, not a number of the game. */
const MS_PER_S = 1000;

/** The fixed step rate, ticks a second: the setting sim_step_hz. */
export function stepHz(): number {
  return settingNumber('sim_step_hz');
}

/**
 * LR86: a length of T seconds lasts ceil(T_ms * hz / 1000) ticks, worked in whole thousandths of a second
 * as (T_ms * hz + 999) // 1000, so that a timer is never shorter than written and a rounding slip of the
 * machine's fractions never adds a tick.
 */
export function ticksAtRate(seconds: number, hz: number): number {
  if (!Number.isFinite(seconds) || seconds < 0) throw new Error(`A length of time must be zero or more seconds, got ${seconds}`);
  const ms = Math.round(seconds * MS_PER_S);
  return Math.floor((ms * hz + (MS_PER_S - 1)) / MS_PER_S);
}

/** The same, from whole thousandths of a second. */
export function ticksOfMs(ms: number, hz: number = stepHz()): number {
  if (!Number.isInteger(ms) || ms < 0) throw new Error(`A length in thousandths must be a whole number of zero or more, got ${ms}`);
  return Math.floor((ms * hz + (MS_PER_S - 1)) / MS_PER_S);
}

/** A length of the plan in seconds, as whole ticks at sim_step_hz. Every timer counts from the tick it starts: until = tick + ticksOf(s). */
export function ticksOf(seconds: number): number {
  return ticksAtRate(seconds, stepHz());
}

/** The length of one tick in seconds. */
export function stepSeconds(): number {
  return 1 / stepHz();
}

/**
 * The most ticks one picture may run (ruling O9). No setting of its own: sim_max_frame_dt_s times
 * sim_step_hz, as the note in the table row of sim_max_frame_dt_s says (game-plan/BALANCE-feel.md l.554).
 * Worked in whole thousandths and rounded down: a frame of the clamp's length holds that many whole ticks.
 */
export function maxStepsPerFrame(): number {
  const ms = Math.round(settingNumber('sim_max_frame_dt_s') * MS_PER_S);
  return Math.floor((ms * stepHz()) / MS_PER_S);
}
