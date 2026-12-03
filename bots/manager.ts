// The manager's readings beside the model's (rulings O4 and O8 of Dec 2, 2026, 5:52 PM MT; the manager
// speaks for Brandon). They are quoted from the manager's mail as the lead passed it on. They are NOT settings
// of the game and no rule reads them: the table prints them beside the model's printed numbers, which are
// read from the model's output file. They hold for land 1, level 1 only.
import type { RiderName } from './plan';

export const MANAGER_DATE = 'the manager, Dec 2, 2026, 5:52 PM MT';

/** The level these readings are of. */
export const MANAGER_LEVEL = 'LA1.1';

/**
 * Ruling O4: the model counts a caught gold runner's purse, which no run of LA1.1 can bank (no gold runner
 * before level 6). The manager's corrected reading of the median gold banked on a clear.
 */
export const MANAGER_GOLD_ON_CLEAR: Record<RiderName, number> = { none: 1168, expected: 1168, all: 1417 };

/**
 * Ruling O8: the model plays the 5:00 boss at the full Boss class; the plan's Giant has the Boss class health
 * times giant_hp_share. The manager's corrected reading of the middle boss's kill time, in seconds.
 */
export const MANAGER_MIDDLE_BOSS_S: Record<RiderName, number> = { none: 25, expected: 25, all: 14 };

/** Ruling O8: the levers of the middle boss's time, in the order the manager names them. */
export const MANAGER_MIDDLE_BOSS_LEVERS = ['giant_hp_share', 'hp_boss', 'boss_slot_mult'] as const;
