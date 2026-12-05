// The register's line of the arena, as a dev page stands on it: the same rule as a mark's line (dev/own-mark.ts).
// Two pages' views hand things right after the arena's painter (dev/trail-hand.ts, dev/entry-hand.ts); each
// took what stood on the line for the game's painter, and put one after the other they would hand a thing
// from the one to the other without end. So ONE view stands on the arena's line at a time, the last put, and
// under it the GAME'S OWN painter: what stood on the line that no page put there. The game is not changed.
import type { WorldPainter } from '../../../contracts/world';
import { ANY, lookFor, register } from '../../index';

/** Every painter a page put on the arena's line. */
const pages = new Set<WorldPainter>();
/** The game's own painter of the arena, as last seen on the line. */
let own: WorldPainter | null = null;

/**
 * Put a page's painter on the arena's line and say the game's own painter, which the page's is to call. Null
 * where no painter of the arena stands (the door was not called): nothing is put then.
 */
export function overOwnArena(page: WorldPainter): WorldPainter | null {
  const stands = lookFor('arena', ANY, ANY);
  if (stands === null) return null;
  if (!pages.has(stands)) own = stands;
  if (own === null) return null;
  pages.add(page);
  if (stands !== page) register('arena', ANY, ANY, page);
  return own;
}
