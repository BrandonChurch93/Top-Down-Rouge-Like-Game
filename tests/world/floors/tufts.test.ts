// THE TUFTS NOT ALL ALIKE, IN THE GAME (blind reading 3, reader 8: the same small flower tuft and one group of pebbles
// marked as repeats; the lead's ruling of Dec 7, 2026, 1:35 AM MT: "the cure that costs no byte first (size by the
// number of the cell, a small lean, the violet named as often as the yellow), on ONE sheet before it is cut in"; the
// lead, Dec 7, 2026, 2:33 AM MT, on that sheet: "Q1 YES, the least size about 0.8 of the painted size (the violet no
// longer a speck) ... THE NO-BYTE OFFER with the least size 0.8: cut it in, red first where tests/world/floors holds
// the lay").
// This file holds two things. THE GAME'S ROW IS THE RULED ONE: the small stones and the flowers, and no other kind,
// name a size and a lean, the least size no smaller than the ruled one, none larger than painted, the violet named as
// often as the yellow, and no picture the pack did not hold before. THE CUT MOVED THE TUFTS ALONE: beside the row AS
// IT WAS (./tufts-were.ts, built from the game's row: the sizes and the lean left out, the flowers' pictures as they were named),
// the same cells hold a tuft, nothing but the tufts moves, each tuft keeps its picture's own shape, and none leans
// further than the row says.
// It is not about the view and lays no bed: boxes of the field in L alone. It types no number of the game: the
// row's values are read from look.ts; its own bounds are named below.
import { describe, expect, it } from 'vitest';
import meta from '../../../src/world/floors/frames.json';
import { PART, decals, decalsBy, keepShare, type FloorPart } from '../../../src/world/floors/layout';
import { DECALS, KEEP, type DecalKind } from '../../../src/world/floors/look';
import { SUMS_MS } from './limits';
import { DECALS_WERE as WERE, TUFT_KINDS } from './tufts-were';

const SIZES = meta.frames as Readonly<Record<string, { readonly wL: number; readonly hL: number }>>;
const short = (frame: string): string => frame.slice(PART.length + 1);
const TUFT = /^(stones|flowers)_[a-z]+$/;
const isTuft = (p: FloorPart): boolean => TUFT.test(short(p.frame));
// The test's own, none a number of the game: the boxes of the field read (a middle and two sides, in L), the least
// number of tufts a box of the large kind must hold for a share to mean anything, how near the half the violet's
// share must lie, how much of the row's span of sizes and of leans the tufts must fill, and the rounding of a sum.
const BOXES: readonly (readonly [number, number, number, number])[] = [[5.4, 71.3, 400, 300], [-812.5, 44.25, 400, 300], [1203.75, -967.5, 400, 300], [0, 0, 26, 19]];
const LARGE = 400;
const MANY = 1000;
const NEAR_HALF = 0.05;
const SPAN_FILLED = 0.9;
const EPS = 1e-9;
const RIM = 8;        // tufts that may reach the box at its rim in one lay and not in the other
// The lead's ruling of Dec 7, 2026, 2:33 AM MT ("the least size about 0.8 of the painted size"): no row's least size
// lies under this, nor further over it than ABOUT.
const LEAST_RULED = 0.8;
const ABOUT = 0.05;
// THE ROW AS IT WAS until the cut: ./tufts-were.ts (the tufts as painted and upright, the yellow named twice of three).

