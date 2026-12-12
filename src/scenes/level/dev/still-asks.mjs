// THE DEV STILLS' OWN ASKS (the scene's dev tools of this folder; read by the tools and by
// tests/scenes/level/dev-stills.test.ts). No number of the game stands here: these are the tools' framing.

/**
 * A line's name (git's branch name) as a word of a still's file name: each slash becomes a dash, so that the
 * name makes no folder (every line of origin is named agent/...; the knight's painter's find of Dec 11, 2026:
 * the write of the still fell with ENOENT). The facts beside a still keep the name as git gives it.
 * To undo: give the name back whole, and make the folder before the write.
 */
export function lineWord(name) {
  return String(name).replace(/[\\/]/g, '-');
}

/** The Fox's dust trail still (fox-trail-still.mjs): the seed of its ride, the fewest places of the trail, the room the Runner and the trail keep to the window's edge (in his radii), the most steps of a ride. */
export const FOX_SEED = 1;
export const FOX_PLACES = 45;
export const FOX_EDGE = 2;
export const FOX_MOST = 6000;

/** The still of the knight's death inside his own Fireball's blast (death-fire-still.mjs): the first seed of its ride, how many seeds are tried one after another at the most, the most steps of each. */
export const FIRE_SEED = 1;
export const FIRE_SEEDS = 8;
export const FIRE_MOST = 20000;
