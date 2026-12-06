// The register's line of a mark, as a dev page stands on it. A page's view of a danger mark's line names a
// painter over the game's own (dev/rim-over.ts: the stand-in for the scene's listing; dev/line-game.ts: the
// views of the game's own line). A page that uses both puts them on one after the other, and each took what
// stood on the line for the game's painter: the other view, which held the first; a thing laid then went
// from the one to the other without end (MEASURED Dec 5, 2026, on a scratch union with the scene's R123).
// So ONE view stands on a mark's line at a time, the last put, and under it the GAME'S OWN painter: what
// stood on the line that no page put there. The game is not changed.
import type { WorldPainter } from '../../../contracts/world';
import { ANY, lookFor, register } from '../../index';

/** Every painter a page put on the line of a mark. */
const pages = new Set<WorldPainter>();
/** The game's own painter of a mark, as last seen on the line. */
let own: WorldPainter | null = null;

/**
 * Put a page's painter on the register's line of every mark and say the game's own painter, which the
 * page's is to call. Null where no painter of a mark stands (the door was not called): nothing is put then.
 * A painter of the game named anew since (a door entered again) is the one said.
 */
export function overOwnMark(page: WorldPainter): WorldPainter | null {
  const stands = lookFor('hazard', ANY, ANY);
  if (stands === null) return null;
  if (!pages.has(stands)) own = stands;
  if (own === null) return null;
  pages.add(page);
  if (stands !== page) register('hazard', ANY, ANY, page);
  return own;
}
