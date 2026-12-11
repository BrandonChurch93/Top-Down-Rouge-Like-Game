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
/** The press that takes a paused ride up again. */
export const RESUME = 'run.pause.resume';
/**
 * A FALL BY THE CHECK'S OWN HAND, for a check that only wants a Defeat to stand on: the fields of the rider that
 * are laid to nothing, after which the rules end the ride by the route of a death in their next step (the way of
 * tests/app/helpers.ts `toDefeat` and of tests/app/page-check.mjs, by the lead's ruling of Dec 9, 2026, 3:57 AM
 * MT: "a real death by the tests hand ... Defeat by the route death"). The fields are named, no number is typed.
 * The heavy ride falls so (tests/doorways/heavy-ride.mjs), and the stand-in check's third ride
 * (tests/doorways/stand-in-roads.mjs; row O2440).
 */
export const FALL = Object.freeze(['reviveLeft', 'hp']);
/**
 * THE DEFEAT SCREEN'S OTHER WAY OUT (row O732; the lead's ruling of Dec 10, 2026, 3:24 PM MT, (a): "measure the
 * Upgrades anew in tests/doorways/stand-in-check.mjs"): the press on FALL_ON that opens a screen over the ended
 * ride, that screen, and its own press back to FALL_ON. The stand-in check's ride that falls goes aside by it
 * before it is left (tests/doorways/stand-in-roads.mjs); stand-in-roads.test.ts walks it on the core.
 */
export const FALL_ASIDE = Object.freeze({ press: Object.freeze([FALL_ON, 'run.result.upgrades']), on: 'upgrades', back: Object.freeze(['upgrades', 'back']) });
/**
 * A WIN BY THE CHECK'S OWN HAND, for a check that only wants the screen after a won ride to stand on ((b) of the
 * same ruling: "a screen after a WON ride, with a win by the checks own hand, as my ruling of Dec 9, 3:57 AM
 * gave it for the death"): the field of the ride's clock, and the word laid into it, that the rules write
 * themselves when the last boss of a level dies (src/sim/contract/types.ts, `ClockHold`; src/sim/boss). The
 * rules begin the clear in their next step (src/sim/loop/sim.ts, step 8), settle, and end the ride by the
 * route of a win. The field and the word are named; no number is typed. The stand-in check's fourth ride is
 * won so (tests/doorways/stand-in-roads.mjs).
 */
export const WIN = Object.freeze({ field: 'held', word: 'cleared' });
/** The screen a WON ride ends on, and its way back to the menu (the screen and its control). */
export const WON_ON = 'victory';
export const WON_BACK = Object.freeze([[WON_ON, 'run.result.main_menu']]);
