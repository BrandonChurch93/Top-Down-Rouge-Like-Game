// A LOCKED DOOR OF MAIN SAYS WHAT OPENS IT WHERE VIEW VICTORY STANDS TOO (the keeper's row of rev 278, thing (a):
// "a lock tip beside VIEW VICTORY is composed by no file", seen by the second screens helper, Dec 10, 2026).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. Main with VIEW VICTORY, the show of a lord's first fall still owed.
// STABLE and CODEX stand locked. A press on either is taken and nothing is shown: no lock line, no tip. With
// no show owed the same press shows the door's lock line.
//
// THE PLAN. game-plan/SCREENS-menus.md l.576, the row of the Main menu: "Codex remains a visible lock before the
// first boss kill; Stable before the first mutation. Selecting a locked entry opens the `tooltip` part with its
// lock line (`menu.main.codex_lock`, `menu.main.stable_lock`; LR243)". game-plan/GAME-PLAN-exact-rules.md l.145
// (I3): "Show Codex locked with the first boss kill condition and Stable locked with the first mutation
// condition until earned"; "show what opens them on focus or tap". game-plan/GAME-PLAN-systems.md l.544: "locked
// entries show a lock and what opens them (D47)". game-plan/rulings/LR500.md l.11 (3): "A locked door's reason
// keeps no room of its own: in the `tooltip` part above its door, else below". None of the four excepts a Main
// on which VIEW VICTORY stands.
//
// WHAT MAIN DOES (READ in src/ui/binders/main_menu.ts, the words over `momentOf`: "NOT SHOWN, for no file of Main
// is composed with them: ... a lock tip beside VIEW VICTORY (there VIEW VICTORY is shown, as the gold control,
// and the tip is not)"): a view with a show owed takes the file of VIEW VICTORY whatever tip is open, and no
// such file holds a lock line. The press itself is taken and the view holds the tip (the clause kept below).
// NOT MEASURED by this file: a built page, and whether a ridden save reaches a Main with a show owed.
//
// THE SIBLING: with a ride kept the same press shows nothing beside the Resume card (the keeper's row O2838;
// floor reader 6's tests/ui/binders/main-tip-beside-card.test.ts on a head that is not main, whose way of
// reading this file follows). THE CLAUSES ask what a player reads: the words the composer draws of the file the
// binder names for the view, bound with that view. No moment is named, and no word or number of the game is
// typed here; how the tip is laid beside VIEW VICTORY is the cure's.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { BindContext } from '../../../src/ui/bind';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { EARNED, VIEW_VICTORY, bind, doorKey, lockKey, momentOf, press, screens } from '../../../src/ui/binders/main_menu';
import type { Door, MainView, Pending } from '../../../src/ui/binders/main_menu';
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
/** A Main of a profile that has earned neither door, with no ride kept. */
const LOCKED: MainView = { gold: NONE, open: openLevel(emptyKept()), run: false, doors: [], tip: null };
/** A show owed: it points to its settled run and holds nothing else unseen (the run's name is this file's own). */
const OWED: Pending = { run_id: SCREEN, mount: '', land: '', ending: false };
/** No trouble of the save, and each. */
const TROUBLES: readonly (Banner | undefined)[] = [undefined, ...BANNERS];
const under = (trouble: Banner | undefined): Partial<MainView> => (trouble === undefined ? {} : { trouble });
const owing = (owed: boolean): Partial<MainView> => (owed ? { victory: OWED } : {});

/** Another moment's file of the same family and Text size, as the page hands it to a binder. */
const siblingOf = (of: Carried) => (moment: string): LayoutFile | null => FILES.find((f) => f.moment === moment && f.family === of.family && f.size === of.size)?.file ?? null;
/** The words a player reads of a view in one window family at one Text size: null where no file is carried for it. */
function read(view: MainView, family: string, size: string): string[] | null {
  // The moments the screen holds in this window, as the road hands them (src/app/roads.ts, the row of Main).
  const held = FILES.filter((f) => f.family === family && f.size === size);
  const moment = momentOf(view, held.map((f) => f.moment));
  const of = held.find((f) => f.moment === moment);
  if (of === undefined) return null;
  const elements: LayoutElement[] = structuredClone(of.file.elements);
  bind(elements, { ...contextOf(SCREEN, of, elements, view), sibling: siblingOf(of) } as BindContext);
  return composedOf(of.file, elements).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
}
/** Every window family, Text size and trouble, by name. */
const PLACES = TROUBLES.flatMap((trouble) => FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ trouble, family, size, name: `${family}${size}, ${trouble ?? 'no trouble'}` }))));
/** Where a view with a door's tip open does not say that door's lock line. */
function silent(owed: boolean, door: Door): string[] {
  const wrong: string[] = [];
  for (const { trouble, family, size, name } of PLACES) {
    const texts = read({ ...LOCKED, ...under(trouble), ...owing(owed), tip: door }, family, size);
    if (texts === null) wrong.push(`${name}: no file`); else if (!texts.includes(words(lockKey(door)))) wrong.push(name);
  }
  return wrong;
}

describe('a locked door of Main and its lock line where VIEW VICTORY stands (SCREENS-menus.md l.576; exact rules I3, l.145)', () => {
  beforeAll(async () => { await widths(); });

  it('kept: with a show owed and no tip open, Main reads VIEW VICTORY in every window and under every trouble', () => {
    const wrong: string[] = [];
    for (const { trouble, family, size, name } of PLACES) {
      const texts = read({ ...LOCKED, ...under(trouble), ...owing(true) }, family, size);
      if (texts === null) wrong.push(`${name}: no file`); else if (!texts.includes(words(VIEW_VICTORY))) wrong.push(name);
    }
    expect(wrong).toEqual([]);
  });

  it('kept: with a show owed, a press on a locked door is taken, the screen stays and the view holds that door\'s tip', () => {
    for (const door of EARNED) for (const trouble of TROUBLES) {
      const view: MainView = { ...LOCKED, ...under(trouble), ...owing(true) };
      expect(press(view, doorKey(door)), `${door}, ${trouble ?? 'no trouble'}`).toEqual({ kind: 'stay', view: { ...view, tip: door } });
    }
  });

  for (const door of EARNED) {
    it(`kept: with no show owed, the open tip of ${door} says "${words(lockKey(door))}" in every window and under every trouble`, () => {
      expect(silent(false, door)).toEqual([]);
    });

    it(`with a show owed, the open tip of ${door} says "${words(lockKey(door))}" too`, () => {
      expect(silent(true, door)).toEqual([]);
    });
  }

  it('kept: the tip takes nothing from a Main with a show owed: every word it reads without a tip it reads with one', () => {
    const wrong: string[] = [];
    for (const door of EARNED) for (const { trouble, family, size, name } of PLACES) {
      const plain = read({ ...LOCKED, ...under(trouble), ...owing(true) }, family, size);
      const tipped = read({ ...LOCKED, ...under(trouble), ...owing(true), tip: door }, family, size);
      if (plain === null || tipped === null) { wrong.push(`${name}: no file`); continue; }
      const lost = plain.filter((text) => !tipped.includes(text));
      if (lost.length > NONE) wrong.push(`${door}, ${name}: lost ${lost.join(' | ')}`);
    }
    expect(wrong).toEqual([]);
  });
});
