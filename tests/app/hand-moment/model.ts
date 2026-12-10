// A MODEL OF THE RULES' GATE AND HAND, for the tests of the player of the Level Up moment. It holds only what
// the player's door is told of, as the rules do it (READ on main 054cb0ea; ./loop.test.ts holds the same on
// the real loop): the gate's clock counts every step (src/sim/loop/sim.ts, `run.gateTick = gateTick + 1`); a
// step takes its inputs and then runs a world tick where the gate is open; a hand opens at the end of the
// world tick a level is gained on, its guard `card_input_delay_s` from the gate's clock of that step
// (src/sim/cards/index.ts, `guard`); a Reroll and a refill start the guard anew; a pick is refused before the
// guard has run out, under Pause and under the freeze; while a Banish waits for its confirm only Confirm and
// Cancel act; a hand that closes opens what waits with no live step between, a touched chest first, then a
// queued hand (src/sim/loop/sim.ts, `openRewards`).
//
// A CARD is sealed: a thing whose every read stops the test, so that a player that looked into a card (its
// content, its size) could not pass (the lead, Dec 6, 2026, 12:21 AM MT: "no size of a card is held inside the
// moment").
import { asked, shown } from '../../../src/app/hand-moment/index';
import type { Answer, Moment, MomentData, Player, Seen } from '../../../src/app/hand-moment/index';
import type { InputBody } from '../../../src/sim/contract/index';
import { GUARD } from './lengths';

export type Card = object;
const READ = (): never => { throw new Error('The moment read into a card: a card is given and handed back, never read'); };
/** A card no one may read. */
export const sealed = (): Card => new Proxy({}, { get: READ, has: READ, ownKeys: READ, getOwnPropertyDescriptor: READ, set: READ });

/** The cards a hand of the model is dealt: the count the rules offer is not this test's to know, so it is told. */
const deal = (count: number): Card[] => Array.from({ length: count }, sealed);

export interface Rules {
  gateTick: number;
  worldTicks: number;
  hand: { handNo: number; op: number; inputFrom: number; cards: Card[]; banishAsk: number | null; skips: boolean } | null;
  /** A chest's overlay stands. */
  chest: boolean;
  chests: number;
  hands: number;
  pause: boolean;
  frozen: boolean;
  rerolls: number;
  handsShown: number;
  /** The hands the XP of a Skip brings. */
  skipBrings: number;
  /** How many cards a hand is dealt. */
  dealt: number;
  /** Every input the rules took, with the gate's clock of its step. */
  log: { tick: number; body: InputBody }[];
  /** The picks and Skips the rules took. */
  closed: { handNo: number; by: string; position: number | null; tick: number }[];
  /** The Holds the rules took. */
  heldCards: number;
}

export const rules = (dealt: number, over: Partial<Rules> = {}): Rules => ({
  gateTick: 0, worldTicks: 0, hand: null, chest: false, chests: 0, hands: 0, pause: false, frozen: false, rerolls: 0, handsShown: 0,
  skipBrings: 0, dealt, log: [], closed: [], heldCards: 0, ...over,
});

const gateClosed = (r: Rules): boolean => r.hand !== null || r.chest || r.pause || r.frozen;

function openRewards(r: Rules): void {
  if (r.hand !== null || r.chest) return;
  if (r.chests > 0) { r.chests -= 1; r.chest = true; return; }
  if (r.hands === 0) return;
  r.hands -= 1;
  r.handsShown += 1;
  r.hand = { handNo: r.handsShown, op: 1, inputFrom: r.gateTick + GUARD, cards: deal(r.dealt), banishAsk: null, skips: true };
}

