// A ROW OF CHIPS THAT PANS RESTS WITH A CHIP CUT BY THE FADE THROUGH ITS WORD (row O2679 of work/OWED.md;
// src/ui/chips-rest.ts `restCut`; game-plan/LEAD-RULINGS.md l.334, LR247 (19): "Where the nine do not fit, the row
// scrolls sideways with the cut chip showing at the edge"; research/round7/compose/KNOWN-ITEMS.md l.210: "a chip
// row that scrolls rests with its last chip in view, cut by the fade through its word").
//
// tests/app/bestiary-cut-chip-owed.test.ts (floor reader 7's) holds on the page's road that a chip is cut at all.
// A chip cut by a few units shows nothing under the row's fade (seen on the built page: the computer at Text
// size 125 with five units of the next chip inside, the phone held sideways with four as carried). Held here, one
// clause a test, by the record's measure: THROUGH ITS WORD is the word begun where the fade begins or before it,
// and not ended before the window's edge.
//   1. a made-up row whose window ends in a gap: after `restCut` one chip is cut through its word, every gap
//      moved by the same whole number of units, every chip as wide as before, the row's width told anew, the
//      window as it was; and no smaller move of the gaps would have done it;
//   2. a made-up row that rests so already is left as it is;
//   3. a made-up row that does not pan is left as it is;
//   4. a made-up row whose gaps cannot give it is left as it is;
//   5. a made-up row whose words have no measure rests with a chip cut by the edge, by the least move, and no more;
//   6. in every carried file of the Codex's two screens, bound by the screen's binder: a row of chips that pans
//      rests with a chip cut through its word, or no move of its gaps gives it and it stands as carried;
//   7. and in every one of them a chip is cut by the window's far edge;
//   8. (row O2928) a made-up row that no move of its gaps brings to rest so is DRAWN CLOSER: every gap, and the room
//      of every plate at each side of its word, by one whole number of units, the least that gives it; a gap of no
//      less than one unit, a plate's room beside its word no less than half of what the file lays;
//   9. in every carried file, bound: a row drawn closer is drawn so (every gap by the same whole units, every plate
//      narrower by twice as much, within those two bounds), and every other row keeps its plates' widths.
// The rows of 1 to 5 are made of the first carried row that pans: its window, its fade, its chips' widths and its
// gap; no number of the game is typed.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { each, kids } from '../../src/ui/bind';
import type { Binder } from '../../src/ui/bind';
import { bind as armoury } from '../../src/ui/binders/codex_armoury';
import { bind as bestiary } from '../../src/ui/binders/codex_bestiary';
import { restCut } from '../../src/ui/chips-rest';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { READS_FILES_MS } from './fit/patience';
import { boundBy, everyFile } from './binders/screens3_helpers';

/** This file's own time limit: it reads and binds every carried file of two screens. */
const CHIPS_REST_MS = READS_FILES_MS;
const [X, W] = [0, 2];
/** What a sum of floats may lose. */
const HAIR = 1e-6;
const NONE = [].length;
const ONE = [X].length;
/** Where a row's `fade` names its far side (src/ui/layouts.ts: left, right). */
const FAR = ONE;
const SCREENS: readonly (readonly [string, Binder])[] = [['codex_bestiary', bestiary], ['codex_armoury', armoury]];

/** A window that pans sideways and holds chips: its box, the width of what it holds, and at least one chip. */
const pans = (el: LayoutElement): boolean => el.clip === 'x' && el.box !== undefined && el.content_w !== undefined && el.content_w > el.box[W]! + HAIR && chipsOf(el).length > NONE;
const chipsOf = (row: LayoutElement): LayoutElement[] => kids(row).filter((k) => k.role === 'chip' && k.box !== undefined);
const endOf = (chip: LayoutElement): number => chip.box![X]! + chip.box![W]!;
/** The chips the window's far edge cuts: begun before it, ended past it. */
const cutBy = (row: LayoutElement): LayoutElement[] => chipsOf(row).filter((c) => c.box![X]! < row.box![W]! - HAIR && endOf(c) > row.box![W]! + HAIR);
const gapsOf = (row: LayoutElement): number[] => chipsOf(row).slice(ONE).map((c, i) => c.box![X]! - endOf(chipsOf(row)[i]!));
type Told = Pick<LayoutFile, 'shape' | 'text_scale'>;
/** Where a chip's word begins and ends: in the middle of its plate. */
function wordOf(chip: LayoutElement, file: Told): [number, number] {
  const wide = wordWidth(chip, file)!;
  const from = chip.box![X]! + (chip.box![W]! - wide) / (ONE + ONE);
  return [from, from + wide];
}
/** The chips the fade cuts through their word: begun where the fade begins or before, not ended before the window's edge. */
const through = (row: LayoutElement, file: Told): LayoutElement[] =>
  cutBy(row).filter((c) => wordOf(c, file)[X]! <= row.box![W]! - (row.fade?.[FAR] ?? NONE) + HAIR && wordOf(c, file)[ONE]! >= row.box![W]! - HAIR);
