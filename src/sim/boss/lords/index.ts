// The lords: the last fight of level 10 of each land (game-plan/ENEMIES-lords.md). This folder holds the
// frame of a lord's fight (frame.ts), the kinds of card the lords share (cards.ts), the lords themselves (one
// file a lord) and the seam of what waits for CONTRACT 3 (seam.ts).
//
// `lords` is the boss module with the lords in it: a fight whose row of the level is the lord's is played by
// the frame here, and every other fight by the boss module of src/sim/boss/index.ts, untouched. The owner of
// the boss folder wires it where the game composes its modules.
import type { BossModule } from '../../contract/index';
import { boss } from '../index';
import { ARCHON_LAND, archon } from './archon';
import { BARON_LAND, baron } from './baron';
import { isLordFight, lordCommitted, lordDamage, lordMove, lordResumed, lordRest, lordWarning, registerLord } from './frame';
import { MONARCH_LAND, monarch } from './monarch';
import { PHARAOH_LAND, pharaoh } from './pharaoh';
import { QUEEN_LAND, queen } from './queen';
import { SOVEREIGN_LAND, sovereign } from './sovereign';
import { VANE_LAND, vane } from './vane';
import { WARDEN_LAND, warden } from './warden';

registerLord(VANE_LAND, vane);
registerLord(WARDEN_LAND, warden);
registerLord(BARON_LAND, baron);
registerLord(PHARAOH_LAND, pharaoh);
registerLord(SOVEREIGN_LAND, sovereign);
registerLord(MONARCH_LAND, monarch);
registerLord(QUEEN_LAND, queen);
registerLord(ARCHON_LAND, archon);

export { hasLord, isLordFight, lordOf, lordOwn } from './frame';
export type { Lord, LordCard, LordOwn, LordStep } from './frame';
export { lordProps, lordView, owedSince } from './seam';
export type { LordMark, LordOwed, LordProp, LordView } from './seam';
export { gateHealth, lordHealth, lordKit, lordSection } from './numbers';

export const lords: BossModule = {
  init(state, ctx) {
    boss.init(state, ctx);
  },

  move(state, ctx) {
    if (isLordFight(state.boss)) lordMove(state, ctx);
    else boss.move(state, ctx);
  },

  warning(state, ctx) {
    const index = state.due.bossWarning;
    if (index === null) return;
    const row = ctx.data.level(state.meta.start.level).fights[index];
    if (row && row.row.lord === true) {
      state.due.bossWarning = null;
      lordWarning(state, ctx, index);
      return;
    }
    boss.warning(state, ctx);
  },

  damage(state, ctx, enemy, hit) {
    if (isLordFight(state.boss) && enemy.id === state.boss.enemyId) return lordDamage(state, ctx, enemy, hit);
    return boss.damage(state, ctx, enemy, hit);
  },

  rest(state, ctx, seconds) {
    if (isLordFight(state.boss)) lordRest(state, ctx, seconds);
    else boss.rest?.(state, ctx, seconds);
  },

  // LR67's "committed" (modules.ts, BossModule.committed): in a lord's fight the lords' frame answers, for
  // the lord's own body alone; in every other fight the built bosses' frame, where it holds the door.
  committed(state, ctx, enemyId) {
    if (isLordFight(state.boss)) return lordCommitted(state, enemyId);
    return boss.committed?.(state, ctx, enemyId);
  },

  // Row O3029 (the lead's bb64 and bb66 of Dec 11, 2026): the loop asks whether a middle boss's death plays.
  // The word is the boss module's own; a lord is not touched by it (his kill clears the level, and it says false).
  falling(state, ctx) {
    return boss.falling?.(state, ctx) === true;
  },

  // O158 (modules.ts, Resumable.resumed; the loop's `resumeRide`): a take-up from the store. In a lord's fight
  // the lords' frame makes the fight anew (frame.ts, lordResumed) and the built bosses' door is not called; in
  // every other state the door is the built bosses' own, where their module holds it.
  resumed(state, ctx) {
    if (isLordFight(state.boss)) lordResumed(state, ctx);
    else boss.resumed?.(state, ctx);
  },
};
