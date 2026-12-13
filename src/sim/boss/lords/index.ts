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
import { isLordFight, lordCommitted, lordDamage, lordMove, lordOwn, lordResumed, lordRest, lordWarning, registerLord } from './frame';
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

/** The switch of row O3515 (see the door `falling` below): a lord's death holds hands and chests back. */
export const LORD_DEATH_HOLDS_REWARDS: boolean = true;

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
  // The word is the boss module's own.
  // Row O3515 (the lead's ld218 of Dec 12, 2026, 10:42 PM MT, RULED (b): "from the lock of his victory on, no
  // hand and no chest opens: not in his death and not after it"; "THE DOORS WORD: it says ONE thing through all
  // 180 ticks"; game-plan/ENEMIES-lords.md l.43: "On final victory, cancel any offered hand ... No chest";
  // GAME-PLAN-exact-rules.md F4: "Do not queue or open any hand here"): through a lord's death, from the blow
  // that locks his victory to the tick his ring breaks, the door says TRUE on every tick.
  // PICK (the lords' builder's, with the contract's builder; the ruling names the two words and leaves the
  // pick): TRUE, because the door's one reader is the loop's openRewards (src/sim/loop/sim.ts), the one place a
  // hand or a chest opens, and a true there is what holds both back; with false nothing of the lords could.
  // BEFORE THE ROW the built bosses' word answered here: a lord's lock writes its tick where a middle boss's
  // kill does and Clear is marked only at his death's end, so the door said true for a middle boss's fall
  // time and false on every tick of his death after it, and a hand and a chest opened there (MEASURED Dec 12,
  // 2026, tests/sim/boss/lords/death-no-reward.test.ts red in every land).
  // What is held back waits on xp.handQueue and field.touchedChests. His death's end clears the level; from
  // Clear on the cards drop the hands owed and the chests pay an unopened chest's base gold, by their own
  // words (exact-rules F4, D9), untouched here.
  // To undo: LORD_DEATH_HOLDS_REWARDS false, and the built bosses' word answers for a lord again.
  falling(state, ctx) {
    const fight = state.boss;
    if (LORD_DEATH_HOLDS_REWARDS && isLordFight(fight) && fight.stage !== 'dead' && lordOwn(fight).step === 'dying') return true;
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
