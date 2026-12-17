// A KEPT READING OF A STORED RIDE AGAINST THE STORED FILE AS IT STANDS (window-edge.mjs; the readings kept beside a
// body, assets-src/body-<id>/proof/window-edge.json; tests/world/bodies/big/window-edge.test.ts).
//
// WHY (Dec 11, 2026, the landing builder's trial of a round and the lead's gp203): the test held that a reading of a
// ride under replays/ was of the stored file byte for byte. A round that moves the data set stores every ride of
// replays/ anew (the rules refuse a ride of another data set), so that clause turned red in each such round with
// nothing wrong: the reading was a true reading of the ride of the data set before, and it can be made anew only
// over the commit that stores the new ride.
// WHAT IS HELD FAST: a reading names its ride, that ride's sha256 and THE DATA SET THE RIDE WAS MADE ON (the ride's
// own `dataHash`); while the stored file is that very ride, the reading's steps and checkpoints are the file's and its
// data set is the file's. A stored file that is ANOTHER ride ON THE SAME DATA SET is `wrong`: the reading then claims
// a ride it is not of, and no move of the data excuses it.
// WHAT MAY MOVE: the stored ride when ITS DATA SET moves: `moved`. The reading stands as of the ride of the data set
// it names, and is to be made anew (the line it carries under `again`, on a tree that holds the new ride).
// `node src/world/bodies/big/dev/window-edge.mjs --stale` says of every kept reading of a stored ride which it is.
// Reads no clock and no random number; no number of the game is typed.
import { createHash } from 'node:crypto';

const HEX64 = /^[0-9a-f]{64}$/;

/**
 * What a kept reading says against the text of the stored ride it names: `same` (the reading is of this very file),
 * `moved` (the file is a ride of another data set than the reading's: stored anew since), or `wrong`, with why.
 */
export function storedRideSays(reading, text) {
  let ride;
  try { ride = JSON.parse(text); } catch { return { how: 'wrong', why: 'the stored ride is no JSON' }; }
  const data = typeof ride?.dataHash === 'string' ? ride.dataHash : '';
  const named = typeof reading.replayDataHash === 'string' ? reading.replayDataHash : '';
  if (createHash('sha256').update(text).digest('hex') === reading.replaySha256) {
    if (named !== data) return { how: 'wrong', why: `the reading is of this very file and names the data set ${named || 'none'}; the file says ${data || 'none'}` };
    if (reading.playedEqual?.steps !== ride.steps || reading.playedEqual?.checkpoints !== ride.checkpoints?.length) return { how: 'wrong', why: 'the reading is of this very file and says other steps or checkpoints than it holds' };
    return { how: 'same', why: `the stored ride is the reading's own, of the data set ${data}` };
  }
  if (!HEX64.test(named)) return { how: 'wrong', why: 'the stored ride is another file than the reading\'s, and the reading names no data set it was made on' };
  if (!HEX64.test(data)) return { how: 'wrong', why: 'the stored ride is another file than the reading\'s and names no data set' };
  if (data === named) return { how: 'wrong', why: `the stored ride is another file than the reading's ON THE SAME DATA SET ${data}` };
  return { how: 'moved', why: `the ride was stored anew on the data set ${data}; the reading is of the ride of the data set ${named}` };
}
