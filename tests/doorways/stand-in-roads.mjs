// THE ROADS OF THE STAND-IN CHECK (tests/doorways/stand-in-check.mjs): how each of its rides is begun, how it
// ends, and the menu it comes back to. Each press is named with the screen it is pressed on (a person presses
// what is seen). tests/doorways/stand-in-roads.test.ts holds them under Node, on the app's own core.
// No number of the game is typed here.
import { END_ROAD, FALL, FALL_ASIDE, FALL_BACK, FALL_ON, MENU, PAUSE, RESUME, WIN, WON_BACK, WON_ON } from './end-road.mjs';

/**
 * The roads, in the order they are ridden. `live`: the screens of live play (tests/doorways/live-screens.mjs),
 * on any of which Pause is pressed. Of a road: `in`, the presses that begin the ride; `fall`, the fields of the
 * rider the check lays to nothing so that the rules end the ride by the route of a death (null: the ride is
 * left by a person's presses alone); `win`, the field of the ride's clock and the word the check lays into it
 * so that the rules end the ride by the route of a win (null: the ride is not won by the check's hand); `up`,
 * the press that takes the ride up again where it has paused itself before its end has come (a paused ride
 * takes no step); `stands`, the screen the ride ends on before the way back is taken (null: the leaving comes
 * to the menu itself); `aside`, another way out of that screen that is taken and come back from before the
 * ride is left (its press, the screen it opens over the ended ride, that screen's press back; null: none);
 * `out`, the presses that leave; `menu`, the menu that stands after.
 */
export function standInRoads(live) {
  // The presses of the leaving are the folder's own road (tests/doorways/end-road.mjs; end-road.test.ts walks it).
  const end = [[live, PAUSE], ...END_ROAD];
  // Through the menus to a ride.
  const menus = [[MENU, 'level_select'], ['world_map', 'menu.map.enter'], ['land_view', 'menu.land.start'], ['loadout', 'menu.loadout.ride_out']];
  return [
    // The first ride is begun from the Title the page opens on and left for the Main menu.
    { in: [['title', 'menu.title.ride']], fall: null, win: null, aside: null, up: [], stands: null, out: end, menu: MENU },
    // The second is begun through the menus (so their pictures are made and let go a second time).
    { in: menus, fall: null, win: null, aside: null, up: [], stands: null, out: end, menu: MENU },
    // The third ends in a death and the Defeat screen stands (row O2440: End the run comes to no Defeat since
    // c21f4cb6, and a fall is the one road to it). It is begun as the second; the knight falls by the check's
    // own hand (tests/doorways/end-road.mjs, FALL); from Defeat its other way out is taken and come back from
    // (FALL_ASIDE; row O732, the lead's ruling of Dec 10, 2026, 3:24 PM MT, (a)); and the ride is left by the
    // Defeat screen's own way back.
    { in: menus, fall: FALL, win: null, aside: FALL_ASIDE, up: [[PAUSE, RESUME]], stands: FALL_ON, out: FALL_BACK, menu: MENU },
    // The fourth is WON, and the screen after a won ride stands ((b) of the same ruling). It is begun as the
    // second; the ride is won by the check's own hand (WIN), and left by that screen's own way back.
    { in: menus, fall: null, win: WIN, aside: null, up: [[PAUSE, RESUME]], stands: WON_ON, out: WON_BACK, menu: MENU },
  ];
}
