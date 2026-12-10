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
// the ride itself: SCREENS-menus.md l.578 names both doors; the test asks only that it is taken). BOTH ARE NOW
// SETTLED by the owner, below.
// TURNED BY FLOOR READER 7 (Dec 10, 2026, by the weapons' helper's yes of 9:43 AM MT, "the file is yours from
// here with the row", and the owner's, the second screens' helper's, of 9:03 and 9:44 AM MT), three asks:
//  (a) THE DOOR is the control that holds the element keyed `menu.title.resume`, and its id is `resume_card`,
//      as Main's card (the owner: "the door's id is `resume_card` as on Main (exported from title.ts)"); the
//      first writing's PICK was the text key as the id. The moment is the planning's own `returning_resume`
//      (src/ui/layouts/CARRY.json `screens.title`), carried byte for byte: there the door is the card "Resume
//      card" and the key stands on its first line, which takes no press of its own.
//  (b) PRIMARY is told as the file tells it (the owner: "the card before MAIN MENU, the gold panel"): the door
//      is the first control of the screen that is not the header's, MAIN MENU stands after it, has not the role
//      of the first ride's RIDE, and wears neither the role nor the plate it wears where it is the one door.
//  (c) THE PRESS is by that id, and it opens the Resume panel as Main's card does (the owner's pick (2);
//      src/ui/binders/main_menu.ts `press`, game-plan/SCREENS-menus.md l.578).
// AND WHAT THE FIRST WRITING LEFT OPEN, added: the card tells the ride kept (its land and that land's picture,
// its level, its clock, what it carries) by the Resume panel's own hands, as Main's card (the owner's pick (2));
// under the other tab's banner the file is the one of a returning profile with no ride, MAIN MENU alone (H6;
// the owner's pick (3)). The dark card of a ride the build cannot read is another row (O2618) and is not here.
// No number of the game is typed: the counts are lengths of lists, the words are the data's, the word of a
// primary door is read off the carried file of the first ride.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { clockText, each, kids, named } from '../../../src/ui/bind';
import { controlId } from '../../../src/ui/compose';
import { HELD, MAIN_MENU, RESUME_CARD, RIDE, STORAGE, bind, momentOf, press, screens, viewOf } from '../../../src/ui/binders/title';
import type { TitleView } from '../../../src/ui/binders/title';
import { RESUME_CARD as MAINS_CARD } from '../../../src/ui/binders/main_menu';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import type { SavedRun } from '../../../src/ui/binders/fixtures/account';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { show as showCard } from '../../../src/ui/binders/resume_panel';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, boundOf, carried, composedOf, look, pressable, G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name: a test that reads carried files (tests/ui/binders/g2-kit.ts).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The key of the door's word (game-plan/GAME-PLAN-text.md l.335). */
const RESUME = 'menu.title.resume';
const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
/** The moments the planning composed of each screen, as the carry is told them (src/ui/layouts/CARRY.json `screens`). */
const PLANNED = (JSON.parse(readFileSync(new URL('../../../src/ui/layouts/CARRY.json', import.meta.url), 'utf8')) as { screens: Record<string, string[]> }).screens[SCREEN]!;
/** The three profiles of the plan's row: the first ride, returning with no ride kept, returning with one. */
const FRESH: TitleView = viewOf(emptyKept());
const BACK: TitleView = viewOf({ ...emptyKept(), rides: ONE, run: null });
const KEPT: TitleView = viewOf({ ...emptyKept(), rides: ONE, run: {} });
/** The fixture's saved ride, and another made of it: the last land and its last level, a longer clock, the weapons in the other order, a relic fewer (as tests/ui/binders/main_menu.test.ts makes them). */
const A = saveA().run!;
const FAR = levels.filter((l) => l.code !== undefined).at(-ONE)!;
const B: SavedRun = { ...A, land: FAR.code!, level: FAR.levels.at(-ONE)!.level, clock: A.clock + A.clock, weapons: [...A.weapons].reverse(), relics: A.relics.slice(ONE) };
const TOLD = (ride: SavedRun): TitleView => viewOf({ ...emptyKept(), rides: ONE, run: ride });

