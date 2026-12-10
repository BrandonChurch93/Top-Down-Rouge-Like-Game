// ROW O2418: THE NEW BADGE OVER MAIN'S STORE IS BOUND TO NOTHING (the keeper's list; the screens app builder's
// line of Dec 10, 2026, 5:30 AM MT; floor reader 7's played proof 690020eb, tests/app/main-new-badge-owed.test.ts,
// red 24 of 24 through the page's own core).
//
// THE PLAN: game-plan/SCREENS-menus.md l.113: "Chest and `STORE`, gold `NEW` over Store ... `NEW` is earned, not a
// sale tag". game-plan/LEAD-RULINGS.md LR430 (l.553): "(2) The gold `badge` ... stands on the thing, on a tab that
// holds one ..., and on Main's entry to that screen. (3) Each clears when nothing under it is new."
//
// WHAT STOOD: the badge is a piece of the composed moments of Main that hold the Resume card or VIEW VICTORY and
// of no other, and the binder neither laid it nor took it off: it told whether a ride is kept or a presentation
// owed, never whether the Store holds a new thing.
//
// THE CURE (rule 24, my pick inside the lent composer): the badge stands in room the planning's module keeps over
// the doors' row only where its view says `new` (research/round7/compose/screens/main_menu.py, `badge_room`), so
// a badge laid by the binder on a file composed without it stands on UPGRADES (computer, iPad: the first green
// try of this file said so). The menu at rest is therefore composed again with the badge (six moments, 72
// files, pipeline/compose/moments/main_menu.py), the binder names that file while the Store holds a new thing
// (`momentOf`, `WITH_NEW`), and takes the badge off the files the planning composed with it when nothing is new.
//
// HELD HERE, on the binder and on every file of Main the page reads (the planning's and the build's, four
// families, three Text sizes):
//   (1) the view of an account says whether the Store holds a new thing, as the Store's own tabs read it
//       (src/ui/binders/store.ts: a thing of the Store that is not yet seen; a found weapon only once revealed);
//   (2) told new, every Main whose STORE takes a press is a file that wears the badge once, across STORE's top
//       edge, over no other control and no other word, in every window at every Text size: the menu alone, each
//       lock tip, VIEW VICTORY, the Resume card and the receipt, under no banner and under the storage banner;
//   (3) told not new, no Main wears it, STORE stands where its file composes it, and nothing else of the file
//       is changed;
//   (4) under the other tab's banner, where STORE takes no press, no badge (PICK, LR430 (2), "Main's entry to
//       that screen": a door that does not open is no entry; the planning's module lays none there);
//   (5) not told (a view made by hand), a file stands as composed; a window told to hold no file with the badge
//       is shown the file without it, and the binder lays none on it (no place is invented).
// No number of the game is typed: every place is a box of a composed file.
import { describe, expect, it, vi } from 'vitest';
import { each } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { emptyKept, openLevel } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import { ABANDONED, EARNED, READ_ONLY, STORE, UNSAVED, VICTORY_BUILT, WITH_NEW, bind, momentOf, screens, viewOf } from '../../../src/ui/binders/main_menu';
import type { MainView, Pending } from '../../../src/ui/binders/main_menu';
import { ITEMS } from '../../../src/ui/binders/store';
import { carried, composedOf, laps, look, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
/** Every file of Main the page reads (src/ui/layouts/main_menu: the planning's and the build's). */
const FILES = carried(SCREEN);
const [NONE, ONE] = [[].length, [SCREEN].length];
/** The badge's word and the door's, by their keys in the data's text. */
const NEW = 'menu.main.new';
const isBadge = (el: LayoutElement): boolean => el.text_key === NEW;
const isDoor = (el: LayoutElement): boolean => el.text_key === STORE;
const badgesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isBadge);
const doorOf = (elements: LayoutElement[]): LayoutElement => [...each(elements)].find(isDoor)!;
/** The windows the files are composed for: a family at a Text size, and the moments each holds. */
const WINDOWS = [...new Set(FILES.map((c) => `${c.family}${c.size}`))].map((key) => {
  const files = FILES.filter((c) => `${c.family}${c.size}` === key);
  return { key, files, moments: [...new Set(files.map((c) => c.moment))] };
});
/** A file whose STORE takes no press: the Main under the other tab's banner. */
const shut = (c: Carried): boolean => doorOf(c.file.elements).state !== undefined;
const REST: MainView = { gold: NONE, open: openLevel(emptyKept()), run: false, doors: [], tip: null };
/** A view for a file: what the badge's laying reads (the banner that shuts the doors), and nothing of the rest. */
const viewFor = (c: Carried, fresh?: boolean): MainView => ({ ...REST, ...(shut(c) ? { trouble: READ_ONLY } : {}), ...(fresh === undefined ? {} : { fresh }) });
/** A file bound as the page binds it: a copy of its elements, the view given, its siblings at hand. */
function shown(of: Carried, view: MainView): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  const sibling = (moment: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
  bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file: { ...of.file, elements }, view, sibling } as BindContext);
  return elements;
}
/** A found weapon of the Store's own list: the thing the rules make new at its reveal. */
const FOUND = ITEMS.find((item) => item.lock.kind === 'reveal')!;
const OWED: Pending = { run_id: EARNED[NONE]!, mount: '', land: '', ending: false };
const account = (more: Partial<Kept>): Kept => ({ ...emptyKept(), ...more });
/** What Main shows whose STORE takes a press: the menu alone, each lock tip, VIEW VICTORY, the Resume card, the receipt; under no banner and under the storage banner. */
const SHOWS: MainView[] = [{}, { trouble: UNSAVED }].flatMap((under) => [
  { ...REST, ...under }, ...EARNED.map((tip) => ({ ...REST, ...under, tip })), { ...REST, ...under, victory: OWED }, { ...REST, ...under, run: true },
  { ...REST, ...under, receipt: { key: ABANDONED, amount: NONE } },
]);
const told = (view: MainView): string => JSON.stringify({ ...view, open: undefined });

