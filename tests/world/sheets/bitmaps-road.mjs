// THE ROADS OF tests/world/sheets/bitmaps-check.mjs AND WHAT IT JUDGES, as words a test can hold
// (tests/world/sheets/bitmaps-road.test.ts). No browser here.
//
// TWO ROADS (the lead's R52 of Dec 9, 2026, 4:16 PM MT: "the sheets bitmaps are judged at Defeat again, reached
// as a player reaches it: a stored ride that ends in a death, ridden on the page"):
//   LIVE    the played game's page, the clock's drive, presses by the pointer: the Title, RIDE, the ride, the run
//           ended by the pause's own buttons, the Main menu (End the run leaves to it, no Defeat between).
//   DRIVEN  the built site's capture page that keeps a save (`?mode=capture&scene=game&save=page`), the door the
//           capture builder named (Dec 9, 2026, 4:46 PM MT; src/capture/game-interface.ts): RIDE pressed by the
//           pointer on the Title of a first launch, the stored ride's seed told to the page before it, the ride's
//           inputs handed to the page's own run, the loop called until Defeat stands. A DRIVEN page draws a
//           picture only when asked: one is drawn where the land is laid and one at Defeat before the count.
// The stored ride is read at run time (its seed, inputs and steps): no number of it is typed here.

/** The moments of the live road, in their order. */
export const LIVE_MOMENTS = ['the Title stands', 'a land is laid', 'in the ride', 'back at the Main menu'];
/** The moments of the driven road, in their order. */
export const DRIVEN_MOMENTS = ['a land is laid, driven', 'the Defeat screen after a death, driven'];
/** Judged while a land stands on the card, on the live road: no sheet's bitmap that is on the card is alive and not closed. */
export const JUDGED_STANDING = ['a land is laid', 'in the ride'];
/**
 * Judged on the driven road: AT DEFEAT THE SHEETS' BITMAPS ALIVE AND NOT CLOSED ARE THOSE OF THE LAND LAID, size
 * for size, and no more: the death and its screen bring none. NOT judged there: that none is alive. The driven
 * drive is never told that a sheet is on the card (the lead's order of Dec 7, 2026, 2:29 AM MT, src/app/world.ts
 * `card`: "the one who holds the renderer tells carded for each sheet of sheets(level) after it is sent, in the
 * played game alone (the driven drive is never told)"), so every sheet sent keeps its bitmap there BY THAT ORDER
 * (MEASURED Dec 9, 2026, 6:13 PM MT, wide, Chromium 156.0.8078.48 software, the first run of this road: 12 alive at the
 * land laid and 12 at Defeat, the same bytes). The count itself is said by every run.
 */
export const JUDGED_DRIVEN = { from: 'a land is laid, driven', at: 'the Defeat screen after a death, driven' };
/**
 * The moment of the PLAYED road to a Defeat (the lead's YES of Dec 9, 2026, 7:35 PM MT to "none alive at Defeat
 * judged on the played page by the stored ride as well": "in the sha after the bake"): the played game's own
 * page, the clock's drive, the stored ride's seed told and its inputs handed, ridden until Defeat stands.
 */
export const PLAYED_DEATH_MOMENTS = ['the Defeat screen after a death, played'];
/**
 * Judged on the played road to a Defeat: NONE IS ALIVE. The played game is told that a sheet is on the card
 * (src/app/world.ts `card`), so each sheet's bitmap is closed there; a death and its screen bring none back.
 */
export const JUDGED_PLAYED_DEFEAT = 'the Defeat screen after a death, played';
/**
 * The word of the played road to a Defeat as the check's argument, `road=defeat` (the lead's ruling of Dec 9,
 * 2026, 10:52 PM MT: "the third road of the bitmaps check ... rides by its own command alone; it is in no whole
 * list and in no closing checks of a landing"). With no `road` the check rides the live and the driven road.
 */
export const ROAD_DEFEAT = 'defeat';
/** The Pause's own button that takes the ride up again, and the first card of a hand (the ids of the screens' controls). */
export const PAUSE_RESUME = 'run.pause.resume';
export const HAND_CARD = 'card:0';
/** Judged after the land is left: none is alive, and each whose picture the card no longer holds is named. */
export const JUDGED_LEFT = 'back at the Main menu';
/** The screen a death ends on, and the route a stored ride of a death says at its end. */
export const DEFEAT = 'defeat';
export const DEATH_ROUTE = 'death';
/** The stored ride of a death from the Title of a first launch (PICK: the soonest, the capture builder's word). */
export const DEATH_RIDE = 'replays/la1-1-death.json';
/** The address of the driven page for a window. */
export const drivenAddress = (base, window) => `${base}?mode=capture&window=${window}&scene=game&save=page`;
