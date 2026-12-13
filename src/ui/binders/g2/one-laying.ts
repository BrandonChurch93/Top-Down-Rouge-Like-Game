// ONE LAYING IN ONE LIST (the map's row O2143; the lead's kp146 of Dec 13, 2026, 3:29 PM MT, kind (c)):
// "Where one ranked row of a list of Upgrades has no room on one line, every ranked row of that list takes the
// name over pips and price (floor reader 8s words). The plannings files under src/ui/layouts are not touched
// and no line of kit/REQUESTS.md is written: the binder lays it." To undo: take the call out of
// src/ui/binders/upgrades.ts `show` (the lead's "To undo by taking the lay out").
// THE FAULT: a carried file may lay the ranked rows of one list two ways, some with the name over the pips and
// the end cell (the price, or the count of a maxed kind), some with the name beside them. Floor reader 8 read
// it on seven files of the computer at Text size 150 (his list of Dec 11, 2026); what overran what he did not
// measure, so this file asks no width: it asks which laying a row HAS.
// WHAT THIS FILE DOES: in each list (the ranked rows under one holder) where a row lays its name over and
// another does not, every row that does not takes the places of the list's own first name-over row: the box of
// its name, of each thing that holds its pips, and of its end cell, with how the name and the end cell stand
// in their boxes (`align`, `lines`). What a row says, its size and its place in the list are not touched; a
// list of one laying is not touched. Left as laid: a row whose pips are held otherwise than its model's.
import { each, kids } from '../../bind';
import type { LayoutElement } from '../../layouts';

/** A ranked row as its binder knows it: the row, the cell of its name and the cell at its end. */
export interface Ranked { row: LayoutElement; name: LayoutElement; end: LayoutElement }

const [Y, H] = [1, 3] as const;
/** Less than this of a unit is the arithmetic's own (the composer's HAIR). */
const HAIR = 1e-6;
const PIPS = 'pips';

/** The row's own children that are a pip or hold one. */
const pipCells = (row: LayoutElement): LayoutElement[] => kids(row).filter((k) => [...each([k])].some((p) => p.part === PIPS));
const topOf = (el: LayoutElement): number => el.box?.[Y] ?? 0;
const footOf = (el: LayoutElement): number => topOf(el) + (el.box?.[H] ?? 0);
/** A row lays its NAME OVER where the foot of its name stands at or above the top of its pips and of its end cell. */
export function nameOver(r: Ranked): boolean {
  const under = [...pipCells(r.row), r.end];
  return under.every((el) => footOf(r.name) <= topOf(el) + HAIR);
}
/** The place of `from` and how a word stands in its box (`align`, `lines`), given to `to`. */
function place(to: LayoutElement, from: LayoutElement): void {
  if (from.box !== undefined) to.box = [...from.box] as typeof from.box;
  if (from.align === undefined) delete to.align; else to.align = from.align;
  if (from.lines === undefined) delete to.lines; else to.lines = from.lines;
}

/**
 * ONE LAYING IN EACH LIST: of `ranked` (rows of `elements`), list by list, where one lays its name over and
 * another does not, each that does not is laid as the list's first name-over row. Returns the rows laid anew.
 */
export function layOne(elements: LayoutElement[], ranked: readonly Ranked[]): LayoutElement[] {
  const all = [...each(elements)];
  const lists = new Map<LayoutElement | null, Ranked[]>();
  for (const r of ranked) {
    const holder = all.find((el) => kids(el).includes(r.row)) ?? null;
    lists.set(holder, [...(lists.get(holder) ?? []), r]);
  }
  const laid: LayoutElement[] = [];
  for (const list of lists.values()) {
    // PICK O2143-1 (the map's row O2143; silent: the lead's kp146, which lays one laying "where one ranked row of
    // a list of Upgrades has no room on one line" and names no measure of room; floor reader 8 measured no
    // overrun): a list the file lays TWO WAYS is read as the list where a row had no room. No width is asked
    // here. PICK O2143-2 (silent: the same line, on where the rows laid anew stand): they take the places of
    // the list's FIRST name-over row, the file's own. To undo either: take the call out of
    // src/ui/binders/upgrades.ts `show`.
    const model = list.find(nameOver);
    if (model === undefined) continue;
    const modelPips = pipCells(model.row);
    for (const r of list) {
      if (nameOver(r)) continue;
      const pips = pipCells(r.row);
      // PICK O2143-3 (silent: the same line): a row whose pips are held otherwise than the model's is LEFT AS
      // LAID, not guessed at. No file the game shows has one today (tests/ui/binders/upgrades-one-laying.test.ts
      // holds one laying on every file). To undo: take this line out.
      if (pips.length !== modelPips.length) continue;
      place(r.name, model.name);
      pips.forEach((p, i) => place(p, modelPips[i]!));
      place(r.end, model.end);
      laid.push(r.row);
    }
  }
  return laid;
}