const keyed = (elements: readonly LayoutElement[], key: string): LayoutElement | undefined => [...each(elements as LayoutElement[])].find((el) => el.text_key === key);
/** The control that holds the element of a key: the element itself where it takes a press, else the nearest element over it that has a role. */
function doorOf(elements: readonly LayoutElement[], key: string): LayoutElement | undefined {
  const within = (el: LayoutElement): boolean => [...each([el])].some((k) => k.text_key === key);
  let door: LayoutElement | undefined;
  for (const el of each(elements as LayoutElement[])) if (el.role !== undefined && within(el)) door = el;
  return door;
}
/** The word a carried file gives a primary door: the role of RIDE on the Title of the first ride. */
const PRIMARY = keyed(FILES.find((f) => f.moment === momentOf(FRESH))!.file.elements, RIDE)!.role;
/** MAIN MENU where it is the one door: on the Title of a returning profile with no ride kept. */
const ALONE = keyed(FILES.find((f) => f.moment === momentOf(BACK))!.file.elements, MAIN_MENU)!;
/** The files of the moment a returning profile with a ride kept is shown, in one family. */
const kept = (family: string) => FILES.filter((f) => f.moment === momentOf(KEPT) && f.family === family);
/** The controls of a file in the order they are composed, the header's own left out: where the focus first lands is the first. */
const doors = (file: LayoutFile): string[] => composedOf(file).controls.filter((c) => !c.aside).map((c) => c.id);

