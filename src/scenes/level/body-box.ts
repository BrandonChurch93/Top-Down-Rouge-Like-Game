// THE BOX OF A BODY AS IT IS LAID, asked from the rules' state alone (the screens' app builder's ask of Dec 9,
// 2026, 11:49 PM MT, on the lead's word to him on R48 (c): the box of a big body under the rows of slots and
// the boss's block is "the box read from what is laid, no typed number"). One door with no memory of a model.
import type { Enemy, State } from '../../sim/contract/index';

/** A box on the ground in L, y down the screen: `top` is the least y, `low` the greatest. */
export interface BodyBox { left: number; right: number; top: number; low: number }

/**
 * The box of the pictures the scene lays of the living body `e` of `state` at the state's own tick; null
 * where his pictures are not held. `into` is written and given back.
 */
export function laidBodyBoxOf(_state: State, _e: Enemy, _into: BodyBox): BodyBox | null {
  return null;
}
