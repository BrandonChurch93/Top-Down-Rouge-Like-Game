// TWO WAYS TO BREAK THE PAVING GROUPS' REPEAT, FOR A SHEET ALONE (the lead's order of Dec 6, 2026, 8:30 AM MT: "the
// paving groups' repeat (the thing that does read as a repeat): a sheet of two ways to break it at the whole field
// and at the closer start, nothing built before my word"). No file of the game reads this one: the Courtyard's dev
// page lays these in the paving's place for one drawing (courtyard.ts, pngPaving). It is a plain sum, as the game's
// lay is (src/world/floors/layout.ts): no state, no clock, no random number; a cell gives the same pictures always.
//   'today'   the game's own paving, by a copy of the game's sum kept here (the game exports its whole lay, not one
//             kind's): tests/world/floors/paving-ways.test.ts holds the copy to the game's lay picture for picture,
//             and the still's script holds the page's still of it to the game's own to the byte.
//   'yards'   WAY A, BY THE LAY ALONE (no frame more): the same six groups gathered into paved yards of an uneven
//             outline, laid close in bonded rows as the Bridge's deck lays them (look.ts, DECK), open meadow between
//             them and a few lone groups in it. A yard's outline is new each time, so the eye no longer counts
//             the six outlines.
//   'pieces'  WAY B, BY PIECES: today's lay, group for group at today's places, but each group cut along its joints
//             into three or four pieces (assets-src/floor-la1/offer_pieces.py) and laid as SOME of its pieces, which
//             ones by its cell's number: six outlines become many.
//   'joined'  every group as ALL of its pieces: not a way, the measure that the pieces lie where the group lies.
// The PICKS stand in YARDS and PIECES below and nowhere else; none is a number of the game.
import { mix32 } from '../../../../src/core/rng';
import meta from '../../../../src/world/floors/frames.json';
import { PART } from '../../../../src/world/floors/layout';
import type { FloorPart, Foot } from '../../../../src/world/floors/layout';
import { DECALS } from '../../../../src/world/floors/look';
import type { DecalKind } from '../../../../src/world/floors/look';

export const WAYS = ['today', 'yards', 'pieces', 'joined'] as const;
export type Way = (typeof WAYS)[number];

/** One picture as the page lays it: a floor's part with the anchor it is laid by, as shares of its frame. */
export interface Laid extends FloorPart { readonly ax: number; readonly ay: number }
/** One piece of a group as offer_pieces.py cut it: its frame, its size as drawn in L, its anchor as shares of its frame. */
export interface Piece { readonly frame: string; readonly wL: number; readonly hL: number; readonly ax: number; readonly ay: number }
/** The pieces of each group, by the group's frame name. */
export type Pieces = Readonly<Record<string, readonly Piece[]>>;

/**
 * WAY A's look. `cellL`: the side of the square in which one yard at most lies (three of the paving's cells: the
 * side of the squares in which today's paving lies thick or thin; a first try at four of them left the iPad's whole
 * field with one yard and a half and the rest bare).
 * `share`: the squares that hold a yard. `rMinL`, `rMaxL`: a yard's mean reach from its middle. `rag2`, `rag3`: how far
 * its outline swings in and out, twice and three times round. `flatMin`, `flatMore`: how much wider than high it is.
 * `colL`, `rowL`: the cell of a group inside a yard (rows bonded, as the deck's). `fill`: the share of those cells
 * that hold a group. `jitterL`: how far a group lies off its cell's middle. `underShare`: the groups with worn earth
 * under them. `loneShare`: of today's groups outside the yards, the share that stays. `clearL`: how far from a yard's
 * outline a lone group keeps.
 */
export const YARDS = { cellL: 8.4, share: 0.85, rMinL: 1.7, rMaxL: 3.3, rag2: 0.3, rag3: 0.18, flatMin: 1, flatMore: 0.5, colL: 1.75, rowL: 0.62, fill: 0.9, jitterL: 0.2, underShare: 0.6, loneShare: 0.4, clearL: 1.2 } as const;
/** WAY B's look. `whole`: the share of the groups that lie whole, as today; every other lies as some of its pieces, never all. */
export const PIECES = { whole: 0.25 } as const;

const SIZES = meta.frames as Readonly<Record<string, { readonly wL: number; readonly hL: number }>>;
const frameName = (name: string): string => `${PART}/${name}`;
/** The paving of the field: the kind and its number in the game's list (its cells' salt). */
const K = DECALS.findIndex((kind) => kind.name === 'paving');
const PAVING: DecalKind = DECALS[K]!;
const PAVING_FRAME = `${PART}/paving_`;

