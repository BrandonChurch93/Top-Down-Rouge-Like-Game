// Where the floor's pictures lie: a plain sum from the view's box to a list of pictures, fixed to the ground.
// It reads no state, no clock and no random number: a cell of the ground gives the same pictures in every
// picture of every run (a hash of the cell), so nothing swims when the camera moves.
//
// The base tile repeats by itself (assets-src/floor-la1/ground.py joins the painting's far edges to its
// near ones along a line of least difference): it is laid plainly side by side in one layer, never
// mirrored, never stretched (LR330 point 1), one crisp picture and each pixel of the view filled once by
// it (floor pass 3; before, two mirrored layers, the second half clear). It is laid DENSER than it was painted
// (look.ts, BASE_LAY; the lead's ruling of Dec 6, 2026, 7:23 AM MT): its pixels meet the screen's where the field
// starts closer, and are drawn smaller than painted with the whole field in view. Over it lie the land's decals,
// each in a cell of its own kind's grid, so that no group of paving repeats with the tile.
import { mix32 } from '../../core/rng';
import { settingNumber } from '../../data/settings';
import { courtyardPillars } from '../../data/views';
import { planPoint } from '../../sim/contract/ground';
import meta from './frames.json';
import { BASE_LAY, DECALS, DECK, KEEP, type DecalKind } from './look';
import made from './solids.json';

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
/** The side the base tile was painted for, in L: its pixels at the sharpest window's pixels a L with the whole field in view (frames.json). */
export const PAINTED_L = meta.tileL;
/** The side of the base tile as it is laid, in L: the painted side by the lay's one figure (look.ts, BASE_LAY). */
export const TILE_L = PAINTED_L * BASE_LAY.side;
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

/**
 * The base tiles that cover the box of centre (cx, cy), width w and height h, in L: plain, side by side.
 * `side`: the tile's side in L; the game gives none and lays it at TILE_L (a record of an older lay gives its own).
 */