describe('O2617: the returning Title with a ride kept (exact rules I1; SCREENS-menus.md l.7, l.575)', () => {
  it('the three views are the plan\'s three, and the data holds the word of the door', () => {
    expect(FRESH).toEqual({ fresh: true, run: false });
    expect(BACK).toEqual({ fresh: false, run: false });
    expect(KEPT).toEqual({ fresh: false, run: true });
    expect(words(RESUME).length).toBeGreaterThan(NONE);
    expect(words(RESUME)).not.toBe(words(MAIN_MENU));
    expect(PRIMARY).toBeDefined();
  });

  it('"returning with Main only, and returning with Resume primary plus Main": a ride kept is a moment of its own, the planning\'s', () => {
    expect(momentOf(KEPT)).not.toBe(momentOf(BACK));
    expect(momentOf(KEPT)).not.toBe(momentOf(FRESH));
    expect(PLANNED, 'the moment is one the planning composed (CARRY.json `screens`), none of the build\'s own').toContain(momentOf(KEPT));
    // A ride told whole and a ride kept of which nothing is told are one moment.
    expect(momentOf(TOLD(A))).toBe(momentOf(KEPT));
  });

  it.each(FAMILIES)('that moment is carried for the %s at every Text size, and on it RESUME and MAIN MENU both take a press', (family) => {
    const files = kept(family);
    expect(files.map((f) => f.size).sort(), 'the files of the moment in this family').toEqual([...TEXT_SIZES].sort());
    for (const of of files) {
      const door = doorOf(of.file.elements, RESUME);
      expect(door, `${of.name}: a control holds the word RESUME`).toBeDefined();
      expect(controlId(door!, NONE), `${of.name}: the door's id`).toBe(RESUME_CARD);
      const live = pressable(of.file);
      expect(live, `${of.name}: RESUME`).toContain(RESUME_CARD);
      expect(live, `${of.name}: MAIN MENU`).toContain(MAIN_MENU);
      expect(live, `${of.name}: no first RIDE on a returning profile`).not.toContain(RIDE);
    }
  });

  it.each(FAMILIES)('"Resume as the primary action": on the %s the door RESUME stands first and MAIN MENU after it, not as a primary door', (family) => {
    const files = kept(family);
    expect(files.length, 'the files of the moment in this family').toBeGreaterThan(NONE);
    for (const of of files) {
      expect(doors(of.file), `${of.name}: the doors in their order`).toEqual([RESUME_CARD, MAIN_MENU]);
      const main = keyed(of.file.elements, MAIN_MENU);
      expect(main, `${of.name}: MAIN MENU stands`).toBeDefined();
      expect(main!.role, `${of.name}: MAIN MENU`).not.toBe(PRIMARY);
      expect(main!.role, `${of.name}: MAIN MENU's role where it is the one door`).not.toBe(ALONE.role);
      expect(main!.part, `${of.name}: MAIN MENU's plate where it is the one door`).not.toBe(ALONE.part);
      expect(doorOf(of.file.elements, RESUME)!.part, `${of.name}: the door wears a plate of its own`).not.toBe(main!.part);
    }
  });

  it('"only with a valid active ride": with no ride kept no file of the Title holds RESUME, and the first ride\'s holds none', () => {
    for (const view of [FRESH, BACK]) {
      const files = FILES.filter((f) => f.moment === momentOf(view));
      expect(files.length, momentOf(view)).toBeGreaterThan(NONE);
      for (const of of files) {
        expect(pressable(of.file), of.name).not.toContain(RESUME_CARD);
        expect(keyed(of.file.elements, RESUME), of.name).toBeUndefined();
      }
    }
  });

  it('the press: RESUME is taken with a ride kept and opens the Resume panel, as Main\'s card does; with none it is not; MAIN MENU opens Main beside it', () => {
    expect(RESUME_CARD, 'the id of Main\'s own card').toBe(MAINS_CARD);
    expect(press(KEPT, RESUME_CARD), 'a ride kept').toEqual({ kind: 'open', view: KEPT, screen: OPENS.resume });
    expect(press(TOLD(B), RESUME_CARD), 'a ride told whole').toEqual({ kind: 'open', view: TOLD(B), screen: OPENS.resume });
    expect(press(BACK, RESUME_CARD), 'returning, no ride kept').toBeNull();
    expect(press(FRESH, RESUME_CARD), 'the first ride').toBeNull();
    expect(press(KEPT, RESUME), 'the word\'s key is no control').toBeNull();
    expect(press(KEPT, MAIN_MENU)).toEqual({ kind: 'open', view: KEPT, screen: OPENS.main });
  });

  it('H6: where another tab holds the game nothing is resumed, and the file shown holds MAIN MENU alone', () => {
    const held: TitleView = { ...KEPT, trouble: HELD };
    expect(press(held, RESUME_CARD)).toBeNull();
    expect(momentOf(held)).toBe(momentOf({ ...BACK, trouble: HELD }));
    const files = FILES.filter((f) => f.moment === momentOf(held));
    expect(files.length).toBeGreaterThan(NONE);
    for (const of of files) {
      // The banner's own offer stands beside it (src/ui/binders/save_notices.ts); of the Title's doors MAIN MENU alone.
      expect(doors(of.file), of.name).toContain(MAIN_MENU);
      expect(doors(of.file), of.name).not.toContain(RESUME_CARD);
      expect(doors(of.file), of.name).not.toContain(RIDE);
      expect(keyed(of.file.elements, RESUME), of.name).toBeUndefined();
    }
  });
});