// ---- the game's own sums, copied (src/world/floors/layout.ts: cellHash, share8, spotOf, byFoot, lay) ----
function cellHash(ix: number, iy: number, salt: number): number {
  return mix32(mix32(ix + Math.imul(salt, 0x9e3779b1)) ^ Math.imul(mix32(iy ^ Math.imul(salt, 0x85ebca6b)), 31));
}
const share8 = (n: number, bit: number): number => ((n >>> bit) & 0xff) / 256;
interface Spot { on: boolean; n: number; m: number; name: string; x: number; y: number; rot: number; wide: number; high: number }
const spot = (): Spot => ({ on: false, n: 0, m: 0, name: '', x: 0, y: 0, rot: 0, wide: 0, high: 0 });
const MINE = spot();
const NEXT = spot();
const cellH = (kind: DecalKind): number => kind.cellHL ?? kind.cellL;
const bondOf = (kind: DecalKind, iy: number): number => (kind.bond && (iy & 1) !== 0 ? kind.cellL / 2 : 0);
function spotOf(kind: DecalKind, k: number, ix: number, iy: number, s: Spot): void {
  const c = kind.cellL;
  const ch = cellH(kind);
  const n = cellHash(ix, iy, k + 1);
  let share = kind.tries ?? kind.share;
  if (kind.stretchL !== undefined) {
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
  s.rot = kind.turns === 'none' ? 0 : kind.turns === 'quarter' ? (((n >>> 12) & 3) * Math.PI) / 2 : share8(n, 12) * 2 * Math.PI;
  const cos = Math.abs(Math.cos(s.rot));
  const sin = Math.abs(Math.sin(s.rot));
  s.wide = size.wL * cos + size.hL * sin;
  s.high = size.wL * sin + size.hL * cos;
  const fx = kind.roam ? c : Math.max(0, c - s.wide);
  const fy = kind.roam ? ch : Math.max(0, ch - s.high);
  s.x = bondOf(kind, iy) + ix * c + (c - fx) / 2 + fx * share8(m, 8);
  s.y = iy * ch + (ch - fy) / 2 + fy * share8(m, 16);
}
function byFoot(feet: readonly Foot[], x: number, y: number, wide: number, high: number): boolean {
  for (const f of feet) {
    const dx = Math.max(Math.abs(f.x - x) - wide / 2, 0);
    const dy = Math.max(Math.abs(f.y - y) - high / 2, 0);
    if (Math.hypot(dx, dy) < f.r) return true;
  }
  return false;
}
/** How one laid group is put into the list: today's way puts the worn earth under it, then the group. */
type Put = (s: Readonly<Spot>, ix: number, iy: number, out: Laid[]) => void;
/** The game's lay of one kind on the field (no deck), with what is put for each group handed in. */
function lay(kind: DecalKind, k: number, cx: number, cy: number, w: number, h: number, keep: number, out: Laid[], feet: readonly Foot[] | undefined, put: Put): void {
  const c = kind.cellL;
  const ch = cellH(kind);
  let reach = 0;
  for (const f of [...kind.frames, ...(kind.under ?? [])]) reach = Math.max(reach, Math.hypot(SIZES[f]!.wL, SIZES[f]!.hL) / 2);
  const x0 = Math.floor((cx - w / 2 - reach) / c) - (kind.bond ? 1 : 0);
  const x1 = Math.floor((cx + w / 2 + reach) / c);
  const y0 = Math.floor((cy - h / 2 - reach) / ch);
  const y1 = Math.floor((cy + h / 2 + reach) / ch);
  for (let iy = y0; iy <= y1; iy++) {
    for (let ix = x0; ix <= x1; ix++) {
      spotOf(kind, k, ix, iy, MINE);
      if (!MINE.on) continue;
      const { n, m, x, y } = MINE;
      if (share8(m, 0) >= keep) continue;
      if (x + reach < cx - w / 2 || x - reach > cx + w / 2 || y + reach < cy - h / 2 || y - reach > cy + h / 2) continue;
      if (feet !== undefined && kind.offFeet && byFoot(feet, x, y, MINE.wide, MINE.high)) continue;
      if (kind.apartL !== undefined) {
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
      put(MINE, ix, iy, out);
    }
  }
}
/** The worn earth under a group, where its cell's number gives it one: the game's own sum. */
function under(kind: DecalKind, n: number, m: number, x: number, y: number, share: number, out: Laid[]): void {
  if (!kind.under || share8(m, 24) >= share) return;
  const u = kind.under[(n >>> 20) % kind.under.length]!;
  const us = SIZES[u]!;
  out.push({ frame: frameName(u), x, y, sx: (n >>> 17) & 1 ? -us.wL : us.wL, sy: us.hL, rot: share8(n, 24) * 2 * Math.PI, alpha: kind.underAlpha ?? kind.alpha, ax: 0.5, ay: 0.5 });
}
/** A group whole, as the game lays it. */
function group(kind: DecalKind, name: string, n: number, x: number, y: number, rot: number, out: Laid[]): void {
  const size = SIZES[name]!;
  out.push({ frame: frameName(name), x, y, sx: (n >>> 16) & 1 ? -size.wL : size.wL, sy: size.hL, rot, alpha: kind.alpha, ax: 0.5, ay: 0.5 });
}
const putToday: Put = (s, _ix, _iy, out) => {
  under(PAVING, s.n, s.m, s.x, s.y, PAVING.underShare ?? 1, out);
  group(PAVING, s.name, s.n, s.x, s.y, s.rot, out);
};

// ---- WAY A: yards ----
const TURN = 2 * Math.PI;
/**
 * How far (x, y) lies outside the nearest yard's outline, in L along the line to that yard's middle; under 0 inside one.
 * A yard's square holds its middle well inside it, so the squares about the point's own are all that can reach it.
 */
export function offYard(x: number, y: number): number {
  const c = YARDS.cellL;
  const jx = Math.floor(x / c);
  const jy = Math.floor(y / c);
  let best = Infinity;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const n = cellHash(jx + dx, jy + dy, K + 401);
      if (share8(n, 0) >= YARDS.share) continue;
      const m = cellHash(jx + dx, jy + dy, K + 402);
      const yx = (jx + dx + 0.25 + 0.5 * share8(n, 8)) * c;
      const yy = (jy + dy + 0.25 + 0.5 * share8(n, 16)) * c;
      const r = YARDS.rMinL + (YARDS.rMaxL - YARDS.rMinL) * share8(n, 24);
      // wider than high, as a paved place seen from above at the game's slant lies
      const ex = x - yx;
      const ey = (y - yy) * (YARDS.flatMin + YARDS.flatMore * share8(m, 16));
      const at = Math.atan2(ey, ex);
      const edge = r * (1 + YARDS.rag2 * Math.sin(2 * at + TURN * share8(m, 0)) + YARDS.rag3 * Math.sin(3 * at + TURN * share8(m, 8)));
      best = Math.min(best, Math.hypot(ex, ey) - edge);
    }
  }
  return best;
}
function yards(cx: number, cy: number, w: number, h: number, keep: number, out: Laid[], feet: readonly Foot[] | undefined): void {
  const kind = PAVING;
  let reach = 0;
  for (const f of [...kind.frames, ...(kind.under ?? [])]) reach = Math.max(reach, Math.hypot(SIZES[f]!.wL, SIZES[f]!.hL) / 2);
  reach += YARDS.jitterL;
  const c = YARDS.colL;
  const ch = YARDS.rowL;
  const x0 = Math.floor((cx - w / 2 - reach) / c) - 1;
  const x1 = Math.floor((cx + w / 2 + reach) / c);
  const y0 = Math.floor((cy - h / 2 - reach) / ch);
  const y1 = Math.floor((cy + h / 2 + reach) / ch);
  // The lone groups first (they lie in the open, under no yard), then the yards row by row from the far side to
  // the near one, so that a nearer group's slabs lie over a farther one's, as on the deck.
  lay(kind, K, cx, cy, w, h, keep, out, feet, (s, ix, iy, to) => {
    if (share8(cellHash(ix, iy, K + 501), 0) >= YARDS.loneShare) return;
    if (offYard(s.x, s.y) < YARDS.clearL + Math.hypot(s.wide, s.high) / 2) return;
    putToday(s, ix, iy, to);
  });
  // A yard's worn earth lies under ALL of its slabs: the earth of every group first, then the groups (laid group by
  // group, the earth of a nearer group would lie over the slabs of a farther one).
  const slabs: Laid[] = [];
  for (let iy = y0; iy <= y1; iy++) {
    const bond = (iy & 1) !== 0 ? c / 2 : 0;
    for (let ix = x0; ix <= x1; ix++) {
      if (offYard(bond + (ix + 0.5) * c, (iy + 0.5) * ch) >= 0) continue;
      const n = cellHash(ix, iy, K + 601);
      if (share8(n, 0) >= YARDS.fill) continue;
      const m = cellHash(ix, iy, K + 701);
      if (share8(m, 0) >= keep) continue;
      const name = kind.frames[(n >>> 8) % kind.frames.length]!;
      const size = SIZES[name]!;
      const x = bond + (ix + 0.5) * c + (share8(m, 8) * 2 - 1) * YARDS.jitterL;
      const y = (iy + 0.5) * ch + (share8(m, 16) * 2 - 1) * YARDS.jitterL * 0.5;
      if (x + reach < cx - w / 2 || x - reach > cx + w / 2 || y + reach < cy - h / 2 || y - reach > cy + h / 2) continue;
      if (feet !== undefined && kind.offFeet && byFoot(feet, x, y, size.wL, size.hL)) continue;
      under(kind, n, m, x, y, YARDS.underShare, out);
      group(kind, name, n, x, y, 0, slabs);
    }
  }
  out.push(...slabs);
}

