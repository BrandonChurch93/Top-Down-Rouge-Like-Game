// THE ROADS OF THE STAND-IN CHECK (tests/doorways/stand-in-check.mjs): how each of its rides is begun, how it
// ends, and the menu it comes back to. Each press is named with the screen it is pressed on (a person presses
// what is seen). tests/doorways/stand-in-roads.test.ts holds them under Node, on the app's own core.
// No number of the game is typed here.
import { END_ROAD, FALL, FALL_BACK, FALL_ON, MENU, PAUSE, RESUME } from './end-road.mjs';

/**
 * The roads, in the order they are ridden. `live`: the screens of live play (tests/doorways/live-screens.mjs),
 * on any of which Pause is pressed. Of a road: `in`, the presses that begin the ride; `fall`, the fields of the
 * rider the check lays to nothing so that the rules end the ride by the route of a death (null: the ride is
 * left by a person's presses alone); `up`, the press that takes the ride up again where it has paused itself
 * before the death has come (a paused ride takes no step); `stands`, the screen the ride ends on before the
 * way back is taken (null: the leaving comes to the menu itself); `out`, the presses that leave; `menu`, the
 * menu that stands after.
 */
export function standInRoads(live) {
  // The presses of the leaving are the folder's own road (tests/doorways/end-road.mjs; end-road.test.ts walks it).
  const end = [[live, PAUSE], ...END_ROAD];
  // Through the menus to a ride.
  const menus = [[MENU, 'level_select'], ['world_map', 'menu.map.enter'], ['land_view', 'menu.land.start'], ['loadout', 'menu.loadout.ride_out']];
  return [
    // The first ride is begun from the Title the page opens on and left for the Main menu.
    { in: [['title', 'menu.title.ride']], fall: null, up: [], stands: null, out: end, menu: MENU },
    // The second is begun through the menus (so their pictures are made and let go a second time).
    { in: menus, fall: null, up: [], stands: null, out: end, menu: MENU },
    // The third ends in a death and the Defeat screen stands (row O2440: End the run comes to no Defeat since
    // c21f4cb6, and a fall is the one road to it). It is begun as the second; the knight falls by the check's
    // own hand (tests/doorways/end-road.mjs, FALL), and the ride is left by the Defeat screen's own way back.
    { in: menus, fall: FALL, up: [[PAUSE, RESUME]], stands: FALL_ON, out: FALL_BACK, menu: MENU },
  ];
}
