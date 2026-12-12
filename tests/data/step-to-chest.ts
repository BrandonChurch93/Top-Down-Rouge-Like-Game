// THE STEER OF A KNIGHT WHO STANDS, AND STEPS TO A CHEST (the in-play tests of the first level).
//
// Row O969 (ruled yes by the lead, twice, Dec 10, 2026: "it stands, as the plan has the chase end at
// touch"): a chasing body halts where its circle touches the knight's hurt circle. An elite felled there
// leaves its chest a body's radius off a knight who stands, and a knight who gives no steer rides over no
// chest. MEASURED on the enemies' builder's head 1b7666af, Dec 10, 2026: a knight who stood opened none of
// the six chests of the first level; before it he opened what fell within his reach.
//
// The clauses that ask what an OPENED chest holds need one opened. So the knight of those tests stands, as
// before, until a chest he wants lies closed on the ground; then he rides straight at the nearest, the
// test's own steer (as tests/data/caught-runner-in-play.test.ts rides at a Runner), and stands again when
// none is left. Where the chest falls within his reach the steer changes nothing, so the tests hold before
// the ruling and after it.
//
// No number of the game is typed: the tilt is the whole of the contract's grid of a steer.
import { STEER_GRID } from '../../src/sim/contract/index';
import type { GroundChest, InputBody, State } from '../../src/sim/contract/index';

/** The steer of a knight who stands. */
export const STAND: InputBody = { type: 'steer', x: 0, y: 0 };

/**
 * The steer of this tick: straight at the nearest closed chest he wants, at full tilt; none where no such
 * chest lies on the ground, or where he stands on it.
 */
export function standOrStepToChest(state: State, wanted: (chest: GroundChest) => boolean = () => true): InputBody {
  const at = state.rider.pos;
  let near: GroundChest | null = null;
  let least = Infinity;
  for (const chest of state.field.chests) {
    if (chest.opened || !wanted(chest)) continue;
    const d = Math.hypot(chest.pos.x - at.x, chest.pos.y - at.y);
    if (d < least) { least = d; near = chest; }
  }
  if (near === null || !(least > 0)) return STAND;
  return { type: 'steer', x: Math.round(((near.pos.x - at.x) / least) * STEER_GRID), y: Math.round(((near.pos.y - at.y) / least) * STEER_GRID) };
}
