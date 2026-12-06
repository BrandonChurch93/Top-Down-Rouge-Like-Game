// THE PLAYER OF THE LEVEL UP MOMENT (kit/addenda/037, rules 9, 10, 12 and 13; the ONE MAIL of its rule 10,
// agreed by the apps builder and ruled YES by the lead on Dec 5, 2026, 11:56 PM MT; the lead's word of Dec 6,
// 12:21 AM MT: "a cards content and size are GIVEN to it and no size of a card is held inside the moment").
//
// WHAT IT IS. The one thing the app holds through a hand: plain data and pure functions. It draws nothing,
// sends no sound, reads no clock and no setting: every length is GIVEN (`MomentData`), and a card is whatever
// the app gives (`C`), kept by reference and handed back, never read. No line of src/app/core.ts or
// src/ui/flow.ts is written here.
//
// THE MEANS, one for all three parts of rule 9 (the entrance, the choice, the swap of a chain): THE APP HOLDS
// THE RULES. A held page step counts the moment and calls no step of the rules, so the gate's clock stands, no
// input is logged and no stored ride moves (rule 9: "no step of the game's clock is added, no event of the
// rules changes, and no stored ride moves by it").
//
// THE DOOR, two askings a page step:
//   1. BEFORE the rules' step, `asked(player, told, data)`: told the state after the last rules' step, the
//      bodies about to be sent (each ONCE: a body told is the player's until it is sent or dropped) and Reduce
//      Motion as it stands; it answers hold this step or not, the bodies to send now, and whether the gate
//      stood open. Where it answers hold, the app calls no step of the rules.
//   2. AFTER it, `shown(player, seen, reduceMotion, data)`: told the state as it stands now; it answers the
//      moment the frame draws: its name, how many counted steps of it have gone and how many it holds.
// A ride begins with `start()`; a ride restored into a hand with `atRest(seen)` (rule 9: "a ride restored into
// a hand shows the hand at rest"). `holds(data, reduceMotion)` says how many page steps each part adds to the
// rules' own, for the film's count.
//
// THE COUNT. A part's step 0 is the frame of the rules' step that made it: the step the level was gained on,
// the step a chain's pick, a Reroll or a refill was taken on; for the choice, the frame of the press. The
// count stands while Pause, a lost controller or the window's freeze stands (rule 9).
//
// THE GATE (rule 10). A press of the hand is heard when the part's own length has gone AND the rules' guard
// has run out (`gateTick >= inputFrom`); it is "never taken before the rules' own `inputFrom`". The entrance
// holds the rules for its length less the guard, never under 0, and then lets the guard run, so the two end
// on one step where the length is the longer.
//
// THE PICKS, each the reading easiest to undo, each marked PICK below with its place:
//  P1. a Skip plays the choice with no chosen card;
//  P2. a hand that opens on the step a held choice was sent (a Skip's own XP) plays the entrance whole;
//  P3. the page gone out of sight in the choice's hold ends the moment there: the pick, then the Pause;
//  P4. one press of the hand a page step on a live ride;
//  P5. a stored ride drops nothing: a press it holds before the app's count is reached cuts the wait;
//  P6. a length is read as Reduce Motion stands on each step;
//  P7. a part's share runs evenly by the steps.
//
// NO CHEST WAITS BEHIND AN OPEN HAND: what waits opens a touched chest first and then a hand
// (src/sim/loop/sim.ts, `openRewards`; exact-rules F1, D8), and nothing is touched while a hand is open. So
// what follows a hand is the ride or the next hand, and the player is told of no chest.
import type { InputBody } from '../../sim/contract/index';

/** The lengths the moment holds the rules by, in seconds, as the settings say them. GIVEN: none is read here. */
export interface MomentData {
  /** `level_up_input_opens_s`: from the hand's first step to the first press heard. */
  inputOpensS: number;
  /** `level_up_reduce_motion_input_opens_s`: the same under Reduce Motion. */
  reduceMotionInputOpensS: number;
  /** `level_up_choice_s`: from the press of a choice to the ride going on. */
  choiceS: number;
  /** `level_up_chain_swap_s`: how long the cards of a chain, a Reroll or a refill take to swap. */
  chainSwapS: number;
  /** `level_up_chain_input_opens_s`: from the new cards standing to the first press heard. */
  chainInputOpensS: number;
  /** `card_input_delay_s`: the rules' own guard of the hand. */
  guardS: number;
}