function take(r: Rules, body: InputBody): void {
  switch (body.type) {
    case 'pause': case 'background': case 'focusLost': r.pause = true; return;
    case 'resume': r.pause = false; return;
    case 'freeze': r.frozen = true; return;
    case 'thaw': r.frozen = false; return;
    default:
  }
  const hand = r.hand;
  if (hand === null || r.pause || r.frozen) return;
  if (body.type === 'cancel') { hand.banishAsk = null; return; }
  if (r.gateTick < hand.inputFrom) return;
  if (hand.banishAsk !== null) {
    if (body.type !== 'confirm') return;
    hand.cards = hand.cards.map((card, at) => (at === hand.banishAsk ? sealed() : card));
    hand.banishAsk = null;
    hand.op += 1;
    hand.inputFrom = r.gateTick + GUARD;
    return;
  }
  switch (body.type) {
    case 'pick':
      if (hand.cards[body.position] === undefined) return;
      r.closed.push({ handNo: hand.handNo, by: 'pick', position: body.position, tick: r.gateTick });
      r.hand = null;
      openRewards(r);
      return;
    case 'skip':
      if (!hand.skips) return;
      r.closed.push({ handNo: hand.handNo, by: 'skip', position: null, tick: r.gateTick });
      r.hand = null;
      r.hands += r.skipBrings;
      r.skipBrings = 0;
      openRewards(r);
      return;
    case 'reroll':
      if (r.rerolls <= 0) return;
      r.rerolls -= 1;
      hand.cards = deal(r.dealt);
      hand.op += 1;
      hand.inputFrom = r.gateTick + GUARD;
      return;
    case 'hold':
      if (hand.cards[body.position] !== undefined) r.heldCards += 1;
      return;
    case 'banish':
      if (hand.cards[body.position] !== undefined) hand.banishAsk = body.position;
      return;
    default:
  }
}

/** One step of the model's rules: the inputs, then a world tick where the gate is open, then the gate's clock. `gained` levels are gained on the world tick. */
export function rulesStep(r: Rules, bodies: readonly InputBody[], gained = 0): void {
  for (const body of bodies) {
    r.log.push({ tick: r.gateTick, body });
    take(r, body);
  }
  if (!gateClosed(r)) {
    r.worldTicks += 1;
    r.hands += gained;
    openRewards(r);
  } else if (gained > 0) {
    throw new Error('The test gains a level on a step whose gate is closed');
  }
  r.gateTick += 1;
}

export const seenOf = (r: Rules): Seen<Card> => ({
  hand: r.hand === null ? null : { handNo: r.hand.handNo, op: r.hand.op, inputFrom: r.hand.inputFrom, cards: r.hand.cards, banishAsk: r.hand.banishAsk, skips: r.hand.skips },
  gateTick: r.gateTick,
  stopped: r.pause || r.frozen,
  hands: r.hands,
});

/** One page step as it went. */
export interface Went {
  answer: Answer<Card>;
  /** The frame of the step. */
  moment: Moment<Card> | null;
  /** Whether the rules' step ran, and the gate's clock and the world's ticks before and after. */
  gateBefore: number;
  gateAfter: number;
  worldBefore: number;
  worldAfter: number;
}

export interface Page {
  data: MomentData;
  rules: Rules;
  player: Player<Card>;
  went: Went[];
  reduceMotion: boolean;
  stored: boolean;
}

/** What the player is given may not be changed by it: the player and its kept bodies are frozen before each asking. */
function frozenPlayer(player: Player<Card>): Player<Card> {
  Object.freeze(player.kept);
  Object.freeze(player.cards);
  if (player.hand !== null) Object.freeze(player.hand);
  if (player.cause !== null) Object.freeze(player.cause);
  return Object.freeze(player);
}

/** One page step, as the app makes it: asked before the rules' step, the rules' step unless held, shown after. */
export function pageStep(page: Page, bodies: readonly InputBody[] = [], gained = 0): Went {
  const r = page.rules;
  const gateBefore = r.gateTick, worldBefore = r.worldTicks;
  const answer = asked(frozenPlayer(page.player), { seen: seenOf(r), bodies: Object.freeze([...bodies]), reduceMotion: page.reduceMotion, stored: page.stored }, page.data);
  if (answer.hold) {
    if (answer.send.length > 0) throw new Error('A held step sends bodies');
    if (gained > 0) throw new Error('The test gains a level on a held step');
  } else {
    rulesStep(r, answer.send, gained);
  }
  const moment = shown(answer.player, seenOf(r), page.reduceMotion, page.data);
  page.player = answer.player;
  const went: Went = { answer, moment, gateBefore, gateAfter: r.gateTick, worldBefore, worldAfter: r.worldTicks };
  page.went.push(went);
  return went;
}
