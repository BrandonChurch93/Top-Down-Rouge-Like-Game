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
// SINCE THE CURE OF ROW O3352 (the lead's rulings of Dec 12, 2026, 6:11 AM MT: the small stones keep off the paving,
// "the stones only taken away", and 7:38 AM MT: "flowers on a slab come off the paving lots by the rule of the
// stones"; look.ts, `offLots`) the game lays fewer tufts than the rows as they were. The two clauses that hold a row
// as it was tuft for tuft are held against the game's row WITHOUT that word (ON_LOTS), and a clause of its own holds
// that the word takes tufts of those kinds away and does nothing else.
// It is not about the view and lays no bed: boxes of the field in L alone. The ACTUAL values of the row are read
// from look.ts; its own bounds are named below. ONE fixture is frozen in it (KEPT below, row O4482): the picture
// answers of the stones' and of the flowers' row as they stood BEFORE the cut, typed here and NOT derived from
// look.ts when the test runs. They are picks of the look (the head of look.ts, its l.1 to l.13); no setting of
// the plan is copied.
import { describe, expect, it } from 'vitest';
import meta from '../../../src/world/floors/frames.json';
import { PART, decals, decalsBy, keepShare, type FloorPart } from '../../../src/world/floors/layout';
import { DECALS, KEEP, type DecalKind } from '../../../src/world/floors/look';
import { SUMS_MS } from './limits';
import { DECALS_ON_LOTS as ON_LOTS, DECALS_SIX as SIX, DECALS_WERE as WERE, RULED_IN, RULED_IN_TAKE, TUFT_KINDS } from './tufts-were';

const SIZES = meta.frames as Readonly<Record<string, { readonly wL: number; readonly hL: number; readonly original: string }>>;
const short = (frame: string): string => frame.slice(PART.length + 1);
const TUFT = /^(stones|flowers)_[a-z_]+$/;
// A flower's colour, by its picture's name (flowers_violet and flowers_violet_b are both the violet).
const colour = (name: string): string => name.split('_')[1]!;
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
// tufts that may reach the box at its rim in one lay and not in the other (8 until the two pictures more: the new
// scatter of stones is the widest tuft, so a row's reach past the box is longer and more of them touch the rim)
const RIM = 16;
// The lead's ruling of Dec 7, 2026, 2:33 AM MT ("the least size about 0.8 of the painted size"): no row's least size
// lies under this, nor further over it than ABOUT.
const LEAST_RULED = 0.8;
const ABOUT = 0.05;
// THE ROW AS IT WAS until the cut: ./tufts-were.ts (the tufts as painted and upright, the yellow named twice of three).
// TWO PICTURES MORE (the lead's ruling of Dec 7, 2026, 5:44 AM MT on the sheet of more pictures of tufts: "the two
// violet tufts (4) and the six cobbles (6) are cut in, the yellow crescent stays out"): ./tufts-were.ts names the two
// and the row between the two cuts (SIX). The test's own for it: how far from an even share of its row a picture of
// the small stones may lie, and how far from the half of the violet cells the new violet may.
const NEAR_EVEN = 0.05;

