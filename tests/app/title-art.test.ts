// THE TITLE'S PAINTING AND ITS RIDER, LAID BY THE GAME (kit/REQUESTS.md R132, the app's half; the lead's order
// of Dec 5, 2026, 3:24 AM MT: "the Title draws its window's painting under the lettering and the rider layer by
// a line of the game, at the plan's box (SCREENS-menus.md l.86, l.116, l.624), ART OWED gone where a painting
// stands"; src/app/title-art.ts, src/app/world.ts `holds`).
// Held here on the carried files as they stand and on the kit's own names of its rows (pipeline/art/ui_kit.mjs
// `TITLE_ROW`, `TITLE_RIDER`); the kit's obedience to the family told is the helper's (tests/ui/paint-title.test.ts),
// and the page's own is the page case `title` (tests/app/page-check.mjs).
// No number of the game and no word of it is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../pipeline/art/ui_kit.mjs';
import { LANDSCAPE_ART_OF, LANDSCAPE_AT, RIDER_AT, RIDER_ROW, TITLE_ART_OF, paintingAt, paintingOf, withPaintings } from '../../src/app/title-art';
import { noWorld, WorldBoot } from '../../src/app/world';
import { COMMITTED, type Hold } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { FAMILIES, referenceSize } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { composedOf } from '../ui/binders/g2-kit';
import { READS_FILES_MS } from '../ui/fit/patience';
import { everyElement, layoutsOf, screenFolders } from '../ui/fit/walk';

const script = kitScript as unknown as { TITLE_ROW(family: string): string; TITLE_RIDER: string; TITLE_RIDER_AT: string; TITLE_STOOD_FOR: Record<string, string> };
const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const TITLE = 'title';
const NONE = [].length;
const yes = (): boolean => true;
const no = (): boolean => false;
/** Every carried file, of every screen. */
const ALL = screenFolders().flatMap((screen) => layoutsOf(screen));
/** The place of a painting: the placeholder of a family, by its name. */
const PLACES = FAMILIES.map(paintingAt);
const isPlace = (el: LayoutElement): boolean => PLACES.includes(el.name);
const isRider = (el: LayoutElement): boolean => el.name === RIDER_AT;
const logo = 'menu.title.logo';
const lettering = kitScript as unknown as { TITLE_LETTERING(family: string): string; TITLE_LETTERING_AT: string };
const isLogo = (el: LayoutElement): boolean => el.name === lettering.TITLE_LETTERING_AT && el.text_key === logo;
/** The files that hold a placeholder of the Title's painting or its rider, and the rest. */
const stoodFor = (el: LayoutElement): boolean => Object.hasOwn(TITLE_ART_OF, el.name);
const PLACED = ALL.filter((held) => held.file.elements.some(stoodFor));
/** The menu landscape's place stands for the same row and is laid by the same line (tests/app/menu-landscape.test.ts holds it): the rest is what names neither. */
const landscape = (el: LayoutElement): boolean => el.name === LANDSCAPE_AT || Object.hasOwn(LANDSCAPE_ART_OF, el.name);
const REST = ALL.filter((held) => !held.file.elements.some((el) => stoodFor(el) || landscape(el)));
/** The words the composed files set on the painting's place while it is owed, as each file says them. */
const owedWords = (file: LayoutFile): string[] => file.elements.filter(isPlace).flatMap((el) => (el.children ?? []).map((kid) => (kid.text_key !== undefined ? words(kid.text_key, kid.vars) : kid.text ?? ''))).filter((said) => said.length > NONE);
const saidOn = (file: LayoutFile): string[] => composedOf(file, file.elements, { cut: yes }).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const partsOn = (file: LayoutFile): string[] => composedOf(file, file.elements, { cut: yes }).items.flatMap((item) => (item.kind !== 'text' && item.piece !== undefined ? [item.piece.part] : []));

