// WHAT THE TESTS OF ROW O3352 OF work/OWED.md SHARE: THE SMALL STONES AND THE FLOWERS KEEP OFF THE PAVING.
// THE RULINGS (the lead): fb73 (2) of Dec 12, 2026, 6:11 AM MT, "THE SMALL STONES ON THE PAVING ... YES, your pick: a
// row of its own"; fb74 of 7:38 AM MT, (1) "flowers on a slab come off the paving lots by the rule of the stones,
// inside the cure of O3352 ... on grass they stay", (2) the deck: "YES, land it. The guard is TURNED, NOT DROPPED:
// reworded to the deck holds none, as you pick, and it also asks that the row of the deck tries small stones at all
// and that the rule takes each of them off, so that it cannot pass on an empty row", (3) "where it is now asked of
// the tries, a second clause holds what is laid".
// A helper of tests, no test itself: the boxes as the lay sums them, the kinds by the row's own names, and THE ROW AS
// ITS CELLS TRY IT: the game's row with no kind kept off the paving. It types no number of the game.
import { PART, decals, decalsBy, keepShare, type Deck, type FloorPart } from '../../../src/world/floors/layout';
import { DECALS, type DecalKind } from '../../../src/world/floors/look';

/** A frame's name without its part. */
export const short = (frame: string): string => frame.slice(PART.length + 1);
/** A picture of paving as the field lays it: a piece of a lot, a joint between two pieces of a lot (assets-src/floor-la1/pieces.py, A SHORT FACE; row O2869), or a whole group that is a lot by itself. */
export const FIELD_PAVING = /^paving_[a-z](_p\d+|_j\d+_\d+)?$/;
/** Any picture of paving: the field's, and a deck's own (look.ts, DECK: the quiet twins). */
export const PAVING = /^paving_/;
/** The kinds the lead ruled off the paving, by the row's own names (look.ts, DECALS). */
export const OFF_KINDS: readonly string[] = ['stones', 'flowers'];

export interface Box { readonly x: number; readonly y: number; readonly wide: number; readonly high: number }
/** A picture's box as laid, in L: its two sides turned by its lean (the lay's own sum for a decal's box, layout.ts, spotOf). */
export const box = (p: FloorPart): Box => {
  const w = Math.abs(p.sx), h = Math.abs(p.sy), cos = Math.abs(Math.cos(p.rot)), sin = Math.abs(Math.sin(p.rot));
  return { x: p.x, y: p.y, wide: w * cos + h * sin, high: w * sin + h * cos };
};
/** Box over box, as the lay holds a decal against a pillar's foot: a picture's clear corners count as the picture. */
export const over = (a: Box, b: Box): boolean => Math.abs(a.x - b.x) < (a.wide + b.wide) / 2 && Math.abs(a.y - b.y) < (a.high + b.high) / 2;
/** True where a box lies wholly inside the box about (cx, cy), w by h. */
export const inside = (b: Box, cx: number, cy: number, w: number, h: number): boolean => Math.abs(b.x - cx) + b.wide / 2 <= w / 2 && Math.abs(b.y - cy) + b.high / 2 <= h / 2;
/** How a failure names a decal. */
export const named = (p: FloorPart): string => `${short(p.frame)} at ${p.x.toFixed(2)}, ${p.y.toFixed(2)} L`;
/** A decal's place, to tell one of a lay from another of a row. */
export const key = (p: FloorPart): string => `${p.frame} ${p.x} ${p.y}`;

/** The decals of a lay that are of the kind `name` of the row. */
export function ofKind(parts: readonly FloorPart[], name: string): FloorPart[] {
  const kind = DECALS.find((k) => k.name === name);
  if (kind === undefined) throw new Error(`The row has no kind named ${name}`);
  const frames = new Set(kind.frames);
  return parts.filter((p) => frames.has(short(p.frame)));
}