describe('O2617: the card of the returning Title tells the ride kept, by the Resume panel\'s hands (the owner\'s pick (2))', () => {
  const CARD = 'Resume card', STRIP = `${CARD} build`;
  const carded = FILES.filter((f) => f.moment === momentOf(KEPT));
  const varsOf = (elements: LayoutElement[], key: string): unknown => keyed(elements, key)?.vars;
  const slots = (elements: LayoutElement[]): LayoutElement[] => kids(named(elements, STRIP)!);
  /** What the Resume panel's own hands lay on a copy of a file for a ride: the Title shows no wallet and no open level, and none is asked. */
  const byCard = (file: LayoutFile, ride: SavedRun): LayoutElement[] => {
    const copy = structuredClone(file.elements);
    showCard(copy, { wallet: emptyKept().gold, open: { land: ride.land, level: ride.level }, run: ride });
    return copy;
  };

  it('the view carries the ride the account hands whole; a ride saved and not told, or none saved, carries none', () => {
    expect(TOLD(A)).toEqual({ fresh: false, run: true, ride: A });
    for (const run of [{}, null, undefined, { ...A, weapons: undefined }, { ...A, land: undefined }]) {
      const view = viewOf({ ...emptyKept(), rides: ONE, ...(run === undefined ? {} : { run }) });
      expect('ride' in view).toBe(false);
      expect(view.run).toBe(run !== null && run !== undefined);
    }
  });

  it('with no ride told the card stands as its file; with the fixture\'s ride it reads as composed', () => {
    expect(carded.length).toBeGreaterThan(NONE);
    for (const of of carded) {
      expect(boundOf(bind, SCREEN, of, KEPT), of.name).toEqual(of.file.elements);
      expect(boundOf(bind, SCREEN, of), `${of.name}: no view given`).toEqual(of.file.elements);
      const out = boundOf(bind, SCREEN, of, TOLD(A));
      expect(look(out), of.name).toEqual(look(of.file.elements));
      expect([...each(out)].map((el) => [el.box, el.picture]), of.name).toEqual([...each(of.file.elements)].map((el) => [el.box, el.picture]));
    }
  });

  it('another ride on the card: its land and that land\'s picture, its level, its clock, each thing carried in its slot; nothing moved, and nothing off the card changed', () => {
    expect(clockText(B.clock)).not.toBe(clockText(A.clock));
    for (const of of carded) {
      const out = boundOf(bind, SCREEN, of, TOLD(B));
      expect(out, `${of.name}: as the Resume panel's hands lay it`).toEqual(byCard(of.file, B));
      expect(varsOf(out, 'menu.resume.land'), of.name).toEqual({ land: FAR.name });
      expect(varsOf(out, 'menu.resume.level'), of.name).toEqual({ level: B.level });
      expect(varsOf(out, 'menu.resume.clock'), of.name).toEqual({ clock: clockText(B.clock) });
      const pictures = (elements: LayoutElement[]): LayoutElement[] => [...each([named(elements, CARD)!])].filter((el) => el.picture !== undefined && !el.name.startsWith(STRIP));
      expect(pictures(out).length, of.name).toBe(pictures(of.file.elements).length);
      for (const el of pictures(out)) expect(el.picture, of.name).toContain(`/${FAR.code}`);
      if (named(out, STRIP) !== null) {
        const each_ = slots(out).length / [A.weapons, A.relics].length;
        const want = [B.weapons, B.relics].flatMap((list) => Array.from({ length: each_ }, (_, i) => list[i]));
        slots(out).forEach((slot, i) => {
          const item = want[i];
          expect(kids(slot).length > NONE, `${of.name} ${slot.name}`).toBe(item !== undefined);
          if (item === undefined) return;
          expect(slot.name.endsWith(`, ${nameOf(item.id)}`), `${of.name} ${slot.name}`).toBe(true);
          expect(kids(slot).filter((k) => k.picture !== undefined).every((k) => k.picture!.includes(item.id)), `${of.name} ${slot.name}`).toBe(true);
        });
      }
      const placed = (elements: LayoutElement[]): unknown => [named(elements, CARD)!, ...kids(named(elements, CARD)!), ...(named(elements, STRIP) === null ? [] : slots(elements))].map((el) => el.box);
      expect(placed(out), of.name).toEqual(placed(of.file.elements));
      const off = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => !el.name.includes(CARD));
      expect(off(out), of.name).toEqual(off(of.file.elements));
    }
    expect(carded.some((f) => named(f.file.elements, STRIP) !== null), 'a file holds the build strip').toBe(true);
  });

  it('a file with no card takes a ride told as no ride: the Title of the first ride, of no ride kept and under each banner stands as composed', () => {
    const bare = FILES.filter((f) => named(f.file.elements, CARD) === null);
    expect(bare.length).toBeGreaterThan(NONE);
    for (const of of bare) expect(boundOf(bind, SCREEN, of, TOLD(B)), of.name).toEqual(of.file.elements);
  });
});

