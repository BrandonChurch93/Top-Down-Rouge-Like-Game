// Whether a place of the ground lies inside a drawn enemy danger mark, or near a drawn enemy missile
// (kit/REQUESTS.md R50, the effects' painter's row of update 17; `sink.inMark` of src/contracts/world.ts).
// A weapon's effect holds its brightness down there (game-plan/BALANCE-weapons.md l.1208 to l.1210,
// `effect_in_mark_alpha`). Pure: the picture's own list and the place, nothing of the state, no clock.
//
// What counts, by the plan's own words (the lead's ruling of Dec 3, 2026, 7:22 AM MT):
//  - A danger mark from the first picture it is drawn in, its tell, until it is gone, not from its liveAt
//    only: game-plan/BALANCE-weapons.md l.1208, "Enemy danger marks must stay readable over every weapon
//    effect", and l.1210, "the mark itself is never dimmed". So every item of the kind `hazard` of this
//    picture counts, whatever its phase; the model lists none that is spent.
//  - Not an item of the kind `warning` (an event's mark, an entry mark): it "never hurts ... and it is no
//    danger mark" (src/sim/contract/types.ts l.761 to l.764).
//  - A drawn enemy missile, within `shot_clear_radius_L` (game-plan/BALANCE-feel.md l.206 and l.483): every
//    item of the kind `shot`, which is an enemy's alone (model.ts, isShot: a hazard of the state).
import { atan2, cos, hypot, sin } from '../../core/math';
import { settingNumber } from '../../data/index';
import { hazardLookParts } from './kinds';
import type { DrawItem } from './kinds';
import { inCut } from './wall-clip';

/** Round a drawn enemy missile the listed weapons give way, in L. */
export function shotClearL(): number {
  return settingNumber('shot_clear_radius_L');
}

/** The least turn between two directions, in radians, from 0 to pi (as src/sim/rider/geometry.ts reads a sector). */
function turnBetween(a: number, b: number): number {
  let d = (a - b) % (2 * Math.PI);
  if (d < 0) d += 2 * Math.PI;
  return d > Math.PI ? 2 * Math.PI - d : d;
}

/** The distance from (px, py) to the stretch from (ax, ay) to (bx, by). */
function toStretch(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return hypot(px - (ax + dx * t), py - (ay + dy * t));
}

/** Whether (x, y) lies in the shape of the hazard item `it` as the scene lists it (model.ts, hazard): its rim counts. */
export function inHazardItem(it: DrawItem, x: number, y: number): boolean {
  const shape = hazardLookParts(it.look).shape;
  // A round mark, a ring or a sector cut at the walls (kinds.ts, DrawItem.cut): nothing of it lies outside its pieces.
  if (it.cut && (shape === 'circle' || shape === 'ring' || shape === 'sector') && !inCut(it.cut, it.x, it.y, x, y)) return false;
  if (shape === 'circle') return hypot(x - it.x, y - it.y) <= it.size;
  if (shape === 'capsule') {
    if (it.size2 > 0) {
      // A lane with square ends (a box's item; footprint.ts, Lane): its rectangle, the middle between its two
      // ends, `size2` its half length along `angle`, `size` its half width. The box readers' table (the
      // lead's mail of Dec 3, 2026, 5:27 PM MT): "a box's item is a capsule, so inHazardItem has round ends".
      const dx = x - (it.x + it.x2) / 2;
      const dy = y - (it.y + it.y2) / 2;
      const ux = cos(it.angle);
      const uy = sin(it.angle);
      return Math.abs(dx * ux + dy * uy) <= it.size2 && Math.abs(dy * ux - dx * uy) <= it.size;
    }
    return toStretch(x, y, it.x, it.y, it.x2, it.y2) <= it.size;
  }
  const dx = x - it.x;
  const dy = y - it.y;
  const d = hypot(dx, dy);
  if (d > it.size || d < it.size2) return false;
  if (shape === 'ring') return true;
  // A sector: on its own point every direction is inside it; a half angle of pi or more is the whole round.
  if (d === 0 || it.arc >= Math.PI) return true;
  return turnBetween(atan2(dy, dx), it.angle) <= it.arc;
}

/**
 * Whether (x, y) lies inside a danger mark of the list, or within `clearL` of a drawn enemy missile of it.
 * PICK (game-plan/BALANCE-feel.md l.206, "within `shot_clear_radius_L = 0.45 L` of the drawn missile": from
 * its middle or from its rim is not said): from the place the missile is drawn at, the item's own place,
 * its size not added.
 */
export function inMark(list: readonly DrawItem[], x: number, y: number, clearL: number = shotClearL()): boolean {
  for (const it of list) {
    if (it.kind === 'hazard') {
      if (inHazardItem(it, x, y)) return true;
    } else if (it.kind === 'shot') {
      if (hypot(x - it.x, y - it.y) <= clearL) return true;
    }
  }
  return false;
}
