// The cure's line laid over the bodies, on a dev page alone (dev/rim.ts; the lead's order of Dec 4, 2026,
// 3:55 PM MT). The game is not changed: the page names two painters over the register's own.
//
// The scene lays its list in order through one sink, and what is laid later lies above (src/scenes/level/
// view.ts: "the order of the children is the order the parts were laid in"). The list has the danger marks
// first, then the bodies, each with its status marks, then the health marks and the rings of a take, then
// the knight (src/scenes/level/model.ts). So:
//   the row `hazard` is painted as built, and its item is kept for this picture;
//   the first health mark of the picture, or the knight where the picture has none, first lays the kept
//   marks' rims again (rim.ts), and is then painted as built.
// The line therefore lies ABOVE every body and its status marks (the ice of a held body too), and UNDER the
// health marks, a take's rings, the knight and all that is listed after him (the striking parts, the
// shots, his weapons' shapes, the numbers).
// PICK (the order says "above the bodies" and names no place among the things over them): right above the
// last body, so that the line crosses no health mark and never the knight.
// Not on this sheet: the danger marks of the row `warning` (a level's event, the boss's ring) get no line,
// and a circle that is a shot is listed after the knight and gets none.
// The knight's painter and the health mark's stand only while their pack stands, so each is wrapped when a
// mark is painted.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { RIDER_FORM } from '../../../scenes/level/kinds';
import { ANY, lookFor, register } from '../../index';
import { rim, type RimLine } from './rim';

let line: RimLine | null = null;
let built: WorldPainter | null = null;
let knight: WorldPainter | null = null;
let health: WorldPainter | null = null;
const kept: { it: WorldItem; now: number | undefined }[] = [];
/** How many rims were laid over the bodies since the page began: a page's stills are held against it. */
let laid = 0;

/** The kept rims of this picture, laid now: above all that was laid before. */
function layKept(sink: WorldSink): void {
  if (line !== null) {
    for (const k of kept) {
      if (k.now !== sink.now) continue;
      try { rim(k.it, sink, line); laid++; } catch { /* a throw must never stop the picture */ }
    }
  }
  kept.length = 0;
}

const overKnight: WorldPainter = (it, sink) => {
  if (it.form !== RIDER_FORM.safetyRing) layKept(sink);
  knight!(it, sink);
};

const overHealth: WorldPainter = (it, sink) => {
  layKept(sink);
  health!(it, sink);
};

const overMark: WorldPainter = (it, sink) => {
  built!(it, sink);
  if (line === null) return;
  kept.push({ it: { ...it }, now: sink.now });
  const rider = lookFor('rider', ANY, ANY);
  if (rider !== null && rider !== overKnight) {
    knight = rider;
    register('rider', ANY, ANY, overKnight);
  }
  const bar = lookFor('health', ANY, ANY);
  if (bar !== null && bar !== overHealth) {
    health = bar;
    register('health', ANY, ANY, overHealth);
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
