// The road a person takes out of a ride by End the run, and the screen it ends on, for the node checks of
// tests/doorways/ that play the built page (stand-in-check.mjs, ride-first-measure.mjs) and for the heavy ride
// of the played check of picture memory (heavy-ride.mjs). Each press is named with the screen it is pressed on.
// tests/doorways/end-road.test.ts walks these presses on the app's own core, under Node, so that a road the app
// has turned is red in `npx vitest run tests/doorways` and not first in a played check that is run by hand.
// No number of the game is typed here.

/** Pause, by its screen's id (a screen of live play offers the control under the same id). */
export const PAUSE = 'pause';
/** From Pause to the end of the ride: Leave, End the run, End the run again. */
export const END_ROAD = Object.freeze([[PAUSE, 'run.pause.leave'], ['leave_prompt', 'run.pause.leave_end_btn'], ['end_run_confirm', 'run.pause.leave_end_btn']]);
/** The screen that stands when the last press of END_ROAD is taken. */
export const END_ON = 'defeat';
/** The way back from END_ON to the menu, where the road needs one more press: the screen and its control. */
export const WAY_BACK = Object.freeze([[END_ON, 'run.result.main_menu']]);
/** The menu the road comes back to. */
export const MENU = 'main_menu';
