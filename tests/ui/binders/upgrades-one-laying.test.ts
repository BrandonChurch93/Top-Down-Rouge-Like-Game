// ONE LAYING IN ONE LIST (the map's row O2143; the lead's kp146 of Dec 13, 2026, 3:29 PM MT, kind (c)):
// "Where one ranked row of a list of Upgrades has no room on one line, every ranked row of that list takes the
// name over pips and price (floor reader 8s words). The plannings files under src/ui/layouts are not touched
// and no line of kit/REQUESTS.md is written: the binder lays it."
// THE FAULT: on the computer at Text size 150 seven carried files lay the ranked rows of one list two ways: some
// with the name over the pips and the price, some with the name beside them (the pips over the price at the
// row's right end). The binder says the rows' words and leaves the boxes as the file has them, so the page
// shows both layings in one list.
// WHAT IS HELD: of every carried file the game shows, bound by `show` as the file's own sample, as a new save
// and with every kind at its cap, the ranked rows of one list (the rows of the kinds under one holder) take ONE
// laying; a list that the file lays two ways is laid name-over in every ranked row, each with its name, its
// pips and its end cell in the same places in its row; a list the file lays one way keeps its places; and what
// a row says (its name, its pips, its price or its count) is the view's, moved by no laying.
// HOW A LAYING IS READ, in this file's own words: a row lays its NAME OVER where the foot of its name's box
// stands at or above the top of its pips and at or above the top of its end cell, the boxes told from the
// row's corner. No word and no number of the game is typed: kinds, ranks, prices and files are read by name.
import { describe, expect, it } from 'vitest';
import { count, each, kids } from '../../../src/ui/bind';
import { BUILT, KINDS, endCell, isKind, newSaveView, priceOf, rankCap, rankOf, rowsOf, show } from '../../../src/ui/binders/upgrades';
import type { ForgeView } from '../../../src/ui/binders/upgrades';
import type { LayoutElement } from '../../../src/ui/layouts';
import { G2_READS_FILES_MS, carried, forgeOn } from './g2-kit';
import type { Carried } from './g2-kit';