// ---- WAY B: pieces ----
function putPieces(pieces: Pieces, all: boolean): Put {
  return (s, ix, iy, out) => {
    under(PAVING, s.n, s.m, s.x, s.y, PAVING.underShare ?? 1, out);
    const list = pieces[s.name];
    if (!list || list.length < 2) throw new Error(`paving ways: the offer holds no pieces of ${s.name}`);
    const pick = cellHash(ix, iy, K + 301);
    if (!all && share8(pick, 0) < PIECES.whole) { group(PAVING, s.name, s.n, s.x, s.y, s.rot, out); return; }
    // which pieces lie: a bit a piece; never none and, but for the measure, never all
    const full = (1 << list.length) - 1;
    const mask = all ? full : 1 + ((pick >>> 8) % (full - 1));
    const mirror = ((s.n >>> 16) & 1) !== 0;
    for (let j = 0; j < list.length; j++) {
      if (((mask >>> j) & 1) === 0) continue;
      const p = list[j]!;
      out.push({ frame: frameName(p.frame), x: s.x, y: s.y, sx: mirror ? -p.wL : p.wL, sy: p.hL, rot: s.rot, alpha: PAVING.alpha, ax: p.ax, ay: p.ay });
    }
  };
}

/** The paving of the box of centre (cx, cy), width w and height h, in L, by one of the ways; `keep` and `feet` as the game's lay takes them. */
export function pavingOf(way: Way, cx: number, cy: number, w: number, h: number, keep: number, feet: readonly Foot[] | undefined, pieces?: Pieces): Laid[] {
  const out: Laid[] = [];
  if (way === 'today') lay(PAVING, K, cx, cy, w, h, keep, out, feet, putToday);
  else if (way === 'yards') yards(cx, cy, w, h, keep, out, feet);
  else {
    if (!pieces) throw new Error(`paving ways: the way "${way}" needs the pieces of an offer (courtyard-still.mjs, --offer)`);
    lay(PAVING, K, cx, cy, w, h, keep, out, feet, putPieces(pieces, way === 'joined'));
  }
  return out;
}

