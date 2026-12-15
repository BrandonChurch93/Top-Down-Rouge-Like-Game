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
// What the lay reads of the floor's frames, and no more (row O3454 of the keeper's list; the lead's fb90 of Dec 12,
// 2026): frames.game.json, made by assets-src/floor-la1/make.py from the same figures as the RECORD frames.json.
// The record (each file's sha256, the originals, the joins, the lots' pick and groups) is the tests' and the
// scripts' and is imported by no code of the game: the page's first load carried all of it while it was
// (tests/world/floors/frames-first-load.test.ts).
import meta from './frames.game.json';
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
/** Each frame's two sides in L (frames.game.json, `frames`: a frame's [wide, high]). */
const SIZES: Readonly<Record<string, { readonly wL: number; readonly hL: number }>> = Object.fromEntries(
  Object.entries(meta.frames as unknown as Readonly<Record<string, readonly [number, number]>>).map(([name, [wL, hL]]) => [name, { wL, hL }]));

/** One picture of a lot: its frame, its size as drawn and where its middle lies from the lot's, in L. */
interface LotPart { readonly frame: string; readonly wL: number; readonly hL: number; readonly xL: number; readonly yL: number }
/** One lot of a group's pieces (assets-src/floor-la1/pieces.py): its group, which of its pieces, its slabs, its box in L and its pictures. */
export interface Lot { readonly group: string; readonly pieces: readonly number[]; readonly slabs: number; readonly paintL2: number; readonly wL: number; readonly hL: number; readonly parts: readonly LotPart[] }
/** A lot as the game's file says it: each picture as [frame, x, y] in L; a picture's sides are its frame's, said once in `frames`. */
type MadeLot = Omit<Lot, 'parts'> & { readonly parts: readonly (readonly [string, number, number])[] };
/** The lots in their row, and the row's two steps a cell along x and along y (frames.game.json, `lots`: made by script). */
export const LOTS: readonly Lot[] = (meta.lots.row as unknown as readonly MadeLot[]).map((lot) => ({
  ...lot,
  parts: lot.parts.map(([frame, xL, yL]) => ({ frame, wL: SIZES[frame]!.wL, hL: SIZES[frame]!.hL, xL, yL })),
}));
const LOT_STEP: readonly number[] = meta.lots.step;
/** The widest and the highest lot, in L: how far a lot's box can reach. */
const LOT_WIDE = Math.max(...LOTS.map((l) => l.wL));
const LOT_HIGH = Math.max(...LOTS.map((l) => l.hL));
/** The lot of a cell: its place in the row, round and round (the same lot comes again only where the two steps bring the row round). */
const lotOf = (ix: number, iy: number): number => (((ix * LOT_STEP[0]! + iy * LOT_STEP[1]!) % LOTS.length) + LOTS.length) % LOTS.length;
/** A lot as it lies: its place and box in L, its number in the row and whether it lies mirrored. */
export interface LaidLot { readonly x: number; readonly y: number; readonly wide: number; readonly high: number; readonly lot: number; readonly mirrored: boolean }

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
interface Spot { on: boolean; n: number; m: number; name: string; x: number; y: number; rot: number; wide: number; high: number; lot: number; scale: number }
const spot = (): Spot => ({ on: false, n: 0, m: 0, name: '', x: 0, y: 0, rot: 0, wide: 0, high: 0, lot: -1, scale: 1 });
const MINE = spot();
const NEXT = spot();
/** A lot a decal of a kind marked `offLots` is held against, and that lot's neighbour (onLot). */
const LOT = spot();
const LOT_NEXT = spot();

/** A Bridge's deck: the legal ground's two walls along x, the lesser y and the greater, in L (look.ts, DECK). */
export interface Deck { readonly y0: number; readonly y1: number }

/**
 * The foot of a solid that stands on the ground where the plan pins it, as the lay knows it: its place, in L,
 * and how near a kind marked `offFeet` (look.ts) may lie to it, box to foot: the solid's own painted height.
 */
export interface Foot { readonly x: number; readonly y: number; readonly r: number }

