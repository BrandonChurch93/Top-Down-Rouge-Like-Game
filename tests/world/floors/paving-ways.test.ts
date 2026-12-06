// The dev page's two ways to break the paving groups' repeat (dev/paving-ways.ts; the lead's order of Dec 6, 2026,
// 8:30 AM MT: a sheet, nothing built). What this holds: the copy of the game's sum that the page lays as 'today' IS
// the game's lay, picture for picture, so that the sheet's "today" is the game's own and its two ways differ from it
// by their own sums alone; and each way is a plain sum (the same box twice gives the same list; a box inside a box
// gives the larger one's pictures where they touch it).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/settings';
import { decals, feetOf, keepShare } from '../../../src/world/floors/layout';
import type { FloorPart } from '../../../src/world/floors/layout';
import { PIECES, WAYS, YARDS, offYard, pavingOf, relaid } from './dev/paving-ways';
import type { Laid, Pieces } from './dev/paving-ways';

const half = settingNumber('courtyard_size_L') / 2;
const FEET = feetOf({ x0: 0 - half, y0: 0 - half, x1: half, y1: half });
const BOXES: readonly (readonly [number, number, number, number])[] = [[0, 0, 2 * half, 2 * half], [3.7, -5.2, 31, 17], [-140.3, 77.9, 24, 44], [1000.5, -2000.25, 40, 40]];
const WORDS = ['high', 'medium', 'low'];
const bare = (p: FloorPart | Laid) => ({ frame: p.frame, x: p.x, y: p.y, sx: p.sx, sy: p.sy, rot: p.rot, alpha: p.alpha });
/** Pieces made here for the sums alone (the offer's own are cut by assets-src/floor-la1/offer_pieces.py under out/). */
const PIECES_HERE: Pieces = Object.fromEntries(['a', 'b', 'c', 'd', 'e', 'f'].map((l, i) => [`paving_${l}`, Array.from({ length: 3 + (i % 2) }, (_, j) => ({ frame: `paving_${l}_p${j + 1}`, wL: 0.5 + j / 10, hL: 0.4, ax: 0.5 - j, ay: 0.5 }))]));

describe('the dev page\'s paving ways', () => {
  it('lays "today" as the game lays it, picture for picture, with feet and without, at every word of the quality', () => {
    let seen = 0;
    for (const [cx, cy, w, h] of BOXES) for (const word of WORDS) for (const feet of [FEET, undefined]) {
      const keep = keepShare(word);
      const game = decals(cx, cy, w, h, keep, [], undefined, feet);
      const copy = pavingOf('today', cx, cy, w, h, keep, feet);
      expect(copy.every((p) => p.ax === 0.5 && p.ay === 0.5)).toBe(true);
      expect(relaid(game, copy).map(bare)).toEqual(game.map(bare));
      seen += copy.length;
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('takes the game\'s paving out whole and leaves every other picture in its order', () => {
    const [cx, cy, w, h] = BOXES[0]!;
    const game = decals(cx, cy, w, h, 1, [], undefined, FEET);
    const none = relaid(game, []);
    expect(none.some((p) => p.frame.includes('paving_'))).toBe(false);
    const copy = pavingOf('today', cx, cy, w, h, 1, FEET);
    expect(none.length).toBe(game.length - copy.length);
    const mark = { frame: 'mark', x: 0, y: 0 };
    const marked = relaid(game, [mark]);
    expect(marked.filter((p) => p === mark).length).toBe(1);
    expect(marked.indexOf(mark)).toBe(game.findIndex((p, i) => p.frame.includes('paving_') || (game[i + 1]?.frame.includes('paving_') && game[i + 1]!.x === p.x && game[i + 1]!.y === p.y)));
  });
  it('lays each way by a plain sum: the same box twice the same list, and a lower word only takes pictures away', () => {
    for (const way of WAYS) {
      const [cx, cy, w, h] = BOXES[1]!;
      const one = pavingOf(way, cx, cy, w, h, 1, FEET, PIECES_HERE);
      expect(pavingOf(way, cx, cy, w, h, 1, FEET, PIECES_HERE)).toEqual(one);
      expect(one.length).toBeGreaterThan(0);
      const key = (p: Laid) => `${p.frame} ${p.x} ${p.y} ${p.sx}`;
      const all = new Set(one.map(key));
      const low = pavingOf(way, cx, cy, w, h, keepShare('low'), FEET, PIECES_HERE);
      expect(low.length).toBeLessThan(one.length);
      for (const p of low) expect(all.has(key(p))).toBe(true);
    }
  });
  it('way A gathers the groups: a group of a yard lies in or by a yard, a lone one clear of every yard', () => {
    const [cx, cy, w, h] = BOXES[0]!;
    const groups = pavingOf('yards', cx, cy, w, h, 1, undefined).filter((p) => p.frame.includes('paving_'));
    const inYard = groups.filter((p) => offYard(p.x, p.y) < YARDS.jitterL + YARDS.colL);
    const lone = groups.filter((p) => offYard(p.x, p.y) >= YARDS.clearL);
    expect(inYard.length).toBeGreaterThan(0);
    expect(lone.length).toBeGreaterThan(0);
    expect(inYard.length + lone.length).toBe(groups.length);
  });
  it('way A lays a yard\'s worn earth under its slabs: no earth of a yard after the first group of a yard', () => {
    const [cx, cy, w, h] = BOXES[0]!;
    const all = pavingOf('yards', cx, cy, w, h, 1, undefined);
    const ofYard = all.filter((p) => offYard(p.x, p.y) < YARDS.jitterL + YARDS.colL);
    const first = ofYard.findIndex((p) => p.frame.includes('paving_'));
    expect(first).toBeGreaterThan(0);
    expect(ofYard.slice(first).filter((p) => !p.frame.includes('paving_'))).toEqual([]);
  });
  it('way B lays today\'s groups at today\'s places, each whole or as some of its pieces, never all and never none', () => {
    const [cx, cy, w, h] = BOXES[0]!;
    const today = pavingOf('today', cx, cy, w, h, 1, FEET).filter((p) => p.frame.includes('paving_'));
    const pieces = pavingOf('pieces', cx, cy, w, h, 1, FEET, PIECES_HERE).filter((p) => p.frame.includes('paving_'));
    const joined = pavingOf('joined', cx, cy, w, h, 1, FEET, PIECES_HERE).filter((p) => p.frame.includes('paving_'));
    const at = (list: readonly Laid[]) => new Map(today.map((g) => [g, list.filter((p) => p.x === g.x && p.y === g.y)]));
    let whole = 0;
    for (const [g, got] of at(pieces)) {
      const name = g.frame.split('/')[1]!;
      expect(got.length).toBeGreaterThan(0);
      if (got.length === 1 && got[0]!.frame === g.frame) { whole++; continue; }
      expect(got.length).toBeLessThan(PIECES_HERE[name]!.length);
      for (const p of got) expect(p.frame.startsWith(`${g.frame}_p`)).toBe(true);
    }
    for (const [g, got] of at(joined)) expect(got.map((p) => p.frame)).toEqual(PIECES_HERE[g.frame.split('/')[1]!]!.map((p) => `${g.frame}_p${p.frame.slice(-1)}`));
    expect(whole).toBeGreaterThan(0);
    expect(whole).toBeLessThan(today.length);
    expect(PIECES.whole).toBeGreaterThan(0);
  });
});
