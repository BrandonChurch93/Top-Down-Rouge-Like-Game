// THE ARMOURY'S LIT CHIP WHERE NO CHIP WAS PRESSED, AND WHAT A LIGHTING MAY MOVE. Beside floor reader 8's
// tests/ui/binders/codex_armoury_section_lit.test.ts (his failing test of Dec 10, 2026: the section pressed is the
// section lit), which holds the binder's `show` with the view its `press` gives.
//
// THE PLAN'S LINES:
//   research/round7/compose/look/codex_armoury/RULES.md l.22: "The chips jump the list and the lit chip follows
//     the section in view (`codex_armoury Q3`)."
//   the same file l.64, rule 26: "The first section carries no head on any of the four shapes: the lit chip over
//     the list names it."
//
// WHAT WAS READ (Dec 10, 2026): the files of the moment a fusion's detail stands on (`SHAPES.fuse`) were composed
// with their list far down and another chip than the first lit; the page stands a list of rows at its top as a
// screen opens (src/app/inputs/lists.ts, over `openedAt`: "A list of rows is not a place: it begins at its top"),
// so with the road's view and no chip pressed such a file showed the list at its first section under a chip of
// another.
//
// WHAT IS HELD:
//   (1) by the screen's binder with the road's view that names no section, on every carried file: the chip of
//       the FIRST section is lit and no other;
//   (2) by `show` with a view that names no section (a file opened from outside as it stands): the row is the
//       file's own, chip for chip;
//   (3) a lighting moves the look alone: after `show` with each section the row holds the file's looks, each as
//       often as the file has it, and no chip's box, size, words or name moved;
//   (4) a second chip pressed after a first takes the light from it.
// PICK (the lit chip "follows the section in view"; where the list stands is the page's and no binder is told it:
//   src/ui/bind.ts `BindContext` holds no place of a list): the binder lights the section last gone to by a chip,
//   and the first section where none was. A list moved by the wheel, a drag or the keys moves no chip yet: that
//   needs the list's place handed to the binder, a word of the contract (asked of the screens app builder, a row
//   to the keeper). To undo: light as the file wrote it where the view names no section.
// No word and no number of the game is typed: the chips are the binder's `SECTION_CHIPS`, the files the carried
// ones, the looks the files' own.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { SECTION_CHIPS, bind, chosenIn, entries, foundWeapons, press, sectionOf, show, shownView } from '../../../src/ui/binders/codex_armoury';
import type { ArmouryView } from '../../../src/ui/binders/codex_armoury';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { READS_FILES_MS } from '../fit/patience';
import { everyFile } from './screens3_helpers';

const SCREEN = 'codex_armoury';
const CHIPS = Object.keys(SECTION_CHIPS);
/** How many faults a red line shows of all it found (the test's own). */
const SHOWN = 6;
const files = everyFile(SCREEN);
const shown = shownView();
/** The account that has met everything: each file's own entry is met in it. */
const whole: ArmouryView = { wallet: shown.wallet, revealed: foundWeapons(), made: entries().filter((id) => sectionOf(id) === 'evolved' || sectionOf(id) === 'fusion'), bought: [] };
/** The chips of the sections' row: the children, of the one element that holds all four, that carry a chip's key. */
const chipsOf = (elements: LayoutElement[]): LayoutElement[] => {
  for (const el of each(elements)) {
    const chips = (el.children ?? []).filter((k) => k.text_key !== undefined && CHIPS.includes(k.text_key));
    if (CHIPS.every((key) => chips.some((c) => c.text_key === key))) return chips;
  }
  return [];
};
/** The lit chips of a row: those whose look no other chip of the row wears. */
const litIn = (elements: LayoutElement[]): string[] => chipsOf(elements).filter((c, _i, all) => all.filter((o) => o.state === c.state).length === 1).map((c) => c.text_key!);
const at = (f: { moment: string; family: string; size: string }): string => `${f.moment} ${f.family}${f.size}`;
/** The look of a chip: what a lighting may move. */
const lookOf = (c: LayoutElement): string => JSON.stringify([c.state, c.style]);
/** A chip without its look: what a lighting may not move. */
const restOf = (c: LayoutElement): string => { const { state: _state, style: _style, ...rest } = c; return JSON.stringify(rest); };

describe('the Armoury: the lit chip where no chip was pressed, and what a lighting moves', () => {
  it('some carried file lights another chip than the first (the files of a fusion\'s detail, composed with the list far down)', () => {
    const other = files.filter((f) => litIn(f.file.elements)[0] !== CHIPS[0]);
    console.log(`armoury sections at rest: ${other.length} of ${files.length} carried files light another chip than the first`);
    expect(other.length).toBeGreaterThan(0);
    expect(other.length).toBeLessThan(files.length);
  }, READS_FILES_MS);

  it('(1) the screen\'s binder with the road\'s view that names no section lights the first section\'s chip and no other, on every carried file', () => {
    const lost: string[] = [];
    for (const f of files) {
      const laid = structuredClone(f.file.elements);
      const sample = chosenIn(laid);
      const view: ArmouryView = sample === null ? whole : { ...whole, chosen: sample };
      bind(laid, { screen: SCREEN, state: null, ui: freshRunUi(), file: f.file, view });
      const lit = litIn(laid);
      if (lit.length !== 1 || lit[0] !== CHIPS[0]) lost.push(`${at(f)}: lit ${lit.length === 0 ? 'none alone' : lit.join(' and ')}`);
    }
    expect(lost.length, `${lost.length} of ${files.length} files do not light the first section's chip at rest: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);

  it('(2) `show` with a view that names no section leaves the row as the file wrote it, chip for chip', () => {
    for (const f of files) {
      const laid = structuredClone(f.file.elements);
      const sample = chosenIn(laid);
      show(laid, sample === null ? whole : { ...whole, chosen: sample });
      expect(chipsOf(laid), at(f)).toEqual(chipsOf(f.file.elements));
    }
  }, READS_FILES_MS);

  it('(3) a lighting moves the look alone: the row holds the file\'s looks, each as often, and no chip\'s box, size, words or name moves', () => {
    let lightings = 0;
    for (const f of files) {
      const was = chipsOf(f.file.elements);
      for (const chip of CHIPS) {
        const laid = structuredClone(f.file.elements);
        show(laid, press(whole, chip)!.view);
        const now = chipsOf(laid);
        lightings += 1;
        expect(now.map(restOf), `${at(f)}, ${chip}`).toEqual(was.map(restOf));
        expect(now.map(lookOf).sort(), `${at(f)}, ${chip}`).toEqual(was.map(lookOf).sort());
      }
    }
    expect(lightings).toBe(files.length * CHIPS.length);
  }, READS_FILES_MS);

  it('(4) a second chip pressed after a first takes the light from it, on every carried file', () => {
    const lost: string[] = [];
    for (const f of files) {
      for (const first of CHIPS) for (const second of CHIPS) {
        if (first === second) continue;
        const laid = structuredClone(f.file.elements);
        show(laid, press(press(whole, first)!.view, second)!.view);
        const lit = litIn(laid);
        if (lit.length !== 1 || lit[0] !== second) lost.push(`${at(f)}: ${first} then ${second}, lit ${lit.join(' and ')}`);
      }
    }
    expect(lost.length, `${lost.length} second presses do not take the light: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);
});
