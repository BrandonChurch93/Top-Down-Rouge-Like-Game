// A ROW OF CHIPS THAT PANS RESTS WITH A CUT CHIP AT ITS EDGE (row O2679 of work/OWED.md; src/ui/chips-rest.ts
// `restCut`; game-plan/LEAD-RULINGS.md l.334, LR247 (19): "Where the nine do not fit, the row scrolls sideways
// with the cut chip showing at the edge").
//
// tests/app/bestiary-cut-chip-owed.test.ts (floor reader 7's) holds it on the page's road, in the four windows at
// the three Text sizes. Held here, one clause a test:
//   1. a made-up row whose window ends in a gap: after `restCut` the next chip begins inside the window, every
//      gap closed by the same whole number of units, every chip as wide as before, the row's width told anew;
//   2. a made-up row whose window cuts a chip is left as it is;
//   3. a made-up row that does not pan is left as it is;
//   4. a made-up row whose gaps cannot close so far is left as it is;
//   5. in every carried file of the Codex's two screens, bound by the screen's binder: a row of chips that pans
//      rests with a chip cut by its window's far edge.
// The rows of 1 to 4 are made of the first carried row that pans: its window, its chips' widths and its gap; no
// number of the game is typed.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { each, kids } from '../../src/ui/bind';
import type { Binder } from '../../src/ui/bind';
import { bind as armoury } from '../../src/ui/binders/codex_armoury';
import { bind as bestiary } from '../../src/ui/binders/codex_bestiary';
import { restCut } from '../../src/ui/chips-rest';
import type { LayoutElement } from '../../src/ui/layouts';
import { READS_FILES_MS } from './fit/patience';
import { boundBy, everyFile } from './binders/screens3_helpers';

/** This file's own time limit: it reads and binds every carried file of two screens. */
const CHIPS_REST_MS = READS_FILES_MS;
const [X, W] = [0, 2];
/** What a sum of floats may lose. */
const HAIR = 1e-6;
const NONE = [].length;
const ONE = [X].length;
const SCREENS: readonly (readonly [string, Binder])[] = [['codex_bestiary', bestiary], ['codex_armoury', armoury]];

/** A window that pans sideways and holds chips: its box, the width of what it holds, and at least one chip. */
const pans = (el: LayoutElement): boolean => el.clip === 'x' && el.box !== undefined && el.content_w !== undefined && el.content_w > el.box[W]! + HAIR && chipsOf(el).length > NONE;
const chipsOf = (row: LayoutElement): LayoutElement[] => kids(row).filter((k) => k.role === 'chip' && k.box !== undefined);
const endOf = (chip: LayoutElement): number => chip.box![X]! + chip.box![W]!;
/** The chips the window's far edge cuts: begun before it, ended past it. */
const cutBy = (row: LayoutElement): LayoutElement[] => chipsOf(row).filter((c) => c.box![X]! < row.box![W]! - HAIR && endOf(c) > row.box![W]! + HAIR);
const gapsOf = (row: LayoutElement): number[] => chipsOf(row).slice(ONE).map((c, i) => c.box![X]! - endOf(chipsOf(row)[i]!));

/** The first carried row that pans, as its file lays it. */
function carriedRow(): LayoutElement {
  for (const [screen] of SCREENS) for (const f of everyFile(screen)) for (const el of each(f.file.elements)) if (pans(el)) return structuredClone(el);
  throw new Error('no carried file of the Codex holds a row of chips that pans');
}
/** The carried row with its window's far edge set `past` units after the end of its chip `whole` (counted from nought). */
function rowEnding(whole: number, past: number): LayoutElement {
  const row = carriedRow();
  row.box = row.box!.map((n, i) => (i === W ? endOf(chipsOf(row)[whole]!) + past : n));
  return row;
}

