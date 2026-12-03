// S3, the weapons (work/PHASE-1-MAP.md, 3.1): the starter into the build, each carried weapon's tick in
// step 7, the stat order, the recipes. One file a weapon (registry.ts); the shared frame is frame.ts.
import type { Ctx, Recipe, Slot, State, WeaponsModule } from '../contract/index';
import { takeKills, tickStatuses } from './frame';
import { dotGate, tickMutations } from './mutation';
import type { Fire } from './frame';
import { applyRecipe, readyRecipes, updateMutation } from './recipes';
import { weaponOf } from './registry';
import { rebuildDerived } from './stats';

function rebuild(state: State, ctx: Ctx): void {
  rebuildDerived(state, ctx);
  updateMutation(state, ctx);
}

function fireOf(state: State, ctx: Ctx, slot: Slot): Fire {
  const def = weaponOf(slot.item);
  return {
    state, ctx, slot, own: slot.own, id: slot.item, key: def.key, prefix: def.prefix, now: state.clock.tick,
    d: state.build.derived, evolved: slot.form !== 'base',
  };
}

/**
 * The shields of the carried weapons: an enemy hit is about to remove rider health; true when a weapon turns
 * it to 0 (the first in slot order that can; it spends its charge).
 * STAND-IN (the frozen contract gives rider.hurt no way to ask): nothing calls this in a run. It becomes
 * `block(state, ctx, hit)` of the WeaponsModule at the contract's one revision (the lead's ruling, 6:44 PM MT).
 */
export function blockHit(state: State, ctx: Ctx): boolean {
  for (const slot of state.build.weapons) {
    if (weaponOf(slot.item).block?.(fireOf(state, ctx, slot))) return true;
  }
  return false;
}

export const weapons: WeaponsModule = {
  /** At tick 0: the starter weapon into the build at rank 1 (SYS l.66), then rebuild. */
  init(state, ctx) {
    const starter = state.meta.start.loadout.starter;
    weaponOf(starter);
    if (!state.build.weapons.some((s) => s.item === starter)) {
      state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: state.clock.tick, own: {} });
    }
    rebuild(state, ctx);
  },

  /** Step 7: the statuses' ticks, then every carried weapon in slot order, then the mount's mutations. */
  fire(state, ctx) {
    takeKills();
    tickStatuses(state, ctx, dotGate(state, ctx));
    for (const slot of state.build.weapons) weaponOf(slot.item).tick(fireOf(state, ctx, slot));
    tickMutations(state, ctx, takeKills());
  },

  rebuild,

  readyRecipes,

  applyRecipe(state: State, ctx: Ctx, recipe: Recipe) {
    applyRecipe(state, ctx, recipe);
    rebuild(state, ctx);
  },
};
