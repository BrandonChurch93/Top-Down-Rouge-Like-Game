// Row O2618 of the owed list (rev 249): Main with a ride kept that this build cannot read. A FAILING TEST ALONE,
// lent by the owner of src/ui/binders/main_menu.ts (the second screens' helper, 9:49 AM MT, Dec 10, 2026); no
// file of src is touched by it.
//
// THE PLAN (game-plan/SCREENS-menus.md l.578; LEAD-RULINGS.md LR390 with LR490 N15): "a saved run this build
// cannot read (Exact Rules H9) keeps its Resume card where it was, drawn dark: the heading `RESUME`
// (`menu.title.resume`), the `warning` icon and the reason line (`menu.resume.incompatible`); no land, level,
// clock or build strip; not gold and no glow; as high as its words need; it can be pressed and can take the
// focus. `MAIN MENU` on the Title and `LEVEL SELECT` on Main lead and hold the focus, as when no run is saved."
//
// THE BUILD ON MAIN 57b00891: `show` of main_menu.ts writes the Resume card only where a ride is told whole,
// and else leaves the file's, so a ride that cannot be read stands as the gold card of the layout's sample ride
// (Borderland Keep, its level, its clock, its build strip).
//
// WHERE EACH EXPECTATION IS READ: the planning's dark card is carried, though in no file of Main's own folder:
// the Main behind the Resume panel's `incompatible` moment (src/ui/layouts/resume_panel/) holds it in every
// window, with LEVEL SELECT leading beside it. The first test runs this file's judge over those carried files
// and passes: what the others ask of the bound Main is what the planning composed.
//
// HOW THE ACCOUNT SAYS IT, ONE LINE TO CHANGE (`UNREAD` below): by the Resume panel's own word for such a run,
// `UNREADABLE` (src/ui/binders/resume_panel.ts l.21), as the ride kept. A ride kept and not told (`{}`) is
// another thing and stays the stand-in held by tests/ui/binders/main_menu.test.ts ("with no ride told it stands
// as its file"). If the owner has the account say it another way, that line alone is his to change.
//
// NOT JUDGED HERE: "as high as its words need" (a measure of the composer's), where the focus stands (the
// road's), and the Title's half of the line (row O2617, another's).
import { describe, expect, it, vi } from 'vitest';
import { each } from '../../../src/ui/bind';
import type { LayoutElement } from '../../../src/ui/layouts';
import { RESUME_CARD, bind, momentOf, screens, viewOf } from '../../../src/ui/binders/main_menu';
import type { MainView } from '../../../src/ui/binders/main_menu';
import { UNREADABLE, resumeMoment, screens as panels } from '../../../src/ui/binders/resume_panel';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import { boundOf, carried, pressable, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const NONE = [].length;
const HEADING = 'menu.title.resume';
const REASON = 'menu.resume.incompatible';
const LEVEL_SELECT = 'menu.main.level_select';
/** The words of a ride that can be read: none of them is shown of one that cannot. */
const OF_THE_RIDE = ['menu.resume.land', 'menu.resume.level', 'menu.resume.clock'] as const;

/** An account that keeps a ride this build cannot read: THE ONE LINE TO CHANGE if the account says it another way. */
const UNREAD: Kept = { ...emptyKept(), run: UNREADABLE };
const VIEW: MainView = viewOf(UNREAD);
/** The same account with no ride kept: what "as when no run is saved" is read from. */
const BARE: MainView = viewOf({ ...emptyKept(), run: null });
/** The same account with the fixture's ride, which the build reads whole: the gold card. */
const WHOLE: MainView = viewOf({ ...emptyKept(), run: saveA().run });

/** What is shown of a page: an element laid hidden is passed over with all it holds. */
function* seen(elements: readonly LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) {
    if (el.hidden === true) continue;
    yield el;
    yield* seen(el.children ?? []);
  }
}
/** The element that holds a word as its own child, or null. */
const holderOf = (elements: readonly LayoutElement[], key: string): LayoutElement | null =>
  [...seen(elements)].find((el) => (el.children ?? []).some((kid) => kid.hidden !== true && kid.text_key === key)) ?? null;
/** The Resume card of a page: what holds the heading RESUME. */
const cardOf = (elements: readonly LayoutElement[]): LayoutElement | null => holderOf(elements, HEADING);
/** The words a thing says, by their keys, in order of the alphabet. */
const keysIn = (el: LayoutElement | null): string[] => (el === null ? [] : [...seen(el.children ?? [])].flatMap((kid) => (kid.text_key === undefined ? [] : [kid.text_key])).sort());
/** The pictures a thing shows. */
const picturesIn = (el: LayoutElement | null): string[] => (el === null ? [] : [...seen(el.children ?? [])].flatMap((kid) => (kid.picture === undefined ? [] : [kid.picture])));
/** How LEVEL SELECT stands on a page: its role, its plate, the style of its word. */
function leadOf(elements: readonly LayoutElement[]): unknown {
  const plate = holderOf(elements, LEVEL_SELECT);
  const word = (plate?.children ?? []).find((kid) => kid.text_key === LEVEL_SELECT);
  return { role: plate?.role ?? null, part: plate?.part ?? null, style: word?.style ?? null };
}

