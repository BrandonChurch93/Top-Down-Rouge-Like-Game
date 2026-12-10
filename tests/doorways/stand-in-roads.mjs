// THE ROADS OF THE STAND-IN CHECK (tests/doorways/stand-in-check.mjs): how each of its rides is begun, how it
// is left, and the menu it comes back to. Each press is named with the screen it is pressed on (a person
// presses what is seen). tests/doorways/stand-in-roads.test.ts holds them under Node.
// No number of the game is typed here.
import { END_ROAD, MENU, PAUSE } from './end-road.mjs';

/**
 * The roads, in the order they are ridden. `live`: the screens of live play (tests/doorways/live-screens.mjs),
 * on any of which Pause is pressed. Of a road: `in`, the presses that begin the ride; `ride`, a stored ride
 * that is played in the place of a person's ride (null: a person's); `stands`, the screen the ride ends on
 * before the way back is taken (null: the leaving comes to the menu itself); `out`, the presses that leave;
 * `menu`, the menu that stands after.
 */
export function standInRoads(live) {
  // The presses of the leaving are the folder's own road (tests/doorways/end-road.mjs; end-road.test.ts walks it).
  const end = [[live, PAUSE], ...END_ROAD];
  return [
    // The first ride is begun from the Title the page opens on and left for the Main menu.
    { in: [['title', 'menu.title.ride']], ride: null, stands: null, out: end, menu: MENU },
    // The second is begun through the menus (so their pictures are made and let go a second time).
    { in: [[MENU, 'level_select'], ['world_map', 'menu.map.enter'], ['land_view', 'menu.land.start'], ['loadout', 'menu.loadout.ride_out']], ride: null, stands: null, out: end, menu: MENU },
  ];
}
