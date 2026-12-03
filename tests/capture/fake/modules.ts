// The modules of the fake game of capture's tests: the stubs of the contract, with two doubles so that a run
// of the fake holds a Level up hand to pick from. The director's double queues a hand each time the minute of
// the wave clock changes; the cards' double opens it as an overlay of three fallback cards and closes it on a
// pick given at or after the hand's input guard (card_input_delay_s, read from the data). No rule of the game
// is built here and nothing ships it: it gives the proofs a hand to press.
import { stubCards, stubDirector, stubModules } from '../../../src/sim/contract/index';
import type { CardsModule, DirectorModule, HandCard, Modules } from '../../../src/sim/contract/index';

/** How many cards the double's hand shows: the count of fallback kinds it deals, twice the first. */
const FALLBACKS: HandCard['kind'][] = ['heal', 'gold', 'heal'];

const director: DirectorModule = {
  ...stubDirector,
  spawn(state) {
    if (state.due.minuteChanged) state.xp.handQueue.push({ level: state.xp.level, cost: 0 });
  },
};

const cards: CardsModule = {
  ...stubCards,
  openHand(state, ctx) {
    const queued = state.xp.handQueue.shift();
    if (!queued) return;
    state.xp.handsShown += 1;
    const hand: HandCard[] = FALLBACKS.map((kind) => ({ kind, item: null, rank: 0, isNew: false, held: false, guaranteed: false }));
    state.run.overlay = {
      kind: 'hand', handNo: state.xp.handsShown, level: queued.level, cost: queued.cost, cards: hand,
      inputFrom: state.run.gateTick + ctx.ticks(ctx.data.number('card_input_delay_s')), banishAsk: null, op: 0,
    };
    ctx.emit({ type: 'handOpened', handNo: state.xp.handsShown, cards: hand });
  },
  overlayInput(state, ctx, input) {
    const hand = state.run.overlay;
    if (hand === null || hand.kind !== 'hand' || input.type !== 'pick') return;
    if (input.tick < hand.inputFrom || input.position < 0 || input.position >= hand.cards.length) return;
    state.stats.cards += 1;
    state.run.overlay = null;
    ctx.emit({ type: 'handPicked', handNo: hand.handNo, position: input.position, card: hand.cards[input.position]! });
    ctx.checkpoint('afterPick');
  },
};

/** The registry of the fake game. A new object each call. */
export function buildModules(): Modules {
  return { ...stubModules(), director, cards };
}