describe('the tufts not all alike: the game\'s row (look.ts, DECALS)', () => {
  const rows = DECALS.filter((k) => k.sizes !== undefined || k.lean !== undefined);
  // KEPT, THE FROZEN FIXTURE OF ROW O4482: the frozen picture answers of BEFORE THE CUT of the tufts, five words (its
  // name, its cell, its share, its turns, its alpha) of each of the two tuft rows, as they stand in
  // src/world/floors/look.ts at the revision 2d26d2ecf62de96e00ea38034eec6f0d3e3dc2d5, l.170 (stones) and l.171
  // (flowers). They are EXPECTED values, typed here and not derived from look.ts when the test runs; the ACTUAL
  // values are those of DECALS, read below. The rows of tufts-were.ts are built from the actual ones, so against
  // them the line below could not fall. They are picks of the look and no settings of the plan (look.ts l.1 to
  // l.13: "No row of src/data holds these values.").
  const KEPT: Readonly<Record<string, readonly (string | number)[]>> = {
    stones: ['stones', 3.1, 0.3, 'none', 1],
    flowers: ['flowers', 2.9, 0.34, 'none', 1],
  };

  it('the small stones and the flowers, and no other kind, name a size and a lean; the least size is the ruled one; the pictures are the six and the two ruled in', () => {
    expect(rows.map((k) => k.name).sort()).toEqual([...TUFT_KINDS].sort());
    DECALS.forEach((kind, k) => {
      const was = WERE[k]!;
      if (!rows.includes(kind)) { expect(kind).toBe(was); return; }
      // the same cells, the same share of them; the pictures are the six that were and the two ruled in, no other
      expect([kind.name, kind.cellL, kind.share, kind.turns, kind.alpha]).toEqual(KEPT[kind.name]);
      expect([...new Set(kind.frames)].sort()).toEqual([...new Set([...was.frames, ...RULED_IN[kind.name]!])].sort());
      // each of the two is of the ruled take, and the part's own file holds its sides
      for (const f of RULED_IN[kind.name]!) expect(SIZES[f]?.original, f).toBe(RULED_IN_TAKE);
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
    expect(flowers.filter((f) => colour(f) === 'violet')).toHaveLength(flowers.filter((f) => colour(f) === 'yellow').length);
    // a cell of flowers keeps its colour: the row is the row of six said over, a place for a place (the lay takes a
    // cell's picture by the cell's number over the row's length, layout.ts, spotOf)
    const six = SIX.find((k) => k.name === 'flowers')!.frames;
    expect(flowers.length % six.length).toBe(0);
    flowers.forEach((f, i) => expect(colour(f), `place ${i}`).toBe(colour(six[i % six.length]!)));
    // and the yellow crescent stays out: one picture of the yellow, as before
    expect([...new Set(flowers.filter((f) => colour(f) === 'yellow'))]).toEqual(['flowers_yellow']);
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
        const offer = decalsBy(ON_LOTS, cx, cy, w, h, keepShare(word));  // the game's row, the tufts on the paving still (row O3352: ./tufts-were.ts)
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
          if (kind.name === 'flowers') { flowersNow++; if (colour(short(p.frame)) === 'violet') violetNow++; if (colour(short(q.frame)) === 'violet') violetWas++; }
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

describe('two pictures of tufts more: the second cut changed pictures alone (the game\'s lay beside the row of six)', () => {
  const kindOf = (p: FloorPart): DecalKind => DECALS.find((k) => k.name === short(p.frame).split('_')[0])!;

  it('lays each tuft in its cell with the mirror, the lean, the share of its painted sides and the alpha it had; a flower keeps its colour; every picture lies, the two new ones too', { timeout: SUMS_MS }, () => {
    for (const word of Object.keys(KEEP)) {
      for (const [cx, cy, w, h] of BOXES) {
        const at = `${word} ${cx} ${cy}`;
        const six = decalsBy(SIX, cx, cy, w, h, keepShare(word));        // between the two cuts
        const game = decalsBy(ON_LOTS, cx, cy, w, h, keepShare(word));   // the game's row, the tufts on the paving still (row O3352: ./tufts-were.ts)
        expect(game.filter((p) => !isTuft(p)), at).toEqual(six.filter((p) => !isTuft(p)));
        const inside = (p: FloorPart): boolean => {
          const c = kindOf(p).cellL;
          const ix = Math.floor(p.x / c), iy = Math.floor(p.y / c);
          return (ix - 1) * c >= cx - w / 2 && (ix + 2) * c <= cx + w / 2 && (iy - 1) * c >= cy - h / 2 && (iy + 2) * c <= cy + h / 2;
        };
        const was = six.filter((p) => isTuft(p) && inside(p)), now = game.filter((p) => isTuft(p) && inside(p));
        expect(now, at).toHaveLength(was.length);
        if (w < LARGE) continue;
        expect(now.length, at).toBeGreaterThanOrEqual(MANY);
        const lies = new Map<string, number>();
        let violet = 0, violetNew = 0, stones = 0, another = 0;
        now.forEach((p, i) => {
          const q = was[i]!;
          const kind = kindOf(p);
          const a = SIZES[short(p.frame)]!, b = SIZES[short(q.frame)]!;
          // the same cell of its kind, the same way round, the same lean, the same alpha, the same share of its painted sides
          expect([kind.name, Math.floor(p.x / kind.cellL), Math.floor(p.y / kind.cellL), Math.sign(p.sx), p.rot, p.alpha], `${at} tuft ${i}`).toEqual([kindOf(q).name, Math.floor(q.x / kind.cellL), Math.floor(q.y / kind.cellL), Math.sign(q.sx), q.rot, q.alpha]);
          expect(Math.abs(Math.abs(p.sx) / a.wL - Math.abs(q.sx) / b.wL), `${at} tuft ${i}`).toBeLessThan(EPS);
          expect(Math.abs(p.sy / a.hL - q.sy / b.hL), `${at} tuft ${i}`).toBeLessThan(EPS);
          // the same picture lies at the same place
          if (p.frame === q.frame) expect([p.x, p.y], `${at} tuft ${i}`).toEqual([q.x, q.y]); else another++;
          lies.set(short(p.frame), (lies.get(short(p.frame)) ?? 0) + 1);
          if (kind.name === 'flowers') {
            expect(colour(short(p.frame)), `${at} tuft ${i}`).toBe(colour(short(q.frame)));
            // a yellow cell holds the very picture it held
            if (colour(short(p.frame)) === 'yellow') expect(p.frame, `${at} tuft ${i}`).toBe(q.frame);
            else { violet++; if (RULED_IN['flowers']!.includes(short(p.frame))) violetNew++; }
          } else stones++;
        });
        // every picture of both rows lies; of the violet cells about half hold the new picture; each picture of the
        // small stones lies in about its even share of the stones' cells
        const row = DECALS.find((k) => k.name === 'stones')!.frames;
        for (const kind of DECALS.filter((k) => TUFT_KINDS.includes(k.name))) for (const f of kind.frames) expect(lies.get(f) ?? 0, `${at} ${f}`).toBeGreaterThan(0);
        // (a share is read where the word of quality leaves enough of them to mean anything)
        if (violet >= MANY) expect(Math.abs(violetNew / violet - 0.5), at).toBeLessThan(NEAR_EVEN);
        if (stones >= MANY) for (const f of row) expect(Math.abs(lies.get(f)! / stones - 1 / row.length), `${at} ${f}`).toBeLessThan(NEAR_EVEN);
        if (word === 'high') expect(Math.min(violet, stones), at).toBeGreaterThanOrEqual(MANY);
        expect(another, at).toBeGreaterThan(0);
      }
    }
  });
});

describe('the small stones and the flowers keep off the paving by being taken away alone (row O3352; look.ts, offLots)', () => {
  const key = (p: FloorPart): string => `${p.frame}|${p.x}|${p.y}|${p.sx}|${p.sy}|${p.rot}|${p.alpha}`;
  /** The pictures of the kinds that keep off the paving, by the row's own word. */
  const OFF = new Set(DECALS.filter((kind) => kind.offLots === true).flatMap((kind) => kind.frames));

  it('the game\'s lay is its row with the tufts on the paving still, part for part and in its order, but for small stones and flowers taken away: none is moved, none is brought, nothing else goes, at every word of quality', { timeout: SUMS_MS }, () => {
    for (const word of Object.keys(KEEP)) {
      for (const [cx, cy, w, h] of BOXES) {
        const at = `${word} ${cx} ${cy}`;
        const on = decalsBy(ON_LOTS, cx, cy, w, h, keepShare(word));
        const game = decals(cx, cy, w, h, keepShare(word));
        // the game's parts are found in the other lay in their order; what is passed over on the way is what was taken
        const gone: FloorPart[] = [];
        let i = 0;
        for (const p of game) {
          const k = key(p);
          while (i < on.length && key(on[i]!) !== k) gone.push(on[i++]!);
          expect(i, `${at}: ${short(p.frame)} at ${p.x}, ${p.y} is in the lay with the stones on the paving`).toBeLessThan(on.length);
          i++;
        }
        while (i < on.length) gone.push(on[i++]!);
        expect([...new Set(gone.filter((p) => !OFF.has(short(p.frame))).map((p) => short(p.frame)))], `${at}: only tufts of the kinds that keep off the paving are taken`).toEqual([]);
        if (w >= LARGE) for (const kind of DECALS) if (kind.offLots === true) expect(gone.filter((p) => kind.frames.includes(short(p.frame))).length, `${at}: some ${kind.name} are taken`).toBeGreaterThan(0);
      }
    }
  });
});
