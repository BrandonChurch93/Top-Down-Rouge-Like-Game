// THE DEV STILLS' OWN ASKS (the scene's dev tools of this folder; read by the tools and by
// tests/scenes/level/dev-stills.test.ts). No number of the game stands here: these are the tools' framing.

/**
 * A line's name (git's branch name) as a word of a still's file name.
 */
export function lineWord(name) {
  return String(name);
}

/** The Fox's dust trail still (fox-trail-still.mjs): the seed of its ride, the fewest places of the trail, the room the Runner and the trail keep to the window's edge (in his radii), the most steps of a ride. */
export const FOX_SEED = 1;
export const FOX_PLACES = 45;
export const FOX_EDGE = 2;
export const FOX_MOST = 6000;