describe('the tufts not all alike: the game\'s row (look.ts, DECALS)', () => {
  const rows = DECALS.filter((k) => k.sizes !== undefined || k.lean !== undefined);

  it('the small stones and the flowers, and no other kind, name a size and a lean; the least size is the ruled one; no picture is new', () => {
    expect(rows.map((k) => k.name).sort()).toEqual([...TUFT_KINDS].sort());
    DECALS.forEach((kind, k) => {
      const was = WERE[k]!;
      if (!rows.includes(kind)) { expect(kind).toBe(was); return; }
      // the same cells, the same share of them, the same picture names: the row costs no byte
      expect([kind.name, kind.cellL, kind.share, kind.turns, kind.alpha]).toEqual([was.name, was.cellL, was.share, was.turns, was.alpha]);
      expect([...new Set(kind.frames)].sort()).toEqual([...new Set(was.frames)].sort());
      // the least size as ruled, never larger than painted, and a lean that is small beside a quarter turn
      expect(kind.sizes![0]).toBeGreaterThanOrEqual(LEAST_RULED);
      expect(kind.sizes![0]).toBeLessThanOrEqual(LEAST_RULED + ABOUT);
      expect(kind.sizes![0]).toBeLessThan(kind.sizes![1]);
      expect(kind.sizes![1]).toBeLessThanOrEqual(1);
      expect(kind.lean!).toBeGreaterThan(0);
      expect(kind.lean!).toBeLessThan(Math.PI / 8);
    });
    // the violet named as often as the yellow
    const flowers = DECALS.find((k) => k.name === 'flowers')!.frames;
    expect(flowers.filter((f) => f === 'flowers_violet')).toHaveLength(flowers.filter((f) => f === 'flowers_yellow').length);
  });

  it('the lay that takes a row by name gives, for the game\'s own row, the game\'s lay part for part, at every word of quality', { timeout: SUMS_MS }, () => {
    for (const word of Object.keys(KEEP)) {
      for (const [cx, cy, w, h] of BOXES) expect(decalsBy(DECALS, cx, cy, w, h, keepShare(word)), `${word} ${cx} ${cy}`).toEqual(decals(cx, cy, w, h, keepShare(word)));
    }
  });
});

