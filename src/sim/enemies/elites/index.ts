// The enemies' second hand: the sixteen named elites' 32 attack cards (game-plan/ENEMIES-elites.md; the map
// work/PHASE-2-MAP.md, 3.1, row D2). The module src/sim/enemies/index.ts calls `elites` through the frame
// ../frame.ts once its owner wires it (after T21 LANDED); until then the tests of tests/sim/enemies/elites/
// drive it with a host of their own.
export { elites, bagOf, named, switches } from './play';
export type { EliteBag } from './play';
export { eliteCards, cardsOfElite, births, radians } from './cards';
export type { Act, Card, Form, Lock, Look, Mark, Motion, Rally, Summon } from './cards';
export { eliteBand, eliteBandOnCooldown, eliteClass, eliteGait, eliteHas, eliteNumber } from './reads';
export type { EliteBand } from './reads';