/** A copy of the row with every gap moved by `by`. */
function moved(row: LayoutElement, by: number): LayoutElement {
  const copy = structuredClone(row);
  chipsOf(copy).forEach((c, i) => { c.box = c.box!.map((n, at) => (at === X ? n + by * i : n)); });
  return copy;
}
/** The whole moves a row's gaps may make: closed to no less than one unit, widened by no more than the least gap. */
function moves(row: LayoutElement): number[] {
  const least = Math.floor(Math.min(...gapsOf(row)));
  return Array.from({ length: least + least }, (_, i) => i + ONE - least);
}

/** The room a chip's plate has at each side of its word. */
const roomOf = (chip: LayoutElement, file: Told): number => (chip.box![W]! - wordWidth(chip, file)!) / (ONE + ONE);
/** A copy of the row drawn closer by `by`: every gap closer by it, every plate narrower by it at each side of its word. */
function closer(row: LayoutElement, by: number): LayoutElement {
  const copy = structuredClone(row);
  chipsOf(copy).forEach((c, i) => { c.box = c.box!.map((n, at) => (at === X ? n - (ONE + ONE + ONE) * by * i : at === W ? n - (ONE + ONE) * by : n)); });
  return copy;
}
/** The whole units a row may be drawn closer by: a gap of no less than one unit, a plate's room beside its word no less than half the file's. */
function closings(row: LayoutElement, file: Told): number[] {
  const most = Math.min(Math.floor(Math.min(...gapsOf(row))) - ONE, Math.floor(Math.min(...chipsOf(row).map((c) => roomOf(c, file))) / (ONE + ONE) + HAIR));
  return Array.from({ length: Math.max(most, NONE) }, (_, i) => i + ONE);
}

/** The first carried row that pans, as its file lays it, with its file. */
function carriedRow(): { row: LayoutElement; file: LayoutFile } {
  for (const [screen] of SCREENS) for (const f of everyFile(screen)) for (const el of each(f.file.elements)) if (pans(el)) return { row: structuredClone(el), file: f.file };
  throw new Error('no carried file of the Codex holds a row of chips that pans');
}
/** The carried row with its window's far edge set at `edge`. */
function rowEndingAt(edge: (row: LayoutElement, file: LayoutFile) => number): { row: LayoutElement; file: LayoutFile } {
  const { row, file } = carriedRow();
  const at = edge(row, file);
  row.box = row.box!.map((n, i) => (i === W ? at : n));
  return { row, file };
}
/** The chip in the middle of the carried row, counted from nought. */
const middle = (row: LayoutElement): number => Math.floor(chipsOf(row).length / (ONE + ONE));