const NONE = [].length, ONE = [BUILT].length;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** The part of a pip (tests/ui/binders/upgrades.test.ts reads a row's pips by it too). */
const PIPS = 'pips';
/** The files the game shows: the forge's, without the built samples. */
const SHOWN = carried('upgrades').filter((c) => !c.moment.endsWith(BUILT));
const windowOf = (c: Carried): string => `${c.family}${c.size}`;

const top = (b: number[]): number => b[1]!;
const foot = (b: number[]): number => b[1]! + b[3]!;
const right = (b: number[]): number => b[0]! + b[2]!;
const same = (a: number[], b: number[]): boolean => a.length === b.length && a.every((n, i) => Math.abs(n - b[i]!) < HAIR);
const laps = (a: number[], b: number[]): boolean => a[0]! < right(b) - HAIR && b[0]! < right(a) - HAIR && top(a) < foot(b) - HAIR && top(b) < foot(a) - HAIR;
/** The box that holds every one of these. */
function hull(boxes: number[][]): number[] {
  const x = Math.min(...boxes.map((b) => b[0]!)), y = Math.min(...boxes.map(top));
  return [x, y, Math.max(...boxes.map(right)) - x, Math.max(...boxes.map(foot)) - y];
}
/** Every boxed thing under a row, its box told from the row's corner. */
function inRow(els: LayoutElement[], ox = NONE, oy = NONE, out = new Map<LayoutElement, number[]>()): Map<LayoutElement, number[]> {
  for (const el of els) {
    const b = el.box;
    const at = b === undefined ? [ox, oy] : [ox + b[0]!, oy + b[1]!];
    if (b !== undefined) out.set(el, [at[0]!, at[1]!, b[2]!, b[3]!]);
    inRow(kids(el), at[0]!, at[1]!, out);
  }
  return out;
}
interface Cells { id: string; row: LayoutElement; name: number[]; pips: number[]; end: number[]; nameKey: string; filled: number; says: string | undefined; over: boolean }
/**
 * A ranked row's three cells from its corner, what it says, and whether it lays its name over. The word in a
 * pip's `state` is the composed file's own for a pip of a rank held (src/ui/compose.ts reads it for the pip's
 * face; src/ui/bind.ts for the pips of a rank): no word of the game and none the player reads.
 */
function cellsOf(row: LayoutElement, id: string): Cells {
  const at = inRow(kids(row));
  const name = kids(row).find((k) => k.text_key?.endsWith(`.${id}`) === true);
  const pips = [...each(kids(row))].filter((p) => p.part === PIPS);
  const end = endCell(row);
  expect(name, `${row.name}: a name`).toBeDefined();
  expect(pips.length, `${row.name}: pips`).toBeGreaterThan(NONE);
  expect(end, `${row.name}: an end cell`).not.toBeNull();
  const [n, p, e] = [at.get(name!)!, hull(pips.map((pip) => at.get(pip)!)), at.get(end!)!];
  return { id, row, name: n, pips: p, end: e, nameKey: name!.text_key!, filled: pips.filter((pip) => pip.state?.includes('filled') === true).length, says: end!.text, over: foot(n) <= top(p) + HAIR && foot(n) <= top(e) + HAIR };
}
/** The ranked rows of a tree, list by list: the rows of the kinds under one holder. */
function lists(elements: LayoutElement[]): Cells[][] {
  const all = [...each(elements)];
  const by = new Map<LayoutElement | null, Cells[]>();
  for (const { row, id } of rowsOf(elements)) {
    if (!isKind(id)) continue;
    const holder = all.find((el) => kids(el).includes(row)) ?? null;
    by.set(holder, [...(by.get(holder) ?? []), cellsOf(row, id)]);
  }
  return [...by.values()];
}
const layings = (list: Cells[]): number => new Set(list.map((c) => c.over)).size;
/** The views a file is bound with: its own sample, a new save, and every kind at its cap. */
const viewsOf = (c: Carried): ForgeView[] => [forgeOn(c.file.elements), newSaveView(), { ...newSaveView(), ranks: Object.fromEntries(KINDS.map((k) => [k.id, rankCap()])) }];
function boundOf(c: Carried, view: ForgeView): LayoutElement[] {
  const elements = structuredClone(c.file.elements);
  show(elements, view);
  return elements;
}
/** The files that lay a list two ways, as composed. */
const MIXED = SHOWN.filter((c) => lists(c.file.elements).some((l) => layings(l) > ONE));

describe('one laying in one list of Upgrades (row O2143)', () => {
  it('the fixture: files that lay a list two ways, all of one window; files that lay every list one way, name-over and not; ranked rows on every file', () => {
    expect(MIXED.length).toBeGreaterThan(NONE);
    expect(new Set(MIXED.map(windowOf)).size).toBe(ONE);
    const one = SHOWN.filter((c) => !MIXED.includes(c));
    expect(one.some((c) => lists(c.file.elements).every((l) => l.every((r) => r.over)))).toBe(true);
    expect(one.some((c) => lists(c.file.elements).every((l) => l.every((r) => !r.over)))).toBe(true);
    for (const c of SHOWN) expect(lists(c.file.elements).flat().length, c.name).toBe(KINDS.length);
  }, G2_READS_FILES_MS);

  it('as bound, in every file the game shows and every view: the ranked rows of one list take ONE laying', () => {
    for (const c of SHOWN) for (const view of viewsOf(c)) {
      for (const list of lists(boundOf(c, view))) expect(layings(list), `${c.name}: ${list.filter((r) => !r.over).map((r) => r.id).join(' ')} lay the name beside`).toBe(ONE);
    }
  }, G2_READS_FILES_MS);

  it('a list the file lays two ways: as bound every ranked row lays its name over, with its name, its pips and its end cell where the list\'s own name-over rows have them', () => {
    for (const c of MIXED) for (const view of viewsOf(c)) {
      const was = lists(c.file.elements), now = lists(boundOf(c, view));
      expect(now.length, c.name).toBe(was.length);
      now.forEach((list, i) => {
        if (layings(was[i]!) === ONE) return;
        const model = was[i]!.find((r) => r.over)!;
        for (const r of list) {
          expect(r.over, `${c.name} ${r.id}`).toBe(true);
          expect(same(r.name, model.name), `${c.name} ${r.id}: the name's box ${r.name.join(' ')} is not ${model.name.join(' ')}`).toBe(true);
          expect(same(r.pips, model.pips), `${c.name} ${r.id}: the pips' box ${r.pips.join(' ')} is not ${model.pips.join(' ')}`).toBe(true);
          expect(same(r.end, model.end), `${c.name} ${r.id}: the end cell's box ${r.end.join(' ')} is not ${model.end.join(' ')}`).toBe(true);
        }
      });
    }
  }, G2_READS_FILES_MS);

  it('a guard: a list the file lays one way keeps the places of its names and its pips', () => {
    let read = NONE;
    for (const c of SHOWN) for (const view of viewsOf(c)) {
      const was = lists(c.file.elements), now = lists(boundOf(c, view));
      now.forEach((list, i) => {
        if (layings(was[i]!) > ONE) return;
        list.forEach((r, j) => {
          const before = was[i]![j]!;
          expect(r.id).toBe(before.id);
          expect(same(r.name, before.name) && same(r.pips, before.pips), `${c.name} ${r.id}`).toBe(true);
          read += ONE;
        });
      });
    }
    expect(read).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('a guard: what a ranked row says is the view\'s under every laying, and its three cells stand inside the row and clear of one another', () => {
    for (const c of SHOWN) for (const view of viewsOf(c)) {
      for (const r of lists(boundOf(c, view)).flat()) {
        const label = `${c.name} ${r.id}`, price = priceOf(view, r.id);
        expect(r.nameKey.endsWith(`.${r.id}`), label).toBe(true);
        expect(r.filled, label).toBe(rankOf(view, r.id));
        expect(r.says, label).toBe(price === null ? undefined : count(price));
        const room = [NONE, NONE, r.row.box![2]!, r.row.box![3]!];
        for (const b of [r.name, r.pips, r.end]) expect(b[0]! >= -HAIR && top(b) >= -HAIR && right(b) <= right(room) + HAIR && foot(b) <= foot(room) + HAIR, `${label}: ${b.join(' ')} in ${room.join(' ')}`).toBe(true);
        expect(laps(r.name, r.pips) || laps(r.name, r.end) || laps(r.pips, r.end), label).toBe(false);
      }
    }
  }, G2_READS_FILES_MS);
});
