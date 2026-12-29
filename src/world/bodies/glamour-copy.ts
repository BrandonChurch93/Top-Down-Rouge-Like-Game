import type { WorldPainter, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { enemyById } from '../../sim/contract/state';
import { ticksOf } from '../../sim/contract/ticks';
import type { State } from '../../sim/contract/types';
import { COPY, GLAMOUR_FIGHT_HOUNDS, copyOffset, glamourMeasures, glamourStage } from '../../sim/enemies/glamour';

// Exterior alpha traces of the approved LA7 field cuts, in unmirrored source pixels.
// Preserve the open space inside each contour: a tinted sprite would hide the real carrier.
const cuts: Record<string, { w: number; h: number; points: number[] }> = {
  enemy_la7_huntsman_of_the_glade: { w: 474, h: 510, points: [
    211,2, 214,26, 238,15, 218,41, 236,56, 246,36, 251,55, 289,63, 294,40, 305,61,
    310,44, 291,26, 302,28, 300,13, 314,27, 319,4, 325,42, 343,27, 326,56, 338,62,
    300,81, 301,104, 326,126, 314,136, 324,181, 311,171, 307,195, 419,310, 386,301,
    340,246, 339,281, 388,328, 381,347, 302,262, 274,210, 304,287, 294,288, 299,324,
    326,322, 423,371, 471,417, 333,361, 311,365, 292,348, 288,457, 331,493, 282,507,
    249,493, 249,434, 231,397, 240,368, 231,382, 224,369, 205,406, 200,393, 183,414,
    163,406, 170,460, 151,462, 127,449, 110,399, 152,364, 129,368, 134,353, 111,366,
    115,343, 76,363, 102,319, 75,346, 72,307, 45,323, 53,290, 26,333, 21,283, 38,255,
    2,235, 61,208, 33,213, 51,194, 42,190, 104,155, 94,148, 122,133, 103,124, 182,85,
    174,74, 222,70, 173,51, 189,51, 174,9, 201,39, 211,2,
  ] },
  enemy_la7_glamour_changeling: { w: 186, h: 192, points: [
    99,0, 119,0, 129,5, 133,11, 130,41, 143,44, 145,58, 157,58, 162,53, 160,39, 168,23,
    179,19, 186,30, 185,43, 168,71, 147,94, 134,99, 145,114, 155,119, 159,131, 152,142,
    139,132, 131,146, 147,170, 164,171, 160,184, 142,192, 136,191, 117,154, 104,146, 99,163,
    105,167, 103,176, 89,172, 85,160, 73,155, 67,164, 76,177, 64,183, 55,177, 48,163,
    33,157, 40,143, 23,141, 24,126, 14,123, 6,129, 7,135, 0,132, 5,115, 13,111,
    15,103, 12,100, 3,108, 2,100, 10,91, 21,88, 23,80, 38,76, 31,71, 26,54,
    32,55, 41,47, 66,51, 68,39, 78,34, 74,24, 83,14, 82,4, 95,5, 99,0,
  ] },
  enemy_la7_glamour_changeling_stride: { w: 186, h: 192, points: [
    99,0, 119,0, 129,5, 133,11, 130,41, 143,44, 145,58, 157,58, 162,53, 160,39, 168,23,
    179,19, 186,30, 185,43, 168,71, 147,94, 134,99, 159,128, 154,141, 148,142, 139,132, 132,144,
    133,171, 139,179, 145,176, 148,180, 139,192, 114,188, 117,159, 113,149, 101,148, 103,178, 87,171,
    75,176, 59,167, 58,147, 51,150, 50,163, 41,155, 40,145, 46,139, 32,134, 34,121, 30,117,
    24,113, 15,118, 16,124, 9,121, 12,107, 23,98, 18,95, 13,100, 11,94, 44,76, 27,54,
    33,55, 41,47, 66,51, 68,39, 78,34, 74,24, 83,14, 82,4, 95,5, 99,0,
  ] },
  enemy_la7_gloam_hound: { w: 192, h: 150, points: [
    128,0, 152,8, 176,29, 183,47, 192,53, 183,67, 162,53, 165,67, 144,85, 144,91, 167,116,
    171,127, 187,139, 188,145, 182,150, 162,143, 160,129, 152,118, 142,126, 127,119, 121,111, 123,104,
    109,91, 118,80, 102,62, 91,76, 90,86, 69,100, 72,112, 86,124, 86,132, 81,134,
    66,128, 62,109, 56,115, 41,110, 46,80, 50,73, 61,72, 58,66, 49,68, 42,78,
    36,75, 31,84, 17,91, 7,92, 0,87, 17,79, 16,69, 31,51, 52,52, 71,35,
    85,31, 100,31, 111,37, 114,32, 127,34, 130,28, 108,10, 138,14, 140,11, 128,0,
  ] },
  enemy_la7_gloam_hound_stride: { w: 192, h: 150, points: [
    128,0, 152,8, 176,29, 183,47, 192,53, 183,67, 162,53, 165,67, 141,89, 141,102, 168,130,
    174,131, 179,146, 171,148, 160,143, 152,133, 153,122, 142,111, 133,124, 139,145, 125,150, 114,143,
    127,109, 111,89, 118,80, 102,62, 91,76, 90,86, 75,98, 104,127, 111,139, 108,144,
    92,142, 86,118, 60,96, 57,98, 60,90, 71,85, 70,80, 56,84, 34,102, 33,110,
    41,123, 27,124, 22,118, 23,105, 45,86, 51,70, 59,74, 61,68, 50,65, 42,70,
    38,63, 33,69, 10,67, 2,60, 19,55, 18,44, 25,36, 34,36, 56,49, 71,35,
    85,31, 100,31, 111,37, 114,32, 127,34, 130,28, 108,10, 138,14, 140,11, 128,0,
  ] },
  enemy_la7_will_o_wisp: { w: 111, h: 192, points: [
    69,0, 80,3, 81,18, 111,47, 98,103, 99,118, 91,127, 90,141, 81,158,
    77,158, 77,149, 67,169, 63,168, 67,158, 64,153, 47,175, 27,174, 23,182,
    30,191, 23,192, 12,186, 13,181, 0,167, 32,154, 22,143, 14,152, 13,141,
    19,133, 33,128, 45,110, 48,99, 41,85, 44,74, 38,45, 65,23, 69,0,
  ] },
  enemy_la7_will_o_wisp_stride: { w: 111, h: 192, points: [
    69,0, 80,3, 81,18, 111,47, 98,103, 99,118, 94,125, 111,140, 111,149,
    106,152, 111,163, 107,169, 100,153, 92,175, 72,174, 67,181, 72,190, 63,192,
    43,167, 50,167, 52,159, 61,159, 66,153, 49,143, 45,151, 29,132, 36,128,
    35,119, 43,115, 48,101, 41,85, 44,74, 38,45, 65,23, 69,0,
  ] },
};

export interface GlamourCopy {
  hazard: number;
  body: string;
  x: number;
  y: number;
  stage: 1 | 2 | 3;
  step: boolean;
  stepLength?: number;
}

export const GLAMOUR_POP = 'glamourPop';

/** Broken pieces of the copy's two thread colours, never a solid silhouette or hit ring. */
export const glamourPop: WorldPainter = (it, sink) => {
  const t = it.t, r = it.size;
  const p = it.flags & FLAG.reduceMotion ? .4 : t;
  const spread = Math.min(1, p * 3), curl = Math.max(0, Math.min(1, p * 3 - 1));
  const fade = Math.min(1, (1 - t) * 3);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = it.x + side * r * (.28 + spread * .76 - curl * (.24 + i * .07));
      const y = it.y + r * (-.85 + i * .44 + .53 * curl - .15 * spread);
      sink.add('box', x, y, r * .49, Math.max(.022, (sink.pixelL ?? 0) * 1.35),
        side * (-.65 + i * .41 + curl * 1.85), i === 1 ? 0xe3fffa : 0x86eee3, .92 * fade);
    }
  }
};