describe('the rows of the Title\'s painting are the kit\'s own', () => {
  it('a family\'s row and the rider\'s are named as the kit\'s script names them', () => {
    for (const family of FAMILIES) expect(paintingOf(family)).toBe(script.TITLE_ROW(family));
    expect(RIDER_ROW).toBe(script.TITLE_RIDER);
    expect(RIDER_AT).toBe(script.TITLE_RIDER_AT);
    expect(new Set(FAMILIES.map(paintingOf)).size).toBe(FAMILIES.length);
  });
  it('the binder reads the kit\'s own list of the placeholders that stand for a part', () => {
    expect(TITLE_ART_OF).toEqual(script.TITLE_STOOD_FOR);
  });
  it('a file holds the placeholder of its own family alone, at its top, and no element under another bears such a name', () => {
    for (const { name, file } of ALL) {
      for (const el of file.elements) if (isPlace(el)) expect(el.name, name).toBe(paintingAt(file.shape));
      const top = new Set(file.elements);
      for (const { el } of everyElement(file)) if (!top.has(el)) expect(Object.hasOwn(TITLE_ART_OF, el.name), `${name}: ${el.name}`).toBe(false);
    }
  });
});

describe('the painting and the rider are laid where the register holds them', () => {
  it('the Title names the painting\'s place in every file it carries, in each family', () => {
    const titles = layoutsOf(TITLE);
    expect(titles.length).toBeGreaterThan(NONE);
    for (const held of titles) expect(held.file.elements.filter(isPlace).length, held.name).toBe([held].length);
    expect(new Set(titles.map((held) => held.file.shape))).toEqual(new Set(FAMILIES));
  }, READS_FILES_MS);

  it('title.99: the real kit paints exactly one cut in its recorded place instead of code lettering, only on the Title', () => {
    const seen = new Set<string>();
    for (const { name, file } of layoutsOf(TITLE)) {
      const word = file.elements.find(isLogo);
      const part = lettering.TITLE_LETTERING(file.shape);
      const laid = withPaintings(file, (id) => Object.hasOwn(COMMITTED.parts, id));
      const cuts = partsOn(laid).filter((id) => FAMILIES.some((family) => id === lettering.TITLE_LETTERING(family)));
      if (name.startsWith('first_ride_starting_')) {
        expect(cuts, name).toEqual([]);
        continue;
      }
      expect(cuts, name).toEqual([part]);
      const [x, y] = word!.box!;
      const [left, top, width, height] = (COMMITTED.parts[part] as unknown as { in_word_box: number[] }).in_word_box;
      expect(laid.elements.find((el) => el.part === part)?.box, name).toEqual([x! + left!, y! + top!, width, height]);
      expect(saidOn(laid), name).not.toContain(words(logo));
      expect(withPaintings(file, (id) => id !== part).elements.find(isLogo), name).toBe(word);
      seen.add(file.shape);
    }
    expect(seen).toEqual(new Set(FAMILIES));
    for (const { name, file } of ALL) if (file.screen_id !== TITLE && file.elements.some(isLogo)) {
      expect(withPaintings(file, yes).elements.find(isLogo), name).toBe(file.elements.find(isLogo));
    }
  }, READS_FILES_MS);

  it('the place becomes the row of the file\'s family in its own box, its placeholder look and words gone; the layer becomes the rider\'s row on his one place of the painting, the same box in every file of a family (O1615); only the Title lettering also changes', () => {
    expect(PLACED.length).toBeGreaterThan(NONE);
    // The rider's box as laid, by family: pinned to the painting, it is one box a family whatever box the file carries.
    const pinned = new Map<string, Set<string>>();
    for (const { name, file } of PLACED) {
      const before = structuredClone(file);
      const laid = withPaintings(file, yes);
      expect(file, name).toEqual(before);
      expect(laid.elements.length, name).toBe(file.elements.length);
      file.elements.forEach((was, i) => {
        const now = laid.elements[i]!;
        if (isPlace(was)) {
          const { fill: _fill, stroke: _stroke, stroke_w: _width, children: _words, ...kept } = was;
          expect(now, name).toEqual({ ...kept, part: paintingOf(file.shape) });
          expect(was.fill, name).toBeDefined();
        } else if (isRider(was)) {
          expect(now, name).toEqual({ ...was, box: now.box, part: RIDER_ROW });
          expect(now.box?.length, name).toBe(was.box?.length);
          pinned.set(file.shape, (pinned.get(file.shape) ?? new Set<string>()).add(JSON.stringify(now.box)));
        } else if (file.screen_id === TITLE && isLogo(was)) {
          expect(now.part, name).toBe(lettering.TITLE_LETTERING(file.shape));
        } else expect(now, name).toBe(was);
      });
    }
    expect([...pinned.keys()].sort()).toEqual([...FAMILIES].sort());
    for (const [family, boxes] of pinned) expect(boxes.size, family).toBe([family].length);
  }, READS_FILES_MS);

  it('a register with no such row leaves the file as it is, the same file; with one of the two the other stays as composed', () => {
    for (const { name, file } of PLACED) {
      expect(withPaintings(file, no), name).toBe(file);
      const painting = paintingOf(file.shape);
      const onlyPainting = withPaintings(file, (part) => part === painting);
      const onlyRider = withPaintings(file, (part) => part === RIDER_ROW);
      file.elements.forEach((was, i) => {
        if (isPlace(was)) { expect(onlyPainting.elements[i]!.part, name).toBe(painting); expect(onlyRider.elements[i], name).toBe(was); }
        // The rider with no painting laid keeps the file's own box: he is pinned to a painting that is laid (O1615).
        else if (isRider(was)) { expect(onlyPainting.elements[i], name).toBe(was); expect(onlyRider.elements[i], name).toEqual({ ...was, part: RIDER_ROW }); }
      });
      // A painting of another family is not this file's.
      for (const other of FAMILIES) if (other !== file.shape) expect(withPaintings(file, (part) => part === paintingOf(other)), name).toBe(file);
    }
  }, READS_FILES_MS);

  it('a file that names no place of the painting, nor of the menu landscape, is never touched, whatever the register holds', () => {
    expect(REST.length).toBeGreaterThan(NONE);
    for (const { name, file } of REST) expect(withPaintings(file, yes), name).toBe(file);
  }, READS_FILES_MS);
});