describe('the tufts not all alike: the cut moved the tufts alone (the game\'s lay beside the row as it was)', () => {
  const rows = DECALS.filter((k) => k.sizes !== undefined || k.lean !== undefined);
  const kindOf = (p: FloorPart): DecalKind => DECALS.find((k) => k.name === short(p.frame).split('_')[0])!;

  it('lays a tuft in the very cells it lay in before the cut, moves nothing else, and gives each a size and a lean of its own within the row\'s words', { timeout: SUMS_MS }, () => {
    for (const word of Object.keys(KEEP)) {
      for (const [cx, cy, w, h] of BOXES) {
        const at = `${word} ${cx} ${cy}`;
        const today = decalsBy(WERE, cx, cy, w, h, keepShare(word));      // as it was
        const offer = decals(cx, cy, w, h, keepShare(word));             // the game's lay
        expect(offer.filter((p) => !isTuft(p)), at).toEqual(today.filter((p) => !isTuft(p)));
        // a tuft lies a little elsewhere in its cell by its size, so at the box's very rim one may reach the box and
        // its fellow not: the cells that lie wholly inside the box, a cell in from its rim, are read
        const inside = (p: FloorPart): boolean => {
          const c = kindOf(p).cellL;
          const ix = Math.floor(p.x / c), iy = Math.floor(p.y / c);
          return (ix - 1) * c >= cx - w / 2 && (ix + 2) * c <= cx + w / 2 && (iy - 1) * c >= cy - h / 2 && (iy + 2) * c <= cy + h / 2;
        };
        const was = today.filter((p) => isTuft(p) && inside(p)), now = offer.filter((p) => isTuft(p) && inside(p));
        expect(now, at).toHaveLength(was.length);
        expect(Math.abs(offer.filter(isTuft).length - today.filter(isTuft).length), at).toBeLessThanOrEqual(RIM);
        if (w < LARGE) continue;
        expect(now.length, at).toBeGreaterThanOrEqual(MANY);
        const shares: Record<string, number[]> = { stones: [], flowers: [] };
        const leans: Record<string, number[]> = { stones: [], flowers: [] };
        let violetWas = 0, violetNow = 0, flowersNow = 0, mirrored = 0;
        now.forEach((p, i) => {
          const q = was[i]!;
          const kind = kindOf(p);
          // the same cell of its kind, the same way round, the same alpha
          expect([short(p.frame).split('_')[0], Math.floor(p.x / kind.cellL), Math.floor(p.y / kind.cellL), Math.sign(p.sx), p.alpha], `${at} tuft ${i}`).toEqual([short(q.frame).split('_')[0], Math.floor(q.x / kind.cellL), Math.floor(q.y / kind.cellL), Math.sign(q.sx), q.alpha]);
          // the picture's own shape, at one share of its painted sides both ways
          const size = SIZES[short(p.frame)]!;
          const share = Math.abs(p.sx) / size.wL;
          expect(Math.abs(p.sy / size.hL - share), `${at} tuft ${i}`).toBeLessThan(EPS);
          expect(share, `${at} tuft ${i}`).toBeGreaterThanOrEqual(kind.sizes![0] - EPS);
          expect(share, `${at} tuft ${i}`).toBeLessThanOrEqual(kind.sizes![1] + EPS);
          expect(Math.abs(p.rot), `${at} tuft ${i}`).toBeLessThanOrEqual(kind.lean! + EPS);
          // as it was the tuft stood upright and as painted
          expect([q.rot, Math.abs(q.sx), q.sy], `${at} tuft ${i}`).toEqual([0, SIZES[short(q.frame)]!.wL, SIZES[short(q.frame)]!.hL]);
          shares[kind.name]!.push(share);
          leans[kind.name]!.push(p.rot);
          if (p.sx < 0) mirrored++;
          if (kind.name === 'flowers') { flowersNow++; if (short(p.frame) === 'flowers_violet') violetNow++; if (short(q.frame) === 'flowers_violet') violetWas++; }
        });
        for (const kind of rows) {
          const s = shares[kind.name]!, l = leans[kind.name]!;
          const span = kind.sizes![1] - kind.sizes![0];
          // the sizes fill the row's span and the leans go both ways: no two words of the offer are one word
          expect(Math.max(...s) - Math.min(...s), `${at} ${kind.name}`).toBeGreaterThan(SPAN_FILLED * span);
          expect(Math.max(...l), `${at} ${kind.name}`).toBeGreaterThan(SPAN_FILLED * kind.lean!);
          expect(Math.min(...l), `${at} ${kind.name}`).toBeLessThan(-SPAN_FILLED * kind.lean!);
        }
        // the violet about as often as the yellow, where the row as it was named it less often; about half are mirrored still
        expect(Math.abs(violetNow / flowersNow - 0.5), at).toBeLessThan(NEAR_HALF);
        expect(violetWas / flowersNow, at).toBeLessThan(0.5 - NEAR_HALF);
        expect(Math.abs(mirrored / now.length - 0.5), at).toBeLessThan(NEAR_HALF);
      }
    }
  });

  it('gives a tuft a size and a lean that follow neither its picture nor its mirror', { timeout: SUMS_MS }, () => {
    const [cx, cy, w, h] = BOXES[0]!;
    const now = decals(cx, cy, w, h, keepShare('high')).filter(isTuft);
    const groups = new Map<string, number[]>();
    for (const p of now) {
      const key = `${short(p.frame)} ${Math.sign(p.sx)}`;
      groups.set(key, [...(groups.get(key) ?? []), Math.abs(p.sx) / SIZES[short(p.frame)]!.wL]);
    }
    // every picture, each way round, comes at sizes across the row's span
    for (const [key, s] of groups) {
      const kind = DECALS.find((k) => k.name === key.split('_')[0])!;
      expect(Math.max(...s) - Math.min(...s), key).toBeGreaterThan(SPAN_FILLED * (kind.sizes![1] - kind.sizes![0]));
    }
    expect(groups.size).toBe(2 * new Set(now.map((p) => p.frame)).size);
  });
});
