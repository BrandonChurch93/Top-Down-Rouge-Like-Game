// The time limits of the tests of Land 7, each a named number of milliseconds of its own (the lead's rule of
// Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ... none stands on vitest's
// own 5,000"). They are limits of the test bed on a loaded machine, no numbers of the game.
// PICK (the two limits of a whole level's ride follow the riders' and the sound's: tests/bots/limits.ts,
// TWO_RIDES_MS and TWO_LORD_RIDES_MS; tests/sound/limits.ts, SOUND_KEPT_LIMIT_MS and SOUND_KEPT_LAST_LIMIT_MS):
// they stand until a measure of these rides alone on the machine says otherwise.

/** A test that rides the real loop for a part of a level, or lays a bed of it. */
export const LA7_LOOP_MS = 240_000;
/** A test that reads the plan or the data and rides nothing. */
export const LA7_READ_MS = 60_000;
/** A whole level of the land ridden once through the real loop to its own end. */
export const LA7_RIDE_MS = 900_000;
/** The land's last level, the lord's, ridden once through the real loop to its own end. */
export const LA7_LAST_RIDE_MS = 1_800_000;
