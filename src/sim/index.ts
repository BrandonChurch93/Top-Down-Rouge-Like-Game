// The registry of the rules: every module by its folder's name. It starts with every stub; the lead swaps
// one line for each merged module (import its object from ./<folder>/index and put it in the stub's place).
import { stubBoss } from './contract/index';
import type { Modules } from './contract/index';
import { cards } from './cards/index';
import { chests } from './chests/index';
import { director } from './director/index';
import { enemies } from './enemies/index';
import { field } from './field/index';
import { rider } from './rider/index';
import { weapons } from './weapons/index';

/** The modules of the game. A new object each call. */
export function buildModules(): Modules {
  return {
    rider,
    field,
    weapons,
    enemies,
    director,
    boss: stubBoss,
    cards,
    chests,
  };
}

export * from './contract/index';
export * from './loop/index';
