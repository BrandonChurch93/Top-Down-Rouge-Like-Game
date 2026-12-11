// A LOCKED DOOR OF MAIN SAYS WHAT OPENS IT WHERE A RIDE IS KEPT TOO (the keeper's row O2838, Dec 10, 2026).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. Main with the Resume card of a ride kept. STABLE and CODEX stand
// locked. A press on either is taken and nothing is shown: no lock line, no tip. With no ride kept the same
// press shows "Trigger your first mutation" or "Defeat your first boss".
//
// THE PLAN. game-plan/SCREENS-menus.md l.576, the row of the Main menu: "Codex remains a visible lock before the
// first boss kill; Stable before the first mutation. Selecting a locked entry opens the `tooltip` part with its
// lock line (`menu.main.codex_lock`, `menu.main.stable_lock`; LR243)". game-plan/GAME-PLAN-exact-rules.md l.145
// (I3): "Locked map stops, mounts, shop entries and the like show what opens them on focus or tap". Neither line
// excepts a Main that holds a ride.
//
// WHAT THE HEAD DOES (READ in src/ui/binders/main_menu.ts, the words over `momentOf`: "NOT SHOWN, for no file of
// Main is composed with them: a lock tip ... beside the Resume card"): a view with a ride kept takes the file of
// the Resume card whatever tip is open, and no such file holds a lock line.
// WHERE A PAGE REACHES IT (MEASURED by a reader's script on built pages, not by this file): on the built page of
// main 57b00891, in the four windows, a ride kept in the store put no Resume card on Main by any of three ways
// tried (a ride paused and the page loaded again; another page of the browser that reads only; that page after
// Take over), and the lock lines showed in each. On the built page of 636e1f11 (the app builder's line, not
// landed), wide window, Main holds the card and the press shows nothing. So main's page does not reach the
// fault today; the head that brings the card to Main does.
//
// TWO CLAUSES MORE, the second screens' helper's (the binder's owner, Dec 10, 2026), of the same plan lines: the
// dark card of a ride the build cannot read (exact rules H9; row O2618) stands in the Resume card's room, and so
// does the receipt of a ride just abandoned (LEAD-RULINGS.md LR385: it "stays until the player leaves Main"), each
// on a file of the card. Beside either a locked door said nothing; and the receipt's own line must stay read.
//
// THE CLAUSES ask what a player reads: the words the composer draws of the file the binder names for the view,
// bound with that view. No moment is named, and no word or number of the game is typed here.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { BindContext } from '../../../src/ui/bind';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { ABANDONED, EARNED, bind, lockKey, momentOf, screens } from '../../../src/ui/binders/main_menu';
import type { Door, MainView } from '../../../src/ui/binders/main_menu';
import { emptyKept, openLevel } from '../../../src/ui/binders/g2/account';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, carried, composedOf, contextOf, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name: each reads the carried files (tests/ui/binders/g2-kit.ts).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
/** A Main of a profile that has earned neither door. */
const LOCKED: MainView = { gold: NONE, open: openLevel(emptyKept()), run: false, doors: [], tip: null };
/** No trouble of the save, and each. */
const TROUBLES: readonly (Banner | undefined)[] = [undefined, ...BANNERS];
const under = (trouble: Banner | undefined): Partial<MainView> => (trouble === undefined ? {} : { trouble });

/** Another moment's file of the same family and Text size, as the page hands it to a binder. */
const siblingOf = (of: Carried) => (moment: string): LayoutFile | null => FILES.find((f) => f.moment === moment && f.family === of.family && f.size === of.size)?.file ?? null;
/** The words a player reads of a view in one window family at one Text size: null where no file is carried for it. */
function read(view: MainView, family: string, size: string): string[] | null {
  const moment = momentOf(view);
  const of = FILES.find((f) => f.moment === moment && f.family === family && f.size === size);
  if (of === undefined) return null;
  const elements: LayoutElement[] = structuredClone(of.file.elements);
  bind(elements, { ...contextOf(SCREEN, of, elements, view), sibling: siblingOf(of) } as BindContext);
  return composedOf(of.file, elements).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
}
/** Where a view does not say a door's lock line, by window family, Text size and trouble. */
function silent(ride: boolean, door: Door, more: Partial<MainView> = {}): string[] {
  const wrong: string[] = [];
  for (const trouble of TROUBLES) for (const family of FAMILIES) for (const size of TEXT_SIZES) {
    const texts = read({ ...LOCKED, ...more, ...under(trouble), run: ride, tip: door }, family, size);
    const place = `${family}${size}, ${trouble ?? 'no trouble'}`;
    if (texts === null) wrong.push(`${place}: no file`); else if (!texts.includes(words(lockKey(door)))) wrong.push(place);
  }
  return wrong;
}

describe('a locked door of Main and its lock line (SCREENS-menus.md l.576; exact rules I3, l.145)', () => {
  beforeAll(async () => { await widths(); });

  for (const door of EARNED) {
    it(`kept: with no ride kept, the open tip of ${door} says "${words(lockKey(door))}" in every window and under every trouble`, () => {
      expect(silent(false, door)).toEqual([]);
    });

    it(`with a ride kept, the open tip of ${door} says "${words(lockKey(door))}" too`, () => {
      expect(silent(true, door)).toEqual([]);
    });
  }

  for (const door of EARNED) {
    it(`with a ride kept that the build cannot read (the dark card), the open tip of ${door} says its lock line too`, () => {
      expect(silent(true, door, { unread: true })).toEqual([]);
    });

    it(`with the receipt of a ride just abandoned in the card's room, the open tip of ${door} says its lock line too, and the receipt stays read`, () => {
      const receipt = { key: ABANDONED, amount: EARNED.length };
      expect(silent(false, door, { receipt })).toEqual([]);
      const wrong: string[] = [];
      for (const trouble of TROUBLES) for (const family of FAMILIES) for (const size of TEXT_SIZES) {
        const plain = read({ ...LOCKED, ...under(trouble), receipt }, family, size);
        const tipped = read({ ...LOCKED, ...under(trouble), receipt, tip: door }, family, size);
        const lost = (plain ?? []).filter((text) => !(tipped ?? []).includes(text));
        if (plain === null || tipped === null || lost.length > NONE) wrong.push(`${family}${size}, ${trouble ?? 'no trouble'}: lost ${lost.join(' | ')}`);
      }
      expect(wrong).toEqual([]);
    });
  }

  it('kept: the tip takes nothing from a Main that holds a ride: every word it reads without a tip it reads with one', () => {
    const wrong: string[] = [];
    for (const door of EARNED) for (const trouble of TROUBLES) for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const plain = read({ ...LOCKED, ...under(trouble), run: true }, family, size);
      const tipped = read({ ...LOCKED, ...under(trouble), run: true, tip: door }, family, size);
      if (plain === null || tipped === null) { wrong.push(`${family}${size}, ${trouble ?? 'no trouble'}: no file`); continue; }
      const lost = plain.filter((text) => !tipped.includes(text));
      if (lost.length > NONE) wrong.push(`${door}, ${family}${size}, ${trouble ?? 'no trouble'}: lost ${lost.join(' | ')}`);
    }
    expect(wrong).toEqual([]);
  });
});
