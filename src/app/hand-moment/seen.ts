// WHAT THE PLAYER OF THE LEVEL UP MOMENT IS TOLD OF THE RULES' STATE, read off the state itself. The one place
// that knows which lines of the state the player's door stands on, so the app builds no `Seen` by hand. It
// reads the state and changes nothing of it.
import type { HandCard, State } from '../../sim/contract/index';
import type { Seen } from './index';

/**
 * The state as the player is told it. `card` makes the app's card (its content and its size) of the rules'
 * card and its visible position: the player keeps what it gives and never reads it. `lost` is the app's own
 * word that the controller is lost (the rules do not hold it); Pause and the window's freeze are the state's.
 */
export function seenOf<C>(state: State, card: (card: HandCard, position: number) => C, lost = false): Seen<C> {
  const run = state.run;
  const overlay = run.overlay;
  return {
    hand: overlay === null || overlay.kind !== 'hand' ? null : {
      handNo: overlay.handNo,
      op: overlay.op,
      inputFrom: overlay.inputFrom,
      cards: overlay.cards.map(card),
      banishAsk: overlay.banishAsk,
      // Exact-rules C1: a hand of fallbacks alone takes no Skip (src/sim/cards/index.ts, `skip`).
      skips: overlay.cards.some((c) => c.item !== null),
    },
    gateTick: run.gateTick,
    stopped: lost || run.pause !== null || run.frozen,
    hands: state.xp.handQueue.length,
  };
}
