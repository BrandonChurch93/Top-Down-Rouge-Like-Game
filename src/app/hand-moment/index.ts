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
import { ticksOf } from '../../sim/contract/index';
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
  /**
   * The page steps counted since the hand's first step. PICK P19 (kit/addenda/044, rules 1 and 2: the rays' turn
   * and the pip's breath go round "for as long as the hand stands", and no line says what counts them; the
   * lead's YES of Dec 6, 2026, 12:00 PM MT): it goes on through every part, the rest, a Reroll, a refill, a
   * chain and the choice, stands where every count stands (Pause, a lost controller, the freeze), and begins
   * at 0 with a hand that plays the entrance and with a ride restored into a hand.
   */
  readonly since: number;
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
/** `since` on every moment: the page steps since the hand's first step (Player.since, PICK P19). */
export type Moment<C> =
  | { name: 'entrance'; step: number; steps: number; since: number }
  /** The cards of a chain, a Reroll or a refill change: `cards` are the cards BEFORE it, `chosen` the card picked or banished. */
  | { name: 'swap'; step: number; steps: number; cards: readonly C[]; by: Cause; chosen: number | null; since: number }
  /** The new cards stand and the gate is still shut. */
  | { name: 'settle'; step: number; steps: number; since: number }
  | { name: 'rest'; since: number }
  /** `chosen` is null for a Skip. The ride goes on at its end. */
  | { name: 'choice'; step: number; steps: number; cards: readonly C[]; by: Cause; chosen: number | null; since: number };

const HAND_BODIES: readonly string[] = ['pick', 'reroll', 'skip', 'hold', 'banish', 'confirm', 'cancel'];
const STICK_BODIES: readonly string[] = ['steer', 'face'];
const PAUSE_PRESSES: readonly string[] = ['pause', 'resume'];
const OUT_OF_SIGHT: readonly string[] = ['background', 'focusLost'];
const ofHand = (body: InputBody): boolean => HAND_BODIES.includes(body.type);
const ofStick = (body: InputBody): boolean => STICK_BODIES.includes(body.type);
const isFreeze = (body: InputBody): boolean => body.type === 'freeze';

function stepsOf(seconds: number, what: string): number {
  if (!Number.isFinite(seconds) || seconds < 0) throw new Error(`The Level Up moment's length ${what} is no length: ${seconds}`);
  return ticksOf(seconds);
}

interface Steps { entrance: number; choice: number; swap: number; settle: number; guard: number }

function stepsFor(data: MomentData, reduceMotion: boolean): Steps {
  // PICK P6 (game-plan/GAME-PLAN-settings.md l.18: "Every setting takes effect immediately without restarting
  // a run"; kit/addenda/037, rule 10, names the two lengths and not what a switch moved in mid entrance does):
  // the length is read as Reduce Motion stands on each step, so the player keeps no word of it.
  const calm = stepsOf(data.reduceMotionInputOpensS, 'level_up_reduce_motion_input_opens_s');
  const whole = stepsOf(data.inputOpensS, 'level_up_input_opens_s');
  return {
    entrance: reduceMotion ? calm : whole,
    choice: stepsOf(data.choiceS, 'level_up_choice_s'),
    swap: stepsOf(data.chainSwapS, 'level_up_chain_swap_s'),
    settle: stepsOf(data.chainInputOpensS, 'level_up_chain_input_opens_s'),
    guard: stepsOf(data.guardS, 'card_input_delay_s'),
  };
}

/** The steps a part holds from its first frame to the first press heard, by its own length. */
const lengthOf = (part: 'entrance' | 'swap', steps: Steps): number => (part === 'entrance' ? steps.entrance : steps.swap + steps.settle);

/** The page steps a part holds the rules: its length less the guard, never under 0 (the ONE MAIL, line 2). */
const heldOf = (length: number, steps: Steps): number => Math.max(0, length - steps.guard);

/**
 * How many page steps each part adds to the rules' own: the steps it holds them. A ride of n rules' steps with
 * one entrance and one choice takes n + entrance + choice page steps; the film counts by it.
 */
export function holds(data: MomentData, reduceMotion: boolean): { entrance: number; choice: number; swap: number } {
  const steps = stepsFor(data, reduceMotion);
  return { entrance: heldOf(lengthOf('entrance', steps), steps), choice: steps.choice, swap: heldOf(lengthOf('swap', steps), steps) };
}

/** A ride begun: no hand is known. */
export function start<C>(): Player<C> {
  return { part: 'none', hand: null, count: 0, since: 0, cards: [], cause: null, kept: [] };
}

