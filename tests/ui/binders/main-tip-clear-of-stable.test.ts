// Row O3742 (the keeper's, Dec 13): A LOCK TIP OPEN ON MAIN LIES ON NO `NEW` BADGE, STABLE's as little as STORE's.
// The plan: game-plan/LEAD-RULINGS.md LR430 (2): "The gold `badge` ... stands ... on Main's entry to that screen";
// game-plan/SCREENS-menus.md l.576: "where the tooltip above and below the entry would both cover a control, as on
// the upright phone, the same line stands as a notice plate". The composer keeps a lock tip clear of the badge it
// knows, STORE's (pipeline/compose/moments/main_menu.py, `lock_tip_`, row O2418); STABLE's is the binder's
// (src/ui/binders/main_menu.ts `layStableBadge`, row O2722 piece C), and where the tip composed over CODEX lies on
// the place of it, the binder lays none while the tip is open (its PICK O2722-2, which names the composed files
// as NOT DONE). This file asks what the row asks: with STABLE earned and a new mount in it, and the lock tip of a
// door not earned open, STABLE wears its badge in every window at every Text size, and no word of the page lies
// on either badge.
import { describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { emptyKept, openLevel } from '../../../src/ui/binders/g2/account';
import { EARNED, STORE, UNSAVED, bind, doorKey, momentOf, screens } from '../../../src/ui/binders/main_menu';
import type { Door, MainView } from '../../../src/ui/binders/main_menu';
import { screens as stableScreens } from '../../../src/ui/binders/stable';
import { G2_READS_FILES_MS, carried, composedOf, laps } from './g2-kit';
import type { Carried } from './g2-kit';

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const [NONE, ONE] = [[].length, [SCREEN].length];
/** Main's door to the Stable: the earned door of the Stable's own name. */
const STABLE = EARNED.find((door) => door === stableScreens[NONE]) as Door;
const STABLE_KEY = doorKey(STABLE);
/** The doors whose lock tip can be open while STABLE is earned. */
const TIPS = EARNED.filter((door) => door !== STABLE);
const NEW = 'menu.main.new';
const isBadge = (el: LayoutElement): boolean => el.text_key === NEW;
const badgesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isBadge);
const WINDOWS = [...new Set(FILES.map((c) => `${c.family}${c.size}`))].map((key) => {
  const files = FILES.filter((c) => `${c.family}${c.size}` === key);
  return { key, files, moments: [...new Set(files.map((c) => c.moment))] };
});
/** STABLE earned with a new mount in it and the lock tip of `tip` open, under no banner and under the storage banner. */
const SHOWS: MainView[] = [{}, { trouble: UNSAVED }].flatMap((under) => TIPS.map((tip) => (
  { gold: NONE, open: openLevel(emptyKept()), run: false, doors: [STABLE], tip, freshStable: true, ...under } as MainView)));
/** What the Store's own mark may say beside it: a thing new, nothing new, no word. */
const STORES = [true, false, undefined];
const told = (view: MainView): string => JSON.stringify({ ...view, open: undefined });
function shown(of: Carried, view: MainView): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  const sibling = (moment: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
  bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file: { ...of.file, elements }, view, sibling } as BindContext);
  return elements;
}
interface Rect { x: number; y: number; width: number; height: number }
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** Whether a box stands whole in another. */
const inside = (a: Rect, b: Rect): boolean => a.x >= b.x - HAIR && a.y >= b.y - HAIR && a.x + a.width <= b.x + b.width + HAIR && a.y + a.height <= b.y + b.height + HAIR;
/** A Main as composed for a view in a window: its badges as drawn (the word on its plate), its two doors, its other words. */
function pageOf(win: (typeof WINDOWS)[number], view: MainView): { file: string; badges: Rect[]; store: Rect; stable: Rect; words: Rect[] } | null {
  const c = win.files.find((f) => f.moment === momentOf(view, win.moments));
  if (c === undefined) return null;
  const elements = shown(c, view);
  const page = composedOf(c.file, elements);
  const part = badgesOf(c.file.elements)[NONE]?.part ?? badgesOf(elements)[NONE]?.part;
  const said = page.items.filter((item) => item.kind === 'text' && page.items.some((plate) => plate.kind !== 'text' && plate.piece?.part === part && JSON.stringify(plate.rect) === JSON.stringify(item.rect)));
  const door = (id: string): Rect => page.controls.find((control) => control.id === id)!.drawn;
  return { file: c.moment, badges: said.map((item) => item.rect), store: door(STORE), stable: door(STABLE_KEY), words: page.items.filter((item) => item.kind === 'text' && !said.includes(item)).map((item) => item.rect) };
}

describe('a lock tip open on Main lies on no NEW badge (row O3742)', () => {
  it('the fixture: a door beside STABLE can stand locked, and every window holds a file for each such tip', () => {
    expect(STABLE).toBeDefined();
    expect(TIPS.length).toBeGreaterThan(NONE);
    expect(WINDOWS.length).toBeGreaterThan(NONE);
    for (const win of WINDOWS) for (const show of SHOWS) expect(pageOf(win, { ...show, fresh: true }), `${win.key}: ${told(show)}`).not.toBeNull();
  }, G2_READS_FILES_MS);

  it('(1) with a new mount in an earned Stable and a lock tip open, STABLE wears its badge in every window at every Text size', () => {
    const bare: string[] = [];
    let seen = NONE;
    for (const win of WINDOWS) for (const show of SHOWS) for (const fresh of STORES) {
      const page = pageOf(win, { ...show, ...(fresh === undefined ? {} : { fresh }) })!;
      if (page.badges.filter((badge) => laps(badge, page.stable)).length !== ONE) bare.push(`${win.key}: ${page.file}: store ${String(fresh)}`);
      seen += ONE;
    }
    expect(seen).toBe(WINDOWS.length * SHOWS.length * STORES.length);
    expect(bare, 'the pages where STABLE wears no badge under the open tip').toEqual([]);
  }, G2_READS_FILES_MS);

  it('(2) and no word lies on a badge but one that stands whole in a door: the tip stands clear of STORE\'s and of STABLE\'s', () => {
    const under: string[] = [];
    let badges = NONE;
    for (const win of WINDOWS) for (const show of SHOWS) for (const fresh of STORES) {
      const page = pageOf(win, { ...show, ...(fresh === undefined ? {} : { fresh }) })!;
      for (const badge of page.badges) {
        badges += ONE;
        // A door's own word stands whole in its door; a tip does not, so one that lay on a door and on its badge at once is told.
        const doors = [page.store, page.stable];
        if (!doors.some((door) => laps(badge, door)) || page.words.some((word) => !doors.some((door) => inside(word, door)) && laps(badge, word))) under.push(`${win.key}: ${page.file}: store ${String(fresh)}`);
      }
    }
    expect(badges).toBeGreaterThan(NONE);
    expect(under, 'the pages where a word lies on a badge, or a badge on no door').toEqual([]);
  }, G2_READS_FILES_MS);
});
