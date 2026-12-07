// The Ashen Monarch's footprints with a travelling front: A2 Iron Thurible (game-plan/ENEMIES-lords.md l.484
// to l.493: "A ... diameter hit area follows the censer ball across the fan, clipped to its borders"), A7 Last
// Draught (l.539 to l.548: a front runs each funnel inward) and A3 Bellows Close (l.495 to l.504: "Two
// inward-moving Shockwave rings ... Each moving front is ... wide"). The clauses are front-suite.ts's. A2's
// fan and A7's two funnels are sectors, so their word is 'cone.front'; A3's two bands are rings, 'ring.front'.
// (A6 Hung Chain, whose head turns across its fan, has its own word and file: head-mark.test.ts.)
import { frontMarkSuite } from './front-suite';
import { at, hazards, lordBody, rideTo } from './helpers';
import type { LordFixture } from './helpers';
import { toTell } from './lord-suite';
import { take } from './plan-lords';

const A2 = 'A2. Iron Thurible, The Ashen Monarch';
/** The Ashen Monarch's land (the sixth lord of the map; monarch-cards.test.ts). */
const LAND = 6;
const EAST = 0;

const [within] = take(A2, 'When', '^Within NUM L, once per slot');

/** To A2's tell as monarch-cards.test.ts reaches it: the rider a little to the east of the lord, in reach of the censer. */
function toA2(f: LordFixture): void {
  toTell(f, 'A2', () => rideTo(f, at(lordBody(f).pos, EAST, within! - 1)));
}

// His order (monarch.ts): I: A1, A2, A4. II: A6, A4, A2, A3. III: A5, A4, A6, A7.
frontMarkSuite({ name: 'A2 Iron Thurible', land: LAND, card: 'A2', phase: 1, word: 'cone.front', prints: (f) => hazards(f), reach: toA2 });
frontMarkSuite({ name: 'A7 Last Draught', land: LAND, card: 'A7', phase: 3, word: 'cone.front', prints: (f) => hazards(f) });
frontMarkSuite({ name: 'A3 Bellows Close', land: LAND, card: 'A3', phase: 2, word: 'ring.front', prints: (f) => hazards(f) });
