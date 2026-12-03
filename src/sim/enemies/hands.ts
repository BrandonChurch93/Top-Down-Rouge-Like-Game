// The hands of the enemies' module, in the order they are asked (Phase 2, wave 0): a hand a behaviour of the
// nine that had no code, the event's, and the named elites' (the second hand, ./elites). One body is one
// hand's: tests/sim/enemies/hands.test.ts holds every roster body of every form against this list. A body no
// hand plays (a Swarmer, a Pack Flanker, a Heavy Shieldbearer) is the module's own code's; a giant and a
// boss are the boss module's.
import type { Enemy } from '../contract/index';
import { banner } from './banner';
import { burrower } from './burrower';
import { charger } from './charger';
import { crowSweep } from './crow';
import { elites } from './elites/index';
import { flier } from './flier';
import type { Hand } from './frame';
import { plunderer } from './plunderer';
import { sapper } from './sapper';
import { skirmisher } from './skirmisher';
import { splitter } from './splitter';
import { summoner } from './summoner';

/** A hand under the word its tests and its report name it by. */
export const HANDS: readonly { name: string; hand: Hand }[] = [
  { name: 'skirmisher', hand: skirmisher },
  { name: 'sapper', hand: sapper },
  { name: 'charger', hand: charger },
  { name: 'crowSweep', hand: crowSweep },
  { name: 'plunderer', hand: plunderer },
  { name: 'splitter', hand: splitter },
  { name: 'summoner', hand: summoner },
  { name: 'banner', hand: banner },
  { name: 'flier', hand: flier },
  { name: 'burrower', hand: burrower },
  { name: 'elites', hand: elites },
];

/** The hand that plays a body's cards; undefined for a body of the module's own code. */
export function handOf(e: Enemy): Hand | undefined {
  return HANDS.find((h) => h.hand.plays(e))?.hand;
}

/** The word of the hand that plays a body; null when none does. */
export function handNameOf(e: Enemy): string | null {
  return HANDS.find((h) => h.hand.plays(e))?.name ?? null;
}