/** A ride restored into a hand: the hand at rest, with no entrance (rule 9). With no hand open it is `start()`. */
export function atRest<C>(seen: Seen<C>): Player<C> {
  if (seen.hand === null) return start();
  return { ...start<C>(), part: 'rest', hand: { handNo: seen.hand.handNo, op: seen.hand.op }, cards: seen.hand.cards };
}

/** The player as the state told makes it: a hand it does not know begins a part at its step 0. */
function sync<C>(player: Player<C>, seen: Seen<C>): Player<C> {
  const hand = seen.hand;
  // A choice left by a state that moved under it takes its kept press with it: it was a press of that hand.
  const kept = player.part === 'choice' ? player.kept.filter((body) => !ofHand(body)) : player.kept;
  if (hand === null) return player.part === 'none' ? player : { ...start<C>(), kept };
  const known = player.hand;
  const now = { handNo: hand.handNo, op: hand.op };
  if (known !== null && known.handNo === hand.handNo && known.op === hand.op) return player;
  const sent = player.part === 'rest' ? player.cause : null;
  if (known !== null && known.handNo !== hand.handNo && sent !== null && (sent.by === 'pick' || sent.by === 'skip')) {
    // A chain: the pick was sent at once and the next hand stands with no live step between (rule 13).
    return { part: 'swap', hand: now, count: 0, since: player.since, cards: player.cards, cause: sent, kept };
  }
  if (known !== null && known.handNo === hand.handNo) {
    // The same hand drew anew: a Reroll or a refill. Where no press of this player made it, it is told as a Reroll.
    const cause = sent !== null && (sent.by === 'reroll' || sent.by === 'confirm') ? sent : { by: 'reroll' as const, chosen: null };
    return { part: 'swap', hand: now, count: 0, since: player.since, cards: player.cards, cause, kept };
  }
  // PICK P2 (kit/addenda/037, rule 13, speaks of hands that wait as a choice is made; no line says what a hand
  // does that the choice itself brings, a Skip's XP reaching the next level, exact-rules C5): it was not known
  // as the choice began, the choice played whole and its dim lifted, so the new hand plays the entrance whole.
  // PICK P19: a hand that plays the entrance begins the count since its first step.
  return { part: 'entrance', hand: now, count: 0, since: 0, cards: [], cause: null, kept };
}

/** The moment a frame draws, read AFTER the page step's rules' step (or its hold): null where no hand is open. */
export function shown<C>(player: Player<C>, seen: Seen<C>, reduceMotion: boolean, data: MomentData): Moment<C> | null {
  const p = sync(player, seen);
  const steps = stepsFor(data, reduceMotion);
  const since = p.since;
  switch (p.part) {
    case 'none':
      return null;
    case 'rest':
      return { name: 'rest', since };
    case 'entrance':
      return p.count < steps.entrance ? { name: 'entrance', step: p.count, steps: steps.entrance, since } : { name: 'rest', since };
    case 'swap': {
      const cause = p.cause ?? { by: 'reroll' as const, chosen: null };
      if (p.count < steps.swap) return { name: 'swap', step: p.count, steps: steps.swap, cards: p.cards, by: cause.by, chosen: cause.chosen, since };
      return p.count < steps.swap + steps.settle ? { name: 'settle', step: p.count - steps.swap, steps: steps.settle, since } : { name: 'rest', since };
    }
    case 'choice': {
      const cause = p.cause ?? { by: 'pick' as const, chosen: null };
      return { name: 'choice', step: p.count, steps: steps.choice, cards: p.cards, by: cause.by, chosen: cause.chosen, since };
    }
  }
}

const rested = <C>(hand: SeenHand<C>, cause: Player<C>['cause'], since: number): Player<C> =>
  ({ part: 'rest', hand: { handNo: hand.handNo, op: hand.op }, count: 0, since, cards: hand.cards, cause, kept: [] });

