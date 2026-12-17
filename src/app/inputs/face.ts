// The facing side the player tells (game-plan/GAME-PLAN-systems.md l.93, D4: "on a computer or controller, the
// mouse or right stick sets the facing for forward weapons only. Everything else still aims itself. When the
// right stick is let go, facing follows the riding direction again"; GAME-PLAN-settings.md l.49, l.51, l.279;
// BALANCE-feel.md l.281, l.282). It goes to the rules as the input `face` (R101, src/sim/contract/inputs.ts):
// side 1 right, -1 left, as rider.facing; no side takes the told side away. Which side a pointer or a stick
// tells is the page's, and is here; the page sends it only while one of the two options is on.
// Beside the side goes a bearing (kit/addenda/036, rule 5: "the told facing becomes a direction (the pointer's
// bearing from the knight, the right stick's own bearing)"; T51 of the input `face`; the keeper's row O4436):
// `faceBearing`, below.
import { STEER_GRID } from '../../sim/contract/index';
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

/**
 * The side the second thumb tells (kit/addenda/064, rule 2: the third teller, beside the mouse and the right
 * stick; src/app/inputs/touch.ts `Thumbs.aim()`): the side its direction leans to.
 * PICK (the contract, src/sim/contract/inputs.ts: "A bearing with no side tells nothing"; the addendum names
 * no side for a thumb straight up or down): the side that stood; where none stood, the knight's own side
 * (rider.facing), so that the bearing is told. To undo: return `was` alone.
 */
export function faceOfThumb(thumb: { x: number; y: number }, was?: Side, facing?: Side): Side | undefined {
  return thumb.x > 0 ? 1 : thumb.x < 0 ? -1 : was ?? facing;
}

/**
 * What the page knows at a step: the two options, the right stick's lean (null: no controller), the pointer on
 * the ground (null: none in the window), the knight, the side told before. With addendum 064: what the aim
 * thumb tells (a direction of length 1; null, or left out: it tells nothing) and the knight's own side.
 */
export interface FaceFacts {
  stickOn: boolean;
  aim: { x: number; y: number } | null;
  mouseOn: boolean;
  pointer: { x: number; y: number } | null;
  mount: { x: number; y: number };
  was?: Side;
  thumb?: { x: number; y: number } | null;
  facing?: Side;
}

/**
 * The side that stands for a pointer straight over or under the knight (kit/addenda/065; the lead's cm349 of
 * Dec 17, 2026: "Once active and beyond the dead zone, where x is equal and no previous side exists, use the
 * rider's existing side for the pointer only; tell the exact vertical bearing"): the side told before; where
 * none was told, the knight's own side (rider.facing), so that the bearing straight up or down is told with
 * a side. For the pointer alone: the stick is handed `was` and no more, as it was. At his very place, level
 * with him, nothing is added: a reach of no length has no bearing (`onGrid`). The page hands a pointer only
 * while it tells (rules 3 to 5, ./pointer-voice.ts): a silent pointer is none here, and within the dead zone
 * the reach handed is the last one told. `faceOfPointer` is as it was: with no side handed it tells none.
 */
function stoodForPointer(f: FaceFacts, pointer: { x: number; y: number }): Side | undefined {
  if (f.was !== undefined) return f.was;
  return pointer.y !== f.mount.y ? f.facing : undefined;
}

/**
 * The side the page tells at a step; none while neither option is on.
 * PICK (GAME-PLAN-systems.md l.93 names "the mouse or right stick" and does not say which tells while both
 * options are on and both are in hand): the stick while it leans, the pointer when it is let go. To undo:
 * swap the two lines.
 * PICK (kit/addenda/064, rule 2: "where a mouse or a right stick tells while a thumb aims, the team picks which
 * wins and lists the pick"): the thumb while it aims. To undo: ask the thumb last.
 */
export function faceTold(f: FaceFacts): Side | undefined {
  const byThumb = f.thumb !== undefined && f.thumb !== null ? faceOfThumb(f.thumb, f.was, f.facing) : undefined;
  if (byThumb !== undefined) return byThumb;
  const byStick = f.stickOn && f.aim !== null ? faceOfStick(f.aim, f.was) : undefined;
  if (byStick !== undefined) return byStick;
  return f.mouseOn && f.pointer !== null ? faceOfPointer(f.pointer, f.mount, stoodForPointer(f, f.pointer)) : undefined;
}

/** A bearing as the input `face` carries it: whole numbers on the grid of STEER_GRID, y down the screen. */
export interface Bearing { x: number; y: number }

/**
 * A reach brought onto the grid: its direction at the grid's length, each part the nearest whole number, as
 * the steer of the keys is made (./keyboard.ts); none of a reach of no length.
 * `+ 0`: a part less than half a step of the grid on the far side of nought is nought, not minus nought.
 */
function onGrid(dx: number, dy: number): Bearing | undefined {
  const len = Math.sqrt(dx * dx + dy * dy);
  if (!(len > 0)) return undefined;
  return { x: Math.round((dx / len) * STEER_GRID) + 0, y: Math.round((dy / len) * STEER_GRID) + 0 };
}

/**
 * The bearing the page tells beside the side of `faceTold`, of the same teller by the same pick: the aim
 * thumb's direction while it tells a side, else the stick's own lean while it tells a side, else the pointer's
 * place from the knight on the ground; none where no side is told. So it never lies on the other side than that side: across it is of the side, or nought.
 * PICK (src/sim/contract/inputs.ts, T51: "How coarse the page makes the bearing is the page's: it is logged at
 * each change, as the stick is"): the grid of the steer at its whole length, whatever the strength of the lean
 * or the distance of the pointer. To undo: make it coarser in `onGrid`.
 */
export function faceBearing(f: FaceFacts): Bearing | undefined {
  if (f.thumb !== undefined && f.thumb !== null && faceOfThumb(f.thumb, f.was, f.facing) !== undefined) return onGrid(f.thumb.x, f.thumb.y);
  if (f.stickOn && f.aim !== null && faceOfStick(f.aim, f.was) !== undefined) return onGrid(f.aim.x, f.aim.y);
  if (!f.mouseOn || f.pointer === null || faceOfPointer(f.pointer, f.mount, stoodForPointer(f, f.pointer)) === undefined) return undefined;
  return onGrid(f.pointer.x - f.mount.x, f.pointer.y - f.mount.y);
}
