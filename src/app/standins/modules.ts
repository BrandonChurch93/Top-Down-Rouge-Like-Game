// STAND-IN of the app, flagged in Game.standIns(): while the registry of the rules (src/sim/index.ts,
// buildModules) still holds the STUB of the cards, no hand ever opens and the hand's screen cannot be reached
// by play. This lays a few lines over that stub so that a hand opens once a minute of the wave clock, with
// the first weapons of the catalogue as its cards, and answers the hand's inputs. It is not the game's rule
// of anything; it ends by itself the day buildModules() gives a real cards module (cardsAreStub is then false).
import { catalogue } from '../../data/index';
import { stubCards } from '../../sim/contract/stubs';
import type { HandCard, InputEvent, Modules, State } from '../../sim/contract/index';
import type { SimCtx } from '../../sim/contract/index';

export const cardsAreStub = (modules: Modules): boolean => modules.cards === stubCards;

function hand(state: State, from: number): HandCard[] {
  const order = catalogue['Armoury and build IDs']!.order;
  const shown = Math.min(order.length, state.meta.start.poolUnlocks.length + order.length, HAND_SHOWN.length);
  return HAND_SHOWN.slice(0, shown).map((_, i) => ({ kind: 'weapon', item: order[(from + i) % order.length]!, rank: 1, isNew: true, held: false, guaranteed: false }));
}
/** The places of a hand in the composed layouts: three cards (the layouts' own count, not a number of the rules). */
const HAND_SHOWN = ['first', 'second', 'third'] as const;

/** The registry with the stand-in laid over the stub of the cards; the registry itself when its cards are real. */
export function withStandInCards(modules: Modules): Modules {
  if (!cardsAreStub(modules)) return modules;
  const field = modules.field;
  return {
    ...modules,
    field: {
      ...field,
      collect(state, ctx) {
        field.collect(state, ctx);
        if (state.due.minuteChanged && state.run.phase === 'live') {
          state.xp.level += 1;
          state.xp.handQueue.push({ level: state.xp.level, cost: 0 });
          ctx.emit({ type: 'levelEarned', level: state.xp.level });
        }
      },
    },
    cards: {
      ...modules.cards,
      openHand(state, ctx) {
        const due = state.xp.handQueue.shift();
        if (due === undefined) return;
        state.xp.handsShown += 1;
        const cards = hand(state, state.xp.handsShown);
        state.run.overlay = { kind: 'hand', handNo: state.xp.handsShown, level: due.level, cost: due.cost, cards, inputFrom: state.run.gateTick + ctx.ticks(ctx.data.number('card_input_delay_s')), banishAsk: null, op: 0 };
        ctx.emit({ type: 'handOpened', handNo: state.xp.handsShown, cards: structuredClone(cards) });
      },
      overlayInput(state: State, ctx: SimCtx, input: InputEvent) {
        const o = state.run.overlay;
        if (o === null || o.kind !== 'hand' || state.run.gateTick < o.inputFrom) return;
        const c = state.charges;
        switch (input.type) {
          case 'pick': {
            const card = o.cards[input.position];
            if (card === undefined || o.banishAsk !== null) return;
            ctx.emit({ type: 'handPicked', handNo: o.handNo, position: input.position, card: { ...card } });
            state.run.overlay = null;
            return;
          }
          case 'skip':
            if (o.banishAsk !== null) return;
            ctx.emit({ type: 'handSkipped', handNo: o.handNo, xp: 0 });
            state.run.overlay = null;
            return;
          case 'reroll':
            if (c.reroll <= 0 || o.banishAsk !== null) return;
            c.reroll -= 1;
            o.op += 1;
            o.cards = hand(state, o.handNo + o.op);
            ctx.emit({ type: 'toolUsed', tool: 'reroll', handNo: o.handNo, position: null });
            return;
          case 'hold': {
            const card = o.cards[input.position];
            if (c.hold <= 0 || card === undefined || card.held) return;
            c.hold -= 1;
            o.op += 1;
            card.held = true;
            state.xp.held = card.item;
            ctx.emit({ type: 'toolUsed', tool: 'hold', handNo: o.handNo, position: input.position });
            return;
          }
          case 'banish':
            if (c.banish > 0 && o.cards[input.position] !== undefined) o.banishAsk = input.position;
            return;
          case 'cancel': o.banishAsk = null; return;
          case 'confirm': {
            if (o.banishAsk === null) return;
            const position = o.banishAsk;
            c.banish -= 1;
            o.op += 1;
            o.banishAsk = null;
            o.cards.splice(position, 1);
            ctx.emit({ type: 'toolUsed', tool: 'banish', handNo: o.handNo, position });
            return;
          }
          default: return;
        }
      },
    },
  };
}
