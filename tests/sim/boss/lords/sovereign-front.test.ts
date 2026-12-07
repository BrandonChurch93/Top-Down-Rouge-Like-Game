// The Winter Sovereign's footprint with a travelling front: F6 Avalanche Gate (game-plan/ENEMIES-lords.md
// l.439 to l.448: "Lock a ... inward arc ... with a ... opening"; "the ... deep snow front moves from radius
// ... to ..."). The clauses are front-suite.ts's; the footprint is the two banks of the arc, a sector each, so
// its word is 'cone.front'.
import { frontMarkSuite } from './front-suite';
import { at, hazards, rideTo, toPhase } from './helpers';
import type { LordFixture } from './helpers';
import { toTell } from './lord-suite';
import { take } from './plan-lords';

const F6 = 'F6. Avalanche Gate, The Winter Sovereign';
/** The Winter Sovereign's land (the fifth lord of the map; sovereign-cards.test.ts). */
const LAND = 5;
const EAST = 0;

const [, outer, inner] = take(F6, 'When', 'Lock a NUM-degree inward arc from radius NUM L to NUM L centered near rider bearing, with a NUM-degree opening');

/**
 * To F6's tell as sovereign-cards.test.ts reaches it: Phase II with the wall drawn in, to the first tell of
 * its loop, then the rider east of the middle inside the arc's radii, where the arc and its gate fit.
 */
function toF6(f: LordFixture): void {
  const ring = f.state.boss!.ring!;
  toPhase(f, 2);
  toTell(f, 'F4', () => rideTo(f, ring));
  toTell(f, 'F6', () => rideTo(f, at(ring, EAST, (outer! + inner!) / 2)));
}

// His order (sovereign.ts): II: F3 once, then F4, F2, F6.
frontMarkSuite({ name: 'F6 Avalanche Gate', land: LAND, card: 'F6', phase: 2, word: 'cone.front', prints: (f) => hazards(f), reach: toF6 });
