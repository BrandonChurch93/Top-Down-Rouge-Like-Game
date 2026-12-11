// A ROW OF CHIPS THAT PANS RESTS, AS THE SCREEN FIRST SHOWS IT, WITH ITS CUT CHIP CUT THROUGH ITS WORD: IN EVERY
// WINDOW AND AT EVERY TEXT SIZE (the third screens' helper's row of Dec 10, 2026, 7:48 PM MT, asked of the keeper
// of work/OWED.md: "at the middle Text size three rows of chips rest with a chip's rim alone in sight, and no move
// of the gaps gives the word").
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.334, LR247 (19): "Where the nine do not fit, the row scrolls sideways with
// the cut chip showing at the edge"; research/round7/compose/KNOWN-ITEMS.md l.210: "a chip row that scrolls rests
// with its last chip in view, cut by the fade through its word".
//
// AS BUILT (src/ui/chips-rest.ts `restCut`, row O2679): where a row at rest does not stand so, every gap of the
// row moves by one whole number of units; "A row that no such move brings to rest so is left as its file lays it
// (three windows at Text size 125 today, on the phones ...)". tests/ui/chips-rest.test.ts, clause 6, holds those
// rows green as "left as carried, no move giving it". THIS FILE IS THE RED FOR THEM: it holds the measure with no
// such leave.
//
// THE MEASURE is the third screens' helper's pick J8 (his line of Dec 10, 7:55 PM MT), no line of the plan giving
// a figure: the chip the window's far edge cuts has its word BEGUN at or before where the row's fade begins (the
// edge less the row's `fade[1]`, in the file's units) and NOT ENDED before the edge; the word stands in the middle
// of its plate and is as wide as src/ui/own-words.ts `wordWidth` measures it, after `await widths()`.
// REST is the start alone, by his line: the row as the screen first shows it. The row's end and the place a
// pressed chip is brought to are not held here.
//
// WHAT IS HELD, on every carried file of the Codex's two screens, bound by the screen's own binder
// (tests/ui/binders/screens3_helpers.ts `everyFile`, `boundBy`), as tests/ui/chips-rest.test.ts reads them:
//   1. THE CONTROL: rows of chips that pan stand in the files, and every chip of them has a word with a measure
//      (with no table the binder rests by "a chip cut at all" alone, his pick J10, and this file would read
//      another rule);
//   2. THE CONTROL: every such row is cut by its window's far edge in one chip;
//   3. one test for each screen, window and Text size in which a row pans: the cut chip of every such row is
//      cut through its word. A red names the file, the row, the chip's word, how much of the chip and of its word
//      stands inside the window, and where the fade begins.
// No number of the game is typed here. The cure is not this file's (by his line: the chips' padding or the row's
// lead-in, by the binder).
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { each, kids } from '../../src/ui/bind';
import type { Binder } from '../../src/ui/bind';
import { bind as armoury } from '../../src/ui/binders/codex_armoury';
import { bind as bestiary } from '../../src/ui/binders/codex_bestiary';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { READS_FILES_MS } from './fit/patience';
import { FAMILIES, TEXT_SIZES, boundBy, everyFile, said } from './binders/screens3_helpers';
import type { Carried } from './binders/screens3_helpers';

/** This file's own time limit: it reads and binds every carried file of two screens. */
const CHIPS_WORD_MS = READS_FILES_MS;
const [X, W] = [0, 2];
/** What a sum of floats may lose. */
const HAIR = 1e-6;
const NONE = [].length;
const ONE = [X].length;
/** Where a row's `fade` names its far side (src/ui/layouts.ts: left, right). */
const FAR = ONE;
/** The figures of a red are told to this many places. */
const PLACES = 2;
const SCREENS: readonly (readonly [string, Binder])[] = [['codex_bestiary', bestiary], ['codex_armoury', armoury]];
/** A Text size as a player reads it: the carried file with no mark is the first. */
const textOf = (size: string): string => (size === '' ? 'the first Text size' : `Text size ${size.replace(/\D/g, '')}`);

const chipsOf = (row: LayoutElement): LayoutElement[] => kids(row).filter((k) => k.role === 'chip' && k.box !== undefined);
/** A window that pans sideways and holds chips: its box, the width of what it holds, and at least one chip. */
const pans = (el: LayoutElement): boolean => el.clip === 'x' && el.box !== undefined && el.content_w !== undefined && el.content_w > el.box[W]! + HAIR && chipsOf(el).length > NONE;
const endOf = (chip: LayoutElement): number => chip.box![X]! + chip.box![W]!;
/** The chips the window's far edge cuts, the row at its start: begun before it, ended past it. */
const cutBy = (row: LayoutElement): LayoutElement[] => chipsOf(row).filter((c) => c.box![X]! < row.box![W]! - HAIR && endOf(c) > row.box![W]! + HAIR);
type Told = Pick<LayoutFile, 'shape' | 'text_scale'>;
/** Where a chip's word begins and ends: in the middle of its plate. */
function wordOf(chip: LayoutElement, file: Told): [number, number] {
  const wide = wordWidth(chip, file)!;
  const from = chip.box![X]! + (chip.box![W]! - wide) / (ONE + ONE);
  return [from, from + wide];
}
/** Where the row's fade begins: its window's far edge less the fade's far side. */
const fadeFrom = (row: LayoutElement): number => row.box![W]! - (row.fade?.[FAR] ?? NONE);
/** Pick J8: the word begun where the fade begins or before, and not ended before the window's edge. */
const through = (row: LayoutElement, chip: LayoutElement, file: Told): boolean =>
  wordOf(chip, file)[X]! <= fadeFrom(row) + HAIR && wordOf(chip, file)[ONE]! >= row.box![W]! - HAIR;
