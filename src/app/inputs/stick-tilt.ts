// THE TILT OF A STICK, one rule for the touch stick and the two sticks of a controller (the lead's ruling of
// Dec 11, 2026, 11:57 AM MT, row O3153, floor reader 7's fault 49).
//
// THE PLAN. game-plan/BALANCE-feel.md l.261 and l.513: on the touch stick and the controller the least speed
// (`steer_min_speed_ratio`) is ridden just past the dead zone, the whole speed at `steer_full_tilt` of the
// stick's radius. l.272 and GAME-PLAN-settings.md l.47: the touch dead zone is a share of the stick's radius.
// l.273 and settings l.48: the sensitivity divides the drag to `steer_full_tilt`. l.281: the controller has a
// radial scaled dead zone and an outer saturation, on both sticks.
//
// THE RULE, as ruled:
//   (a) inside the dead zone nothing;
//   (b) the tilt is nothing at the dead zone's edge and rises in a straight line to `steer_full_tilt` at the
//       plan's full place;
//   (c) from there on in a straight line to the whole tilt at the stick's whole place;
//   (d) the tilt handed is rounded UP to the grid, as the pointer's is (./mouse `mouseSteer`), so a hair past
//       the dead zone steers one place of the grid and rides the least speed.
// The rider's curve makes the speed of the tilt (src/sim/rider/index.ts `speedShareOfTilt`: the least speed to
// the least tilt, the whole speed from `steer_full_tilt` on); nothing of a speed is held here, and no line of
// src/sim moves. The places of a stick (`StickRamp`) are its reader's: ./touch, ./gamepad.
import { STEER_GRID } from '../../sim/contract/index';

/**
 * The places of a stick, each a share of its whole throw (the touch stick's radius; the whole lean of a
 * controller's stick): where the dead zone ends, where the full tilt is reached, where the whole tilt is
 * reached; and the full tilt itself (`steer_full_tilt`).
 */
export interface StickRamp { dead: number; full: number; whole: number; fullTilt: number }

/** The float's own slack under a whole place of the grid (a rounding of arithmetic, not a number of the game). */
const GRID_SLACK = 1e-9;

/**
 * The tilt of a lean, from nothing to the whole tilt: clauses (a) to (c) of the rule.
 * PICK (the ruling gives the two lines and no case where a dead zone reaches the full place; no row of the
 * plan lets a player set one so, GAME-PLAN-settings.md l.47, l.48, l.52): there the first line has no length
 * and the tilt past the dead zone is read off the second line alone. To undo: nothing rides on it.
 */
export function tiltOfLean(lean: number, ramp: StickRamp): number {
  if (!(lean > ramp.dead)) return 0;
  if (lean >= ramp.whole) return 1;
  if (lean < ramp.full) return (ramp.fullTilt * (lean - ramp.dead)) / (ramp.full - ramp.dead);
  return ramp.fullTilt + ((1 - ramp.fullTilt) * (lean - ramp.full)) / (ramp.whole - ramp.full);
}

/** A part of a tilt on the grid of the contract, up and never down: clause (d). */
function onGrid(v: number): number {
  const places = Math.ceil(Math.abs(v) * STEER_GRID - GRID_SLACK);
  return places <= 0 ? 0 : v < 0 ? -places : places;
}

/**
 * The steer of a stick leaned by (x, y), each a share of its whole throw, on the grid of the contract: in the
 * lean's own direction, as long as the rule makes the tilt of the lean's length. Nothing inside the dead zone
 * and at its edge.
 */
export function stickSteer(x: number, y: number, ramp: StickRamp): { x: number; y: number } {
  const lean = Math.hypot(x, y);
  const tilt = tiltOfLean(lean, ramp);
  if (tilt === 0) return { x: 0, y: 0 };
  return { x: onGrid((x / lean) * tilt), y: onGrid((y / lean) * tilt) };
}