/**
 * The floor's pictures with the paving of a way in the paving's place. `calls`: the pictures as the game's painter
 * laid them, in its order (the base, the wear, the paving with the worn earth under its groups, then what lies over
 * it). A picture of the game's paving is a frame of the paving's, or the wear's frame that lies just before one at
 * the same place (the earth under it; the wear's own patches all lie before the first of the paving). `trial` is
 * laid where the first of them lay; with no paving in the box, before the first picture that is neither base nor wear.
 */
export function relaid<T extends { readonly frame: string; readonly x: number; readonly y: number }, U>(calls: readonly T[], trial: readonly U[]): (T | U)[] {
  const paving = (c: T | undefined): boolean => c !== undefined && c.frame.startsWith(PAVING_FRAME);
  const below = (c: T): boolean => c.frame === frameName('base') || c.frame.startsWith(`${PART}/wear_`);
  const out: (T | U)[] = [];
  let laid = false;
  for (let i = 0; i < calls.length; i++) {
    const c = calls[i]!;
    const next = calls[i + 1];
    const mine = paving(c) || (paving(next) && below(c) && next!.x === c.x && next!.y === c.y);
    if (!laid && (mine || !below(c))) { out.push(...trial); laid = true; }
    if (!mine) out.push(c);
  }
  if (!laid) out.push(...trial);
  return out;
}
