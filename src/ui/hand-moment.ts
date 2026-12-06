// THE LEVEL UP MOMENT AS THE SCREENS READ IT (kit/addenda/037, rules 9 and 11 to 14; the lead's rulings of
// Dec 6, 2026, 10:11 and 10:15 AM MT: "one schedule ... each drawer reads a share and no setting").
//
// WHAT IT IS. Types alone: the frame of the moment as the app gives it on the run's words
// (`RunFacts.handMoment`, src/ui/run-moments.ts). src/ui imports nothing of src/app, so the schedule's words
// (src/app/hand-moment/parts.ts `Parts`, `CardPart`; ./stage.ts `Stage`, `Words`; ./index.ts `Moment`) are
// said again here, name for name; the app lays the schedule's own answer into these types where it gives the
// frame (src/app/core.ts), so a name or a kind that moves there does not compile here. No rule, no number, no
// setting: a drawer reads a share.
//
// THE SHARES (the schedule's own words). Every share is 0 to 1 and runs EVENLY by the steps; an easing is the
// drawer's and stays inside 0 to 1. A share that STAYS is 0 before its part begins and 1 from its end on. A
// share that RUNS is null before its part and null from its end (nothing of it is drawn), 0 on its first step
// and under 1 on its last.
import type { HandCard } from '../sim/contract/index';

/** A card of the hand on a frame, by its visible position. */
export interface HandCardPart {
  /** Its light: 0 unseen, 1 whole. */
  light: number;
  /** STAYS. The share of its rise that is done: 0 where the rise begins, 1 at rest. */
  rise: number;
  /** RUNS. The chosen card's pulse; null on every other card and outside it. */
  pulse: number | null;
  /** STAYS. The share of its fall that is done: 0 at rest, 1 fallen away (its light is then 0). */
  fall: number;
}

/** A frame of the moment, part by part: every part but the words and the strip's centre. */
export interface HandParts {
  /** The share of its light the field keeps: 1 whole, the setting's light under the hand. Never null. */
  field: number;
  /** RUNS. The gold ring's run out from the knight: 0 at the knight, toward 1 at its end. */
  ring: number | null;
  /** RUNS. The XP bar's one gold pulse. */
  xpPulse: number | null;
  /** The sparks: the share of their life that is gone (RUNS) and the most alive at once; null where none are. */
  sparks: { share: number; most: number } | null;
  /** The rays behind the words: turning, standing still (Reduce Motion), or null where none stand. */
  rays: 'turning' | 'still' | null;
  /** STAYS. The roll of the level's figure: 0 the figure before, 1 the new level's. */
  roll: number;
  /** The cards in their visible order: the hand's in an entrance and at rest, the cards BEFORE it in a choice and a swap. */
  cards: HandCardPart[];
  /** The tools' light: 0 unseen, 1 whole. */
  tools: number;
  /** RUNS. The flight of the chosen card's icon to its slot: 0 on the card, toward 1 at the slot. */
  flight: number | null;
  /** Reduce Motion's choice: the slot the chosen card fills is lit, with no flight. */
  slotLit: boolean;
  /** How far a swap has gone: 0 on its first step, toward 1 at its end; null outside a swap. */
  swap: number | null;
}

/** The words LEVEL UP on a frame. */
export interface HandWords {
  /** Their light: over 0, to 1 whole. */
  light: number;
  /** The share of their fall that is done: 0 at its start, 1 at rest. */
  fall: number;
  /** Their size, as a share of their size at rest. */
  scale: number;
}

/** The words, or null where none stand, and the light the top strip's centre keeps (1 whole, 0 gone). */
export interface HandStage {
  words: HandWords | null;
  centre: number;
}

/** What made the cards change or the hand close: `confirm` is the confirm of a Banish, the refill. */
export type HandCause = 'pick' | 'skip' | 'reroll' | 'confirm';

/**
 * The moment of the open hand on this frame, as the app counts it in the steps of the page's loop (rule 9).
 * `step` counts from 0 and is under `steps`; at rest neither is told.
 */
export interface HandMomentNow {
  /** The part that stands: the entrance, a swap of the cards, the settle after it, the hand at rest, the choice. */
  name: 'entrance' | 'swap' | 'settle' | 'rest' | 'choice';
  step: number | null;
  steps: number | null;
  /**
   * In a choice and in a swap, the rules' cards BEFORE it, in their visible order (in a chain the rules hold
   * the next hand already, and these are the hand the pick was made from); null in every other part, where
   * the cards are the open hand's.
   */
  before: readonly HandCard[] | null;
  /** In a choice and in a swap, what made it; null in every other part. */
  by: HandCause | null;
  /** The visible position of the card picked or banished; null for a Skip, a Reroll, and outside them. */
  chosen: number | null;
  /** Every part's share on this frame. */
  parts: HandParts;
  /** The words and the strip's centre on this frame. */
  stage: HandStage;
}
