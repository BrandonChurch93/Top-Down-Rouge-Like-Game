// How much of a mark the bodies' pictures cover, by geometry: the ground the measure of the stored rides
// stands on (dev/rides-cover.mjs; the lead's order of Dec 4, 2026, 1:19 PM MT: "for every tick on which a
// hurting mark is live: the share of the mark that bodies' pictures cover ... by geometry of the drawn boxes
// or by stills, your pick, and say which"). MY PICK: geometry, and of the drawn boxes only the pixels that
// are opaque in the frame itself (a box's clear corners hide nothing); the boxes' own count is kept beside
// it as the most it could be. Stills of every tick of nine rides are out of reach of the disk and the day.
//
// The mark is what the marks' painter lays for the scene's row (its parts, read as true shapes by
// tests/world/marks/raster.ts); a body is what its painter lays through `sink.picture` (the frame, where
// its anchor lies, its width and height in L, mirrored by a negative width, turned about the anchor: the
// seam's own words, src/contracts/world.ts, WorldSink.picture). The places asked are a lattice of the
// ground, the same for every mark and tick.
//
// The numbers here are the measure's own and none is a number of the game.
import type { WorldSink } from '../../../contracts/world';
import { reader, type Part } from '../../../../tests/world/marks/raster';

/** The least strength a picture is laid at to hide what lies under it: a body fading in or out below it hides nothing. */
export const HIDES = 0.5;

/** A picture as a painter laid it (WorldSink.picture). */
export interface Picture { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; ax: number; ay: number; add: boolean }
/** A body no painter answers for: the scene's round stand-in. */
export interface Disc { x: number; y: number; r: number }
/** A frame's pixels, row by row from its top left: 1 where the pixel hides what lies under it. */
export interface Mask { w: number; h: number; bits: Uint8Array }
export type Masks = (frame: string) => Mask | null;
/** The rectangle of the ground a window shows. */
export interface View { x0: number; y0: number; x1: number; y1: number }
/** A mark's places on the lattice, how many lie in a body's box and how many under a pixel that hides. */
export interface Cover { places: number; boxed: number; covered: number }

/** A sink that keeps the shapes and the pictures a painter lays, in the order laid. It counts no wash. */
export function bothRecorder(pointL = 0, now = 0): { sink: WorldSink; parts: Part[]; pictures: Picture[] } {
  const parts: Part[] = [];
  const pictures: Picture[] = [];
  const sink: WorldSink = {
    add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    picture(frame, x, y, sx, sy, rot, _tint, alpha, ax = 0.5, ay = 0.5, add = false) { pictures.push({ frame, x, y, sx, sy, rot, alpha, ax, ay, add }); },
    now, pointL,
  };
  return { sink, parts, pictures };
}

/** Where in a picture's frame a place lies, as shares from the frame's top left; null outside its box. */
export function boxHolds(p: Picture, x: number, y: number): readonly [number, number] | null {
  if (p.sx === 0 || p.sy === 0) return null;
  const dx = x - p.x;
  const dy = y - p.y;
  const c = Math.cos(-p.rot);
  const s = Math.sin(-p.rot);
  const u = p.ax + (dx * c - dy * s) / p.sx;
  const v = p.ay + (dx * s + dy * c) / p.sy;
  return u >= 0 && u < 1 && v >= 0 && v < 1 ? [u, v] : null;
}

/** Whether a picture hides what lies under it at a place. With no mask of its frame, its whole box does. */
export function hides(p: Picture, mask: Mask | null, x: number, y: number): boolean {
  if (p.add || p.alpha < HIDES) return false;
  const at = boxHolds(p, x, y);
  if (!at) return false;
  if (!mask) return true;
  return mask.bits[Math.min(mask.h - 1, Math.floor(at[1] * mask.h)) * mask.w + Math.min(mask.w - 1, Math.floor(at[0] * mask.w))] === 1;
}

/** How far a picture can reach from its anchor. */
function reachOf(p: Picture): number {
  const w = Math.abs(p.sx) * Math.max(Math.abs(p.ax), Math.abs(1 - p.ax));
  const h = Math.abs(p.sy) * Math.max(Math.abs(p.ay), Math.abs(1 - p.ay));
  return Math.hypot(w, h);
}

/**
 * The places of a mark on the lattice of `step` (the ground's multiples of it), inside `view` where one is
 * given, and how many of them lie under a body. `mark`: the parts the marks' painter laid, those with any
 * strength. A place is of the mark where one of them holds it.
 */
export function coverOf(mark: readonly Part[], pictures: readonly Picture[], discs: readonly Disc[], masks: Masks, step: number, view?: View): Cover {
  const seen = mark.filter((p) => p.alpha > 0 && p.sx !== 0 && p.sy !== 0);
  const out: Cover = { places: 0, boxed: 0, covered: 0 };
  if (seen.length === 0) return out;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of seen) {
    const r = Math.hypot(p.sx, p.sy);
    x0 = Math.min(x0, p.x - r);
    y0 = Math.min(y0, p.y - r);
    x1 = Math.max(x1, p.x + r);
    y1 = Math.max(y1, p.y + r);
  }
  if (view) {
    x0 = Math.max(x0, view.x0);
    y0 = Math.max(y0, view.y0);
    x1 = Math.min(x1, view.x1);
    y1 = Math.min(y1, view.y1);
  }
  if (x0 > x1 || y0 > y1) return out;
  // The bodies that can lie on the mark's rectangle at all, each with its frame's mask asked once.
  const near = pictures
    .filter((p) => !p.add && p.alpha >= HIDES)
    .map((p) => ({ p, r: reachOf(p), mask: masks(p.frame) }))
    .filter(({ p, r }) => p.x + r >= x0 && p.x - r <= x1 && p.y + r >= y0 && p.y - r <= y1);
  const round = discs.filter((d) => d.x + d.r >= x0 && d.x - d.r <= x1 && d.y + d.r >= y0 && d.y - d.r <= y1);
  const inMark = reader(seen);
  for (let j = Math.ceil(y0 / step); j <= Math.floor(y1 / step); j++) {
    const y = j * step;
    for (let i = Math.ceil(x0 / step); i <= Math.floor(x1 / step); i++) {
      const x = i * step;
      if (inMark(x, y) === 0) continue;
      out.places++;
      let boxed = false;
      let covered = false;
      for (const d of round) {
        if (Math.hypot(x - d.x, y - d.y) <= d.r) { boxed = covered = true; break; }
      }
      for (let k = 0; k < near.length && !covered; k++) {
        const { p, r, mask } = near[k]!;
        if (Math.abs(x - p.x) > r || Math.abs(y - p.y) > r) continue;
        if (!boxHolds(p, x, y)) continue;
        boxed = true;
        if (hides(p, mask, x, y)) covered = true;
      }
      if (boxed) out.boxed++;
      if (covered) out.covered++;
    }
  }
  return out;
}
