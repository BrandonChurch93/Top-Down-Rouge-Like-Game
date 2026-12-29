// The painted floor of a level's field (work/SAMPLE-MAP.md 3.2, P3): the painter of the scene's row
// `ground`. It reads the item (where the view is and how large) and the sink's word of quality, and lays
// pictures; it changes nothing and keeps nothing between two pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingWord } from '../../data/settings';
import { ANY, paint, register, unregister } from '../index';
import { paintBlackwood } from './blackwood';
import { paintFrostpeak } from './frostpeak';
import { paintGloaming } from './gloaming';
import { paintHighdawn } from './highdawn';
import { paintAshGround } from './la6';
import { paintMire } from './mire';
import { paintScorched } from './scorched';
import { PACK, TILE_L, UNDER, deckOf, feetOf, floor, type Deck, type Foot } from './layout';
import { paintRaisedSolids } from './raised';
import { paintRingWalls } from './ring-wall';
import { paintObstacles, paintSolids, pillarShadows } from './solids';
import { paintLandThings, paintThings } from './things';

const WHITE = 0xffffff;

/**
 * The grounds this floor answers for, by the look of the ground's item: the code of the land the level lies
 * in (src/contracts/world.ts; the scene's SCENE 17), and '' where no level stands behind the ground (and on a
 * scene that gives no code yet). Never every land: another land's ground keeps the scene's own stand-in until
 * its own floor is painted and named here by its own code.
 */
export const LANDS: readonly string[] = ['LA1', ''];

/**
 * The deck of a ground's item: read from the legal ground the item carries (the contract's word `bounds`,
 * src/contracts/world.ts, WorldItem.bounds: on a wall's item by kit/REQUESTS.md R80, on the ground's item and a
 * gate's by R106; the scene fills it from the state's own field.bounds, src/scenes/level/model.ts, and
 * tests/scenes/level/ground-bounds.test.ts holds that). In a state that has no bounds no ground has a deck.
 */
function deckOfGround(item: WorldItem): Deck | undefined {
  return deckOf(item.bounds);
}

/** The feet of a Courtyard's pillars about which the paving keeps off (layout.ts, feetOf), told as the deck is: by the legal ground the ground's item carries. */
function feetOfGround(item: WorldItem): readonly Foot[] | undefined {
  return feetOf(item.bounds);
}

/** The field: one box in the base's mean colour, the base laid plainly side by side in its one layer, then the land's decals. */
export const paintGround: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  const w = item.x2;
  const h = item.y2;
  // The box lies a tile past every edge: where two tiles meet between two pixels, the base's own colour shows.
  sink.add('box', item.x, item.y, w + 2 * TILE_L, h + 2 * TILE_L, 0, UNDER, 1);
  // `sink.quality` (src/contracts/world.ts) is absent until the app hands the player's option to the scene:
  // then the word the data starts with.
  const quality = sink.quality ?? settingWord('graphics_quality');
  // A Bridge's deck (look.ts, DECK): told by the legal ground the item carries, where the scene hands it one.
  // A Courtyard's pillars (look.ts, offFeet): told the same way; no loose paving by a pillar's foot.
  const feet = feetOfGround(item);
  // A lord's locked ring (look.ts, offRing; kit/addenda/009-a-lords-ring.md l.22, rule 5): told by the ring the item
  // carries, where the scene hands it one; inside it no small stones and no flowers are drawn.
  for (const p of floor(item.x, item.y, w, h, quality, deckOfGround(item), feet, item.lordRing)) sink.picture(p.frame, p.x, p.y, p.sx, p.sy, p.rot, WHITE, p.alpha, 0.5, 0.5);
  // A Courtyard's pillars' shadows (solids.ts, pillarShadows): with the ground, over all its floor, so that
  // they lie under every danger mark and every body; the pillar's own painter lays none.
  if (feet) pillarShadows(sink, feet, item.x, item.y, w, h, true);
};

/**
 * Name the floor's painter for the ground of its own land (LANDS) and the painters of the things on it, for as long as the pack
 * that holds their frames stands (`paint` of src/world/index.ts: a line enters the register when the pack is
 * entered and leaves it with the pack). The one call the app's install function owes to the floors.
 */
export function paintFloors(): void {
  for (const land of LANDS) paint(PACK, 'ground', land, ANY, paintGround);
  const grounds = { la2: paintBlackwood, la3: paintMire, la4: paintScorched, la5: paintFrostpeak,
    la6: paintAshGround, la7: paintGloaming, la8: paintHighdawn };
  for (const [pack, ground] of Object.entries(grounds)) {
    paint(pack, 'ground', pack.toUpperCase(), ANY, (item, sink) => {
      ground(item, sink);
      const feet = feetOfGround(item);
      if (feet) pillarShadows(sink, feet, item.x, item.y, item.x2, item.y2);
    });
    paintLandThings(pack);
    paintObstacles(pack);
  }
  // the things that lie on it (things.ts): the props, the gems, the gold
  paintThings();
  // the solid props that stand on it (solids.ts): the pillar, the tower, the wall
  paintSolids();
  // the wall of a boss's ring (ring-wall.ts): its stakes, banners and gates, for the wall's own kind
  paintRingWalls();
  // the raised solids (raised.ts): Castellan Vane's pike row and the Battlement Gargoyle's fallen block
  paintRaisedSolids();
}

/** The ticks a pike row's sinking lasts (raised.ts): the scene keeps a row that ended early for as long. */
export { PIKE_SINK_TICKS } from './raised';

/** Name it outright, with no pack (a test, a dev page that brings its own textures). */
export function registerFloors(): void {
  for (const land of LANDS) register('ground', land, ANY, paintGround);
}

/** Take it back (a test, a dev page). */
export function unregisterFloors(): void {
  for (const land of LANDS) unregister('ground', land, ANY);
}