/**
 * A kind's decals of a lay read against the paving of the same lay (stones-off-paving.test.ts and
 * flowers-off-paving.test.ts, the Open Field and the Walled Courtyard; row O3987 of work/OWED.md: each of the two
 * typed this reading for itself, the stones' with a copy of FIELD_PAVING).
 */
export interface OverPaving {
  /** How many decals of the kind the lay holds. */
  readonly mine: number;
  /** How many pictures of paving of the lay they were held against. */
  readonly paving: number;
  /** The kind's decals whose box lies over the box of one of those, as a failure names them. */
  readonly over: readonly string[];
}
/** The decals `mine` of the lay `parts` held, box to box, against the pictures of the lay that `paving` tells by their short names. */
export function overPaving(parts: readonly FloorPart[], mine: readonly FloorPart[], paving: RegExp = FIELD_PAVING): OverPaving {
  const pieces = parts.filter((p) => paving.test(short(p.frame))).map(box);
  return { mine: mine.length, paving: pieces.length, over: mine.filter((m) => { const b = box(m); return pieces.some((q) => over(b, q)); }).map(named) };
}
/** What the cases of the field and of the Courtyard ask of such a reading, as the faults found: none is the pass. `first` is how many of the decals over the paving a failure names. */
export function overPavingFaults(got: OverPaving, first: number): string[] {
  const faults: string[] = [];
  if (!(got.mine > 0)) faults.push('the lay holds no decal of the kind at all');
  if (!(got.paving > 0)) faults.push('the reading found no picture of paving to hold the kind against');
  if (got.over.length > 0) faults.push(`${got.over.length} of ${got.mine} lie over the paving; the first: ${got.over.slice(0, first).join('; ')}`);
  return faults;
}

/**
 * THE ROW AS ITS CELLS TRY IT: the game's row with no kind kept off the paving (look.ts, `offLots`, the word of the
 * cure; before the cure the row has no such word and this is the row itself). Every other word of every kind is
 * today's, so a kind keeps its own cells and what the game lays of it is held against this, decal for decal.
 */
export const TRIED_ROW: readonly DecalKind[] = DECALS.map((kind) => {
  const { offLots: _offLots, ...on } = kind as DecalKind & { readonly offLots?: boolean };
  return on;
});

/** One stretch of a Bridge's deck read for one kind: what its cells try between the two walls, what lies there, and the deck's paving. */
export interface DeckReading {
  /** The kind's decals the row tries between the walls, each with its box wholly inside the stretch. */
  readonly tried: readonly FloorPart[];
  /** Of those, the ones whose box lies over no picture of paving of the lay: in a gap of the deck's courses. */
  readonly triedClear: readonly FloorPart[];
  /** The kind's decals the game lays between the walls, each with its box wholly inside the stretch. */
  readonly laid: readonly FloorPart[];
  /** Of those, the ones whose box lies over a picture of paving. */
  readonly laidOver: readonly FloorPart[];
  /** The pictures of paving the game lays in the stretch. */
  readonly paving: number;
}

/** A stretch of a Bridge (its middle `cx` along the way and its length, in L; `half` the deck's half width) read for the kind `name`, at the player's highest word. */
export function onDeck(name: string, cx: number, long: number, half: number): DeckReading {
  const deck: Deck = { y0: -half, y1: half };
  const keep = keepShare('high');
  const lay = decals(cx, 0, long, 2 * half, keep, [], deck);
  const paving = lay.filter((p) => PAVING.test(short(p.frame))).map(box);
  const mine = (parts: readonly FloorPart[]): FloorPart[] => ofKind(parts, name).filter((p) => p.y >= deck.y0 && p.y <= deck.y1 && inside(box(p), cx, 0, long, 2 * half));
  const tried = mine(decalsBy(TRIED_ROW, cx, 0, long, 2 * half, keep));
  const laid = mine(lay);
  const clear = (p: FloorPart): boolean => { const b = box(p); return !paving.some((q) => over(b, q)); };
  return { tried, triedClear: tried.filter(clear), laid, laidOver: laid.filter((p) => !clear(p)), paving: paving.length };
}