// THE STORAGE BANNER OVER A RIDE KEPT (the owner's pick (3), the second screens' helper's mails of Dec 10, 2026,
// 9:03 and 9:44 AM MT: "Under the storage banner with a ride: a build moment
// `returning_resume_cannot_save_not_approved`", the planning's own state of the card laid under rule BN's banner,
// pipeline/compose/moments/title.py; "the storage banner's moment next"). Exact rules l.131, H7, takes nothing
// from the player there but the saving: the ride kept is still the first thing the Title points to (l.141, I1).
describe('O2617: under the storage banner the returning Title with a ride kept keeps the Resume card (the owner\'s pick (3))', () => {
  const shut: TitleView = { ...KEPT, trouble: STORAGE };
  const plain: TitleView = { ...BACK, trouble: STORAGE };
  /** The banner's own doors, as the file of a returning profile with no ride kept composes them under this banner. */
  const offers = (family: string): string[] =>
    doors(FILES.find((f) => f.moment === momentOf(plain) && f.family === family)!.file).filter((id) => id !== MAIN_MENU);

  it('it is a moment of its own, the build\'s (not approved), and none the planning composed', () => {
    expect(momentOf(shut)).not.toBe(momentOf(plain));
    expect(momentOf(shut)).not.toBe(momentOf(KEPT));
    expect(momentOf(shut)).not.toBe(momentOf({ ...FRESH, trouble: STORAGE }));
    expect(momentOf(shut), 'a file of the build\'s own says so in its name').toContain('not_approved');
    expect(PLANNED).not.toContain(momentOf(shut));
    expect(momentOf({ ...TOLD(A), trouble: STORAGE })).toBe(momentOf(shut));
    // Without a ride kept the file is today's.
    expect(PLANNED).not.toContain(momentOf(plain));
  });

  it.each(FAMILIES)('it is carried for the %s at every Text size: the card first, MAIN MENU after it, and the banner\'s own offers as on the Title with no ride', (family) => {
    const files = FILES.filter((f) => f.moment === momentOf(shut) && f.family === family);
    expect(files.map((f) => f.size).sort(), 'the files of the moment in this family').toEqual([...TEXT_SIZES].sort());
    expect(offers(family).length, 'the banner offers a door').toBeGreaterThan(NONE);
    for (const of of files) {
      const ids = doors(of.file);
      expect(ids.filter((id) => id === RESUME_CARD || id === MAIN_MENU), `${of.name}: the Title's doors in their order`).toEqual([RESUME_CARD, MAIN_MENU]);
      expect([...ids].sort(), `${of.name}: the doors`).toEqual([RESUME_CARD, MAIN_MENU, ...offers(family)].sort());
      expect(controlId(doorOf(of.file.elements, RESUME)!, NONE), `${of.name}: the door's id`).toBe(RESUME_CARD);
      const live = pressable(of.file);
      for (const id of ids) expect(live, `${of.name}: ${id} takes a press`).toContain(id);
      expect(live, of.name).not.toContain(RIDE);
    }
  });

  it('the press there opens the Resume panel as with no banner, and the card tells the ride by the same hands', () => {
    expect(press(shut, RESUME_CARD)).toEqual({ kind: 'open', view: shut, screen: OPENS.resume });
    expect(press(shut, MAIN_MENU)).toEqual({ kind: 'open', view: shut, screen: OPENS.main });
    const told: TitleView = { ...TOLD(B), trouble: STORAGE };
    const files = FILES.filter((f) => f.moment === momentOf(shut));
    expect(files.length).toBeGreaterThan(NONE);
    for (const of of files) {
      const by = structuredClone(of.file.elements);
      showCard(by, { wallet: emptyKept().gold, open: { land: B.land, level: B.level }, run: B });
      expect(by, `${of.name}: the hands change the card`).not.toEqual(of.file.elements);
      expect(boundOf(bind, SCREEN, of, told), `${of.name}: as the Resume panel's hands lay it`).toEqual(by);
      expect(boundOf(bind, SCREEN, of, shut), `${of.name}: no ride told`).toEqual(of.file.elements);
    }
  });
});
