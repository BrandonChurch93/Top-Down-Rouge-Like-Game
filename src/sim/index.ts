// The registry of the rules: every module by its folder's name. It starts with every stub; the lead swaps
// one line for each merged module (import its object from ./<folder>/index and put it in the stub's place).
// The boss module is `lords` of ./boss/lords/index: the boss module of ./boss/index with the lords in it (a
// fight whose row of the level is the lord's is played by the lords' frame, every other fight by ./boss/index,
// untouched).
import type { Modules } from './contract/index';
import { lords as boss } from './boss/lords/index';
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
    boss,
    cards,
    chests,
  };
}

export * from './contract/index';
export * from './loop/index';
