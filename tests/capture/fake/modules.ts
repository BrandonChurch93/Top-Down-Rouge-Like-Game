// The modules of the fake game of capture's tests: the stubs of the contract, with two doubles so that a run
// of the fake holds a Level up hand to pick from. The director's double queues a hand each time the minute of
// the wave clock changes; the cards' double opens it as an overlay of three fallback cards and closes it on a
// pick given at or after the hand's input guard (card_input_delay_s, read from the data). No rule of the game
// is built here and nothing ships it: it gives the proofs a hand to press.
//
// With `chests` asked for (the proofs of a chest's reveal), a third double: the director drops a chest under
// the camera's centre each time the minute changes and marks it touched, and the chests' double opens it at
// its summary with one place of no gold and closes it on a Collect given at or after its input guard. A chest
// opens before the hand of the same minute (the loop's order). Not asked for, the fake's rules open no chest,
// as before.
import { stubCards, stubChests, stubDirector, stubModules } from '../../../src/sim/contract/index';
import type { CardsModule, ChestsModule, DirectorModule, HandCard, Modules } from '../../../src/sim/contract/index';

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

const chests: ChestsModule = {
  ...stubChests,
  open(state, ctx, chestId) {
    stubChests.open(state, ctx, chestId);
    state.run.overlay = {
      kind: 'chest', chestId, stage: 'summary', count: 1, choices: [], places: [{ kind: 'gold', item: null, rank: 0, gold: 0 }], redraws: 0,
      inputFrom: state.run.gateTick + ctx.ticks(ctx.data.number('card_input_delay_s')),
    };
  },
  overlayInput(state, _ctx, input) {
    const open = state.run.overlay;
    if (open === null || open.kind !== 'chest' || input.type !== 'prompt' || input.prompt !== 'chestCollect' || input.tick < open.inputFrom) return;
    state.run.overlay = null;
  },
};

/** The director's double of a registry with chests: a hand each minute, and a touched chest with it. */
const chestDirector: DirectorModule = {
  ...director,
  spawn(state, ctx) {
    director.spawn(state, ctx);
    if (!state.due.minuteChanged) return;
    const chest = chests.drop(state, ctx, { x: state.view.x, y: state.view.y }, 'elite');
    chest.touched = true;
    state.field.touchedChests.push(chest.id);
  },
};

/** The registry of the fake game. A new object each call. `chests`: with the chest of each minute. */
export function buildModules(options: { chests?: boolean } = {}): Modules {
  return options.chests ? { ...stubModules(), director: chestDirector, cards, chests } : { ...stubModules(), director, cards };
}

/** The registry with the chest of each minute, for a caller that takes a function of no argument. */
export function buildChestModules(): Modules {
  return buildModules({ chests: true });
}
