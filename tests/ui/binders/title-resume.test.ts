// ROW O2617, A RED TEST ALONE (the lead's wh16 of Dec 10, 2026, 7:54 AM MT; written by the weapons' helper as a
// sorter, no file of src touched): THE RETURNING TITLE WITH A RIDE KEPT OFFERS MAIN MENU ALONE.
// THE PLAN:
//  - game-plan/GAME-PLAN-exact-rules.md l.141, I1: "On a returning profile, Title points to Main and, only with
//    a valid active ride, also to Resume as the primary action";
//  - game-plan/SCREENS-menus.md l.7 (the Title's row of the screens' list): "Show first Ride, returning with Main
//    only, and returning with Resume primary plus Main"; l.575: "Returning Title offers Main and, only with a
//    valid active ride, primary Resume";
//  - game-plan/GAME-PLAN-text.md l.335: the text key `menu.title.resume`, `RESUME`, "Only with a valid saved run";
//  - exact rules l.129, H6: under the other tab's banner "starting, resuming ... is disabled there".
// AS MAIN 57b00891 STANDS: src/ui/binders/title.ts `momentOf` tells one moment (`returning_main`) for a
// returning profile with a ride kept and with none; no file of src/ui/layouts/title/ holds the key; `press`
// takes no Resume. Found by the scaffold's builder on stills of the built page (the keeper's row).
// WHAT IS NOT SETTLED HERE AND IS THE OWNER'S: the name of the new moment (the test asks only that it is not
// the moment of a returning profile with no ride), and what the press of RESUME answers (the Resume panel or
// the ride itself: SCREENS-menus.md l.578 names both doors; the test asks only that it is taken).
// PICK (marked): the control's id is the plan's text key, as RIDE and MAIN MENU are theirs in the binder.
// No number of the game is typed: the counts are lengths of lists, the words are the data's, the word of a
// primary door is read off the carried file of the first ride.
import { describe, expect, it, vi } from 'vitest';
import { HELD, MAIN_MENU, RIDE, momentOf, press, screens, viewOf } from '../../../src/ui/binders/title';
import type { TitleView } from '../../../src/ui/binders/title';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import type { LayoutElement } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import { FAMILIES, carried, pressable, G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name: a test that reads carried files (tests/ui/binders/g2-kit.ts).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** PICK: the id of the door, the plan's text key of its word (game-plan/GAME-PLAN-text.md l.335). */
const RESUME = 'menu.title.resume';
const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
/** The three profiles of the plan's row: the first ride, returning with no ride kept, returning with one. */
const FRESH: TitleView = viewOf(emptyKept());
const BACK: TitleView = viewOf({ ...emptyKept(), rides: ONE, run: null });
const KEPT: TitleView = viewOf({ ...emptyKept(), rides: ONE, run: {} });

/** Every element of a file, its children after it. */
function* each(elements: readonly LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) {
    yield el;
    if (el.children !== undefined) yield* each(el.children);
  }
}
const keyed = (elements: readonly LayoutElement[], key: string): LayoutElement | undefined => [...each(elements)].find((el) => el.text_key === key);
/** The word a carried file gives a primary door: the role of RIDE on the Title of the first ride. */
const PRIMARY = keyed(FILES.find((f) => f.moment === momentOf(FRESH))!.file.elements, RIDE)!.role;
/** The files of the moment a returning profile with a ride kept is shown, in one family. */
const kept = (family: string) => FILES.filter((f) => f.moment === momentOf(KEPT) && f.family === family);

describe('O2617: the returning Title with a ride kept (exact rules I1; SCREENS-menus.md l.7, l.575)', () => {
  it('the three views are the plan\'s three, and the data holds the word of the door', () => {
    expect(FRESH).toEqual({ fresh: true, run: false });
    expect(BACK).toEqual({ fresh: false, run: false });
    expect(KEPT).toEqual({ fresh: false, run: true });
    expect(words(RESUME).length).toBeGreaterThan(NONE);
    expect(words(RESUME)).not.toBe(words(MAIN_MENU));
    expect(PRIMARY).toBeDefined();
  });

  it('"returning with Main only, and returning with Resume primary plus Main": a ride kept is a moment of its own', () => {
    expect(momentOf(KEPT)).not.toBe(momentOf(BACK));
    expect(momentOf(KEPT)).not.toBe(momentOf(FRESH));
  });

  it.each(FAMILIES)('that moment is carried for the %s, and on it RESUME and MAIN MENU both take a press', (family) => {
    const files = kept(family);
    expect(files.length, 'the files of the moment in this family').toBeGreaterThan(NONE);
    for (const of of files) {
      const live = pressable(of.file);
      expect(live, `${of.name}: RESUME`).toContain(RESUME);
      expect(live, `${of.name}: MAIN MENU`).toContain(MAIN_MENU);
      expect(live, `${of.name}: no first RIDE on a returning profile`).not.toContain(RIDE);
    }
  });

  it.each(FAMILIES)('"Resume as the primary action": on the %s the door RESUME is the primary one and MAIN MENU is not', (family) => {
    const files = kept(family);
    expect(files.length, 'the files of the moment in this family').toBeGreaterThan(NONE);
    for (const of of files) {
      expect(keyed(of.file.elements, RESUME)?.role, `${of.name}: RESUME`).toBe(PRIMARY);
      expect(keyed(of.file.elements, MAIN_MENU), `${of.name}: MAIN MENU stands`).toBeDefined();
      expect(keyed(of.file.elements, MAIN_MENU)?.role, `${of.name}: MAIN MENU`).not.toBe(PRIMARY);
    }
  });

  it('"only with a valid active ride": with no ride kept no file of the Title holds RESUME live, and the first ride\'s holds none', () => {
    for (const view of [FRESH, BACK]) {
      const files = FILES.filter((f) => f.moment === momentOf(view));
      expect(files.length, momentOf(view)).toBeGreaterThan(NONE);
      for (const of of files) expect(pressable(of.file), of.name).not.toContain(RESUME);
    }
  });

  it('the press: RESUME is taken with a ride kept and with none it is not; MAIN MENU opens Main beside it', () => {
    expect(press(KEPT, RESUME), 'a ride kept').not.toBeNull();
    expect(press(BACK, RESUME), 'returning, no ride kept').toBeNull();
    expect(press(FRESH, RESUME), 'the first ride').toBeNull();
    expect(press(KEPT, MAIN_MENU)).toEqual({ kind: 'open', view: KEPT, screen: OPENS.main });
  });

  it('H6: where another tab holds the game nothing is resumed', () => {
    expect(press({ ...KEPT, trouble: HELD }, RESUME)).toBeNull();
  });
});