/** Only suppress the neutral circle for carriers whose painters supply their own contour. */
export function glamourCopies(state: State, a: number): Map<number, GlamourCopy> | undefined {
  if (state.meta.level.land !== 7) return;
  let copies: Map<number, GlamourCopy> | undefined;
  for (const h of state.hazards) {
    if (h.phase !== 'tell' || h.own['hand'] !== COPY || h.shape.kind !== 'circle') continue;
    const e = enemyById(state, h.ownerId);
    const formed = h.own['formedAt'];
    if (!e || e.gone || typeof formed !== 'number') continue;
    const giant = e.form === 'giant' && e.body === 'enemy_la7_giant_gloam_hound';
    // Only the Horse-Thief's helpers use the full Glamour approach. The
    // Queen's matching hounds keep their plain Cut-in.
    const hound = e.form === 'helper' && e.body === 'enemy_la7_gloam_hound' &&
      state.boss?.card === GLAMOUR_FIGHT_HOUNDS.fight;
    const hunter = e.form === 'namedElite' && e.body === 'enemy_la7_huntsman_of_the_glade';
    if (!giant && !hound && !hunter && !((e.form === 'regular' || e.form === 'elite') && cuts[e.body])) continue;
    // Freeze moves formedAt forward. Measuring from it, not tellAt, holds the same thread key.
    const remaining = (formed - state.clock.tick) / ticksOf(glamourMeasures().appear);
    const step = glamourStage(e) === 'step';
    const lag = step ? 0 : 1 - a;
    copies ??= new Map();
    copies.set(e.id, {
      hazard: h.id, body: e.body, step, ...(step ? { stepLength: copyOffset(e) } : {}),
      stage: remaining > 2 / 3 ? 1 : remaining > 1 / 3 ? 2 : 3,
      x: h.shape.x + lag * (e.prev.x - e.pos.x), y: h.shape.y + lag * (e.prev.y - e.pos.y),
    });
  }
  return copies;
}

