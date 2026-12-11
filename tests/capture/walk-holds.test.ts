// What the walk's record says of a moment whose layout file moves a list or sets the focus (the mapper's row
// O1743 of OWED rev 144, Dec 6, 2026: such a moment's still was found byte for byte the still of its plain
// moment). `holds` is read from the still's layout file, `sameAs` is the walk's own measure of the pictures.
// No browser here: the files of src/ui/layouts/ as they stand, and the record's lines from rows made for the test.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { FILE_HOLDS, FOCUS_KEY, LAYOUTS, SCROLL_KEYS, fileHolds, fileHoldsOf, layoutFile, layoutNames, sameAsCounts, sameElements } from '../../tools/lib/walk-list.mjs';
import { contactSheet, flatStills, stateWords } from '../../tools/walk.mjs';
import { windowNames } from '../../tools/lib/game-page.mjs';
import { at } from '../../tools/lib.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read files of the tree (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a
 * test, none on the runner's own limit; the gate's red of Dec 6, 2026, 7:46 PM MT on walk-holds.test.ts,
 * 10,943 ms in the whole run and 1,540 ms alone).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const names = layoutNames();
const [firstPct] = names.textPcts;
const [windowA] = windowNames() as [string];

/** Every layout file of the tree, as text: [path from the repo's root, the text]. */
const files: [string, string][] = readdirSync(at(LAYOUTS)).sort()
  .filter((id) => statSync(at(LAYOUTS, id)).isDirectory())
  .flatMap((id) => readdirSync(at(LAYOUTS, id)).sort().filter((f) => f.endsWith('.json')).map((f): [string, string] => [`${LAYOUTS}/${id}/${f}`, readFileSync(at(LAYOUTS, id, f), 'utf8')]));

describe('what a layout file holds of a list\'s place and of the focus', () => {
  it('names a list moved and a focus by the file\'s own keys, at any depth, in one order, and none where the file holds none', () => {
    const [down, across] = SCROLL_KEYS as [string, string];
    expect(fileHoldsOf({})).toEqual([]);
    expect(fileHoldsOf({ elements: [{ name: 'a list', clip: 'y' }] })).toEqual([]);
    expect(fileHoldsOf({ elements: [{ name: 'a list', [down]: 1 }] })).toEqual([FILE_HOLDS.scroll]);
    expect(fileHoldsOf({ elements: [{ name: 'a row', [across]: 1 }] })).toEqual([FILE_HOLDS.scroll]);
    // A list at its top is not moved; a word is not a figure.
    expect(fileHoldsOf({ elements: [{ name: 'a list', [down]: 0, [across]: 0 }] })).toEqual([]);
    expect(fileHoldsOf({ elements: [{ name: 'a list', [down]: 'far' }] })).toEqual([]);
    expect(fileHoldsOf({ elements: [{ name: 'a tile', [FOCUS_KEY]: true }] })).toEqual([FILE_HOLDS.focus]);
    expect(fileHoldsOf({ elements: [{ name: 'a tile', [FOCUS_KEY]: false }] })).toEqual([]);
    const deep = { elements: [{ name: 'page', children: [{ name: 'tiles', rows: [{ name: 'a tile', [FOCUS_KEY]: true }] }, { name: 'a list', [down]: 1 }] }] };
    expect(fileHoldsOf(deep)).toEqual(Object.values(FILE_HOLDS));
    expect(Object.values(FILE_HOLDS)).toEqual([FILE_HOLDS.scroll, FILE_HOLDS.focus]);
  });

  it('says so of every file of the tree whose text holds the key with a value, and of no other', () => {
    // A second reading, of the text and not of the parsed file: the key, then a figure that is not nothing, or true.
    const moved = new RegExp(`"(?:${SCROLL_KEYS.join('|')})":\\s*(?!0(?:\\.0+)?\\s*[,}\\n])-?[0-9]`);
    const lit = new RegExp(`"${FOCUS_KEY}":\\s*true`);
    const byText = (re: RegExp): string[] => files.filter(([, text]) => re.test(text)).map(([file]) => file);
    const byFile = (kind: string): string[] => files.filter(([file]) => fileHolds(file).includes(kind)).map(([file]) => file);
    expect(byText(moved).length).toBeGreaterThan(0);
    expect(byText(lit).length).toBeGreaterThan(0);
    expect(byFile(FILE_HOLDS.scroll)).toEqual(byText(moved));
    expect(byFile(FILE_HOLDS.focus)).toEqual(byText(lit));
    expect(files.some(([file]) => fileHolds(file).length === 0)).toBe(true);
  });

  // The row's own three moments: the Bestiary's grid, the grid scrolled, a cell in focus.
  it('names the Bestiary\'s scrolled grid as a list moved, its focused cell as a focus, and its plain grid as neither', () => {
    const of = (moment: string): string[] => names.families.map((family: string) => layoutFile('codex_bestiary', moment, family, firstPct!, names)).filter((file: string) => existsSync(at(file)));
    const [grid, scrolled, cell] = [of('grid'), of('grid_scrolled'), of('focus_cell')];
    for (const list of [grid, scrolled, cell]) expect(list.length).toBeGreaterThan(0);
    for (const file of grid) expect(fileHolds(file), file).toEqual([]);
    for (const file of scrolled) expect(fileHolds(file), file).toEqual([FILE_HOLDS.scroll]);
    for (const file of cell) expect(fileHolds(file), file).toContain(FILE_HOLDS.focus);
  });
});

