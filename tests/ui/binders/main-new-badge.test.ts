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
// HELD HERE, on the binder and on every file of Main as laid (the planning's and the build's, four families,
// three Text sizes):
//   (1) the view of an account says whether the Store holds a new thing, as the Store's own tabs read it
//       (src/ui/binders/store.ts: a thing of the Store that is not yet seen; a found weapon only once revealed);
//   (2) told new, every Main whose STORE takes a press wears the badge once, on STORE, where the composed files
//       that hold one lay it (the same box against the door, at the same Text size), over no other control and
//       no other word;
//   (3) told not new, no Main wears it, and STORE stands where it stood;
//   (4) under the other tab's banner, where STORE takes no press, no badge (PICK, LR430 (2), "Main's entry to
//       that screen": a door that does not open is no entry; the composed files of that banner lay none);
//   (5) not told (a view made by hand), a file stands as composed; with no sibling at hand a file that holds no
//       badge gains none (no place is invented).
// No number of the game is typed: every place is a box of a composed file.
import { describe, expect, it, vi } from 'vitest';
import { each } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { emptyKept, openLevel } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import { EARNED, READ_ONLY, STORE, bind, screens, viewOf } from '../../../src/ui/binders/main_menu';
import type { MainView, Pending } from '../../../src/ui/binders/main_menu';
import { ITEMS } from '../../../src/ui/binders/store';
import { composedOf, laid, laps, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = laid(SCREEN);
const [NONE, ONE] = [[].length, [SCREEN].length];
/** The badge's word and the door's, by their keys in the data's text. */
const NEW = 'menu.main.new';
const isBadge = (el: LayoutElement): boolean => el.text_key === NEW;
const isDoor = (el: LayoutElement): boolean => el.text_key === STORE;
const badgesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isBadge);
const doorOf = (elements: LayoutElement[]): LayoutElement => [...each(elements)].find(isDoor)!;
/** The list of a tree that holds the badge beside its door, or null: the badge's box is told against that door. */
function besideDoor(elements: LayoutElement[]): { door: LayoutElement; badge: LayoutElement } | null {
  for (const holder of [{ children: elements } as LayoutElement, ...each(elements)]) {
    const kids = holder.children ?? [];
    const door = kids.find(isDoor), badge = kids.find(isBadge);
    if (door !== undefined && badge !== undefined) return { door, badge };
  }
  return null;
}
/** A file whose STORE takes no press: the Main under the other tab's banner. */
const shut = (c: Carried): boolean => doorOf(c.file.elements).state !== undefined;
/** A view for a file: what the badge's laying reads (the banner that shuts the doors, the card), and nothing of the rest. */
const viewFor = (c: Carried, fresh?: boolean): MainView => ({
  gold: NONE, open: openLevel(emptyKept()), run: false, doors: [], tip: null,
  ...(shut(c) ? { trouble: READ_ONLY } : {}), ...(fresh === undefined ? {} : { fresh }),
});
const sibling = (of: Carried) => (moment: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
/** A file bound as the page binds it: a copy of its elements, the view given, its siblings at hand (or none). */
function shown(of: Carried, view: MainView, alone = false): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file: { ...of.file, elements }, view, ...(alone ? {} : { sibling: sibling(of) }) } as BindContext);
  return elements;
}
/** The composed files that hold the badge, and the box each lays it in against its door: one of a family at a Text size. */
const MODELS = FILES.filter((c) => besideDoor(c.file.elements) !== null);
const modelOf = (c: Carried): LayoutElement => besideDoor(MODELS.find((m) => m.family === c.family && m.size === c.size)!.file.elements)!.badge;
/** A found weapon of the Store's own list: the thing the rules make new at its reveal. */
const FOUND = ITEMS.find((item) => item.lock.kind === 'reveal')!;
const OWED: Pending = { run_id: EARNED[NONE]!, mount: '', land: '', ending: false };
const account = (more: Partial<Kept>): Kept => ({ ...emptyKept(), ...more });

