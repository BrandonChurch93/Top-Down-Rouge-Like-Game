// The cure's line laid over the bodies, on a dev page alone (dev/rim.ts; the lead's order of Dec 4, 2026,
// 3:55 PM MT). The game is not changed: the page names two painters over the register's own.
//
// The scene lays its list in order through one sink, and what is laid later lies above (src/scenes/level/
// view.ts: "the order of the children is the order the parts were laid in"). The list has the danger marks
// first, then the bodies, each with its marks, then the health marks and the rings of a take, then the
// knight (src/scenes/level/model.ts). So:
//   the row `hazard` is painted as built, and its item is kept for this picture;
//   the knight's painter first lays the kept marks' rims again (rim.ts), then the knight as built.
// The line therefore lies ABOVE every body, its status marks, the health marks and a take's rings, and UNDER
// the knight and all that is listed after him (the striking parts, the shots, his weapons' shapes).
// PICK (the order says "above the bodies" and names no place among the things over them): right under the
// knight, the one place of the list a painter is always asked at after the bodies.
// Not on this sheet: the danger marks of the row `warning` (a level's event, the boss's ring) get no line,
// and a circle that is a shot is listed after the knight and gets none.
// The knight's painter stands only while his pack stands, so it is wrapped when a mark is painted.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { RIDER_FORM } from '../../../scenes/level/kinds';
import { ANY, lookFor, register } from '../../index';
import { rim, type RimLine } from './rim';

let line: RimLine | null = null;
let built: WorldPainter | null = null;
let knight: WorldPainter | null = null;
const kept: { it: WorldItem; now: number | undefined }[] = [];
/** How many rims were laid over the bodies since the page began: a page's stills are held against it. */
let laid = 0;

const overKnight: WorldPainter = (it, sink) => {
  if (it.form !== RIDER_FORM.safetyRing) {
    if (line !== null) {
      for (const k of kept) {
        if (k.now !== sink.now) continue;
        try { rim(k.it, sink, line); laid++; } catch { /* a throw must never stop the picture */ }
      }
    }
    kept.length = 0;
  }
  knight!(it, sink);
};

const overMark: WorldPainter = (it, sink) => {
  built!(it, sink);
  if (line === null) return;
  kept.push({ it: { ...it }, now: sink.now });
  const stands = lookFor('rider', ANY, ANY);
  if (stands !== null && stands !== overKnight) {
    knight = stands;
    register('rider', ANY, ANY, overKnight);
  }
};

/** Lay the line over the bodies from now on (`null`: the game as built). To be called once the door was. */
export function rimOver(which: RimLine | null): void {
  line = which;
  kept.length = 0;
  const stands = lookFor('hazard', ANY, ANY);
  if (stands === null || stands === overMark) return;
  built = stands;
  register('hazard', ANY, ANY, overMark);
}

/** How many rims were laid over the bodies so far. */
export function rimsLaid(): number {
  return laid;
}
