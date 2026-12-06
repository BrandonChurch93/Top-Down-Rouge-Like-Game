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
  // A STAND-IN (RED FIRST): no hand is told. The build comes in the next rev.
  void card;
  return { hand: null, gateTick: state.run.gateTick, stopped: lost, hands: 0 };
}
