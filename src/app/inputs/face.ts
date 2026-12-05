// The facing side the player tells (game-plan/GAME-PLAN-systems.md l.93, D4: "on a computer or controller, the
// mouse or right stick sets the facing for forward weapons only. Everything else still aims itself. When the
// right stick is let go, facing follows the riding direction again"; GAME-PLAN-settings.md l.49, l.51, l.279;
// BALANCE-feel.md l.281, l.282). It goes to the rules as the input `face` (R101, src/sim/contract/inputs.ts):
// side 1 right, -1 left, as rider.facing; no side takes the told side away. Which side a pointer or a stick
// tells is the page's, and is here; the page sends it only while one of the two options is on.
import { MOUSE_MODE } from './mouse';

/** A side as the rules hold it: 1 right, -1 left (rider.facing). */
export type Side = 1 | -1;
/** The setting of the mouse and its choice that aims (GAME-PLAN-settings.md l.49); the flag of the right stick (l.51). */
export const FACE_MODE = MOUSE_MODE;
export const MOUSE_FACE = 'face';
export const STICK_FACE = 'right_stick_facing';

/**
 * The side a pointer tells: the side of the knight (rider.pos) it lies on, on the ground.
 * PICK (GAME-PLAN-settings.md l.49: "`face` aims forward weapons; distances in `BALANCE-feel.md`"; BALANCE-feel.md
 * l.282 gives distances for `steer` alone, and for `face` only "the pointer sets Facing-weapon aim"): no dead
 * band about him; a pointer straight over or under him tells the side that stood, so the facing does not
 * flicker there. To undo: put a band here.
 */
export function faceOfPointer(pointer: { x: number; y: number }, mount: { x: number; y: number }, was?: Side): Side | undefined {
  return pointer.x > mount.x ? 1 : pointer.x < mount.x ? -1 : was;
}

/**
 * The side the right stick tells, from its lean after the controller's dead zone (PadReader's `aim`: nothing
 * inside it): let go it tells none ("When the right stick is let go, facing follows the riding direction
 * again"); leaning straight up or down it tells the side that stood.
 */
export function faceOfStick(aim: { x: number; y: number }, was?: Side): Side | undefined {
  if (aim.x === 0 && aim.y === 0) return undefined;
  return aim.x > 0 ? 1 : aim.x < 0 ? -1 : was;
}

/** What the page knows at a step: the two options, the right stick's lean (null: no controller), the pointer on the ground (null: none in the window), the knight, the side told before. */
export interface FaceFacts {
  stickOn: boolean;
  aim: { x: number; y: number } | null;
  mouseOn: boolean;
  pointer: { x: number; y: number } | null;
  mount: { x: number; y: number };
  was?: Side;
}

/**
 * The side the page tells at a step; none while neither option is on.
 * PICK (GAME-PLAN-systems.md l.93 names "the mouse or right stick" and does not say which tells while both
 * options are on and both are in hand): the stick while it leans, the pointer when it is let go. To undo:
 * swap the two lines.
 */
export function faceTold(f: FaceFacts): Side | undefined {
  const byStick = f.stickOn && f.aim !== null ? faceOfStick(f.aim, f.was) : undefined;
  if (byStick !== undefined) return byStick;
  return f.mouseOn && f.pointer !== null ? faceOfPointer(f.pointer, f.mount, f.was) : undefined;
}
