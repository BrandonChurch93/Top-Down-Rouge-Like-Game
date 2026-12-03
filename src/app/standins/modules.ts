// STAND-IN, flagged in Game.standIns() as `app.xp`. While the registry of the rules (src/sim/index.ts,
// buildModules) still holds the STUB of the enemies, no body ever falls, no experience ever comes and the
// Level up hand cannot be reached from the Title. Until the real module is on main, this lays one thing
// over the registry: at each new minute of the wave clock the rider is given, through the real cards
// module's own gainXp, what is still missing to the next run level (read from the level's cost, no number
// of its own). The hand that follows is the real cards module's in every part. It is not a rule of the
// game; it ends by itself the day buildModules() gives real enemies (xpIsStandIn is then false).
import { stubEnemies, xpNeed } from '../rules';
import type { Modules } from '../rules';

export const STAND_IN_XP_SOURCE = 'app_stand_in';

export const xpIsStandIn = (modules: Modules): boolean => modules.enemies === stubEnemies;

/** The registry with the stand-in laid over it; the registry itself when its enemies are real. */
export function withStandInXp(modules: Modules): Modules {
  if (!xpIsStandIn(modules)) return modules;
  const field = modules.field;
  return {
    ...modules,
    field: {
      ...field,
      collect(state, ctx) {
        field.collect(state, ctx);
        if (!state.due.minuteChanged || state.run.phase !== 'live') return;
        const missing = xpNeed(state.xp.level) - state.xp.current;
        modules.cards.gainXp(state, ctx, missing / state.build.derived.xpMult, STAND_IN_XP_SOURCE);
      },
    },
  };
}
