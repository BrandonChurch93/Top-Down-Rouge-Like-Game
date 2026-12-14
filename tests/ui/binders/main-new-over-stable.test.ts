// THE NEW MARK OVER MAIN'S STABLE (the map's row O2722, G2's half, piece C of three).
// THE PLAN: game-plan/LEAD-RULINGS.md LR247 with LR430: "the NEW badge stands on the new thing, on a tab that
// holds one and on Main's entry to that screen, from the moment the thing is revealed, won or granted until the
// player has focused it once."; LR430 (3): "Each clears when nothing under it is new".
// THE FAULT: a mount won is written into the account's list of the new (src/app/settle.ts), and Main tells the
// Store's new things alone (src/ui/binders/main_menu.ts, `fresh: holdsNew(account)`): a mount won shows nothing
// on Main's entry to the Stable.
// WHAT IS HELD HERE, under Node, with no page, on the carried files of Main in every window:
//   1. the view of an account says whether the Stable holds a new mount, and says nothing where it holds none.
//   2. told so, with STABLE earned, every Main whose doors take a press shows the badge once across STABLE's top
//      edge, inside its sides, over no other control and no other word: as large as the file's own badge over
//      STORE, as far in from its door's right side and as high over its door's top; and STORE wears its own or
//      none as the Store's mark says, as before. No lock tip open in a carried file lies on that place (row
//      O3742: the composer keeps the tip clear of it, pipeline/compose/moments/main_menu.py, `place`), so STABLE
//      wears its badge under every open tip.
//   2b. a made case, the guard the binder keeps (its second PICK): a file whose open lock tip is moved onto that
//      place, and STABLE wears none while that tip is open; the same file unmoved wears it.
//   3. a STABLE that is not earned wears none, whatever the account's list holds.
// NOT HELD HERE: the page as drawn; the Main under the other tab's banner (no file there wears a badge and no
// door there takes a press: tests/ui/binders/main-new-badge.test.ts, clause 4). No word and no number of the game
// is typed: the doors, the mounts and the things are read by name.
import { describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { emptyKept, openLevel } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import { ABANDONED, EARNED, STORE, UNSAVED, bind, doorKey, lockKey, momentOf, screens, viewOf } from '../../../src/ui/binders/main_menu';
import type { Door, MainView, Pending } from '../../../src/ui/binders/main_menu';
import { MOUNTS, screens as stableScreens } from '../../../src/ui/binders/stable';
import { ITEMS } from '../../../src/ui/binders/store';
import { G2_READS_FILES_MS, carried, composedOf, laps } from './g2-kit';
import type { Carried } from './g2-kit';

/** The view with what this row adds, read loosely so that the file is typed before and after the cure. */
type Marked = MainView & { freshStable?: boolean };
const marked = (view: MainView): Marked => view;
const SCREEN = screens[0];
const FILES = carried(SCREEN);
const [NONE, ONE] = [[].length, [SCREEN].length];
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** Main's door to the Stable: the earned door of the Stable's own name. */
const STABLE = EARNED.find((door) => door === stableScreens[NONE]) as Door;
const STABLE_KEY = doorKey(STABLE);
const NEW = 'menu.main.new';
const isBadge = (el: LayoutElement): boolean => el.text_key === NEW;
const badgesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isBadge);
const WINDOWS = [...new Set(FILES.map((c) => `${c.family}${c.size}`))].map((key) => {
  const files = FILES.filter((c) => `${c.family}${c.size}` === key);
  return { key, files, moments: [...new Set(files.map((c) => c.moment))] };
});
const account = (more: Partial<Kept>): Kept => ({ ...emptyKept(), ...more });
const FOUND = ITEMS.find((item) => item.lock.kind === 'reveal')!;
const OWED: Pending = { run_id: EARNED[NONE]!, mount: '', land: '', ending: false };
const rest = (doors: readonly Door[]): MainView => ({ gold: NONE, open: openLevel(emptyKept()), run: false, doors, tip: null });
/** What Main shows whose doors take a press, STABLE earned: the menu alone, the lock tip of each door not earned, VIEW VICTORY, the Resume card, the receipt; under no banner and under the storage banner. */
const SHOWS: MainView[] = [{}, { trouble: UNSAVED }].flatMap((under) => [
  { ...rest([STABLE]), ...under }, ...EARNED.filter((door) => door !== STABLE).map((tip) => ({ ...rest([STABLE]), ...under, tip })),
  { ...rest([STABLE]), ...under, victory: OWED }, { ...rest([STABLE]), ...under, run: true }, { ...rest([STABLE]), ...under, receipt: { key: ABANDONED, amount: NONE } },
]);
const told = (view: MainView): string => JSON.stringify({ ...view, open: undefined });
function shown(of: Carried, view: MainView): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  const sibling = (moment: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
  bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file: { ...of.file, elements }, view, sibling } as BindContext);
  return elements;
}
interface Rect { x: number; y: number; width: number; height: number }
/** A Main as composed for a view in a window: its badges as drawn (the word on its plate) and its two doors. */
function pageOf(win: (typeof WINDOWS)[number], view: MainView): { badges: Rect[]; store: Rect; stable: Rect; controls: { id: string; drawn: Rect }[]; words: Rect[]; count: number } | null {
  const c = win.files.find((f) => f.moment === momentOf(view, win.moments));
  if (c === undefined) return null;
  const elements = shown(c, view);
  const page = composedOf(c.file, elements);
  const part = badgesOf(c.file.elements)[NONE]?.part ?? badgesOf(elements)[NONE]?.part;
  const said = page.items.filter((item) => item.kind === 'text' && page.items.some((plate) => plate.kind !== 'text' && plate.piece?.part === part && JSON.stringify(plate.rect) === JSON.stringify(item.rect)));
  const door = (id: string): Rect => page.controls.find((control) => control.id === id)!.drawn;
  return { badges: said.map((item) => item.rect), store: door(STORE), stable: door(STABLE_KEY), controls: page.controls, words: page.items.filter((item) => item.kind === 'text' && !said.includes(item)).map((item) => item.rect), count: badgesOf(elements).length };
}
const right = (r: Rect): number => r.x + r.width;
/** The holder of a lock tip's line: what the binder reads as the open tip (src/ui/binders/main_menu.ts, layStableBadge). */
const holdsLine = (el: LayoutElement): boolean => (el.children ?? []).some((kid) => EARNED.some((door) => kid.text_key === lockKey(door)));
/** An element with its corner on the page (a held element's box is told from its holder's corner); null where none is such. */
function onPage(list: LayoutElement[], is: (el: LayoutElement) => boolean, left = NONE, top = NONE): { el: LayoutElement; x: number; y: number } | null {
  for (const el of list) {
    if (el.box === undefined) continue;
    const [x, y] = [left + el.box[NONE]!, top + el.box[ONE]!];
    if (is(el)) return { el, x, y };
    const held = onPage(el.children ?? [], is, x, y);
    if (held !== null) return held;
  }
  return null;
}

