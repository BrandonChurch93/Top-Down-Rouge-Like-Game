// THE DOOR OF THE HAND AND OF THE HUD'S SLOT (the lead's ruling of Dec 5, 2026, 9:46 AM MT): what a card of
// the standing hand tells of its pick, and whether a carried weapon stands ready to evolve. Read-only: no
// word on the card (src/sim/contract/types.ts, HandCard, is not touched), no field of the state, no event, no
// hashed key, so no stored ride moves. The binders read it as they read isRankTarget (hand.ts) and
// partnerRelic (pool.ts): "the screen works out no rule" (the same ruling).
//
// STAND-IN of this commit (RED FIRST): the door tells nothing. The mend is the next commit.
import type { DataId, HandCard, State } from '../contract/index';

/** What a card tells of its pick beyond its rank. */
export interface CardTold {
  /** The stage of the mount's line the pick would show, as the rules' event mutationStage says it; null when the pick shows none. */
  mount: { element: string; stage: number } | null;
  /** True when the pick leaves a weapon ready to evolve that is not ready now. */
  ready: boolean;
}

export function cardTold(_state: State, _card: HandCard): CardTold {
  return { mount: null, ready: false };
}

export function slotReady(_state: State, _item: DataId): boolean {
  return false;
}