describe('what the page then draws', () => {
  it('composed, the Title tells the painter its family\'s painting over the whole window, then the rider, both under the lettering and every control; only the replaced words are gone', () => {
    for (const { name, file } of layoutsOf(TITLE)) {
      const owed = owedWords(file);
      const laid = withPaintings(file, yes);
      const made = composedOf(laid, laid.elements, { cut: yes });
      const painting = made.items.findIndex((item) => item.kind !== 'text' && item.piece?.part === paintingOf(file.shape));
      const rider = made.items.findIndex((item) => item.kind !== 'text' && item.piece?.part === RIDER_ROW);
      // What the file draws before the painting's place is drawn before the painting, and nothing else is.
      const before = file.elements.slice(NONE, file.elements.findIndex(isPlace));
      expect(painting, name).toBe(composedOf(file, before, { cut: yes }).items.length);
      expect(rider, name).toBe(painting + [file].length);
      const ref = referenceSize(file.shape);
      const at = made.items[painting]!.rect;
      expect(at.x <= NONE && at.y <= NONE && at.x + at.width >= ref.width * ref.pxPerPt && at.y + at.height >= ref.height * ref.pxPerPt, `${name}: the painting covers the window`).toBe(true);
      // Everything the file draws after the two comes after them: the lettering, the controls and their words.
      expect(made.items.slice(rider + [file].length).some((item) => item.kind !== 'text' && (item.piece?.part === paintingOf(file.shape) || item.piece?.part === RIDER_ROW)), name).toBe(false);
      expect(made.items.length - rider, name).toBeGreaterThan([file].length);
      // Both the old painting label and the code lettering are replaced by pictures.
      if (file.elements.some(isLogo)) owed.push(words(logo));
      const was = saidOn(file);
      const now = saidOn(laid);
      for (const said of owed) expect(now, name).not.toContain(said);
      expect(now, name).toEqual(was.filter((said) => !owed.includes(said)));
      // The controls stand where they stood.
      expect(made.controls, name).toEqual(composedOf(file, file.elements, { cut: yes }).controls);
      // No painting of another family is told.
      for (const other of FAMILIES) if (other !== file.shape) expect(partsOn(laid), name).not.toContain(paintingOf(other));
    }
  }, READS_FILES_MS);
});

