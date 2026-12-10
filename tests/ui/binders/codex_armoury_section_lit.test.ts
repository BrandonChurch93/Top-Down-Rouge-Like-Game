// THE ARMOURY'S SECTION PRESSED IS THE SECTION LIT. A failing test alone (no file of src is moved by it; the cure
// is the binder's owner's, src/ui/binders/codex_armoury.ts), by the screens app builder's order of Dec 10, 2026,
// 12:14 PM MT: "the failing test alone for (1), the Armoury's section pressed is the section lit, in a new file
// of tests/ui/binders, no file of src".
//
// THE PLAN'S LINES:
//   game-plan/LEAD-RULINGS.md l.666, LR507 (3): "Four chips jump one list of picture tiles (`codex_armoury Q3`)."
//   research/round7/compose/look/codex_armoury/RULES.md l.22: "The chips jump the list and the lit chip follows
//     the section in view (`codex_armoury Q3`)."
//   the same file l.63, rule 25: "Four chips jump the one list; ... the lit chip follows the section in view, as
//     the Bestiary's land row does".
//   the same file l.64, rule 26: "The first section carries no head on any of the four shapes: the lit chip over
//     the list names it."
//
// WHAT WAS SEEN (MEASURED Dec 10, 2026 on the built page of 8599b26c, tests/app/codex-chips-page-check.mjs, the
// two phones at Text 125 and 150, the moment `early`): after a press of `Evolved Forms`, `Relics` or `Fusions`
// the chip pressed is not the one lit; `Weapons` stays lit, as its file wrote it. READ in the binder: `press`
// answers a section's chip with the view's `section` and `show` reads that word nowhere.
//
// WHAT IS HELD: on every carried file of the Armoury, for each of the four chips, the binder laid with the view
// that its own `press` gives for that chip lights that chip and no other.
// SAID AND HELD BY NO LINE: how many files and presses were walked and at how many the chip pressed was lit.
//
// PICKS of this test (its own):
//   PICK (the rule speaks of "the section in view"; the same line says "The chips jump the list", so after a
//     press the section in view is the section pressed): the test holds the binder alone, with the view `press`
//     gives. A cure that lights the chip by where the list stands, and not by the view's `section`, leaves this
//     file red: it is then to be laid again on that road. To undo: remove this file.
//   PICK (how the lit chip is read): as tests/ui/binders/codex_bestiary_lands.test.ts reads the land row's, "the
//     one whose look no other chip of the row wears"; no state's name is typed.
//   PICK (the account): every weapon revealed and every evolved form and fusion made, so that the entry each
//     file was composed with is met and `show` lays every file (it throws for a detail of an entry not met).
//   The row is found, not named: the one element whose children carry the four chips' keys.
// NOT HELD HERE: that the list goes to the section pressed (the page's own matter, no binder's).
// No number of the game is typed: the chips are the binder's `SECTION_CHIPS`, the files are the carried ones.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { SECTION_CHIPS, entries, foundWeapons, press, sectionOf, show, shownView } from '../../../src/ui/binders/codex_armoury';
import type { ArmouryView } from '../../../src/ui/binders/codex_armoury';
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

describe('the Armoury: the section pressed is the section lit', () => {
  it('every carried file holds the four chips in one row, one of them lit', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      expect(chipsOf(f.file.elements).map((c) => c.text_key), at(f)).toEqual(CHIPS);
      expect(litIn(f.file.elements).length, at(f)).toBe(1);
    }
  }, READS_FILES_MS);

  it('after a press of a chip the binder lights that chip and no other, on every carried file', () => {
    const lost: string[] = [];
    let presses = 0;
    for (const f of files) {
      for (const chip of CHIPS) {
        const step = press(whole, chip);
        expect(step === null ? null : step.kind, chip).toBe('stay');
        const laid = structuredClone(f.file.elements);
        show(laid, step!.view);
        presses += 1;
        const lit = litIn(laid);
        if (lit.length !== 1 || lit[0] !== chip) lost.push(`${at(f)}: pressed ${chip}, lit ${lit.length === 0 ? 'none alone' : lit.join(' and ')}`);
      }
    }
    console.log(`armoury sections: the chip pressed is the one lit at ${presses - lost.length} of ${presses} presses on ${files.length} carried files`);
    expect(lost.length, `${lost.length} of ${presses} presses do not light the chip pressed: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);
});
