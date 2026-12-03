// The painted floor of a level's field (work/SAMPLE-MAP.md 3.2, P3): the painter of the scene's row
// `ground`. It reads the item (where the view is and how large) and the sink's word of quality, and lays
// pictures; it changes nothing and keeps nothing between two pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingWord } from '../../data/settings';
import { ANY, paint, register, unregister } from '../index';
import { PACK, TILE_L, UNDER, floor } from './layout';
import { paintSolids } from './solids';
import { paintThings } from './things';

const WHITE = 0xffffff;

/** The field: one box in the base's mean colour, the base mirrored and repeated in its two layers, then the land's decals. */
export const paintGround: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  const w = item.x2;
  const h = item.y2;
  // The box lies a tile past every edge: where two tiles meet between two pixels, the base's own colour shows.
  sink.add('box', item.x, item.y, w + 2 * TILE_L, h + 2 * TILE_L, 0, UNDER, 1);
  // `sink.quality` (src/contracts/world.ts) is absent until the app hands the player's option to the scene:
  // then the word the data starts with.
  const quality = sink.quality ?? settingWord('graphics_quality');
  for (const p of floor(item.x, item.y, w, h, quality)) sink.picture(p.frame, p.x, p.y, p.sx, p.sy, p.rot, WHITE, p.alpha, 0.5, 0.5);
};

/**
 * Name the floor's painter for every ground and the painters of the things on it, for as long as the pack
 * that holds their frames stands (`paint` of src/world/index.ts: a line enters the register when the pack is
 * entered and leaves it with the pack). The one call the app's install function owes to the floors.
 */
export function paintFloors(): void {
  paint(PACK, 'ground', ANY, ANY, paintGround);
  // the things that lie on it (things.ts): the props, the gems, the gold
  paintThings();
  // the solid props that stand on it (solids.ts): the pillar, the tower, the wall
  paintSolids();
}

/** Name it outright, with no pack (a test, a dev page that brings its own textures). */
export function registerFloors(): void {
  register('ground', ANY, ANY, paintGround);
}

/** Take it back (a test, a dev page). */
export function unregisterFloors(): void {
  unregister('ground', ANY, ANY);
}
