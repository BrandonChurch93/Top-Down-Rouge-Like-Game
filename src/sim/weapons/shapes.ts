// Sizes after the build's Area (game-plan/BALANCE-build.md l.36).
import type { Fire } from './frame';
import { num } from './frame';

/** An eligible linear size times the build's Area (already under area_mult_cap). */
export function sized(f: Fire, base: number): number {
  return base * f.d.areaMult;
}

/**
 * The outer radius of a rider-centred radial attack: scaled by Area, then held to
 * max(authored radius, area_local_short_side_share x the view's short side).
 */
export function radial(f: Fire, base: number): number {
  const cap = Math.max(base, num('area_local_short_side_share') * Math.min(f.state.view.w, f.state.view.h));
  return Math.min(sized(f, base), cap);
}