describe('the NEW badge over Main\'s STORE (row O2418; LEAD-RULINGS.md LR430)', () => {
  it('the files are read: every family at every Text size holds a composed badge beside its door, each in one box against that door', () => {
    expect(FILES.length).toBeGreaterThan(NONE);
    for (const family of new Set(FILES.map((c) => c.family))) for (const size of new Set(FILES.map((c) => c.size))) {
      const boxes = MODELS.filter((m) => m.family === family && m.size === size).map((m) => JSON.stringify(besideDoor(m.file.elements)!.badge.box));
      expect(boxes.length, `${family}${size}`).toBeGreaterThan(NONE);
      expect(new Set(boxes).size, `${family}${size}: one box`).toBe(ONE);
    }
    expect(FILES.some(shut)).toBe(true);
    expect(FILES.some((c) => !shut(c) && besideDoor(c.file.elements) === null)).toBe(true);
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

  it('(2) told new, every Main whose STORE takes a press wears the badge once, on STORE, where the composed files lay it, over no other control and no other word', () => {
    let seen = NONE;
    for (const c of FILES.filter((f) => !shut(f))) {
      const elements = shown(c, viewFor(c, true));
      expect(badgesOf(elements).length, c.name).toBe(ONE);
      const beside = besideDoor(elements);
      expect(beside, `${c.name}: beside its door`).not.toBeNull();
      const model = modelOf(c);
      expect(beside!.badge.box, `${c.name}: the composed box against the door`).toEqual(model.box);
      expect(beside!.badge.part, c.name).toBe(model.part);
      // As drawn: once, across STORE's upper edge, and over nothing else that is pressed or read.
      const page = composedOf(c.file, elements), before = composedOf(c.file);
      const door = page.controls.find((control) => control.id === STORE)!;
      expect(door.enabled, `${c.name}: STORE takes a press`).toBe(true);
      expect(door.drawn, `${c.name}: STORE stands where it stood`).toEqual(before.controls.find((control) => control.id === STORE)!.drawn);
      const said = page.items.filter((item) => item.kind === 'text' && item.rect.width > NONE && page.items.some((plate) => plate.kind !== 'text' && plate.piece?.part === model.part && JSON.stringify(plate.rect) === JSON.stringify(item.rect)));
      expect(said.length, `${c.name}: the word on its plate, once`).toBe(ONE);
      const badge = said[NONE]!.rect;
      expect(badge.y, `${c.name}: its top above STORE's upper edge`).toBeLessThan(door.drawn.y);
      expect(badge.y + badge.height, `${c.name}: its foot below STORE's upper edge`).toBeGreaterThan(door.drawn.y);
      expect(badge.x, `${c.name}: inside STORE's left side`).toBeGreaterThanOrEqual(door.drawn.x);
      expect(badge.x + badge.width, `${c.name}: inside STORE's right side`).toBeLessThanOrEqual(door.drawn.x + door.drawn.width);
      for (const other of page.controls.filter((control) => control.id !== STORE)) expect(laps(badge, other.drawn), `${c.name}: over the control ${other.id}`).toBe(false);
      for (const word of page.items.filter((item) => item.kind === 'text' && item !== said[NONE] && !laps(item.rect, door.drawn))) expect(laps(badge, word.rect), `${c.name}: over a word`).toBe(false);
      seen += ONE;
    }
    expect(seen).toBeGreaterThan(MODELS.length);
  });

  it('(3) told not new, no Main wears the badge, and STORE stands where it stood', () => {
    for (const c of FILES) {
      const elements = shown(c, viewFor(c, false));
      expect(badgesOf(elements).length, c.name).toBe(NONE);
      const door = (file: LayoutElement[]) => composedOf(c.file, file).controls.find((control) => control.id === STORE)!.drawn;
      expect(door(elements), c.name).toEqual(door(c.file.elements));
    }
  });

  it('(4) under the other tab\'s banner, where STORE takes no press, no badge stands though a thing is new', () => {
    const under = FILES.filter(shut);
    expect(under.length).toBeGreaterThan(NONE);
    for (const c of under) expect(badgesOf(shown(c, viewFor(c, true))).length, c.name).toBe(NONE);
  });

  it('(5) not told, a file stands as composed; with no sibling at hand a file that holds no badge gains none', () => {
    for (const c of FILES) {
      expect(badgesOf(shown(c, viewFor(c))).length, c.name).toBe(badgesOf(c.file.elements).length);
      if (besideDoor(c.file.elements) === null) expect(badgesOf(shown(c, viewFor(c, true), true)).length, `${c.name}, alone`).toBe(NONE);
    }
  });
});
