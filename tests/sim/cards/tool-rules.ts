// THE PLAIN RULES OF THE HAND'S FOUR TOOLS, for the tests that keep the probe of the door (tool-told.test.ts
// and tool-told.real.test.ts): when a press of Reroll, Hold, Banish or Skip acts, worded from
// game-plan/GAME-PLAN-exact-rules.md, section C, as the cards' four refusals held it BEFORE they read the door
// (src/sim/cards/index.ts before the lead's row of Dec 6, 2026, 1:47 PM MT). No word of toolTold stands here,
// so a walk held to this file is held to the rules and not to the door: the day the door and the refusals
// drift from section C together, these tests go red where a test of door against refusal would stay green.
//
// Reroll's "a place a Reroll would change" is the cards' own canReroll (hand.ts, exact-rules C2), which the
// door reads too and hand.test.ts holds to the worked examples; it is not written a second time.
import type { HandOverlay, State } from '../../../src/sim/contract/index';
import { canReroll } from '../../../src/sim/cards/hand';

export const TOOLS = ['reroll', 'hold', 'banish', 'skip'] as const;
export type Tool = (typeof TOOLS)[number];

/** No charge: a count of none, not a number of the game. */
const NONE = 0;

/** True when the tool, pressed at this place of the standing hand (Reroll and Skip take no place), acts. For Banish: it asks its confirm. */
export function plainRule(state: State, hand: HandOverlay, tool: Tool, position: number): boolean {
  const card = hand.cards[position];
  const onItem = card !== undefined && card.item !== null;
  switch (tool) {
    // C1: "Skip has no charge or counter"; a hand of fallbacks alone takes no Skip.
    case 'skip': return hand.cards.some((c) => c.item !== null);
    // C2: one charge, and a place it would change; else it is dim and spends nothing.
    case 'reroll': return state.charges.reroll > NONE && canReroll(state, hand.cards, hand.handNo);
    // C3: one displayed legal item, never a fallback; one charge; at most one reserve going out.
    case 'hold': return onItem && state.charges.hold > NONE && state.xp.held === null;
    // C4: one displayed legal item, never a fallback; one charge.
    case 'banish': return onItem && state.charges.banish > NONE;
  }
}