/** A kit that keeps what it is told and answers when the test says. */
function heard() {
  const told: Hold[] = [];
  const answers: (() => void)[] = [];
  const kit = { hold: (word: Hold): Promise<void> => { told.push(word); return new Promise<void>((answer) => answers.push(answer)); } };
  const answer = async (): Promise<void> => { for (const a of answers.splice(0)) a(); await new Promise((done) => setImmediate(done)); };
  return { told, kit, answer };
}
const [FIRST, SECOND] = FAMILIES;

describe('the kit is told the menus again when the window\'s family changes (a turn)', () => {
  it('at the menus: the first family told is the one the kit loaded in and tells nothing; a change tells the menus again and is waited for; the same family again tells nothing', async () => {
    const { told, kit, answer } = heard();
    const world = new WorldBoot(noWorld);
    expect(world.holds(kit, MENUS, undefined, FIRST)).toBeNull();
    expect(world.holds(kit, MENUS, undefined, FIRST)).toBeNull();
    expect(told).toEqual([]);
    const coming = world.holds(kit, MENUS, undefined, SECOND);
    expect(coming).not.toBeNull();
    expect(told).toEqual([MENUS]);
    expect(world.holding()).toBe(true);
    expect(world.holds(kit, MENUS, undefined, SECOND)).toBeNull();
    await answer();
    expect(world.holding()).toBe(false);
    // A turn back is a change as any other.
    expect(world.holds(kit, MENUS, undefined, FIRST)).not.toBeNull();
    expect(told).toEqual([MENUS, MENUS]);
    await answer();
    expect(world.holding()).toBe(false);
  });

  it('inside a ride and at the time over it a change tells nothing (the kit reads the family itself when the menus are told); the menus after it are told once', async () => {
    const { told, kit, answer } = heard();
    const world = new WorldBoot(noWorld);
    world.holds(kit, MENUS, undefined, FIRST);
    world.holds(kit, RUN, undefined, FIRST);
    expect(world.holds(kit, RUN, undefined, SECOND)).toBeNull();
    world.holds(kit, OVER, undefined, SECOND);
    await answer();
    expect(world.holds(kit, OVER, undefined, FIRST)).toBeNull();
    expect(told).toEqual([RUN, OVER]);
    expect(world.holds(kit, MENUS, undefined, FIRST)).not.toBeNull();
    await answer();
    // The family the menus were last told in is the one they stand in: nothing more is told.
    expect(world.holds(kit, MENUS, undefined, FIRST)).toBeNull();
    expect(told).toEqual([RUN, OVER, MENUS]);
  });

  it('a caller that names no family is as before: the menus are told at the change of the time alone', () => {
    const { told, kit } = heard();
    const world = new WorldBoot(noWorld);
    expect(world.holds(kit, MENUS)).toBeNull();
    world.holds(kit, MENUS, undefined, FIRST);
    expect(world.holds(kit, MENUS)).toBeNull();
    expect(told).toEqual([]);
  });

  it('a kit that takes no word is told nothing and nothing waits', () => {
    const world = new WorldBoot(noWorld);
    world.holds({}, MENUS, undefined, FIRST);
    expect(world.holds({}, MENUS, undefined, SECOND)).toBeNull();
    expect(world.holding()).toBe(false);
  });
});