// Read the swept distance, not the gait clock. At the lock the real body
// plants; halfway to the outline it drives its shoulders into the threads.
// At arrival the sim removes the copy and the ordinary full tell takes over.
export function glamourStep(copy: GlamourCopy, x: number, y: number, facing: number) {
  if (!copy.step || !copy.stepLength) return;
  const dx = copy.x - x, dy = copy.y - y;
  const left = Math.min(1, Math.hypot(dx, dy) / copy.stepLength);
  const cross = Math.sin(Math.PI * left);
  const face = Math.abs(dx) > .001 ? Math.sign(dx) : facing;
  return { face, lean: face * (.158 * cross - .095 * left),
    stretch: 1 - .14 * left + .129 * cross - .055 * (1 - left) };
}

/** Run before the carrier's shadow. No second body, shadow, hit tint, health or targeting entry. */
export function glamourCopy(copy: GlamourCopy, sink: Pick<WorldSink, 'add' | 'pixelL'>, key: string,
  x: number, y: number, w: number, h: number, rot: number, lift: number): void {
  const cut = cuts[copy.body + (key.endsWith('_stride') ? '_stride' : '')];
  if (!cut || !w || !h) return;
  const u = Math.cos(rot), v = Math.sin(rot);
  const width = Math.max(0.022, (sink.pixelL ?? 0) * 1.35);
  const line = (ax: number, ay: number, bx: number, by: number, tint: number, alpha: number) => {
    const dx = bx - ax, dy = by - ay;
    sink.add('box', (ax + bx) / 2, (ay + by) / 2, Math.hypot(dx, dy) + width * 0.5,
      width, Math.atan2(dy, dx), tint, alpha);
  };
  const foot = copy.y + lift;
  if (copy.step) {
    for (const shoulder of [0.53, 0.64]) {
      const sx = v * h * shoulder, sy = u * h * shoulder;
      line(x + sx, y + lift - sy, copy.x + sx, foot - sy, 0x7be3da, 0.84);
    }
  }
  // Clip the stroke from the feet upward. Do not connect its two cut ends across the empty body.
  const floor = copy.stage === 1 ? 0.74 : copy.stage === 2 ? 0.31 : 0;
  const p = cut.points;
  for (let i = 2; i < p.length; i += 2) {
    let ax = p[i - 2]! / cut.w, ay = p[i - 1]! / cut.h;
    let bx = p[i]! / cut.w, by = p[i + 1]! / cut.h;
    if (ay < floor && by < floor) continue;
    if (ay < floor) { ax += (bx - ax) * (floor - ay) / (by - ay); ay = floor; }
    if (by < floor) { bx += (ax - bx) * (floor - by) / (ay - by); by = floor; }
    ax = (ax - 0.5) * w; bx = (bx - 0.5) * w;
    ay = (ay - 1) * h; by = (by - 1) * h;
    line(copy.x + u * ax - v * ay, foot + v * ax + u * ay,
      copy.x + u * bx - v * by, foot + v * bx + u * by, i % 8 ? 0x86eee3 : 0xe3fffa, 0.92);
  }
}
