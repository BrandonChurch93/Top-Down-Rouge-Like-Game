// The Drowned Baron's two footprints with a travelling front: B2 Bog Gates (game-plan/ENEMIES-lords.md l.228
// to l.237: "Show the complete path between radii ... A ... wide traveling annulus of muck advances") and B5
// The Toll Returns (l.261 to l.270: a wake out through the marked zone and a crest back in). The clauses are
// front-suite.ts's; the footprint of each is a ring of floor with one wedge left out, the contract's sector,
// so its word is 'cone.front'.
import { frontMarkSuite } from './front-suite';
import { hazards } from './helpers';

/** The Drowned Baron's land (the third lord of the map; baron-cards.test.ts). */
const LAND = 3;

// His order (baron.ts): II: B4, B3, B2. III: B6, B3, B5.
frontMarkSuite({ name: 'B2 Bog Gates', land: LAND, card: 'B2', phase: 2, word: 'cone.front', prints: (f) => hazards(f) });
frontMarkSuite({ name: 'B5 The Toll Returns', land: LAND, card: 'B5', phase: 3, word: 'cone.front', prints: (f) => hazards(f) });
