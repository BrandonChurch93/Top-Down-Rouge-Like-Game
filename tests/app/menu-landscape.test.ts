// THE MENU LANDSCAPE UNDER A SCREEN OPENED FROM A MENU, AND THE STOPPED RUN UNDER ONE OPENED FROM PAUSE (the look
// sample's line settings.170, research/round7/compose/STAND-INS.md Part 2: "The menu landscape round the panel |
// Every moment opened from a menu | The library's marked placeholder, `PLACEHOLDER ART OWED: the kept menu
// landscape`, a dark violet field under black 60%"; game-plan/rulings/LR508.md (2)(a): "Opened from a menu it
// stands on the menu landscape under black 60%"; GAME-PLAN-exact-rules.md l.131, H7).
//
// The carried files of Settings, Remap keys and the save's screens hold the landscape as a placeholder at their
// top, under their own dim layer: named with the px of the family's reference window, or plainly (Remap keys).
// It stands for the row of the Title's painting of the file's family (the kit's builder's word of Dec 9, 2026,
// 2:40 PM MT: "the same row, art.title.<family>"; his `LANDSCAPE_AT` and `LANDSCAPE_STOOD_FOR` of
// pipeline/art/ui_kit.mjs, read here as his script bears them). Outside a ride the page lays that row in the
// placeholder's box, as it lays the Title's (src/app/title-art.ts `withPaintings`). OVER A RIDE NO PAINTING IS
// LAID AND NONE IS LOADED (the kit holds the four paintings at the menus' time alone): the screen stands on the
// stopped run, and the placeholder, a violet field with no words, is left out; SEEN before this file on the built
// page of e23d86c7, Settings opened from Pause: the field under the dim read purple.
// No number of the game and no word of it is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../pipeline/art/ui_kit.mjs';
import * as titleArt from '../../src/app/title-art';
import { paintingOf, withPaintings } from '../../src/app/title-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { FAMILIES, referenceSize } from '../../src/ui/window-rule';
import { composedOf } from '../ui/binders/g2-kit';
import { READS_FILES_MS } from '../ui/fit/patience';
import { layoutsOf, screenFolders } from '../ui/fit/walk';

/** The page's names, read through a cast as when this test was red: a name dropped is a red of the ride, not of the type check. */
const art = titleArt as unknown as { LANDSCAPE_AT?: string; landscapeAt?(family: string): string; LANDSCAPE_ART_OF?: Record<string, string>; overRide?(file: LayoutFile): LayoutFile };
const script = kitScript as unknown as { LANDSCAPE_AT?: string; LANDSCAPE_STOOD_FOR?: Record<string, string> };
/** The placeholder's name as the carried files say it: plainly, or with the px of the family's reference window. */
const PLAIN = 'PLACEHOLDER ART OWED: the kept menu landscape';
const sized = (family: (typeof FAMILIES)[number]): string => {
  const ref = referenceSize(family);
  return `${PLAIN}, ${ref.width * ref.pxPerPt} x ${ref.height * ref.pxPerPt} px`;
};
const SETTINGS = 'settings';
const NONE = [].length;
const ONE = [PLAIN].length;
const yes = (): boolean => true;
const no = (): boolean => false;
const isPlace = (el: LayoutElement): boolean => el.name === PLAIN || FAMILIES.some((family) => el.name === sized(family));
const ALL = screenFolders().flatMap((screen) => layoutsOf(screen));
const PLACED = ALL.filter((held) => held.file.elements.some(isPlace));
/** The whole window of a file's family, in px. */
const windowOf = (file: LayoutFile): { width: number; height: number } => {
  const ref = referenceSize(file.shape);
  return { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt };
};
const covers = (rect: { x: number; y: number; width: number; height: number }, file: LayoutFile): boolean => {
  const win = windowOf(file);
  return rect.x <= NONE && rect.y <= NONE && rect.x + rect.width >= win.width && rect.y + rect.height >= win.height;
};
const overRide = (file: LayoutFile): LayoutFile => {
  expect(art.overRide, 'src/app/title-art.ts exports overRide').toBeTypeOf('function');
  return art.overRide!(file);
};

describe('the carried files hold the landscape\'s place', () => {
  it('first at the top of its file, alone, a filled box that bleeds, with no words, no picture and no part, of the file\'s own family where it names a size, with the file\'s dim layer next over it', () => {
    expect(PLACED.length).toBeGreaterThan(NONE);
    for (const { name, file } of PLACED) {
      const places = file.elements.filter(isPlace);
      expect(places.length, name).toBe(ONE);
      const place = places[NONE]!;
      expect(file.elements.indexOf(place), name).toBe(NONE);
      expect([PLAIN, sized(file.shape)], name).toContain(place.name);
      expect(place.part, name).toBeUndefined();
      expect(place.children, name).toBeUndefined();
      expect(place.picture, name).toBeUndefined();
      expect(place.fill, name).toBeDefined();
      expect(place.bleed, name).toBe(true);
      expect(file.elements[ONE]!.dim, name).toBe(true);
    }
  }, READS_FILES_MS);

  it('Settings holds it in every family, and in every file that does not stand on the stopped run\'s own field', () => {
    const files = layoutsOf(SETTINGS);
    expect(new Set(files.filter((held) => held.file.elements.some(isPlace)).map((held) => held.file.shape))).toEqual(new Set(FAMILIES));
    expect(files.some((held) => !held.file.elements.some(isPlace)), 'a file of Settings holds no landscape').toBe(true);
    for (const { name, file } of files) if (!file.elements.some(isPlace)) expect(file.elements[NONE]!.children?.some((kid) => kid.picture !== undefined), `${name}: a file with no landscape stands on the field's own tiles`).toBe(true);
  }, READS_FILES_MS);

  it('the names are the kit\'s own, the two its script bears, and each stands for the row of the Title\'s painting of its family', () => {
    expect(art.LANDSCAPE_AT).toBe(PLAIN);
    for (const family of FAMILIES) expect(art.landscapeAt?.(family), family).toBe(sized(family));
    expect(art.LANDSCAPE_ART_OF).toEqual(Object.fromEntries(FAMILIES.map((family) => [sized(family), paintingOf(family)])));
    // The kit's builder's list (his KIT 120) has landed: his script bears the two, and each line below asks always.
    expect(art.LANDSCAPE_AT).toBe(script.LANDSCAPE_AT);
    expect(art.LANDSCAPE_ART_OF).toEqual(script.LANDSCAPE_STOOD_FOR);
  });
});

