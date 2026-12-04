// The time limits of the riders' tests, each a named number of milliseconds (the lead's rule of Dec 4, 2026,
// 1:22 AM MT: "at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a
// pack, a carried file or decodes pictures; none stands on vitest's own 5,000"). They are limits of the test
// bed on a loaded machine, not numbers of the game: a test that passes passes as fast as before.

/** A test of a file that rides a loop: the real one, or a double of it for as many steps as a level has. */
export const LOOP_MS = 240_000;
/** A test that reads the plan, the data or a carried file and rides nothing. */
export const PACK_MS = 60_000;
/** A test that rides a whole level through the real loop twice: the rider's ride, and the app's own play of it. */
export const TWO_RIDES_MS = 480_000;
/**
 * A test that rides a lord's level through the real loop twice, by the rider kept alive to the lord's fight and
 * by the app's own play of it: three fights, the longest ride a test of the riders holds.
 */
export const TWO_LORD_RIDES_MS = 1_200_000;
/**
 * A test that rides a level deep in the campaign through the real loop to the end of its first fight: about
 * half a level's steps among a late land's packs.
 */
export const FIGHT_RIDE_MS = 480_000;
