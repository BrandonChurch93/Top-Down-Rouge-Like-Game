// AN OWED GROUND LIES UNDER THE FRAME AROUND IT (row O2495; the kit builder's KIT 123 of Dec 9, 2026: on the
// Stable the outline of the stall's stand-in ground lay over the chamfered corner plates of the stall's frame).
//
// A file may lay, AFTER a frame of the kit, a stand-in for a painting that is owed inside it (its name begins
// with the layouts' word for a thing owed): a plain square of a fill and a stroke. Where the square stands
// nearer the frame's edge than the frame's corner slice is deep, its corners stand on the frame's corner
// plates, whose shape is the kit's own picture and no table's.
//
// PICK (rule 24 (1); game-plan names no order for a stand-in): the ground is laid BEFORE its frame and the
// frame is laid hollow over it, the record's own word for a frame that lies over a painting (`floor: false`,
// src/ui/kit-register.ts `Piece.floor`; the planning's files lay their frames so over 351 files). Reasons: the
// painting the stand-in holds the place of will lie under the frame's ring; the frame's ring and plates then
// lie over the ground whatever shape a take of the frame gives them, so no measure of a corner is typed or
// guessed; and no box moves. What it costs: under the ground lies the page's ground and not the frame's own
// floor with its soft edge, while the stand-in stands.
//
// The fixed looks of the planning's files are laid by no binder and keep the file's order.
import { COMMITTED } from '../../kit-register';
import type { LayoutElement } from '../../layouts';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-3;
/** The word a layout puts before the name of a thing whose painting is owed. */
export const OWED_WORD = /^PLACEHOLDER /;

/** A ground whose painting is owed: a plain face of the file, no part of the kit and no picture. */
const isGround = (el: LayoutElement): boolean => OWED_WORD.test(el.name) && el.box !== undefined && el.part === undefined && el.picture === undefined && (el.fill !== undefined || el.stroke !== undefined);
const rowOf = (el: LayoutElement) => (el.part === undefined ? undefined : COMMITTED.parts[el.part]);
const isFrame = (el: LayoutElement): boolean => el.box !== undefined && rowOf(el)?.kind === 'frame';
/** How far inside a frame's box a ground's box lies, at its nearest side; under nought where it leaves it. */
function inset(frame: LayoutElement, ground: LayoutElement): number {
  const [f, g] = [frame.box!, ground.box!];
  return Math.min(g[X]! - f[X]!, g[Y]! - f[Y]!, f[X]! + f[W]! - g[X]! - g[W]!, f[Y]! + f[H]! - g[Y]! - g[H]!);
}
/** A frame's corner slice, in the layout's units: the element's own where the file gives one, else the register's (compose.py `frame()`). */
const sliceOf = (frame: LayoutElement): number => frame.slice_pt ?? rowOf(frame)?.slice_pt ?? 0;

/**
 * Lays every owed ground of a list that reaches into the corner slices of a frame laid before it under that
 * frame, in place: the ground moves to the frame's place in the list and the frame is laid hollow. A ground
 * already under its frame, or one that keeps clear of the corner slices, stays. Returns the grounds moved.
 */
export function groundUnderFrame(elements: LayoutElement[]): LayoutElement[] {
  const moved: LayoutElement[] = [];
  for (let i = 0; i < elements.length; i++) {
    const ground = elements[i]!;
    if (!isGround(ground)) continue;
    let at = -1;
    for (let j = i - 1; j >= 0 && at < 0; j--) {
      const frame = elements[j]!;
      if (isFrame(frame) && inset(frame, ground) >= -HAIR && inset(frame, ground) < sliceOf(frame) - HAIR) at = j;
    }
    if (at < 0) continue;
    elements[at]!.floor = false;
    elements.splice(i, 1);
    elements.splice(at, 0, ground);
    moved.push(ground);
  }
  return moved;
}
