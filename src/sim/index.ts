// The registry of the rules: every module by its folder's name. It starts with every stub; the lead swaps
// one line for each merged module (import its object from ./<folder>/index and put it in the stub's place).
import { stubBoss, stubCards, stubChests, stubDirector, stubEnemies, stubField, stubRider, stubWeapons } from './contract/index';
import type { Modules } from './contract/index';

/** The modules of the game. A new object each call. */
export function buildModules(): Modules {
  return {
    rider: stubRider,
    field: stubField,
    weapons: stubWeapons,
    enemies: stubEnemies,
    director: stubDirector,
    boss: stubBoss,
    cards: stubCards,
    chests: stubChests,
  };
}

export * from './contract/index';
export * from './loop/index';