/** A lord's locked ring as the ground's item carries it (src/contracts/world.ts, `lordRing`): its middle and its radius, in L. */
export interface Ring { readonly x: number; readonly y: number; readonly r: number }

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
  if (kind.lots) {
    // A lot of a group's pieces (look.ts, `lots`): by the cell's place in the lots' row, not turned, its box its own.
    s.lot = lotOf(ix, iy);
    const lot = LOTS[s.lot]!;
    s.name = lot.group;
    s.rot = 0;
    s.scale = 1;
    s.wide = lot.wL;
    s.high = lot.hL;
  } else {
    s.lot = -1;
    s.name = kind.frames[(n >>> 8) % kind.frames.length]!;
    const size = SIZES[s.name]!;
    // The turn: none, one of four quarter turns, or one of 256 angles, all from the cell's number.
    s.rot = kind.turns === 'none' ? 0 : kind.turns === 'quarter' ? (((n >>> 12) & 3) * Math.PI) / 2 : share8(n, 12) * 2 * Math.PI;
    s.scale = 1;
    if (kind.sizes !== undefined || kind.lean !== undefined) {
      // A size and a lean of its own (look.ts, `sizes`, `lean`): from a third number of the cell, so that neither
      // follows its frame, its place or its mirror. The small stones and the flowers name both (look.ts, TUFT); for
      // a kind that names neither nothing here is summed.
      const q = cellHash(ix, iy, k + 301);
      if (kind.sizes !== undefined) s.scale = kind.sizes[0] + (kind.sizes[1] - kind.sizes[0]) * share8(q, 0);
      if (kind.lean !== undefined && kind.turns === 'none') s.rot = (share8(q, 8) * 2 - 1) * kind.lean;
    }
    const cos = Math.abs(Math.cos(s.rot));
    const sin = Math.abs(Math.sin(s.rot));
    s.wide = (size.wL * cos + size.hL * sin) * s.scale;
    s.high = (size.wL * sin + size.hL * cos) * s.scale;
  }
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
 * A kind marked `offLots` (the small stones, the flowers): one whose box lies over a piece of a lot of paving is
 * not laid (onLot), nor, by a Bridge, one whose box does not keep off the deck's band (lay): that too only takes
 * decals away.
 * `ring` (a lord's locked ring): a decal of a kind marked `offRing` (look.ts: the small stones, the flowers) whose box
 * reaches inside it is not laid (inRing). That too only takes decals away, and with no ring nothing changes.
 */
export function decals(cx: number, cy: number, w: number, h: number, keep: number, out: FloorPart[] = [], deck?: Deck, feet?: readonly Foot[], seen?: LaidLot[], ring?: Ring): FloorPart[] {
  // By a Bridge the field's lots keep off the deck and half a cell of the deck's own row past it (below): what a kind marked `offLots` is held against.
  const off = offOf(DECALS, deck);
  for (let k = 0; k < DECALS.length; k++) {
    const field = DECALS[k]!;
    const split = deck !== undefined && ON_DECK[k] !== field;
    if (deck === undefined) { lay(field, k, cx, cy, w, h, keep, out, undefined, false, feet, seen, off, ring); continue; }
    if (!split) { lay(field, k, cx, cy, w, h, keep, out, undefined, false, feet, seen, off, ring); continue; }
    lay(ON_DECK[k]!, k, cx, cy, w, h, keep, out, deck, true, feet, seen, undefined, ring);
    // The deck's outermost rows of cells reach half a cell past its walls (under the wall's picture): the field's row keeps off them too.
    const past = cellH(ON_DECK[k]!) / 2;
    lay(field, k, cx, cy, w, h, keep, out, { y0: deck.y0 - past, y1: deck.y1 + past }, false, feet, seen, undefined, ring);
  }
  return out;
}

/**
 * The decals of ANOTHER ROW of kinds that touch the box, on a ground with no deck: a sheet's reading of an offer,
 * or a test's of the row as it was, never the game's; the game lays `decals`. `kinds` stands kind for kind where DECALS
 * does, so that a kind keeps its own cells; handed DECALS itself it is `decals` with no deck, part for part
 * (tests/world/floors/tufts.test.ts).
 */
export function decalsBy(kinds: readonly DecalKind[], cx: number, cy: number, w: number, h: number, keep: number, out: FloorPart[] = [], feet?: readonly Foot[]): FloorPart[] {
  if (kinds.length !== DECALS.length) throw new Error(`A row of ${kinds.length} kinds does not stand kind for kind where the game's ${DECALS.length} do`);
  // A kind marked `offLots` is held against the lots of the row it stands in, not the game's.
  const off = offOf(kinds, undefined);
  for (let k = 0; k < kinds.length; k++) lay(kinds[k]!, k, cx, cy, w, h, keep, out, undefined, false, feet, undefined, off);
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

/** True where a box (its middle and its two sides, in L) reaches inside a ring: nearer its middle, box to point, than its `r`. */
function inRing(ring: Ring, x: number, y: number, wide: number, high: number): boolean {
  const dx = Math.max(Math.abs(ring.x - x) - wide / 2, 0);
  const dy = Math.max(Math.abs(ring.y - y) - high / 2, 0);
  return Math.hypot(dx, dy) < ring.r;
}

/**
 * True where cell (ix, iy) of a kind with `apartL`, whose spot `s` holds, loses its place to a neighbour: one that
 * would lie nearer than `apartL`, box to box, and has the larger number of its cell. The eight cells about it, where
 * a decal and `apartL` fit in a cell; a kind of lots, whose widest lot is wider than its cell, as many cells each way
 * as the widest and the highest lot can reach across. `t` is filled with each neighbour in turn.
 */
function taken(kind: DecalKind, k: number, ix: number, iy: number, s: Spot, t: Spot): boolean {
  const apart = kind.apartL!;
  const nx = kind.lots ? Math.max(1, Math.ceil((LOT_WIDE + apart) / kind.cellL)) : 1;
  const ny = kind.lots ? Math.max(1, Math.ceil((LOT_HIGH + apart) / cellH(kind))) : 1;
  for (let dy = -ny; dy <= ny; dy++) {
    for (let dx = -nx; dx <= nx; dx++) {
      if (dx === 0 && dy === 0) continue;
      spotOf(kind, k, ix + dx, iy + dy, t);
      if (!t.on) continue;
      const first = t.n !== s.n ? t.n >>> 0 > s.n >>> 0 : dy < 0 || (dy === 0 && dx < 0);
      if (!first) continue;
      if (Math.abs(t.x - s.x) < (t.wide + s.wide) / 2 + apart && Math.abs(t.y - s.y) < (t.high + s.high) / 2 + apart) return true;
    }
  }
  return false;
}

/**
 * What a kind marked `offLots` is held against in one lay: the row's kind of lots (the paving) and its place in the
 * row; by a Bridge whose deck has a row of that kind of its own (look.ts, DECK) the `band` the field's lots keep off:
 * the deck and half a cell of the deck's own row past it. Such a kind keeps off that band as the lots do (lay).
 */
interface Off { readonly kind: DecalKind; readonly k: number; readonly band: Deck | undefined }

/** The `Off` of a row of kinds, or none where the row has no kind of lots. A deck's own row is the game's (look.ts, DECK). */
function offOf(kinds: readonly DecalKind[], deck: Deck | undefined): Off | undefined {
  const k = kinds.findIndex((kind) => kind.lots === true);
  if (k < 0) return undefined;
  const row = deck !== undefined && ON_DECK[k] !== kinds[k] ? ON_DECK[k]! : undefined;
  const past = row !== undefined ? cellH(row) / 2 : 0;
  return { kind: kinds[k]!, k, band: row !== undefined ? { y0: deck!.y0 - past, y1: deck!.y1 + past } : undefined };
}

/**
 * True where a box (its middle and its two sides, in L) lies over the box of a piece of a lot of the field's kind of
 * lots, as that lot is settled BEFORE the player's word thins the field and BEFORE a pillar's foot takes it: its cell
 * tries for one, no neighbour takes its place and, by a Bridge, its box keeps off the deck's `band`. So a kind marked
 * `offLots` is only ever taken away: a lower word or a foot that takes the lot leaves the place bare and brings
 * nothing back (tests/world/floors/pillar-slabs.test.ts: by a foot only lots go, none is brought).
 */
function onLot(off: Off, x: number, y: number, wide: number, high: number): boolean {
  const kind = off.kind;
  const lotK = off.k;
  const band = off.band;
  const c = kind.cellL;
  const ch = cellH(kind);
  // A lot's middle lies in its own cell: the cells a lot's box could reach the box from.
  const x0 = Math.floor((x - (wide + LOT_WIDE) / 2) / c) - (kind.bond ? 1 : 0);
  const x1 = Math.floor((x + (wide + LOT_WIDE) / 2) / c);
  const y0 = Math.floor((y - (high + LOT_HIGH) / 2) / ch);
  const y1 = Math.floor((y + (high + LOT_HIGH) / 2) / ch);
  for (let iy = y0; iy <= y1; iy++) {
    for (let ix = x0; ix <= x1; ix++) {
      spotOf(kind, lotK, ix, iy, LOT);
      if (!LOT.on || LOT.lot < 0) continue;
      if (Math.abs(LOT.x - x) >= (LOT.wide + wide) / 2 || Math.abs(LOT.y - y) >= (LOT.high + high) / 2) continue;
      if (band !== undefined && LOT.y + LOT.high / 2 > band.y0 && LOT.y - LOT.high / 2 < band.y1) continue;
      if (kind.apartL !== undefined && taken(kind, lotK, ix, iy, LOT, LOT_NEXT)) continue;
      const mirrored = ((LOT.n >>> 16) & 1) !== 0;
      for (const part of LOTS[LOT.lot]!.parts) {
        const px = LOT.x + (mirrored ? -part.xL : part.xL);
        if (Math.abs(px - x) < (part.wL + wide) / 2 && Math.abs(LOT.y + part.yL - y) < (part.hL + high) / 2) return true;
      }
    }
  }
  return false;
}

/**
 * The lots that lie in a box, as the floor lays them there (a test's and a proof's reading of the lay; the game's
 * painter asks for the pictures alone): the same sum, with each lot that is laid written down beside its pictures.
 */
export function lotsIn(cx: number, cy: number, w: number, h: number, quality: string, deck?: Deck, feet?: readonly Foot[]): LaidLot[] {
  const seen: LaidLot[] = [];
  decals(cx, cy, w, h, keepShare(quality), [], deck, feet, seen);
  return seen;
}

/** One kind's decals that touch the box. With `deck`: `on` true, the cells whose middle lies on the deck alone; false, the decals whose box keeps off it. `seen`: where a kind of lots writes down each lot it lays. `ring`: a lord's locked ring, which a kind marked `offRing` keeps out of. */
function lay(kind: DecalKind, k: number, cx: number, cy: number, w: number, h: number, keep: number, out: FloorPart[], deck: Deck | undefined, on: boolean, feet?: readonly Foot[], seen?: LaidLot[], off?: Off, ring?: Ring): void {
  const c = kind.cellL;
  const ch = cellH(kind);
  let reach = 0;
  for (const f of [...kind.frames, ...(kind.under ?? [])]) reach = Math.max(reach, Math.hypot(SIZES[f]!.wL, SIZES[f]!.hL) / 2);
  if (kind.sizes !== undefined) reach *= Math.max(1, kind.sizes[1]);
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
      if (ring !== undefined && kind.offRing && inRing(ring, x, y, MINE.wide, MINE.high)) continue;
      if (kind.offLots && off !== undefined) {
        // By a Bridge it keeps off the deck's band as the field's lots do: the deck is paved in courses (look.ts, DECK), so it holds none.
        if (off.band !== undefined && y + MINE.high / 2 > off.band.y0 && y - MINE.high / 2 < off.band.y1) continue;
        if (onLot(off, x, y, MINE.wide, MINE.high)) continue;
      }
      if (kind.apartL !== undefined && taken(kind, k, ix, iy, MINE, NEXT)) continue;
      const size = SIZES[name]!;
      const mirrored = ((n >>> 16) & 1) !== 0;
      // A lot smaller than its whole group has what lies under it drawn smaller by as much: the diagonal of its box over its group's.
      const fit = MINE.lot < 0 ? 1 : Math.min(1, Math.hypot(MINE.wide, MINE.high) / Math.hypot(size.wL, size.hL));
      if (kind.under && share8(m, 24) < (kind.underShare ?? 1)) {
        // What lies under it, at its own place, turned any way: one more picture, dropped with it.
        const u = kind.under[(n >>> 20) % kind.under.length]!;
        const us = SIZES[u]!;
        out.push({ frame: frameName(u), x, y, sx: ((n >>> 17) & 1 ? -us.wL : us.wL) * fit, sy: us.hL * fit, rot: share8(n, 24) * 2 * Math.PI, alpha: kind.underAlpha ?? kind.alpha });
      }
      if (MINE.lot < 0) {
        out.push({ frame: frameName(name), x, y, sx: (mirrored ? -size.wL : size.wL) * MINE.scale, sy: size.hL * MINE.scale, rot, alpha: kind.alpha });
        continue;
      }
      // A lot: each of its pictures where it lies from the lot's middle; mirrored, on the other side of it.
      for (const part of LOTS[MINE.lot]!.parts) out.push({ frame: frameName(part.frame), x: x + (mirrored ? -part.xL : part.xL), y: y + part.yL, sx: mirrored ? -part.wL : part.wL, sy: part.hL, rot: 0, alpha: kind.alpha });
      if (seen) seen.push({ x, y, wide: MINE.wide, high: MINE.high, lot: MINE.lot, mirrored });
    }
  }
}

/** All of the floor for a box: the base tiles, then the decals a word of `graphics_quality` keeps (on a Bridge's `deck`, as its deck holds them; about a Courtyard's `feet`, as they let them lie; with a lord's locked `ring`, as it keeps them out). */
export function floor(cx: number, cy: number, w: number, h: number, quality: string, deck?: Deck, feet?: readonly Foot[], ring?: Ring): FloorPart[] {
  return decals(cx, cy, w, h, keepShare(quality), tiles(cx, cy, w, h), deck, feet, undefined, ring);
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
