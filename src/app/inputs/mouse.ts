// The mouse that steers (game-plan/BALANCE-feel.md l.282; GAME-PLAN-settings.md l.49, l.50, l.274, l.278):
// with `mouse_control_mode = steer` the knight rides toward the pointer when it is beyond
// `mouse_steer_deadzone_L` from the mount, reaching full speed at `mouse_steer_full_L`.
// No new input (the lead's ruling of Dec 4, 2026, 9:56 AM MT, BUILD-55 A 1): the mouse's steer goes in as the
// input `steer` on its grid, as a stick's; the mount is rider.pos.
import { STEER_GRID } from '../../sim/contract/index';

/** The three numbers of the ramp, the data's own. */
export interface MouseRamp { deadzoneL: number; fullL: number; fullTilt: number }
export const mouseRamp = (data: { number(name: string): number }): MouseRamp => ({
  deadzoneL: data.number('mouse_steer_deadzone_L'), fullL: data.number('mouse_steer_full_L'), fullTilt: data.number('steer_full_tilt'),
});

const HALF = 2;
/** A point of the window (its own pixels) on the ground, in L: the view's rectangle fills the window (src/ui/edge-marker.ts, `place`). */
export function groundOf(p: { x: number; y: number }, win: { width: number; height: number }, view: { x: number; y: number; w: number; h: number }): { x: number; y: number } {
  return { x: view.x - view.w / HALF + (p.x / win.width) * view.w, y: view.y - view.h / HALF + (p.y / win.height) * view.h };
}

/** The steer of a pointer on the ground, on the grid of the contract. Not built: the mouse steers nothing. */
export function mouseSteer(_pointer: { x: number; y: number }, _mount: { x: number; y: number }, _ramp: MouseRamp): { x: number; y: number } {
  void STEER_GRID;
  return { x: 0, y: 0 };
}