describe('the walk\'s record of a moment that shows nothing of its own', () => {
  type Line = { screen: string; moment: string; textPct: number; file: string; sha256: string; holds?: string[]; sameAs?: string; oneLayout?: boolean };
  const still = (screen: string, moment: string, more: { holds?: string[]; sameAs?: string; oneLayout?: boolean } = {}): Line => ({ screen, moment, textPct: firstPct!, file: `${windowA}/${screen}--${moment}.png`, sha256: `${screen}/${moment}`, ...more });
  const grid = still('codex_bestiary', 'grid', { holds: [] });
  const stills = [grid, still('codex_bestiary', 'grid_scrolled', { holds: [FILE_HOLDS.scroll], sameAs: grid.file }), still('codex_bestiary', 'focus_cell', { holds: [FILE_HOLDS.focus], sameAs: grid.file }), still('store', 'list', { holds: [FILE_HOLDS.scroll, FILE_HOLDS.focus] }), still('pause', 'open', { sameAs: 'another' })];

  it('carries holds and sameAs onto a still\'s line where there is one, and neither where there is none', () => {
    const flat = flatStills([{ window: windowA, stills }]);
    expect(flat.map((s) => [s.holds, s.sameAs])).toEqual([[undefined, undefined], [[FILE_HOLDS.scroll], grid.file], [[FILE_HOLDS.focus], grid.file], [[FILE_HOLDS.scroll, FILE_HOLDS.focus], undefined], [undefined, 'another']]);
    expect(Object.hasOwn(flat[0]!, 'holds') || Object.hasOwn(flat[0]!, 'sameAs')).toBe(false);
  });

  it('counts the stills that equal another, those of them whose file holds each, and all whose file holds each', () => {
    const counts = sameAsCounts(stills);
    expect(counts.stills).toBe(stills.filter((s) => s.sameAs !== undefined).length);
    expect(counts.ofThemHolding).toEqual({ [FILE_HOLDS.scroll]: 1, [FILE_HOLDS.focus]: 1 });
    expect(counts.holding).toEqual({ [FILE_HOLDS.scroll]: 2, [FILE_HOLDS.focus]: 2 });
    // The two that hold one and equal the grid; the still that equals a file of no line here holds none and counts for nothing.
    expect(counts.nothingOfItsOwn).toBe(2);
    expect(counts.oneLayout).toBe(0);
    expect(counts.noCauseRead).toBe(1);
    // The plain moment walked after the one that holds: it equals it, holds nothing itself, and shows nothing of its own all the same.
    const cell = still('codex_bestiary', 'focus_cell', { holds: [FILE_HOLDS.focus] });
    const after = [cell, still('codex_bestiary', 'grid', { holds: [], sameAs: cell.file })];
    expect(sameAsCounts(after)).toMatchObject({ stills: 1, ofThemHolding: { [FILE_HOLDS.scroll]: 0, [FILE_HOLDS.focus]: 0 }, nothingOfItsOwn: 1 });
    // The record's flat lines name a still by `still`.
    expect(sameAsCounts(flatStills([{ window: windowA, stills: after }])).nothingOfItsOwn).toBe(1);
    expect(sameAsCounts([])).toEqual({ stills: 0, ofThemHolding: { [FILE_HOLDS.scroll]: 0, [FILE_HOLDS.focus]: 0 }, oneLayout: 0, nothingOfItsOwn: 0, noCauseRead: 0, holding: { [FILE_HOLDS.scroll]: 0, [FILE_HOLDS.focus]: 0 } });
  });

  it('parts the equal stills into three kinds, each still in one: one layout under two names first, though its file holds a focus', () => {
    const cell = still('codex_bestiary', 'focus_cell', { holds: [FILE_HOLDS.focus] });
    const parted = [cell, still('codex_bestiary', 'focus_cell_again', { holds: [FILE_HOLDS.focus], sameAs: cell.file, oneLayout: true }), still('codex_bestiary', 'grid', { holds: [], sameAs: cell.file, oneLayout: false }), still('pause', 'open', { sameAs: 'another', oneLayout: false })];
    const counts = sameAsCounts(parted);
    expect([counts.oneLayout, counts.nothingOfItsOwn, counts.noCauseRead]).toEqual([1, 1, 1]);
    expect(counts.oneLayout + counts.nothingOfItsOwn + counts.noCauseRead).toBe(counts.stills);
    // The line of the record says it of the one alone, and the page under its still.
    const flat = flatStills([{ window: windowA, stills: parted }]);
    expect(flat.map((s) => s.oneLayout)).toEqual([undefined, true, undefined, undefined]);
    expect(sameAsCounts(flat)).toEqual(counts);
    expect(stateWords({ madeUp: [], fixed: true, sameAs: cell.file, oneLayout: true })).toBe(`made up: no kind named by its layout file. a fixed moment. THE SAME PICTURE, byte for byte, as ${cell.file} (one layout under two names)`);
  });

  it('reads one layout under two names from the two files\' elements alone, on the tree', () => {
    // Every moment's file of the first family at the first text size, by its elements: a file is one layout
    // with itself, with another of equal elements whatever its notes, and with no file of other elements.
    const family = names.families[0]!;
    const ofFamily = files.filter(([path]) => path.endsWith(`_${family}.json`));
    expect(ofFamily.length).toBeGreaterThan(1);
    const byElements = new Map<string, string[]>();
    for (const [path, text] of ofFamily) {
      const key = JSON.stringify((JSON.parse(text) as { elements?: unknown }).elements);
      byElements.set(key, [...(byElements.get(key) ?? []), path]);
    }
    const groups = [...byElements.values()];
    expect(groups.length).toBeGreaterThan(1);
    expect(sameElements(groups[0]![0]!, groups[0]![0]!)).toBe(true);
    expect(sameElements(groups[0]![0]!, groups[1]![0]!)).toBe(false);
    for (const group of groups) for (const file of group) expect(sameElements(group[0]!, file), file).toBe(true);
    // Two names of one layout whose files differ beside the elements (their notes): equal all the same.
    const text = new Map(ofFamily);
    const twoNames = groups.filter((g) => g.length > 1).flatMap((g) => g.slice(1).map((file): [string, string] => [g[0]!, file])).filter(([a, b]) => text.get(a) !== text.get(b));
    for (const [a, b] of twoNames) expect(sameElements(a, b), `${a} and ${b}`).toBe(true);
  });

  it('says both under the still on the page, and neither under a still that has neither', () => {
    expect(stateWords({ madeUp: [], fixed: true, holds: [FILE_HOLDS.scroll], sameAs: grid.file })).toBe(`made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.scroll}. THE SAME PICTURE, byte for byte, as ${grid.file}`);
    expect(stateWords({ madeUp: [], fixed: true, holds: [FILE_HOLDS.scroll, FILE_HOLDS.focus] })).toBe(`made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.scroll} and ${FILE_HOLDS.focus}`);
    expect(stateWords({ madeUp: [], fixed: true, holds: [] })).toBe('made up: no kind named by its layout file. a fixed moment');
    const walk = { made: 'now', commit: 'abc', dirty: false, textPcts: [firstPct], stillsAre: 'a word', windows: [{ window: windowA, width: 4, height: 3, family: names.families[0], stills, failed: [] }] };
    const page = contactSheet(walk);
    expect(page).toContain(`codex_bestiary / grid_scrolled<br>made up: no kind named by its layout file. the page did not say whether fixed. Its layout file holds ${FILE_HOLDS.scroll}. THE SAME PICTURE, byte for byte, as ${grid.file}`);
    expect(page).toContain('codex_bestiary / grid<br>made up: no kind named by its layout file. the page did not say whether fixed</figcaption>');
  });
});