const MAIN = carried(SCREEN);
const WINDOWS = [...new Map(MAIN.map((f) => [`${f.family}${f.size}`, { family: f.family, size: f.size }])).values()];
type Window = (typeof WINDOWS)[number];
const windowName = (w: Window): string => `${w.family}${w.size}`;
const inWindow = (files: readonly Carried[], w: Window): Carried[] => files.filter((f) => f.family === w.family && f.size === w.size);
/** The file of Main a view asks for in a window, as the road picks it (`momentOf`). */
function fileOf(view: MainView, w: Window): Carried {
  const files = inWindow(MAIN, w);
  const moment = momentOf(view, files.map((f) => f.moment));
  return files.find((f) => f.moment === moment)!;
}
/** Main as the build shows it in a window for a view: the file the view asks for, bound with the view. */
const pageOf = (view: MainView, w: Window): { of: Carried; elements: LayoutElement[] } => {
  const of = fileOf(view, w);
  return { of, elements: boundOf(bind, SCREEN, of, view) };
};

/** The planning's dark card as carried: the Main behind the Resume panel's moment of a run that cannot be read. */
const PANEL = carried(panels[0]).filter((f) => f.moment === resumeMoment({ wallet: VIEW.gold, open: VIEW.open, run: UNREADABLE }));
const planOf = (w: Window): Carried => inWindow(PANEL, w)[NONE]!;
/** The gold card of a ride that can be read, as carried on Main: its plate, its pictures, the plates of its build strip. */
const goldOf = (w: Window): { part: string | null; pictures: string[]; parts: string[] } => {
  const card = cardOf(fileOf(WHOLE, w).file.elements);
  return { part: card?.part ?? null, pictures: picturesIn(card), parts: card === null ? [] : [...new Set([...each(card.children ?? [])].flatMap((kid) => (kid.part === undefined ? [] : [kid.part])))] };
};

describe('Main with a ride kept that this build cannot read (O2618; SCREENS-menus.md l.578, LR390)', () => {
  it('the judge of this file passes the planning\'s dark card as carried: the Main behind the Resume panel\'s moment of such a run, in every window', () => {
    expect(WINDOWS.length).toBeGreaterThan(NONE);
    expect(PANEL.length).toBe(WINDOWS.length);
    for (const w of WINDOWS) {
      const plan = planOf(w).file.elements, card = cardOf(plan), gold = goldOf(w);
      expect(card, windowName(w)).not.toBeNull();
      expect(keysIn(card), windowName(w)).toEqual([HEADING, REASON].sort());
      expect([...seen(plan)].filter((el) => OF_THE_RIDE.some((key) => el.text_key === key)).map((el) => el.name), windowName(w)).toEqual([]);
      expect(picturesIn(card), windowName(w)).toEqual([]);
      expect(card!.part, windowName(w)).not.toBe(gold.part);
      expect(gold.part, windowName(w)).not.toBeNull();
      expect(gold.pictures.length, windowName(w)).toBeGreaterThan(NONE);
      expect(holderOf(plan, LEVEL_SELECT)?.role, windowName(w)).toBeDefined();
      expect(leadOf(plan), windowName(w)).toEqual(leadOf(fileOf(BARE, w).file.elements));
      expect(leadOf(plan), windowName(w)).not.toEqual(leadOf(fileOf(WHOLE, w).file.elements));
    }
  });

  it('the card says the heading RESUME and the reason line with its warning icon, and no other word', () => {
    for (const w of WINDOWS) {
      const { elements } = pageOf(VIEW, w);
      const card = cardOf(elements);
      expect(card, windowName(w)).not.toBeNull();
      expect(keysIn(card), windowName(w)).toEqual([HEADING, REASON].sort());
      // The `warning` icon stands before the reason line, or, where the reason is long, before the heading's word (the
      // planning's own card, screens/_title_parts.py `dead_card`, P2C-191 (c): so on the sideways phone at the widest
      // text). Changed by the binder's owner at the cure (Dec 10, 2026): the first form of this clause asked it of the
      // reason line in every window, which the planning's card does not hold there. One icon, on one of the two words.
      const iconsOf = (from: LayoutElement | null): (string | null)[] => [HEADING, REASON].map((key) => [...seen(from?.children ?? [])].find((kid) => kid.text_key === key)?.icon ?? null);
      const asked = iconsOf(cardOf(planOf(w).file.elements));
      expect(asked.filter((icon) => icon !== null).length, windowName(w)).toBe([REASON].length);
      expect(iconsOf(card), windowName(w)).toEqual(asked);
    }
  });

  it('nothing of the layout\'s sample ride is shown: no land, level or clock on the page, no picture and no slot of a build strip in the card', () => {
    for (const w of WINDOWS) {
      const { elements } = pageOf(VIEW, w);
      const card = cardOf(elements), gold = goldOf(w);
      expect([...seen(elements)].filter((el) => OF_THE_RIDE.some((key) => el.text_key === key)).map((el) => el.name), windowName(w)).toEqual([]);
      expect(picturesIn(card), windowName(w)).toEqual([]);
      expect([...seen(card?.children ?? [])].filter((kid) => kid.part !== undefined && gold.parts.includes(kid.part)).map((kid) => kid.name), windowName(w)).toEqual([]);
    }
  });

  it('the card is dark, not gold: the plate the planning\'s dark card wears; and it takes the press of the Resume card', () => {
    for (const w of WINDOWS) {
      const { of, elements } = pageOf(VIEW, w);
      const card = cardOf(elements), gold = goldOf(w);
      expect(card?.part, windowName(w)).not.toBe(gold.part);
      expect(card?.part, windowName(w)).toBe(cardOf(planOf(w).file.elements)!.part);
      expect(pressable(of.file, elements), windowName(w)).toContain(RESUME_CARD);
    }
  });

  it('LEVEL SELECT leads, as when no run is saved', () => {
    for (const w of WINDOWS) {
      const { elements } = pageOf(VIEW, w);
      expect(leadOf(elements), windowName(w)).toEqual(leadOf(pageOf(BARE, w).elements));
    }
  });
});
