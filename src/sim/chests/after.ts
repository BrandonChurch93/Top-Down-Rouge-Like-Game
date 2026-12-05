// THE DOOR OF THE FUSION'S STRIP (the lead's ruling of Dec 5, 2026, 9:46 AM MT): the weapons as they stand
// once a ready change is made. Read-only, as src/sim/cards/told.ts is.
//
// STAND-IN of this commit (RED FIRST): the door gives the weapons as they stand. The mend is the next commit.
import type { DataId, Slot, State } from '../contract/index';

export function weaponsAfter(state: State, _into: DataId): Slot[] {
  return structuredClone(state.build.weapons);
}
