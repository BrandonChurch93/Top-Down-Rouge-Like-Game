/**
 * THE SHAPES THE DEV PAGE'S STRIP DRAWS (./dev.ts, `strip`: a body alone on the page's ground, a still a moment).
 * A painter that lays a shape outside this list makes the strip throw, and with it every still of
 * `still.mjs --play` of that body: tests/world/bodies/strip-shapes.test.ts holds the list against what the
 * painters lay. No number of the game is here.
 */
/** Drawn by the strip itself: a unit square about its middle and a unit point along its x (the ice of code, ../ice.ts). */
export const STRIP_OWN: readonly string[] = ['box', 'tri'];
/** Drawn from the scene's own contexts (src/scenes/level/shapes.ts, makeStaticShapes; read, not written). */
export const STRIP_SCENE: readonly string[] = ['diamond', 'disc'];
export const STRIP_SHAPES: readonly string[] = [...STRIP_OWN, ...STRIP_SCENE];
