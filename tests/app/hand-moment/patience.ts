// The patience of the tests of the Level Up moment (the lead's three rules of Dec 5, 2026: a test's time limit is
// a named number of milliseconds of its own; none stands on vitest's own).

/** A test of this folder reads the data of the settings: its own time limit, in ms, not vitest's. */
export const READS_MOMENT_DATA_MS = 60_000;
/** A test of this folder that rides the real loop of the rules: its own time limit, in ms. */
export const RIDES_REAL_RULES_MS = 240_000;
