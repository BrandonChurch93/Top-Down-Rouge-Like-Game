// The painted floor of a level's field (work/SAMPLE-MAP.md 3.2, P3): the painter of the scene's row
// `ground`. It reads the item (where the view is and how large) and the sink's word of quality, and lays
// pictures; it changes nothing and keeps nothing between two pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingWord } from '../../data/settings';
import { ANY, paint, register, unregister } from '../index';
import { PACK, TILE_L, UNDER, floor } from './layout';

/** The sink with the word of `graphics_quality` on it (the scene's ruling 5 on the seam: absent until the app hands it). */
type QualitySink = WorldSink & { readonly quality?: string };

const WHITE = 0xffffff;

/** The field: one box in the base's mean colour, the base mirrored and repeated in its two layers, then the land's decals. */
export const paintGround: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  const w = item.x2;
  const h = item.y2;
  // The box lies a tile past every edge: where two tiles meet between two pixels, the base's own colour shows.
  sink.add('box', item.x, item.y, w + 2 * TILE_L, h + 2 * TILE_L, 0, UNDER, 1);
  // Absent on the sink: the word the data starts with (the player's own option reaches the scene later).
  const quality = (sink as QualitySink).quality ?? settingWord('graphics_quality');
  for (const p of floor(item.x, item.y, w, h, quality)) sink.picture(p.frame, p.x, p.y, p.sx, p.sy, p.rot, WHITE, p.alpha, 0.5, 0.5);
};

/**
 * Name the floor's painter for every ground, for as long as the pack that holds its frames stands (`paint` of
 * src/world/index.ts: the line enters the register when the pack is entered and leaves it with the pack).
 */
export function paintFloors(): void {
  paint(PACK, 'ground', ANY, ANY, paintGround);
}

/** Name it outright, with no pack (a test, a dev page that brings its own textures). */
export function registerFloors(): void {
  register('ground', ANY, ANY, paintGround);
}

/** Take it back (a test, a dev page). */
export function unregisterFloors(): void {
  unregister('ground', ANY, ANY);
}
