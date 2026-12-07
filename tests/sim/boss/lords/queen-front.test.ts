// The Gloaming Queen's footprints with a travelling front: G1 Thorn Courtesy (game-plan/ENEMIES-lords.md l.562
// to l.571: "Wand flicks a moving ... deep leading edge of thorns to ... within that fan ... Spent ground
// disappears behind the edge") and G8 Last Court (l.639 to l.648: "Two real Cone marks"; a front runs out
// through each sector). The clauses are front-suite.ts's; each footprint is a sector, so its word is
// 'cone.front'. A mark of another card of hers that still stands is none of the card's footprint: the
// footprint is asked by the card's own name.
import { frontMarkSuite } from './front-suite';
import { hazards, untilStep } from './helpers';
import type { LordFixture } from './helpers';

const G1 = 'G1. Thorn Courtesy, The Gloaming Queen';
/** The Gloaming Queen's land (the seventh lord of the map; queen-cards.test.ts). */
const LAND = 7;

/** A card's name in its heading of the plan: between its code and its lord ("G1. Thorn Courtesy, The Gloaming Queen"). */
const nameIn = (heading: string): string => heading.slice(heading.indexOf('. ') + '. '.length, heading.lastIndexOf(', '));
/** The hazards of one card of hers, by the card's name as the plan heads it. */
const of = (heading: string) => (f: LordFixture) => hazards(f).filter((h) => h.attack === nameIn(heading));

// Her order (queen.ts): I: G1, G2, G3. II: G4 once, then G6, G1, G5. III: G7, G1, G2, G8.
// To G1's tell as queen-cards.test.ts reaches it: she walks into its range herself.
frontMarkSuite({ name: 'G1 Thorn Courtesy', land: LAND, card: 'G1', phase: 1, word: 'cone.front', prints: of(G1), reach: (f) => untilStep(f, 'tell', 'G1') });

const G8 = 'G8. Last Court, The Gloaming Queen';
frontMarkSuite({ name: 'G8 Last Court', land: LAND, card: 'G8', phase: 3, word: 'cone.front', prints: of(G8) });
