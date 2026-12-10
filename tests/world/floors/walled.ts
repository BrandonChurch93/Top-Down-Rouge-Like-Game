// LAND 1'S TWO WALLED SHAPES AS THE SCENE LISTS THEM, for the floors' tests and dev tools (no test of its own):
// the Walled Courtyard and the Bridge by the plan's names, their walls (src/scenes/level/model.ts, mapWalls: a
// wall wholly past its bound, its inner side on it) and their gates (src/sim/field/solids.ts, edgeOf: the rules'
// capsule, its flat face on the bound), a sink that writes down what a painter lays, and a pack made of the
// wall's part AS ITS FOLDER HOLDS IT (assets-src/walls-la1/part.json, each piece's own px, make.json's px to
// 1 L) with the floor's small things by their sizes (src/world/floors/frames.json): so a test of the wall's
// pieces does not wait for the land's pack to be packed again. No size of the game is typed here.
import { openSync, readSync, closeSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/settings';
import { MAP_GATE, MAP_WALL, blankItem, mapWallDepthL } from '../../../src/scenes/level/kinds';
import type { Bounds } from '../../../src/sim/contract/types';
import floorFrames from '../../../src/world/floors/frames.json';
import { WALLS_PART, type WallSide } from '../../../src/world/floors/walls';

const ROOT = join(import.meta.dirname, '..', '..', '..');

export interface Laid { map: string; of: string; by: string; kind: 'picture' | 'box'; frame: string; x: number; y: number; sx: number; sy: number; ax: number; ay: number; colour: number; alpha: number }

/** A sink that writes down every picture and box laid on it. */
export function sinkOf(laid: Laid[], map: string, of: string, by: string): WorldSink {
  return {
    add: (shape: string, x: number, y: number, sx: number, sy: number, _rot: number, colour: number, alpha: number) => { laid.push({ map, of, by, kind: 'box', frame: shape, x, y, sx, sy, ax: 0.5, ay: 0.5, colour, alpha }); },
    picture: (name: string, x: number, y: number, sx: number, sy: number, _rot: number, tint: number, alpha: number, ax = 0.5, ay = 0.5) => { laid.push({ map, of, by, kind: 'picture', frame: name, x, y, sx, sy, ax, ay, colour: tint, alpha }); },
    now: 0,
  } as unknown as WorldSink;
}

/** A wall as the scene lists it: all of it past the bound, its inner side on it; `form` '' as the scene lists it today. */
export function wall(side: WallSide, b: Bounds, deep: number, from: number, to: number, form = ''): WorldItem {
  const along = side === 'y0' || side === 'y1';
  const out = side === 'x0' || side === 'y0' ? -1 : 1;
  const face = b[side]!;
  const mid = (from + to) / 2, half = (to - from) / 2;
  return Object.freeze({ ...blankItem(), kind: 'solid', look: MAP_WALL, form, id: 0, x: along ? mid : face + out * deep / 2, y: along ? face + out * deep / 2 : mid, x2: along ? half : 0, y2: along ? 0 : half, size: deep / 2, bounds: b }) as unknown as WorldItem;
}

/** A gate as the rules hold it: a capsule past the bound, its flat face on it. */
export function gate(side: WallSide, b: Bounds, at: number, r: number, width: number): WorldItem {
  const along = side === 'y0' || side === 'y1';
  const out = side === 'x0' || side === 'y0' ? -1 : 1;
  const off = b[side]! + out * r;
  const half = width / 2;
  return Object.freeze({ ...blankItem(), kind: 'solid', look: MAP_GATE, id: 0, x: along ? at : off, y: along ? off : at, x2: along ? half : 0, y2: along ? 0 : half, size: r }) as unknown as WorldItem;
}

export interface Walled { name: string; b: Bounds; walls: [WallSide, number, number][]; gates: [string, WallSide, number][]; stretch: [number, number] | null }

/** Land 1's two walled shapes: the lower wall and the lower rail first (their pictures rise up the screen). */
export function land1(): { deep: number; width: number; spacing: number; maps: Walled[] } {
  const deep = mapWallDepthL();
  const width = settingNumber('escape_gate_width_L');
  const spacing = settingNumber('bridge_escape_gate_spacing_L');
  const court = settingNumber('courtyard_size_L') / 2;
  const bridge = settingNumber('bridge_width_L') / 2;
  return { deep, width, spacing, maps: [
    { name: 'Walled Courtyard', b: { x0: -court, x1: court, y0: -court, y1: court },
      // The walls along y from corner to corner; those along x past each corner by the walls' depth (the scene's own).
      walls: [['y1', -court - deep, court + deep], ['y0', -court - deep, court + deep], ['x0', -court, court], ['x1', -court, court]],
      gates: [['the lower wall\'s gate', 'y1', 0], ['the upper wall\'s gate', 'y0', 0], ['the left wall\'s gate', 'x0', 0], ['the right wall\'s gate', 'x1', 0]], stretch: null },
    { name: 'Bridge', b: { x0: null, x1: null, y0: -bridge, y1: bridge },
      // One spacing of the gates about the start, and a spacing more to each side, so that the stretch counted is whole.
      walls: [['y1', -spacing * 1.5, spacing * 1.5], ['y0', -spacing * 1.5, spacing * 1.5]],
      gates: [['the lower rail\'s gate', 'y1', spacing / 2], ['the upper rail\'s gate', 'y0', 0]], stretch: [-spacing / 2, spacing / 2] },
  ] };
}

/** A PNG's width and height, from its own header. */
function pngSize(file: string): [number, number] {
  const fd = openSync(file, 'r');
  try {
    const head = Buffer.alloc(24);
    readSync(fd, head, 0, 24, 0);
    return [head.readUInt32BE(16), head.readUInt32BE(20)];
  } finally { closeSync(fd); }
}

/**
 * A pack of the wall's part as its folder holds it now: each frame of part.json at its file's own px, its anchor
 * as the part gives it, at make.json's px to 1 L; and the floor's frames by their sizes in L, their anchor mid.
 * No sheet: a painter reads sizes and anchors alone.
 */
export function partPack(): { packer: number; pack: string; pxPerL: number; frames: Record<string, object> } {
  const dir = join(ROOT, 'assets-src', WALLS_PART);
  const part = JSON.parse(readFileSync(join(dir, 'part.json'), 'utf8')) as { frames: { name: string; file: string; anchor: [number, number]; from: string }[] };
  const ppl = (JSON.parse(readFileSync(join(dir, 'make.json'), 'utf8')) as { px_per_L: number }).px_per_L;
  const frames: Record<string, object> = {};
  for (const f of part.frames) {
    const [w, h] = pngSize(join(dir, f.file));
    frames[`${WALLS_PART}/${f.name}`] = { sheet: 0, x: 0, y: 0, w, h, wL: w / ppl, hL: h / ppl, ax: f.anchor[0] / w, ay: f.anchor[1] / h, from: [f.from] };
  }
  const floor = floorFrames as { part: string; frames: Record<string, { wL: number; hL: number }> };
  for (const [name, s] of Object.entries(floor.frames)) frames[`${floor.part}/${name}`] = { sheet: 0, x: 0, y: 0, w: Math.round(s.wL * ppl), h: Math.round(s.hL * ppl), wL: s.wL, hL: s.hL, ax: 0.5, ay: 0.5, from: [] };
  return { packer: 1, pack: 'walls-part', pxPerL: ppl, frames };
}

/** The box a laid picture or box covers, in L: [left, top, right, bottom]. */
export function boxOf(l: Laid): [number, number, number, number] {
  const w = Math.abs(l.sx), h = Math.abs(l.sy);
  const left = l.x - (l.sx > 0 ? l.ax : 1 - l.ax) * w;
  const top = l.y - (l.sy > 0 ? l.ay : 1 - l.ay) * h;
  return [left, top, left + w, top + h];
}

/** How far a laid thing reaches into the legal ground, in L, along x and along y (0 where it keeps out; an open side has no end). */
export function inside(l: Laid, b: Bounds): [number, number] {
  const [left, top, right, bottom] = boxOf(l);
  const ox = Math.min(right, b.x1 ?? Infinity) - Math.max(left, b.x0 ?? -Infinity);
  const oy = Math.min(bottom, b.y1 ?? Infinity) - Math.max(top, b.y0 ?? -Infinity);
  return [Math.max(0, ox), Math.max(0, oy)];
}