export function tiles(cx: number, cy: number, w: number, h: number, out: FloorPart[] = [], side: number = TILE_L): FloorPart[] {
  const t = side;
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

/** One cell's decal as it would lie: whether the cell tries for one, its two numbers, its frame, place, turn and box. */
interface Spot { on: boolean; n: number; m: number; name: string; x: number; y: number; rot: number; wide: number; high: number }
const spot = (): Spot => ({ on: false, n: 0, m: 0, name: '', x: 0, y: 0, rot: 0, wide: 0, high: 0 });
const MINE = spot();
const NEXT = spot();

/** A Bridge's deck: the legal ground's two walls along x, the lesser y and the greater, in L (look.ts, DECK). */
export interface Deck { readonly y0: number; readonly y1: number }

/**
 * The foot of a solid that stands on the ground where the plan pins it, as the lay knows it: its place, in L,
 * and how near a kind marked `offFeet` (look.ts) may lie to it, box to foot: the solid's own painted height.
 */
export interface Foot { readonly x: number; readonly y: number; readonly r: number }

/** The kinds as they lie on a deck (look.ts, DECK): the deck's own row where one is named, else the field's own (the same object). */
const ON_DECK: readonly DecalKind[] = DECALS.map((kind) => DECK[kind.name] ?? kind);

/** Where row iy of a kind's cells begins along y and how high it is, and how far the row is moved along x. */
const cellH = (kind: DecalKind): number => kind.cellHL ?? kind.cellL;
const bondOf = (kind: DecalKind, iy: number): number => (kind.bond && (iy & 1) !== 0 ? kind.cellL / 2 : 0);

/** Fills `s` with what cell (ix, iy) of kind number k holds before the player's word thins it: a plain sum of the cell's numbers. */
function spotOf(kind: DecalKind, k: number, ix: number, iy: number, s: Spot): void {
  const c = kind.cellL;
  const ch = cellH(kind);
  const n = cellHash(ix, iy, k + 1);
  let share = kind.tries ?? kind.share;
  if (kind.stretchL !== undefined) {
    // The larger square the cell's middle lies in: thick there, or thin.
    const bx = Math.floor(((ix + 0.5) * c) / kind.stretchL);
    const by = Math.floor(((iy + 0.5) * ch) / kind.stretchL);
    if (share8(cellHash(bx, by, k + 201), 0) >= (kind.stretchShare ?? 1)) share *= kind.thin ?? 1;
  }
  s.n = n;
  s.on = share8(n, 0) < share;
  if (!s.on) return;
  const m = cellHash(ix, iy, k + 101);
  s.m = m;
  s.name = kind.frames[(n >>> 8) % kind.frames.length]!;
  const size = SIZES[s.name]!;
  // The turn: none, one of four quarter turns, or one of 256 angles, all from the cell's number.
  s.rot = kind.turns === 'none' ? 0 : kind.turns === 'quarter' ? (((n >>> 12) & 3) * Math.PI) / 2 : share8(n, 12) * 2 * Math.PI;
  const cos = Math.abs(Math.cos(s.rot));
  const sin = Math.abs(Math.sin(s.rot));
  s.wide = size.wL * cos + size.hL * sin;
  s.high = size.wL * sin + size.hL * cos;
  // Its centre: anywhere in the cell that keeps it inside the cell (a decal larger than a cell sits mid cell);
  // a kind that roams lies with its centre anywhere in its cell, whatever its size.
  const fx = kind.roam ? c : Math.max(0, c - s.wide);
  const fy = kind.roam ? ch : Math.max(0, ch - s.high);
  s.x = bondOf(kind, iy) + ix * c + (c - fx) / 2 + fx * share8(m, 8);
  s.y = iy * ch + (ch - fy) / 2 + fy * share8(m, 16);
}

/**
 * The decals that touch the box, from the ground up. `keep` is the share kept (keepShare): a decal is
 * dropped by its own cell's number, so a lower word only ever takes decals away, never moves one.
 * A kind with `apartL` (the paving): of two that would lie nearer than that, box to box, only the one with
 * the larger number of its cell lies; which those are is settled before the player's word thins the field,
 * so that the word takes groups away and brings none.
 * `deck` (a Bridge's): a kind that has a row of its own on a deck (look.ts, DECK) lies by that row in the
 * cells whose middle lies between the deck's two walls; its field's row lies only where its box keeps
 * wholly off the deck. Every other kind lies as on the field.
 * `feet` (a Walled Courtyard's pillars, feetOf): a decal of a kind marked `offFeet` whose box lies nearer a
 * foot than the foot's `r` is not laid, nor what lies under it. As with the player's word, that only takes
 * decals away: which of two too near each other lies is settled before it, so none moves and none is brought.
 */
export function decals(cx: number, cy: number, w: number, h: number, keep: number, out: FloorPart[] = [], deck?: Deck, feet?: readonly Foot[]): FloorPart[] {
  for (let k = 0; k < DECALS.length; k++) {
    const field = DECALS[k]!;
    const split = deck !== undefined && ON_DECK[k] !== field;
    if (deck === undefined) { lay(field, k, cx, cy, w, h, keep, out, undefined, false, feet); continue; }
    if (!split) { lay(field, k, cx, cy, w, h, keep, out, undefined, false, feet); continue; }
    lay(ON_DECK[k]!, k, cx, cy, w, h, keep, out, deck, true, feet);
    // The deck's outermost rows of cells reach half a cell past its walls (under the wall's picture): the field's row keeps off them too.
    const past = cellH(ON_DECK[k]!) / 2;
    lay(field, k, cx, cy, w, h, keep, out, { y0: deck.y0 - past, y1: deck.y1 + past }, false, feet);
  }
  return out;
}

/** True where a box (its middle and its two sides, in L) lies nearer one of the feet than that foot's `r`. */
function byFoot(feet: readonly Foot[], x: number, y: number, wide: number, high: number): boolean {
  for (const f of feet) {
    const dx = Math.max(Math.abs(f.x - x) - wide / 2, 0);
    const dy = Math.max(Math.abs(f.y - y) - high / 2, 0);
    if (Math.hypot(dx, dy) < f.r) return true;
  }
  return false;
}

/** One kind's decals that touch the box. With `deck`: `on` true, the cells whose middle lies on the deck alone; false, the decals whose box keeps off it. */
function lay(kind: DecalKind, k: number, cx: number, cy: number, w: number, h: number, keep: number, out: FloorPart[], deck: Deck | undefined, on: boolean, feet?: readonly Foot[]): void {
  const c = kind.cellL;
  const ch = cellH(kind);
  let reach = 0;
  for (const f of [...kind.frames, ...(kind.under ?? [])]) reach = Math.max(reach, Math.hypot(SIZES[f]!.wL, SIZES[f]!.hL) / 2);
  // A decal's centre lies in its own cell, so the cells within its reach of the box are enough (a bonded row lies half a cell on).
  const x0 = Math.floor((cx - w / 2 - reach) / c) - (kind.bond ? 1 : 0);
  const x1 = Math.floor((cx + w / 2 + reach) / c);
  const y0 = Math.floor((cy - h / 2 - reach) / ch);
  const y1 = Math.floor((cy + h / 2 + reach) / ch);
  for (let iy = y0; iy <= y1; iy++) {
    if (deck !== undefined && on) {
      const mid = (iy + 0.5) * ch;
      if (mid < deck.y0 || mid > deck.y1) continue;
    }
    for (let ix = x0; ix <= x1; ix++) {
      spotOf(kind, k, ix, iy, MINE);
      if (!MINE.on) continue;
      const { n, m, name, x, y, rot } = MINE;
      if (share8(m, 0) >= keep) continue;
      if (x + reach < cx - w / 2 || x - reach > cx + w / 2 || y + reach < cy - h / 2 || y - reach > cy + h / 2) continue;
      if (deck !== undefined && !on && y + MINE.high / 2 > deck.y0 && y - MINE.high / 2 < deck.y1) continue;
      if (feet !== undefined && kind.offFeet && byFoot(feet, x, y, MINE.wide, MINE.high)) continue;
      if (kind.apartL !== undefined) {
        // Its eight neighbours' cells: a neighbour that lies too near and has the larger number takes the place.
        let taken = false;
        for (let dy = -1; dy <= 1 && !taken; dy++) {
          for (let dx = -1; dx <= 1 && !taken; dx++) {
            if (dx === 0 && dy === 0) continue;
            spotOf(kind, k, ix + dx, iy + dy, NEXT);
            if (!NEXT.on) continue;
            const first = NEXT.n !== n ? NEXT.n >>> 0 > n >>> 0 : dy < 0 || (dy === 0 && dx < 0);
            if (!first) continue;
            taken = Math.abs(NEXT.x - x) < (NEXT.wide + MINE.wide) / 2 + kind.apartL && Math.abs(NEXT.y - y) < (NEXT.high + MINE.high) / 2 + kind.apartL;
          }
        }
        if (taken) continue;
      }
      const size = SIZES[name]!;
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

/** All of the floor for a box: the base tiles, then the decals a word of `graphics_quality` keeps (on a Bridge's `deck`, as its deck holds them; about a Courtyard's `feet`, as they let them lie). */
export function floor(cx: number, cy: number, w: number, h: number, quality: string, deck?: Deck, feet?: readonly Foot[]): FloorPart[] {
  return decals(cx, cy, w, h, keepShare(quality), tiles(cx, cy, w, h), deck, feet);
}

/**
 * The deck of a ground, read from the legal ground an item carries (src/contracts/world.ts, `bounds`: the
 * state's own field.bounds, null where the way is open): a ground open along x and walled above and below
 * is a Bridge's (BALANCE-feel.md l.306); every other ground, and an item that carries none, has no deck.
 */
export function deckOf(bounds: { readonly x0: number | null; readonly y0: number | null; readonly x1: number | null; readonly y1: number | null } | null | undefined): Deck | undefined {
  if (!bounds || bounds.x0 !== null || bounds.x1 !== null || bounds.y0 === null || bounds.y1 === null) return undefined;
  return { y0: bounds.y0, y1: bounds.y1 };
}

/** The contract's class of a Courtyard's pillar (src/sim/contract/types.ts, SolidClass; src/sim/field/solids.ts, courtyardSolids). */
const PILLAR_CLASS = 'pillar';
let FEET: readonly Foot[] | undefined;

/**
 * The feet of a Walled Courtyard's pillars, read from the legal ground an item carries, or none.
 * The Courtyard's pillars are pinned by the plan (BALANCE-feel.md l.305: the data's courtyardPillars) and
 * "No seed moves them: every Courtyard of every run has the same eight" (src/sim/field/solids.ts): the rules
 * lay pillar number id at planPoint of the plan's pair number id, and so does this, with no word of the state.
 * A ground is a Courtyard's where it is walled on all four sides at the plan's own walls, half of
 * courtyard_size_L each way about the start (BALANCE-feel.md l.304; src/sim/field/maps.ts, wallsOf); a ground
 * walled otherwise has no pillars the lay knows, and none are guessed.
 * A foot's `r` is the painted height of the frame the solids' painter gives that pillar (solids.ts, painterOf:
 * the row of its class at its id), as make.py cut it: the frame's px over the px of one L (solids.json).
 * A pillar the rules have taken from the field keeps its foot here: the ground does not change under a run.
 */
export function feetOf(bounds: { readonly x0: number | null; readonly y0: number | null; readonly x1: number | null; readonly y1: number | null } | null | undefined): readonly Foot[] | undefined {
  if (!bounds) return undefined;
  const half = settingNumber('courtyard_size_L') / 2;
  if (bounds.x0 !== 0 - half || bounds.x1 !== half || bounds.y0 !== 0 - half || bounds.y1 !== half) return undefined;
  if (FEET === undefined) {
    const rows = made.solids.filter((s) => s.class === PILLAR_CLASS);
    FEET = courtyardPillars().map((p, id) => ({ ...planPoint(p.x_L, p.y_L), r: rows[id % rows.length]!.px[1]! / made.pxPerL }));
  }
  return FEET;
}
