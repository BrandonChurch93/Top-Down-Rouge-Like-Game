// The mouse that steers (game-plan/BALANCE-feel.md l.282; GAME-PLAN-settings.md l.49, l.50, l.274, l.278):
// with `mouse_control_mode = steer` the knight rides toward the pointer when it is beyond
// `mouse_steer_deadzone_L` from the mount, reaching full speed at `mouse_steer_full_L`.
// No new input (the lead's ruling of Dec 4, 2026, 9:56 AM MT, BUILD-55 A 1): the mouse's steer goes in as the
// input `steer` on its grid, as a stick's; the mount is rider.pos.
import { STEER_GRID } from '../../sim/contract/index';
import { NEEDS } from '../../ui/binders/settings';

/** The two settings of the mouse that steers (game-plan/GAME-PLAN-settings.md l.49, l.50). */
export const MOUSE_MODE = NEEDS.by;
export const MOUSE_HOLD = NEEDS.setting;
/** The choice of Mouse control with which the mouse steers. */
export const MOUSE_STEER = NEEDS.choice;
/** The left button of a mouse, as a pointer event names it (the DOM's own number, not one of the game). */
export const MOUSE_LEFT = 0;

/** The three numbers of the ramp, the data's own. */
export interface MouseRamp { deadzoneL: number; fullL: number; fullTilt: number }
export const mouseRamp = (data: { number(name: string): number }): MouseRamp => ({
  deadzoneL: data.number('mouse_steer_deadzone_L'), fullL: data.number('mouse_steer_full_L'), fullTilt: data.number('steer_full_tilt'),
});

const HALF = 2;
/** The float's own slack under a whole place of the grid (a rounding of arithmetic, not a number of the game). */
const GRID_SLACK = 1e-9;
/** Invert LevelView.lay: the centred field fills the window at one scale, cropping the excess. */
export function groundOf(p: { x: number; y: number }, win: { width: number; height: number }, view: { x: number; y: number; w: number; h: number }): { x: number; y: number } {
  const scale = Math.max(win.width / view.w, win.height / view.h);
  return { x: view.x + (p.x - win.width / HALF) / scale, y: view.y + (p.y - win.height / HALF) / scale };
}

/**
 * The steer of a pointer on the ground, on the grid of the contract: toward the pointer, none at the dead zone
 * and inside it.
 * PICK (game-plan/BALANCE-feel.md l.282 gives the two ends, "beyond mouse_steer_deadzone_L ... reaching full
 * speed at mouse_steer_full_L", and no curve between them; the lead's ruling of Dec 4, 2026, 9:56 AM MT lets
 * this reading stand as a marked pick): the TILT rises in a line from 0 at the dead zone's edge to
 * `steer_full_tilt` at the full distance and stays there beyond it; the rider's own curve makes the speed of
 * the tilt (src/sim/rider/index.ts, speedShareOfTilt), so nothing of the least speed is held here.
 */
export function mouseSteer(pointer: { x: number; y: number }, mount: { x: number; y: number }, ramp: MouseRamp): { x: number; y: number } {
  const dx = pointer.x - mount.x, dy = pointer.y - mount.y;
  const distance = Math.hypot(dx, dy);
  if (!(distance > ramp.deadzoneL)) return { x: 0, y: 0 };
  const share = Math.min(1, (distance - ramp.deadzoneL) / (ramp.fullL - ramp.deadzoneL));
  const tilt = ramp.fullTilt * share;
  // Up, never down, to the grid: a tilt the grid would round under the full tilt would ride under the full speed at the full distance.
  const on = (v: number): number => { const places = Math.ceil(Math.abs(v) * STEER_GRID - GRID_SLACK); return places <= 0 ? 0 : v < 0 ? -places : places; };
  return { x: on((dx / distance) * tilt), y: on((dy / distance) * tilt) };
}
