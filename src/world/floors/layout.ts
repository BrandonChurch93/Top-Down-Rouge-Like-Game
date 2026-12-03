// Where the floor's pictures lie: a plain sum from the view's box to a list of pictures, fixed to the ground.
// It reads no state, no clock and no random number: a cell of the ground gives the same pictures in every
// picture of every run (a hash of the cell), so nothing swims when the camera moves.
//
// The base tile repeats by itself (assets-src/floor-la1/ground.py joins the painting's far edges to its
// near ones along a line of least difference): it is laid plainly side by side in one layer, never
// mirrored, never stretched (LR330 point 1), one crisp picture and each pixel of the view filled once by
// it (floor pass 3; before, two mirrored layers, the second half clear). Over it lie the land's decals,
// each in a cell of its own kind's grid, so that no group of paving repeats with the tile.
import { mix32 } from '../../core/rng';
import meta from './frames.json';
import { DECALS, KEEP } from './look';

/** One picture to lay: the words of `WorldSink.picture`. */
export interface FloorPart {
  readonly frame: string;
  readonly x: number;
  readonly y: number;
  /** Width and height in L; a negative one mirrors. */
  readonly sx: number;
  readonly sy: number;
  readonly rot: number;
  readonly alpha: number;
}

export const PART = meta.part;
/** The pack its frames go to (assets-src/floor-la1/part.json). */
export const PACK = meta.pack;
/** The side of the base tile in L: its pixels at the sharpest window's pixels a L (frames.json). */
export const TILE_L = meta.tileL;
/** The mean colour of the base, laid as one box under the tiles. */
export const UNDER = parseInt(meta.under.slice(1), 16);
const SIZES = meta.frames as Readonly<Record<string, { readonly wL: number; readonly hL: number }>>;

const frameName = (name: string): string => `${PART}/${name}`;

/** A whole number from a cell and a salt: the same cell gives the same number. */
function cellHash(ix: number, iy: number, salt: number): number {
  return mix32(mix32(ix + Math.imul(salt, 0x9e3779b1)) ^ Math.imul(mix32(iy ^ Math.imul(salt, 0x85ebca6b)), 31));
}
/** A share in [0, 1) from 8 bits of a hash, starting at `bit`. */
const share8 = (n: number, bit: number): number => ((n >>> bit) & 0xff) / 256;

/** The layers of the base: where each one's grid starts, in L, and its alpha. One, whole. */
export const LAYERS: readonly { readonly ox: number; readonly oy: number; readonly alpha: number }[] = [{ ox: 0, oy: 0, alpha: 1 }];

/** The base tiles that cover the box of centre (cx, cy), width w and height h, in L: plain, side by side. */
export function tiles(cx: number, cy: number, w: number, h: number, out: FloorPart[] = []): FloorPart[] {
  const t = TILE_L;
  const frame = frameName('base');
  for (const layer of LAYERS) {
    const x0 = Math.floor((cx - w / 2 - layer.ox) / t);
    const x1 = Math.floor((cx + w / 2 - layer.ox) / t);
    const y0 = Math.floor((cy - h / 2 - layer.oy) / t);
    const y1 = Math.floor((cy + h / 2 - layer.oy) / t);
    for (let iy = y0; iy <= y1; iy++) {
      for (let ix = x0; ix <= x1; ix++) {
        out.push({ frame, x: layer.ox + (ix + 0.5) * t, y: layer.oy + (iy + 0.5) * t, sx: t, sy: t, rot: 0, alpha: layer.alpha });
      }
    }
  }
  return out;
}

/** The share of the decals a word of `graphics_quality` keeps; an unknown word keeps all. */
export function keepShare(quality: string): number {
  return KEEP[quality] ?? 1;
}

/**
 * The decals that touch the box, from the ground up. `keep` is the share kept (keepShare): a decal is
 * dropped by its own cell's number, so a lower word only ever takes decals away, never moves one.
 */
export function decals(cx: number, cy: number, w: number, h: number, keep: number, out: FloorPart[] = []): FloorPart[] {
  for (let k = 0; k < DECALS.length; k++) {
    const kind = DECALS[k]!;
    const c = kind.cellL;
    let reach = 0;
    for (const f of [...kind.frames, ...(kind.under ?? [])]) reach = Math.max(reach, Math.hypot(SIZES[f]!.wL, SIZES[f]!.hL) / 2);
    // A decal stays whole inside its cell where it can, so one cell past the box on every side is enough.
    const x0 = Math.floor((cx - w / 2 - reach) / c);
    const x1 = Math.floor((cx + w / 2 + reach) / c);
    const y0 = Math.floor((cy - h / 2 - reach) / c);
    const y1 = Math.floor((cy + h / 2 + reach) / c);
    for (let iy = y0; iy <= y1; iy++) {
      for (let ix = x0; ix <= x1; ix++) {
        const n = cellHash(ix, iy, k + 1);
        let share = kind.share;
        if (kind.stretchL !== undefined) {
          // The larger square the cell's middle lies in: thick there, or thin.
          const bx = Math.floor(((ix + 0.5) * c) / kind.stretchL);
          const by = Math.floor(((iy + 0.5) * c) / kind.stretchL);
          if (share8(cellHash(bx, by, k + 201), 0) >= (kind.stretchShare ?? 1)) share *= kind.thin ?? 1;
        }
        if (share8(n, 0) >= share) continue;
        const m = cellHash(ix, iy, k + 101);
        if (share8(m, 0) >= keep) continue;
        const name = kind.frames[(n >>> 8) % kind.frames.length]!;
        const size = SIZES[name]!;
        // The turn: none, one of four quarter turns, or one of 256 angles, all from the cell's number.
        const rot = kind.turns === 'none' ? 0 : kind.turns === 'quarter' ? (((n >>> 12) & 3) * Math.PI) / 2 : share8(n, 12) * 2 * Math.PI;
        const cos = Math.abs(Math.cos(rot));
        const sin = Math.abs(Math.sin(rot));
        const wide = size.wL * cos + size.hL * sin;
        const high = size.wL * sin + size.hL * cos;
        // Its centre: anywhere in the cell that keeps it inside the cell; a decal larger than a cell sits mid cell.
        const fx = Math.max(0, c - wide);
        const fy = Math.max(0, c - high);
        const x = ix * c + (c - fx) / 2 + fx * share8(m, 8);
        const y = iy * c + (c - fy) / 2 + fy * share8(m, 16);
        if (x + reach < cx - w / 2 || x - reach > cx + w / 2 || y + reach < cy - h / 2 || y - reach > cy + h / 2) continue;
        if (kind.under && share8(m, 24) < (kind.underShare ?? 1)) {
          // What lies under it, at its own place, turned any way: one more picture, dropped with it.
          const u = kind.under[(n >>> 20) % kind.under.length]!;
          const us = SIZES[u]!;
          out.push({ frame: frameName(u), x, y, sx: (n >>> 17) & 1 ? -us.wL : us.wL, sy: us.hL, rot: share8(n, 24) * 2 * Math.PI, alpha: kind.underAlpha ?? kind.alpha });
        }
        out.push({ frame: frameName(name), x, y, sx: (n >>> 16) & 1 ? -size.wL : size.wL, sy: size.hL, rot, alpha: kind.alpha });
      }
    }
  }
  return out;
}

/** All of the floor for a box: the base tiles, then the decals a word of `graphics_quality` keeps. */
export function floor(cx: number, cy: number, w: number, h: number, quality: string): FloorPart[] {
  return decals(cx, cy, w, h, keepShare(quality), tiles(cx, cy, w, h));
}