/** The open hand as the app reads it off the rules' state. `C` is a card as the app gives it: content and size. */
export interface SeenHand<C> {
  /** The hand's number in the run (HandOverlay.handNo). */
  handNo: number;
  /** How many draws the hand has made (HandOverlay.op): a Reroll and a refill move it. */
  op: number;
  /** The tick of the gate before which the rules refuse a press (HandOverlay.inputFrom). */
  inputFrom: number;
  /** The cards, in their visible order. The app gives them and does not change one it gave. */
  cards: readonly C[];
  /** The visible position of a Banish waiting for its confirm, or null (HandOverlay.banishAsk). */
  banishAsk: number | null;
  /** Whether the rules take a Skip of this hand (exact-rules C1: a hand of fallbacks alone takes none). */
  skips: boolean;
}

/** What the player is told of the rules' state. */
export interface Seen<C> {
  /** The open hand, or null where no hand is open. */
  hand: SeenHand<C> | null;
  /** The gate's clock (state.run.gateTick). */
  gateTick: number;
  /** Whether Pause, a lost controller or the window's freeze stands over the ride. */
  stopped: boolean;
  /** How many hands wait behind the open one (state.xp.handQueue). */
  hands: number;
}

/** What the player is told before a rules' step. */
export interface Told<C> {
  seen: Seen<C>;
  /** The bodies about to be sent, in order, each told once. */
  bodies: readonly InputBody[];
  /** Reduce Motion as it stands. */
  reduceMotion: boolean;
  /** True where the bodies are a stored ride's: nothing of it is dropped. */
  stored: boolean;
}

/** What made the cards change or the hand close. `confirm` is the confirm of a Banish, the refill. */
export type Cause = 'pick' | 'skip' | 'reroll' | 'confirm';

/** What the app holds through a hand. Plain data: nothing in it is the app's to change. */
export interface Player<C> {
  readonly part: 'none' | 'entrance' | 'swap' | 'rest' | 'choice';
  /** The hand the part is of. */
  readonly hand: { handNo: number; op: number } | null;
  /** The counted steps of the part that have gone. */
  readonly count: number;
  /** At rest the hand's cards as last told; in the choice the hand's; in a swap the cards before it. */
  readonly cards: readonly C[];
  /** At rest what was sent on the last step; in a swap what made it; in the choice the press. */
  readonly cause: { by: Cause; chosen: number | null } | null;
  /** The bodies kept through a hold, in the order they were told. */
  readonly kept: readonly InputBody[];
}

/** What the player answers before a rules' step. */
export interface Answer<C> {
  /** The player to keep. */
  player: Player<C>;
  /** True: this page step counts the moment and the app calls no step of the rules. */
  hold: boolean;
  /** The bodies to send now, in order; empty on a held step. */
  send: InputBody[];
  /** Whether a press of the hand told on this step was heard. */
  open: boolean;
}

/** The moment a frame draws. `step` counts from 0 and is under `steps`. */
export type Moment<C> =
  | { name: 'entrance'; step: number; steps: number }
  /** The cards of a chain, a Reroll or a refill change: `cards` are the cards BEFORE it, `chosen` the card picked or banished. */
  | { name: 'swap'; step: number; steps: number; cards: readonly C[]; by: Cause; chosen: number | null }
  /** The new cards stand and the gate is still shut. */
  | { name: 'settle'; step: number; steps: number }
  | { name: 'rest' }
  /** `chosen` is null for a Skip. The ride goes on at its end. */
  | { name: 'choice'; step: number; steps: number; cards: readonly C[]; by: Cause; chosen: number | null };

// A STAND-IN (RED FIRST): the door as its tests name it, with empty answers. The build comes in the next rev.

export function holds(_data: MomentData, _reduceMotion: boolean): { entrance: number; choice: number; swap: number } {
  return { entrance: 0, choice: 0, swap: 0 };
}

export function start<C>(): Player<C> {
  return { part: 'none', hand: null, count: 0, cards: [], cause: null, kept: [] };
}

export function atRest<C>(_seen: Seen<C>): Player<C> {
  return start();
}

export function shown<C>(_player: Player<C>, _seen: Seen<C>, _reduceMotion: boolean, _data: MomentData): Moment<C> | null {
  return null;
}

export function asked<C>(player: Player<C>, told: Told<C>, _data: MomentData): Answer<C> {
  return { player, hold: false, send: [...told.bodies], open: false };
}

export function shareOf(_step: number, _from: number, _steps: number): number {
  return 0;
}
