// Who made a mark, as a dev page reads it from its own state (dev/rim-over.ts, MakerOf): the rules' word,
// Hazard.ownerId where Hazard.owner is 'enemies' (src/sim/contract/types.ts), and that body as the scene
// lists it (its id; its look, the id of the data; its form). The game will say the id on the item (the
// contract's `maker`, R123); until then the page is asked. A hazard the state does not hold, one no body
// made and one whose body the state no longer holds have no maker here.
import type { WorldItem } from '../../../contracts/world';
import { bodyLook } from '../../../scenes/level/kinds';
import type { State } from '../../../sim/contract/index';
import type { Maker } from './rim-over';

export function makerIn(state: State | null | undefined, mark: WorldItem): Maker | null {
  if (!state) return null;
  const hazard = state.hazards.find((h) => h.id === mark.id);
  if (!hazard || hazard.owner !== 'enemies') return null;
  const body = state.enemies.find((e) => e.id === hazard.ownerId);
  return body ? { id: body.id, look: bodyLook(body.body).id, form: body.form } : null;
}
