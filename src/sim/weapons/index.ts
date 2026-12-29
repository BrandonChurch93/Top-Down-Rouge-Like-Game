// S3, the weapons (work/PHASE-1-MAP.md, 3.1): the starter into the build, each carried weapon's tick in
// step 7, the stat order, the recipes. One file a weapon (registry.ts); the shared frame is frame.ts.
import type { Ctx, Recipe, Slot, State, Vec, WeaponsModule } from '../contract/index';
import { endDots, freezeFrom, openBooks, openShapes, openSmites, rotOn, showStatuses, takeKills, tickStatuses, writeShapes } from './frame';
import { dotGate, tickMutations } from './mutation';
import type { Fire } from './frame';
import { applyRecipe, readyRecipes, updateMutation } from './recipes';
import { weaponOf } from './registry';
import { resumeWeapons } from './resumed';
import { shapeHits } from './shape_hits';
import { rebuildDerived } from './stats';
import { retimeBulwarkRecharge } from './iron_bulwark';
import { retimeCooldown } from './cooldown';

function rebuild(state: State, ctx: Ctx, previousSlot?: Pick<Slot, 'item' | 'rank'>): void {
  const previous = state.build.derived;
  rebuildDerived(state, ctx);
  const rateChanged = previous.attackRateMult !== state.build.derived.attackRateMult;
  for (const slot of state.build.weapons) {
    const ranked = previousSlot?.item === slot.item;
    if (!ranked && !rateChanged) continue;
    const before = ranked ? { ...slot, rank: previousSlot.rank } : slot;
    retimeCooldown(state.clock.tick, before, previous, slot, state.build.derived);
    if (slot.item === 'iron_bulwark') retimeBulwarkRecharge(state, ctx, previous, before.rank);
  }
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
 * The shields of the carried weapons (the contract's revision 1): rider.hurt asks after the safety windows
 * and before armour, so only for a hit that would take health. True when a weapon turns it to nothing: the
 * first in slot order that can, and it spends what its block spends.
 */
function block(state: State, ctx: Ctx, from?: Vec): boolean {
  for (const slot of state.build.weapons) {
    if (weaponOf(slot.item).block?.(fireOf(state, ctx, slot), from)) return true;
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
    // The ledgers of the mount's lines stand open for the whole call: every damage event reads them.
    openBooks(dotGate(state, ctx));
    openShapes();
    openSmites();
    try {
      tickStatuses(state, ctx);
      for (const slot of state.build.weapons) weaponOf(slot.item).tick(fireOf(state, ctx, slot));
      tickMutations(state, ctx);
      // Contract 3 (E14, W1): what the scene reads of this tick, written once the weapons and the lines are through.
      showStatuses(state, ctx);
      writeShapes(state);
    } finally {
      takeKills();
      openBooks(undefined);
    }
  },

  rebuild,

  block(state, ctx, hit) {
    return block(state, ctx, hit.pos);
  },

  /** The Stillwater Phial's Freeze on one body: the status bag is the weapons' (frame.ts, freezeFrom). */
  freeze(state, ctx, enemyId, freezeS, hardSlow, hardSlowS, source) {
    const e = state.enemies.find((b) => b.id === enemyId);
    if (e) freezeFrom({ now: state.clock.tick, ctx, state, id: source }, e, freezeS, hardSlow, hardSlowS);
  },

  /** A lord's gate ends the Bleed and the Burn on the lord (frame.ts, endDots): the status bag is the weapons'. */
  endDots(state, _ctx, enemyId) {
    const e = state.enemies.find((b) => b.id === enemyId);
    // A body that is gone or unknown is passed by (the row's words).
    if (e && !e.gone) endDots(e);
  },

  /**
   * The strongest unexpired bonus of Rot on one body now (the contract's WeaponsModule.rot; BALANCE-build.md
   * l.90; frame.ts, rotOn): the status bag is the weapons'. 0 for a body with no Rot, gone or unknown. A read
   * alone: it lays no bonus and no cap (the asker does, l.124).
   */
  rot(state, _ctx, enemyId) {
    const e = state.enemies.find((b) => b.id === enemyId);
    return e && !e.gone ? rotOn(state, e) : 0;
  },

  readyRecipes,

  applyRecipe(state: State, ctx: Ctx, recipe: Recipe) {
    applyRecipe(state, ctx, recipe);
    rebuild(state, ctx);
  },

  // The reader of a weapon's shape (O580; the contract's WeaponsModule.shapeHits): shape_hits.ts.
  shapeHits,

  /**
   * O158, clause 6 (the contract's Resumable.resumed; resumed.ts): a take-up from the store drops every
   * shape under way and a pool that lingers; the cooldown of a weapon whose shape was under way begins
   * anew, a cooldown that was running stands as saved. The weapons' own keys alone.
   */
  resumed(state, _ctx) {
    resumeWeapons(state);
  },
};