describe('the NEW badge over Main\'s STABLE (row O2722, piece C; LEAD-RULINGS.md LR430)', () => {
  it('the fixture: the Stable\'s door is one of Main\'s earned doors, there are mounts, and the Store has a thing of its own', () => {
    expect(STABLE).toBeDefined();
    expect(MOUNTS.length).toBeGreaterThan(NONE);
    expect(MOUNTS.some((m) => m.id === FOUND.id)).toBe(false);
    expect(WINDOWS.length).toBeGreaterThan(NONE);
  });

  it('(1) the view of an account says whether the Stable holds a new mount, and says nothing where it holds none', () => {
    for (const m of MOUNTS) {
      const view = marked(viewOf(account({ fresh: [m.id] })));
      expect(view.freshStable, m.id).toBe(true);
      // A mount is none of the Store's: STORE's own mark stays as it was.
      expect(view.fresh, m.id).toBe(false);
    }
    for (const kept of [emptyKept(), account({ fresh: [] }), account({ revealed: [FOUND.id], fresh: [FOUND.id] }), account({ fresh: [SCREEN] })]) expect('freshStable' in viewOf(kept)).toBe(false);
  });

  it('(2) told so, with STABLE earned, every Main whose doors take a press shows the badge once across STABLE\'s top edge, as STORE wears its own; and no open lock tip of a carried file lies on its place', () => {
    let [seen, tipped] = [NONE, NONE];
    for (const win of WINDOWS) for (const show of SHOWS) for (const fresh of [true, false, undefined]) {
      const store = fresh === undefined ? {} : { fresh }, at = `${win.key}: ${told(show)} store ${String(fresh)}`;
      // The page as it is today with the Store's mark set: the measure of the file's own badge over STORE.
      const own = pageOf(win, { ...show, fresh: true });
      expect(own, at).not.toBeNull();
      expect(own!.badges.length, `${at}: the file's own badge`).toBe(ONE);
      const page = pageOf(win, { ...show, ...store, freshStable: true } as MainView);
      expect(page, at).not.toBeNull();
      const over = page!.badges.filter((badge) => laps(badge, page!.stable));
      const was = own!.badges[NONE]!;
      // Where the badge would stand: STORE's own, moved from its door's right side to STABLE's.
      const place: Rect = { ...was, x: right(own!.stable) - (right(own!.store) - right(was)) - was.width };
      const tip = show.tip !== null && own!.words.some((word) => !laps(word, own!.stable) && laps(place, word));
      if (show.tip !== null) tipped += ONE;
      expect(page!.badges.filter((badge) => laps(badge, page!.store)).length, `${at}: STORE's own`).toBe(fresh === false ? NONE : ONE);
      // Row O3742: the composer keeps an open lock tip clear of this place, so no carried file makes the binder yield (2b holds the yield).
      expect(tip, `${at}: an open tip on STABLE's place`).toBe(false);
      expect(over.length, `${at}: one badge on STABLE`).toBe(ONE);
      expect(page!.count, `${at}: badges in the file`).toBe(fresh === false ? ONE : ONE + ONE);
      const badge = over[NONE]!;
      expect(page!.stable.y, `${at}: the doors in one row`).toBeCloseTo(own!.store.y);
      expect(badge.y, `${at}: its top above STABLE's upper edge`).toBeLessThan(page!.stable.y);
      expect(badge.y + badge.height, `${at}: its foot below STABLE's upper edge`).toBeGreaterThan(page!.stable.y);
      expect(badge.x, `${at}: inside STABLE's left side`).toBeGreaterThanOrEqual(page!.stable.x);
      expect(right(badge), `${at}: inside STABLE's right side`).toBeLessThanOrEqual(right(page!.stable));
      expect(Math.abs(badge.width - was.width) + Math.abs(badge.height - was.height), `${at}: as large as STORE's`).toBeLessThan(HAIR);
      expect(Math.abs(badge.y - was.y), `${at}: as high over its door`).toBeLessThan(HAIR);
      expect(Math.abs(right(page!.stable) - right(badge) - (right(own!.store) - right(was))), `${at}: as far in from its door's right side`).toBeLessThan(HAIR);
      for (const other of page!.controls.filter((control) => control.id !== STABLE_KEY)) expect(laps(badge, other.drawn), `${at}: over the control ${other.id}`).toBe(false);
      for (const word of page!.words.filter((rect) => !laps(rect, page!.stable))) expect(laps(badge, word), `${at}: over a word`).toBe(false);
      seen += ONE;
    }
    expect(seen).toBe(WINDOWS.length * SHOWS.length * [true, false, undefined].length);
    // There are open tips among them: the clause is not idle.
    expect(tipped).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('(2b) a made case, the guard the binder keeps: a file whose open lock tip is moved onto STABLE\'s place, and STABLE wears none while that tip is open', () => {
    let made = NONE;
    const tipped = SHOWS.filter((s) => s.tip !== null);
    for (const win of WINDOWS) for (const show of tipped) {
      const view = { ...show, fresh: true, freshStable: true } as MainView, at = `${win.key}: ${told(show)}`;
      const c = win.files.find((f) => f.moment === momentOf(view, win.moments));
      expect(c, at).toBeDefined();
      const moved = structuredClone(c!.file.elements);
      const [tip, store, stable, badge] = [onPage(moved, holdsLine), onPage(moved, (el) => el.text_key === STORE), onPage(moved, (el) => el.text_key === STABLE_KEY), onPage(moved, isBadge)];
      expect(tip !== null && store !== null && stable !== null && badge !== null, `${at}: the tip's holder, the two doors and STORE's badge in the file`).toBe(true);
      if (tip === null) continue;
      // The made file, in the file's own units (its boxes; the composed page is in pixels): the tip's holder moved so that its
      // corner stands on the corner of STORE's badge carried from STORE's door to STABLE's, right side to right side, top to top.
      const wide = (found: { el: LayoutElement }): number => { const [, , w] = found.el.box!; return w!; };
      const [x, y, ...size] = tip.el.box!;
      tip.el.box = [x! + badge!.x + (stable!.x + wide(stable!)) - (store!.x + wide(store!)) - tip.x, y! + badge!.y + stable!.y - store!.y - tip.y, ...size];
      expect(badgesOf(shown(c!, view)).length, `${at}: as carried, STORE's and STABLE's`).toBe(ONE + ONE);
      expect(badgesOf(shown({ ...c!, file: { ...c!.file, elements: moved } }, view)).length, `${at}: the tip on the place, STORE's alone`).toBe(ONE);
      made += ONE;
    }
    // Every window, every page with an open lock tip: none is passed over.
    expect(tipped.length).toBeGreaterThan(NONE);
    expect(made).toBe(WINDOWS.length * tipped.length);
  }, G2_READS_FILES_MS);

  it('(3) a STABLE that is not earned wears none: the page is the page it is without the mark', () => {
    for (const win of WINDOWS) for (const fresh of [true, false]) {
      const view: MainView = { ...rest([]), fresh };
      const page = pageOf(win, { ...view, freshStable: true } as MainView), plain = pageOf(win, view);
      expect(page, win.key).toEqual(plain);
      expect(page!.badges.filter((badge) => laps(badge, page!.stable)).length, win.key).toBe(NONE);
    }
  }, G2_READS_FILES_MS);
});
