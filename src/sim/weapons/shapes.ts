// Sizes after the build's Area (game-plan/BALANCE-build.md l.36).
import type { Fire } from './frame';
import { num } from './frame';

/** An eligible linear size times the build's Area (already under area_mult_cap). */
export function sized(f: Fire, base: number): number {
  return base * f.d.areaMult;
}

/**
 * The outer radius of a rider-centred radial attack: scaled by Area, then held to
 * max(authored radius, area_local_short_side_share x the short side of the window at 1.00x).
 * The window at 1.00x is `state.view.base`, not the rectangle shown: no weapon grows when the camera eases
 * out at a ring (work/CAMERA.md, "radial (shapes.ts l.15) reads the window at 1.00x").
 */
export function radial(f: Fire, base: number): number {
  const window = f.state.view.base;
  const cap = Math.max(base, num('area_local_short_side_share') * Math.min(window.w, window.h));
  return Math.min(sized(f, base), cap);
}