describe('a row of chips that pans rests with a cut chip at its edge (O2679; LR247 (19))', () => {
  it('1. a row whose window ends in a gap: the next chip begins inside the window, every gap closed by one whole number of units, every chip as wide, the row\'s width told anew', () => {
    const before = carriedRow();
    const gap = Math.min(...gapsOf(before));
    expect(gap, 'the carried row has a gap of more than one unit').toBeGreaterThan(ONE);
    const whole = Math.floor(chipsOf(before).length / (ONE + ONE));
    // The window ends one unit before the next chip begins.
    const row = rowEnding(whole, gap - ONE);
    const was = structuredClone(row);
    expect(cutBy(row), 'made so that the window cuts no chip').toEqual([]);
    const by = restCut(row);
    expect(by, 'the gaps closed').toBeGreaterThan(NONE);
    expect(Number.isInteger(by), 'by a whole number of units').toBe(true);
    expect(cutBy(row).map((c) => c.name), 'the next chip is cut by the window').toEqual([chipsOf(was)[whole + ONE]!.name]);
    expect(row.box![W]! - cutBy(row)[NONE]!.box![X]!, 'it begins at least one unit inside').toBeGreaterThanOrEqual(ONE - HAIR);
    expect(gapsOf(row), 'every gap closed by the same').toEqual(gapsOf(was).map((g) => g - by));
    expect(chipsOf(row).map((c) => c.box![W]), 'every chip as wide as before').toEqual(chipsOf(was).map((c) => c.box![W]));
    expect(chipsOf(row)[NONE]!.box![X], 'the first chip where it stood').toBe(chipsOf(was)[NONE]!.box![X]);
    expect(row.content_w, 'the row\'s width less what the gaps gave').toBeCloseTo(was.content_w! - by * (chipsOf(was).length - ONE));
    expect(row.box, 'the window as it was').toEqual(was.box);
  }, CHIPS_REST_MS);

  it('2. a row whose window cuts a chip is left as it is', () => {
    const before = carriedRow();
    const whole = Math.floor(chipsOf(before).length / (ONE + ONE));
    const row = rowEnding(whole, Math.min(...gapsOf(before)) + ONE);
    const was = structuredClone(row);
    expect(cutBy(row).length, 'made so that the window cuts one chip').toBe(ONE);
    expect(restCut(row)).toBe(NONE);
    expect(row).toEqual(was);
  }, CHIPS_REST_MS);

  it('3. a row that does not pan is left as it is', () => {
    const row = carriedRow();
    row.box = row.box!.map((n, i) => (i === W ? row.content_w! : n));
    const was = structuredClone(row);
    expect(restCut(row)).toBe(NONE);
    expect(row).toEqual(was);
    expect(restCut(null)).toBe(NONE);
  }, CHIPS_REST_MS);

  it('4. a row whose gaps cannot close so far is left as it is', () => {
    const before = carriedRow();
    // The window ends after its first chip, in the gap: no gap lies before the next chip but that one, and the next chip would have to pass all of it.
    const row = rowEnding(NONE, NONE);
    for (const chip of chipsOf(row).slice(ONE)) chip.box = chip.box!.map((n, i) => (i === X ? n - Math.min(...gapsOf(before)) + ONE / (ONE + ONE) : n));
    const was = structuredClone(row);
    expect(cutBy(row), 'made so that the window cuts no chip').toEqual([]);
    expect(restCut(row)).toBe(NONE);
    expect(row).toEqual(was);
  }, CHIPS_REST_MS);

  it('5. in every carried file of the Codex\'s two screens, bound: a row of chips that pans rests with a chip cut by its window\'s far edge', () => {
    const wrong: string[] = [];
    let rows = NONE;
    for (const [screen, bind] of SCREENS) {
      for (const f of everyFile(screen)) {
        for (const el of each(boundBy(bind, screen, f.file))) {
          if (!pans(el)) continue;
          rows += ONE;
          if (cutBy(el).length !== ONE) wrong.push(`${screen} ${f.moment} ${f.family}${f.size} "${el.name}": ${cutBy(el).length} chips cut by the window's edge`);
        }
      }
    }
    console.log(`chips-rest: ${rows} rows of chips that pan in the carried files of the Codex, bound; ${wrong.length} rest with no one chip cut by the window's edge`);
    expect(rows).toBeGreaterThan(NONE);
    expect(wrong).toEqual([]);
  }, CHIPS_REST_MS);
});
