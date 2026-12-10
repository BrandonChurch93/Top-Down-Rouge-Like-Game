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
/** The menu the road comes back to. */
export const MENU = 'main_menu';
/**
 * The screen that stands when the last press of END_ROAD is taken: the Main menu, with no screen between (the
 * screens app builder's road, c21f4cb6; game-plan/GAME-PLAN-exact-rules.md l.113, "End the run | ... | Main menu
 * with terminal receipt"; l.224, J18, "Fall banks ... and opens Defeat; End the run banks ... and goes Main").
 */
export const END_ON = MENU;
/** The way back from END_ON to the menu: no press, End the run's last press is the way back itself. */
export const WAY_BACK = Object.freeze([]);
/**
 * The screen a FALL ends on, and its way back to the menu (the screen and its control). A build before c21f4cb6
 * stood here after End the run too: a measure that reads such a build beside a later one walks this where it
 * stands (tests/doorways/ride-first-measure.mjs).
 */
export const FALL_ON = 'defeat';
export const FALL_BACK = Object.freeze([[FALL_ON, 'run.result.main_menu']]);
/**
 * THE STORED RIDE THAT ENDS IN A DEATH, for a check that plays the page by the clock and wants the Defeat screen
 * to stand as a player comes to it (tests/doorways/stand-in-check.mjs; row O2440): the file, and the word its
 * end carries. The ride is the capture builder's (his word of Dec 9, 2026, 6:53 PM MT: R59 (c) "stands on
 * replays/la1-1-death.json, no new ride"); it is read and never written here. tests/doorways/stand-in-roads.test.ts
 * plays it back on the app's own core.
 */
export const FALL_RIDE = Object.freeze({ file: 'replays/la1-1-death.json', route: 'death' });
/** The press that takes a paused ride up again. */
export const RESUME = 'run.pause.resume';
/**
 * A FALL BY THE CHECK'S OWN HAND, for a check that only wants a Defeat to stand on: the fields of the rider that
 * are laid to nothing, after which the rules end the ride by the route of a death in their next step (the way of
 * tests/app/helpers.ts `toDefeat` and of tests/app/page-check.mjs, by the lead's ruling of Dec 9, 2026, 3:57 AM
 * MT: "a real death by the tests hand ... Defeat by the route death"). The fields are named, no number is typed.
 */
export const FALL = Object.freeze(['reviveLeft', 'hp']);
