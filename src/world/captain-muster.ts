import type { State, Enemy } from '../sim/contract/index';
import type { WarlordOwn } from '../sim/boss/warlord';
import type { EmptyBanner } from './empty-banner';

/** The Warchief, Thane, Captain, Sand-Khan, Mammoth Bull and Hollow Herald protect guards near their standards.
 * Use the guard's own contour, never a second floor mark. */
export function captainMuster(state: State, e: Enemy): EmptyBanner | undefined {
  const fight = state.boss;
  const land = state.meta.level.land;
  if ((land !== 1 && land !== 2 && land !== 3 && land !== 4 && land !== 5 && land !== 7) || fight?.stage !== 'fight' ||
      e.form !== 'helper' || e.gone || e.hp <= 0) return;
  const role = fight.own['warlord'] as WarlordOwn | undefined;
  if (!role?.guards.some(g => g.id === e.id)) return;
  // The gust reaches each guard separately. Its haste outlasts planting
  // and is independent of the Khan's ribbon, which can snap before the gust.
  const haste = role.hasted.some(g => g.id === e.id && g.until > state.clock.tick);
  const guarded = (e.takenMult ?? 1) < 1;
  return guarded || haste ? { guarded, haste } : undefined;
}
