import type { State, Enemy } from '../sim/contract/index';
import type { WarlordOwn } from '../sim/boss/warlord';
import type { EmptyBanner } from './empty-banner';

/** The planted hook protects nearby guards but isn't a target. Reuse the
 * Warlord guard contour, leaving the approach circle to the empty-bank bell. */
export function captainMuster(state: State, e: Enemy): EmptyBanner | undefined {
  const fight = state.boss;
  if (state.meta.level.land !== 3 || fight?.stage !== 'fight' ||
      e.form !== 'helper' || e.gone || e.hp <= 0) return;
  const role = fight.own['warlord'] as WarlordOwn | undefined;
  if (!role?.guards.some(g => g.id === e.id)) return;
  // The gust reaches each guard separately. Its haste outlasts planting
  // and isn't cancelled when the rider strikes the clapper.
  const haste = role.hasted.some(g => g.id === e.id && g.until > state.clock.tick);
  const guarded = (e.takenMult ?? 1) < 1;
  return guarded || haste ? { guarded, haste } : undefined;
}