const told = (n: number): string => n.toFixed(PLACES);

/** A row of chips that pans, bound, with the file it stands in. */
interface Row { at: Carried; screen: string; row: LayoutElement }
/** Every row of chips that pans in the carried files of a screen, bound by its binder; of one window and Text size where they are named. */
function rowsOf(screen: string, bind: Binder, family?: string, size?: string): Row[] {
  return everyFile(screen)
    .filter((f) => (family === undefined || f.family === family) && (size === undefined || f.size === size))
    .flatMap((f) => [...each(boundBy(bind, screen, f.file))].filter(pans).map((row) => ({ at: f, screen, row })));
}
const everyRow = (): Row[] => SCREENS.flatMap(([screen, bind]) => rowsOf(screen, bind));
const fileNamed = (r: Row): string => `${r.screen} ${r.at.moment} ${r.at.family}${r.at.size}`;
/** The screens, windows and Text sizes in which a row of chips pans: read as the file is gathered, so that no test stands on nothing. */
const HELD = SCREENS.flatMap(([screen, bind]) => FAMILIES.flatMap((family) => TEXT_SIZES.filter((size) => rowsOf(screen, bind, family, size).length > NONE).map((size) => ({ screen, bind, family, size }))));

describe('a row of chips that pans rests, as the screen first shows it, with its cut chip cut through its word, in every window and at every Text size (LR247 (19); KNOWN-ITEMS l.210; pick J8)', () => {
  beforeAll(async () => { await widths(); }, CHIPS_WORD_MS);

  it('1. THE CONTROL: rows of chips that pan stand in the carried files of the Codex\'s two screens, and every chip of them has a word with a measure', () => {
    const rows = everyRow();
    console.log(`chips-rest-word: ${rows.length} rows of chips that pan in the carried files of the Codex, bound; in ${HELD.length} of ${SCREENS.length * FAMILIES.length * TEXT_SIZES.length} screens, windows and Text sizes: ${HELD.map((h) => `${h.screen} ${h.family}${h.size}`).join(', ')}`);
    expect(rows.length).toBeGreaterThan(NONE);
    expect(HELD.length).toBeGreaterThan(NONE);
    const none = rows.flatMap((r) => chipsOf(r.row).filter((c) => wordWidth(c, r.at.file) === null).map((c) => `${fileNamed(r)} "${r.row.name}": "${said(c)}"`));
    expect(none).toEqual([]);
  }, CHIPS_WORD_MS);

  it('2. THE CONTROL: every row of chips that pans is cut by its window\'s far edge in one chip', () => {
    const wrong = everyRow().filter((r) => cutBy(r.row).length !== ONE).map((r) => `${fileNamed(r)} "${r.row.name}": ${cutBy(r.row).length} chips cut by the window's edge`);
    expect(wrong).toEqual([]);
  }, CHIPS_WORD_MS);

  for (const { screen, bind, family, size } of HELD) {
    it(`${screen}, ${family}, ${textOf(size)}: the chip the window's far edge cuts has its word begun where the row's fade begins or before, and not ended before the edge`, () => {
      const rows = rowsOf(screen, bind, family, size);
      expect(rows.length, 'a row of chips pans here').toBeGreaterThan(NONE);
      const wrong: string[] = [];
      for (const r of rows) {
        for (const chip of cutBy(r.row)) {
          if (through(r.row, chip, r.at.file)) continue;
          const edge = r.row.box![W]!;
          const [from, to] = wordOf(chip, r.at.file);
          wrong.push(`${fileNamed(r)} "${r.row.name}": "${said(chip)}" stands ${told(edge - chip.box![X]!)} units inside a window of ${told(edge)}; its word begins at ${told(from)} and ends at ${told(to)}, ${told(Math.max(edge - from, NONE))} units of it inside; the fade begins at ${told(fadeFrom(r.row))}, ${told(from - fadeFrom(r.row))} units before the word`);
        }
      }
      if (wrong.length > NONE) console.log(`chips-rest-word: ${screen} ${family}${size}: ${wrong.length} of ${rows.length} rows:\n  ${wrong.join('\n  ')}`);
      expect(wrong).toEqual([]);
    }, CHIPS_WORD_MS);
  }
});