/** The hand at rest with its gate open: what a press does. */
function pressed<C>(p: Player<C>, hand: SeenHand<C>, told: Told<C>, steps: Steps, open: boolean): Answer<C> {
  const out: InputBody[] = [...p.kept];
  // PICK P19: a page step that is not stopped is one more since the hand's first.
  const since = p.since + 1;
  let cause: Player<C>['cause'] = null;
  let taken = false;
  for (const [at, body] of told.bodies.entries()) {
    if (!ofHand(body)) { out.push(body); continue; }
    if (!open) continue;
    // PICK P4 (exact-rules B5: "needs release plus a new press"; no line says what two presses of one page
    // step do): on a live ride the first press of the hand in a page step is heard and the rest of that step
    // dropped, so a press is never read against cards an earlier press of the same step changed.
    if (taken && !told.stored) continue;
    const first = !taken;
    taken = true;
    const picks = body.type === 'pick' && Number.isInteger(body.position) && body.position >= 0 && body.position < hand.cards.length;
    // PICK P1 (kit/addenda/037, rule 12, speaks of "the chosen card"; no line says what a Skip plays): the
    // choice, with no chosen card: the cards fall away and the ride goes on at the same length.
    const closes = hand.banishAsk === null && (picks || (body.type === 'skip' && hand.skips));
    if (closes && first) {
      const made = { by: body.type as Cause, chosen: body.type === 'pick' ? body.position : null };
      const rest = told.bodies.slice(at + 1);
      if (told.seen.hands > 0) {
        // A chain (the ONE MAIL, line 4): the pick is sent at once and the swap is drawn from the cards kept.
        out.push(body);
        cause = made;
        continue;
      }
      // PICK P3 (the apps builder's line (b): "page out of sight in choice's hold: count stands, Pause laid
      // after the pick"; exact-rules I6: "save and pause live play every time"): the press goes at once with
      // what took the page out of sight behind it, and no choice plays.
      const leaves = [...told.bodies.slice(0, at), ...rest].some((b) => OUT_OF_SIGHT.includes(b.type));
      if (steps.choice > 0 && !leaves) {
        // The choice (rule 12; the ONE MAIL, line 3): the rules are held BEFORE the pick, since a step of the
        // rules takes its inputs and then runs a world tick in the same call where the gate is open.
        const heard = told.stored ? rest : rest.filter((b) => !ofHand(b) && !PAUSE_PRESSES.includes(b.type));
        // O4499: A FREEZE TOLD ON THE STEP OF THE PRESS GOES THROUGH AT ONCE, told before the press or behind
        // it, as the freeze goes through on every later step of the choice (`asked`, below). Kept for the
        // close it would reach the rules behind its own thaw and leave the ride frozen for good; ahead of the
        // pick there it would have the pick refused. The hand is still open in the rules, so their step moves
        // nothing of the field; the count then stands under the freeze. A stored ride is not moved.
        const frozen = told.stored ? [] : [...out, ...heard].filter(isFreeze);
        const keeps = (bodies: readonly InputBody[]): InputBody[] => (told.stored ? [...bodies] : bodies.filter((b) => !isFreeze(b)));
        return {
          player: { part: 'choice', hand: { handNo: hand.handNo, op: hand.op }, count: 0, since, cards: hand.cards, cause: made, kept: [...keeps(out), body, ...keeps(heard)] },
          hold: frozen.length === 0, send: frozen, open,
        };
      }
      out.push(body);
      continue;
    }
    out.push(body);
    if (hand.banishAsk === null && body.type === 'reroll') cause = { by: 'reroll', chosen: null };
    if (hand.banishAsk !== null && body.type === 'confirm') cause = { by: 'confirm', chosen: hand.banishAsk };
  }
  return { player: rested(hand, cause, since), hold: false, send: out, open };
}

/**
 * O4498: THE WINDOW WAS LAID ANEW BY A CHANGE THAT ASKS THE PAUSE (src/app/core.ts `applyWindow`; the rule is
 * src/ui/window-rule.ts `changeAsksPause`). A press the choice keeps was made on the layout that is no more:
 * IT IS AT AN END, by what it is and whenever it was made: it is sent to the rules never, and no fall is
 * played for it. The hand stands at its rest with the same cards and the same count since its first step, and
 * takes a fresh press as a hand at its rest does. What the choice kept that is no press of the hand stays
 * kept, in its order (`asked`, the stop). A hand in any other part is the same: a pick the rules took stands.
 * The core calls this on a live ride alone: nothing of a stored ride is dropped.
 */
export function turned<C>(player: Player<C>): Player<C> {
  if (player.part !== 'choice') return player;
  return { ...player, part: 'rest', count: 0, cause: null, kept: player.kept.filter((body) => !ofHand(body)) };
}

/**
 * One page step asked BEFORE its rules' step: hold or not, and the bodies to send now. Where it answers hold
 * the app calls no step of the rules; where not, it calls one with `send`. A body told is told once.
 */