describe('outside a ride the landscape is the painting of the file\'s family', () => {
  it('the place becomes the row of the file\'s family in its own box, its placeholder look gone; nothing else moves and the file given is not changed', () => {
    for (const { name, file } of PLACED) {
      const before = structuredClone(file);
      const laid = withPaintings(file, yes);
      expect(file, name).toEqual(before);
      expect(laid.elements.length, name).toBe(file.elements.length);
      file.elements.forEach((was, i) => {
        const now = laid.elements[i]!;
        if (!isPlace(was)) { expect(now, name).toBe(was); return; }
        const { fill: _fill, stroke: _stroke, stroke_w: _width, ...kept } = was;
        expect(now, name).toEqual({ ...kept, part: paintingOf(file.shape) });
      });
    }
  }, READS_FILES_MS);

  it('a register with no such row, or with the painting of another family alone, leaves the file as it is, the same file', () => {
    for (const { name, file } of PLACED) {
      expect(withPaintings(file, no), name).toBe(file);
      for (const other of FAMILIES) if (other !== file.shape) expect(withPaintings(file, (part) => part === paintingOf(other)), name).toBe(file);
    }
  }, READS_FILES_MS);

  it('composed, the painting is the first thing drawn and covers the whole window, the file\'s dim layer comes next over the whole window, and every control and every word stands as composed', () => {
    for (const { name, file } of layoutsOf(SETTINGS).filter((held) => held.file.elements.some(isPlace))) {
      const laid = withPaintings(file, yes);
      const made = composedOf(laid, laid.elements, { cut: yes });
      const was = composedOf(file, file.elements, { cut: yes });
      const first = made.items[NONE]!;
      expect(first.kind !== 'text' && first.piece?.part === paintingOf(file.shape), `${name}: the painting first`).toBe(true);
      expect(covers(first.rect, file), `${name}: the painting covers the window`).toBe(true);
      const next = made.items[ONE]!;
      expect(next.kind !== 'text' && next.piece === undefined && covers(next.rect, file), `${name}: the dim layer next`).toBe(true);
      expect(made.items.filter((item) => item.kind !== 'text' && item.piece?.part === paintingOf(file.shape)).length, name).toBe(ONE);
      expect(made.items.length, name).toBe(was.items.length);
      expect(made.controls, name).toEqual(was.controls);
      expect(made.items.flatMap((item) => (item.kind === 'text' ? [item.text] : [])), name).toEqual(was.items.flatMap((item) => (item.kind === 'text' ? [item.text] : [])));
    }
  }, READS_FILES_MS);
});

describe('over a ride the screen stands on the stopped run: no painting, and no placeholder of one', () => {
  it('the landscape\'s place is left out and nothing else moves; the file given is not changed; a file that holds no such place comes back as it is', () => {
    for (const { name, file } of PLACED) {
      const before = structuredClone(file);
      const laid = overRide(file);
      expect(file, name).toEqual(before);
      expect(laid.elements, name).toEqual(file.elements.filter((el) => !isPlace(el)));
      laid.elements.forEach((now, i) => expect(now, name).toBe(file.elements[i + ONE]));
    }
    const rest = ALL.filter((held) => !held.file.elements.some(isPlace));
    expect(rest.length).toBeGreaterThan(NONE);
    for (const { name, file } of rest) expect(overRide(file), name).toBe(file);
  }, READS_FILES_MS);

  it('composed over the scene, the first thing drawn is the file\'s dim layer: nothing of the placeholder\'s colour lies under it', () => {
    for (const { name, file } of layoutsOf(SETTINGS).filter((held) => held.file.elements.some(isPlace))) {
      const dim = composedOf(file, file.elements.filter((el) => el.dim === true), { cut: yes, overScene: true }).items;
      expect(dim.length, name).toBe(ONE);
      const made = composedOf(overRide(file), overRide(file).elements, { cut: yes, overScene: true });
      expect(made.items[NONE], name).toEqual(dim[NONE]);
      // As the file stands, with the place in it, the composer draws the placeholder's box first: the fault this cures.
      const bare = composedOf(file, file.elements, { cut: yes, overScene: true });
      expect(bare.items.length, name).toBe(made.items.length + ONE);
    }
  }, READS_FILES_MS);
});