describe('a row of chips that pans rests with a chip cut by the fade through its word (O2679; LR247 (19); KNOWN-ITEMS l.210)', () => {
  beforeAll(async () => { await widths(); }, CHIPS_REST_MS);

  it('1. a row whose window ends in a gap: one chip is cut through its word, every gap moved by one whole number of units, every chip as wide, the row\'s width told anew, and no smaller move would do', () => {
    // The window ends one unit before the chip after the middle one begins.
    const { row, file } = rowEndingAt((r) => endOf(chipsOf(r)[middle(r)]!) + Math.min(...gapsOf(r)) - ONE);
    const was = structuredClone(row);
    expect(Math.min(...gapsOf(was)), 'the carried row has a gap of more than one unit').toBeGreaterThan(ONE);
    expect(cutBy(row), 'made so that the window cuts no chip').toEqual([]);
    const by = restCut(row, file);
    expect(by, 'the gaps moved').not.toBe(NONE);
    expect(Number.isInteger(by), 'by a whole number of units').toBe(true);
    expect(through(row, file).length, 'one chip is cut through its word').toBe(ONE);
    expect(gapsOf(row), 'every gap moved by the same').toEqual(gapsOf(was).map((g) => g + by));
    expect(moves(was), 'no further than a gap may go').toContain(by);
    expect(chipsOf(row).map((c) => c.box![W]), 'every chip as wide as before').toEqual(chipsOf(was).map((c) => c.box![W]));
    expect(chipsOf(row)[NONE]!.box![X], 'the first chip where it stood').toBe(chipsOf(was)[NONE]!.box![X]);
    expect(row.content_w, 'the row\'s width with what the gaps took or gave').toBeCloseTo(was.content_w! + by * (chipsOf(was).length - ONE));
    expect(row.box, 'the window as it was').toEqual(was.box);
    expect(moves(was).filter((d) => Math.abs(d) < Math.abs(by) && through(moved(was, d), file).length > NONE), 'no smaller move does it').toEqual([]);
  }, CHIPS_REST_MS);

  it('2. a row that rests with a chip cut through its word is left as it is', () => {
    // The window ends one unit past where the fade must begin for the middle chip's word.
    const { row, file } = rowEndingAt((r, f) => wordOf(chipsOf(r)[middle(r)]!, f)[X]! + (r.fade?.[FAR] ?? NONE) + ONE);
    const was = structuredClone(row);
    expect(through(row, file).length, 'made so that the fade cuts one chip through its word').toBe(ONE);
    expect(restCut(row, file)).toBe(NONE);
    expect(row).toEqual(was);
  }, CHIPS_REST_MS);

  it('3. a row that does not pan is left as it is', () => {
    const { row, file } = rowEndingAt((r) => r.content_w!);
    const was = structuredClone(row);
    expect(restCut(row, file)).toBe(NONE);
    expect(row).toEqual(was);
    expect(restCut(null, file)).toBe(NONE);
  }, CHIPS_REST_MS);

  it('4. a row whose gaps cannot give it is left as it is', () => {
    // The window ends one unit before the second chip begins: the first chip does not move, and the one gap before the second cannot bring its word to the fade.
    const { row, file } = rowEndingAt((r) => chipsOf(r)[ONE]!.box![X]! - ONE);
    const was = structuredClone(row);
    expect(moves(was).filter((d) => through(moved(was, d), file).length > NONE), 'made so that no move of the gaps does it').toEqual([]);
    expect(restCut(row, file)).toBe(NONE);
    expect(row).toEqual(was);
  }, CHIPS_REST_MS);

  it('5. a row whose words have no measure rests with a chip cut by its window\'s edge, by the least move of its gaps', () => {
    const { row, file } = rowEndingAt((r) => endOf(chipsOf(r)[middle(r)]!) + Math.min(...gapsOf(r)) - ONE);
    for (const chip of chipsOf(row)) delete chip.style;
    expect(chipsOf(row).map((c) => wordWidth(c, file)), 'made so that no chip\'s word has a measure').toEqual(chipsOf(row).map(() => null));
    const was = structuredClone(row);
    const by = restCut(row, file);
    expect(by, 'the gaps moved').not.toBe(NONE);
    expect(cutBy(row).length, 'one chip is cut by the edge').toBe(ONE);
    expect(moves(was).filter((d) => Math.abs(d) < Math.abs(by) && cutBy(moved(was, d)).length > NONE), 'no smaller move cuts one').toEqual([]);
    // And a row that cuts a chip already is left, however little of the chip shows.
    const cut = rowEndingAt((r) => chipsOf(r)[middle(r)]!.box![X]! + ONE);
    for (const chip of chipsOf(cut.row)) delete chip.style;
    const stood = structuredClone(cut.row);
    expect(restCut(cut.row, cut.file)).toBe(NONE);
    expect(cut.row).toEqual(stood);
  }, CHIPS_REST_MS);

  it('6. in every carried file of the Codex\'s two screens, bound: a row of chips that pans rests with a chip cut through its word, or no move of its gaps gives it and it stands as carried', () => {
    const wrong: string[] = [];
    const left = new Set<string>();
    let rows = NONE;
    for (const [screen, bind] of SCREENS) {
      for (const f of everyFile(screen)) {
        const carried = [...each(f.file.elements)].filter(pans);
        for (const el of each(boundBy(bind, screen, f.file))) {
          if (!pans(el)) continue;
          rows += ONE;
          if (through(el, f.file).length === ONE) continue;
          const as = carried.find((c) => c.name === el.name)!;
          const could = moves(as).filter((d) => through(moved(as, d), f.file).length > NONE);
          if (could.length > NONE || gapsOf(el).join() !== gapsOf(as).join()) wrong.push(`${screen} ${f.moment} ${f.family}${f.size} "${el.name}": no chip cut through its word; a move of ${could.join(' or ')} would do it`);
          else left.add(`${screen} ${f.family}${f.size}`);
        }
      }
    }
    console.log(`chips-rest: ${rows} rows of chips that pan in the carried files of the Codex, bound; ${wrong.length} rest with no chip cut through its word where a move of the gaps gives one; left as carried, no move giving it: ${[...left].sort().join(', ') || 'none'}`);
    expect(rows).toBeGreaterThan(NONE);
    expect(wrong).toEqual([]);
  }, CHIPS_REST_MS);

  it('7. in every carried file of the Codex\'s two screens, bound: a row of chips that pans rests with a chip cut by its window\'s far edge', () => {
    const wrong: string[] = [];
    for (const [screen, bind] of SCREENS) {
      for (const f of everyFile(screen)) {
        for (const el of each(boundBy(bind, screen, f.file))) {
          if (pans(el) && cutBy(el).length !== ONE) wrong.push(`${screen} ${f.moment} ${f.family}${f.size} "${el.name}": ${cutBy(el).length} chips cut by the window's edge`);
        }
      }
    }
    expect(wrong).toEqual([]);
  }, CHIPS_REST_MS);

  it('8. a row that no move of its gaps brings to rest so is drawn closer: every gap and the room of every plate at each side of its word by one whole number of units, the least that gives it', () => {
    // The window ends one unit before a chip begins: the first such chip of the carried row for which no move of the gaps does it and a closing does.
    const { row: carried, file: told } = carriedRow();
    const at = chipsOf(carried).findIndex((_, k) => {
      if (k === NONE) return false;
      const made = rowEndingAt((r) => chipsOf(r)[k]!.box![X]! - ONE).row;
      return moves(made).every((d) => through(moved(made, d), told).length === NONE) && closings(made, told).some((u) => through(closer(made, u), told).length === ONE);
    });
    expect(at, 'the carried row has a chip so placed').toBeGreaterThan(NONE);
    const { row, file } = rowEndingAt((r) => chipsOf(r)[at]!.box![X]! - ONE);
    const was = structuredClone(row);
    const by = restCut(row, file);
    expect(by, 'the gaps closed').toBeLessThan(NONE);
    expect(Number.isInteger(by), 'by a whole number of units').toBe(true);
    expect(closings(was, file), 'no further than a gap and a plate may go').toContain(-by);
    expect(row, 'every gap closer by it, every plate narrower by it at each side of its word, the first chip where it stood').toEqual({ ...closer(was, -by), content_w: row.content_w });
    expect(row.content_w, 'the row\'s width less what the gaps and the plates gave').toBeCloseTo(was.content_w! + by * (chipsOf(was).length - ONE) + (ONE + ONE) * by * chipsOf(was).length);
    expect(through(row, file).length, 'one chip is cut through its word').toBe(ONE);
    expect(closings(was, file).filter((u) => u < -by && through(closer(was, u), file).length > NONE), 'no smaller closing does it').toEqual([]);
    // With no measure of a word nothing tells a plate's room: the row is left to its gaps alone (clause 5).
    const bare = rowEndingAt((r) => chipsOf(r)[at]!.box![X]! - ONE);
    for (const chip of chipsOf(bare.row)) delete chip.style;
    restCut(bare.row, bare.file);
    expect(chipsOf(bare.row).map((c) => c.box![W]), 'with no measure every plate as wide as before').toEqual(chipsOf(was).map((c) => c.box![W]));
  }, CHIPS_REST_MS);

  it('9. in every carried file of the Codex\'s two screens, bound: a row drawn closer has every gap closer by one whole number of units and every plate narrower by twice as much, a gap of no less than one unit and a plate\'s room beside its word no less than half the file\'s; every other row keeps its plates\' widths', () => {
    const wrong: string[] = [];
    const drawn = new Set<string>();
    for (const [screen, bind] of SCREENS) {
      for (const f of everyFile(screen)) {
        const carried = [...each(f.file.elements)].filter(pans);
        for (const el of each(boundBy(bind, screen, f.file))) {
          if (!pans(el)) continue;
          const as = carried.find((c) => c.name === el.name)!;
          const narrower = chipsOf(as).map((c, i) => c.box![W]! - chipsOf(el)[i]!.box![W]!);
          if (narrower.every((n) => n === NONE)) continue;
          const by = narrower[NONE]! / (ONE + ONE);
          const where = `${screen} ${f.moment} ${f.family}${f.size} "${el.name}"`;
          drawn.add(`${screen} ${f.family}${f.size} by ${by}`);
          if (!closings(as, f.file).includes(by)) wrong.push(`${where}: drawn closer by ${by}, which is none of ${closings(as, f.file).join(', ') || 'none'}`);
          else if (JSON.stringify(chipsOf(el).map((c) => c.box)) !== JSON.stringify(chipsOf(closer(as, by)).map((c) => c.box))) wrong.push(`${where}: its chips do not stand as the row drawn closer by ${by}`);
          if (moves(as).some((d) => through(moved(as, d), f.file).length > NONE)) wrong.push(`${where}: drawn closer where a move of its gaps alone gives it`);
        }
      }
    }
    console.log(`chips-rest: rows drawn closer, bound: ${[...drawn].sort().join(', ') || 'none'}`);
    expect(wrong).toEqual([]);
    expect(drawn.size, 'some row of the carried files is drawn closer (the three of row O2928)').toBeGreaterThan(NONE);
  }, CHIPS_REST_MS);
});