describe('the NEW badge over Main\'s STORE (row O2418; LEAD-RULINGS.md LR430)', () => {
  it('the files are read: every window holds each file that wears the badge, and each file that shows the same without it', () => {
    expect(WINDOWS.length).toBeGreaterThan(ONE);
    for (const win of WINDOWS) {
      for (const [plain, worn] of Object.entries(WITH_NEW)) {
        expect(win.moments, `${win.key}: ${plain}`).toContain(plain);
        expect(win.moments, `${win.key}: ${worn}`).toContain(worn);
        expect(badgesOf(win.files.find((c) => c.moment === plain)!.file.elements).length, `${win.key}: ${plain}`).toBe(NONE);
        expect(badgesOf(win.files.find((c) => c.moment === worn)!.file.elements).length, `${win.key}: ${worn}`).toBe(ONE);
      }
    }
    expect(FILES.some(shut)).toBe(true);
    for (const c of FILES.filter(shut)) expect(badgesOf(c.file.elements).length, c.name).toBe(NONE);
  });

  it('(1) the view of an account says whether the Store holds a new thing: a thing of the Store not yet seen, a found weapon only once revealed', () => {
    expect(viewOf(account({ revealed: [FOUND.id], fresh: [FOUND.id] })).fresh).toBe(true);
    expect(viewOf(account({ revealed: [FOUND.id], fresh: [FOUND.id], pending: [OWED] })).fresh).toBe(true);
    expect(viewOf(emptyKept()).fresh).toBe(false);
    expect(viewOf(account({ pending: [OWED] })).fresh).toBe(false);
    expect(viewOf(account({ revealed: [FOUND.id] })).fresh).toBe(false);
    // A found weapon not yet revealed stands on no tile of the Store, and a thing that is none of the Store's is none of this door's.
    expect(viewOf(account({ fresh: [FOUND.id] })).fresh).toBe(false);
    expect(viewOf(account({ fresh: [SCREEN] })).fresh).toBe(false);
  });

  it('(2) told new, every Main whose STORE takes a press is a file that wears the badge once, across STORE\'s top edge, over no other control and no other word', () => {
    let seen = NONE;
    for (const win of WINDOWS) for (const show of SHOWS) {
      const view = { ...show, fresh: true }, at = `${win.key}: ${told(show)}`;
      const c = win.files.find((f) => f.moment === momentOf(view, win.moments));
      expect(c, at).toBeDefined();
      const elements = shown(c!, view);
      expect(badgesOf(elements).length, at).toBe(ONE);
      // As drawn: once, across STORE's upper edge, inside its sides, and over nothing else that is pressed or read.
      const page = composedOf(c!.file, elements);
      const door = page.controls.find((control) => control.id === STORE)!;
      expect(door.enabled, `${at}: STORE takes a press`).toBe(true);
      const part = badgesOf(elements)[NONE]!.part;
      const said = page.items.filter((item) => item.kind === 'text' && page.items.some((plate) => plate.kind !== 'text' && plate.piece?.part === part && JSON.stringify(plate.rect) === JSON.stringify(item.rect)));
      expect(said.length, `${at}: the word on its plate, once`).toBe(ONE);
      const badge = said[NONE]!.rect;
      expect(badge.y, `${at}: its top above STORE's upper edge`).toBeLessThan(door.drawn.y);
      expect(badge.y + badge.height, `${at}: its foot below STORE's upper edge`).toBeGreaterThan(door.drawn.y);
      expect(badge.x, `${at}: inside STORE's left side`).toBeGreaterThanOrEqual(door.drawn.x);
      expect(badge.x + badge.width, `${at}: inside STORE's right side`).toBeLessThanOrEqual(door.drawn.x + door.drawn.width);
      for (const other of page.controls.filter((control) => control.id !== STORE)) expect(laps(badge, other.drawn), `${at}: over the control ${other.id}`).toBe(false);
      for (const word of page.items.filter((item) => item.kind === 'text' && item !== said[NONE] && !laps(item.rect, door.drawn))) expect(laps(badge, word.rect), `${at}: over a word`).toBe(false);
      seen += ONE;
    }
    expect(seen).toBe(WINDOWS.length * SHOWS.length);
  });

  it('(3) told not new, no Main wears the badge, STORE stands where its file composes it, and nothing else of the file is changed', () => {
    for (const win of WINDOWS) for (const show of SHOWS) {
      const view = { ...show, fresh: false };
      const c = win.files.find((f) => f.moment === momentOf(view, win.moments))!;
      expect(badgesOf(shown(c, view)).length, `${win.key}: ${told(show)}`).toBe(NONE);
      // A Main at rest that is not new is the file it was before this row.
      expect(momentOf(view, win.moments), `${win.key}: ${told(show)}`).toBe(momentOf(show, win.moments));
    }
    for (const c of FILES) {
      const elements = shown(c, viewFor(c, false)), as = shown(c, viewFor(c));
      expect(badgesOf(elements).length, c.name).toBe(NONE);
      const door = (file: LayoutElement[]) => composedOf(c.file, file).controls.find((control) => control.id === STORE)!.drawn;
      expect(door(elements), c.name).toEqual(door(c.file.elements));
      // But for the badge and the pair that held it beside the door, the file is as it is bound untold.
      const rest = (file: LayoutElement[]) => look(file).filter((row) => ![...each(as)].some((el) => el.name === (row as unknown[])[NONE] && (isBadge(el) || (el.children ?? []).some(isBadge))));
      expect(rest(elements), c.name).toEqual(rest(as));
    }
  });

  it('(4) under the other tab\'s banner, where STORE takes no press, no file wears the badge though a thing is new', () => {
    for (const win of WINDOWS) for (const show of SHOWS) {
      const view = { ...show, trouble: READ_ONLY, fresh: true };
      const c = win.files.find((f) => f.moment === momentOf(view, win.moments))!;
      expect(shut(c), `${win.key}: ${told(show)}`).toBe(true);
      expect(badgesOf(shown(c, view)).length, `${win.key}: ${told(show)}`).toBe(NONE);
    }
  });

  it('(5) not told, a file stands as composed; a window told to hold no file with the badge is shown the file without it, and no badge is laid on it', () => {
    for (const c of FILES) expect(badgesOf(shown(c, viewFor(c))).length, c.name).toBe(badgesOf(c.file.elements).length);
    const worn = Object.values(WITH_NEW) as string[];
    for (const win of WINDOWS) for (const show of SHOWS) {
      const view = { ...show, fresh: true };
      const without = win.moments.filter((m) => !worn.includes(m));
      const c = win.files.find((f) => f.moment === momentOf(view, without))!;
      expect(c.moment, `${win.key}: ${told(show)}`).toBe(momentOf(show, without));
      expect(badgesOf(shown(c, view)).length, `${win.key}: ${told(show)}`).toBe(badgesOf(c.file.elements).length);
    }
    expect(worn).not.toContain(VICTORY_BUILT);
  });
});