export function asked<C>(player: Player<C>, told: Told<C>, data: MomentData): Answer<C> {
  const p = sync(player, told.seen);
  const seen = told.seen;
  const hand = seen.hand;
  if (p.part === 'none' || hand === null) return { player: { ...p, kept: [] }, hold: false, send: [...p.kept, ...told.bodies], open: false };
  const steps = stepsFor(data, told.reduceMotion);
  const heard = told.stored ? [...told.bodies] : told.bodies.filter((body) => !ofHand(body));
  // Pause, a lost controller or the freeze stands: the count stands and the rules are not held (rule 9). No
  // press of the hand is heard; a kept press of a choice stays kept.
  if (seen.stopped) {
    if (p.part === 'choice') {
      // O4496 (Dec 18, 2026): A WORD OF A STICK HEARD UNDER THE STOP OVERTAKES NO
      // OLDER ONE. What a stick told before the stop is kept for the closing step; what it tells under the
      // stop goes at once. So the kept words of the sticks go first, in their order, on this same step, and
      // only what is no stick stays kept, the pick with it: no old word of a stick is sent again at the close.
      // A stored ride is not moved; where no word of a stick is heard, or none is kept, the player is the same.
      const old = told.stored || !heard.some(ofStick) ? [] : p.kept.filter(ofStick);
      if (old.length === 0) return { player: p, hold: false, send: heard, open: false };
      return { player: { ...p, kept: p.kept.filter((body) => !ofStick(body)) }, hold: false, send: [...old, ...heard], open: false };
    }
    // O4498: THE WORDS A CHOICE KEPT OUTLIVE ITS ENDED PRESS (`turned`) and wait as they waited in the choice
    // (O4496, above): under the stop they go first, in their order, on the step that hears a word of a stick;
    // else on the first step that is not stopped (`pressed`). A hand at rest keeps no word but behind `turned`.
    if (p.part === 'rest' && p.kept.length > 0 && !told.stored && !heard.some(ofStick)) {
      return { player: { ...rested(hand, null, p.since), kept: p.kept }, hold: false, send: heard, open: false };
    }
    const stands = p.part === 'rest' ? rested(hand, null, p.since) : { ...p, kept: [] };
    return { player: stands, hold: false, send: [...p.kept, ...heard], open: false };
  }
  const guardDone = seen.gateTick >= hand.inputFrom;
  // PICK P19: a page step that is not stopped is one more since the hand's first.
  const since = p.since + 1;
  if (p.part === 'choice') {
    const step = p.count + 1;
    // No other press is taken meanwhile (rule 12; the ONE MAIL, line 7: nothing is taken in the choice's hold).
    const others = told.stored ? heard : heard.filter((body) => !PAUSE_PRESSES.includes(body.type));
    const leaves = !told.stored && others.some((body) => OUT_OF_SIGHT.includes(body.type));
    // PICK P3, as above: the page gone out of sight ends the moment there, the pick first and the Pause after.
    if (leaves || step >= steps.choice) return { player: rested(hand, null, since), hold: false, send: [...p.kept, ...others], open: false };
    if (told.stored) return { player: { ...p, count: step, since, kept: [...p.kept, ...others] }, hold: true, send: [], open: false };
    // A body that is no press and no stick (the window, an option, the freeze) goes through at once: the hand
    // is still open in the rules, so their step moves nothing of the field.
    const through = others.filter((body) => !ofStick(body));
    const kept = [...p.kept, ...others.filter(ofStick)];
    return { player: { ...p, count: step, since, kept }, hold: through.length === 0, send: through, open: false };
  }
  if (p.part === 'entrance' || p.part === 'swap') {
    const length = lengthOf(p.part, steps);
    const step = p.count + 1;
    // PICK P5 (rule 9: "no stored ride moves by it"; the ONE MAIL, line 6: a stored ride's rider presses no
    // sooner than `inputFrom`, so its moment plays whole): nothing of a stored ride is dropped, so a press it
    // holds before the app's count is reached cuts the wait and is sent, and the rules say what it does.
    const cut = told.stored && told.bodies.some(ofHand);
    if ((step >= length && guardDone) || cut) return pressed(p, hand, told, steps, guardDone || told.stored);
    // The rules are held over the steps that bring them nothing but the stick; any other body goes through.
    if (step <= heldOf(length, steps) && heard.every(ofStick)) return { player: { ...p, count: step, since, kept: [...p.kept, ...heard] }, hold: true, send: [], open: false };
    return { player: { ...p, count: Math.min(step, length), since, kept: [] }, hold: false, send: [...p.kept, ...heard], open: false };
  }
  return pressed(p, hand, told, steps, guardDone || told.stored);
}

/**
 * A part's share at a count: 0 before it begins, 1 from its end. A part of no length is whole from its first step.
 * PICK P7 (kit/addenda/037, rule 11: "The easing between the three sizes is the apps builder's pick"; no line
 * says how a share runs): evenly by the steps; an easing is laid over it by who draws.
 */
export function shareOf(step: number, from: number, steps: number): number {
  if (step < from) return 0;
  if (steps <= 0 || step >= from + steps) return 1;
  return (step - from) / steps;
}
