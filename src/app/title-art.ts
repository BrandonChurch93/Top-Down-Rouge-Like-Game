// THE TITLE'S PAINTING AND ITS RIDER, LAID BY THE GAME (kit/REQUESTS.md R132, the app's half; the lead's order of
// Dec 5, 2026, 3:24 AM MT: "the Title draws its window's painting under the lettering and the rider layer by a
// line of the game, at the plan's box (SCREENS-menus.md l.86, l.116, l.624), ART OWED gone where a painting
// stands"; 3:29 AM MT: "the Title must still say what it is (the lettering and the rider are stand-ins until
// Brandon's word)").
//
// The carried layouts of the Title, the Main menu, the Resume panel, the save's notices and the Abandon prompt
// hold the painting as a placeholder named by its window's size in px, one name a family, with the words of the
// owed painting on it, and the rider as a layer over it (the kit's own record, pipeline/art/ui_kit.mjs
// `TITLE_STOOD_FOR`: "for the binder that will lay them (R132)"). Each stands for a row of the kit: the painting
// for the row of its family, the layer for the rider's. Where the kit's register holds the row, the placeholder
// becomes that part in the placeholder's own box and its placeholder look and words go; the layer becomes the
// rider's part in the layer's own box. Nothing else of the file moves: the lettering, the crest and every control
// stand as composed, over both. Where the register holds no such row the file stands as it was, ART OWED and all.
// It is the form of the Defeat's art (src/ui/binders/results.ts `ART_OF`), in one place for the five screens.
//
// The painter lays a part that is one picture whole at its own shape in its box (src/ui/kit-register.ts `lay`);
// a ground that bleeds is laid over the whole window, scaled to cover (src/ui/compose.ts, LR515 (e)). The kit
// fetches and holds the one painting of the window's family, at the menus' time alone (src/ui/paint.ts
// `WindowTeller`; the page tells it the family, src/app/game.ts; src/app/world.ts `holds` tells the menus again
// when the family changes), so the page lays the two outside a ride alone (src/app/game.ts).
//
// THE MENU LANDSCAPE (the look sample's line settings.170; game-plan/rulings/LR508.md (2)(a): "Opened from a menu
// it stands on the menu landscape under black 60%"). The carried files of Settings, Remap keys and the save's
// screens hold it as a placeholder at their top, under their own dim layer: "PLACEHOLDER ART OWED: the kept menu
// landscape", with the px of the family's window or plainly. It stands for the same row as the Title's painting
// (the kit's builder's word of Dec 9, 2026, 2:40 PM MT: "the same row, art.title.<family>"; his `LANDSCAPE_AT`
// and `LANDSCAPE_STOOD_FOR`, pipeline/art/ui_kit.mjs), so the same line of the page lays it, outside a ride.
// OVER A RIDE NO PAINTING IS LAID AND NONE IS LOADED (the hold of the four paintings stays the menus'; the same
// ruling and GAME-PLAN-exact-rules.md l.131, H7: the screen stands on the stopped run): there the landscape's
// placeholder, a violet field with no words that the composer does not know for a ground it leaves out
// (src/ui/compose.ts `overScene` leaves out a ground that holds words or a picture), is left out here (`overRide`).
import rules from '../data/ui/rules.json';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import { FAMILIES } from '../ui/window-rule';

const shapes = rules.shapes as unknown as Record<string, { pt: readonly [number, number]; px_per_pt: number }>;
/** The kit's row of a family's painting, and of the rider's layer (pipeline/art/ui_kit.mjs `TITLE_ROW`, `TITLE_RIDER`). */
export const paintingOf = (family: string): string => `art.title.${family}`;
export const RIDER_ROW = 'art.title.rider';
/** The placeholder a family's layouts hold for the painting: named by the px of the family's reference window (the kit's `titlePaintingAt`; no size is typed here). */
export const paintingAt = (family: string): string => {
  const [width, height] = shapes[family]!.pt;
  const px = shapes[family]!.px_per_pt;
  return `PLACEHOLDER ART OWED: Title painting, ${width * px} x ${height * px} px`;
};
/** The layer the layouts hold for the rider (the kit's `TITLE_RIDER_AT`). */
export const RIDER_AT = 'rider layer (knight; Greatsword rider owed)';
/**
 * The placeholders that stand for a part of the kit, by the name the layout gives each: the kit's own list
 * (pipeline/art/ui_kit.mjs `TITLE_STOOD_FOR`, by which the register and the hold are built; the pipeline is no
 * source of the page, so the names are said again here and tests/app/title-art.test.ts holds the two lists equal).
 */
export const TITLE_ART_OF: Readonly<Record<string, string>> = {
  ...Object.fromEntries(FAMILIES.map((family) => [paintingAt(family), paintingOf(family)])),
  [RIDER_AT]: RIDER_ROW,
};

/** The landscape's placeholder as the files name it plainly (Remap keys), and with the px of a family's window (the kit's `LANDSCAPE_AT`). */
export const LANDSCAPE_AT = 'PLACEHOLDER ART OWED: the kept menu landscape';
export const landscapeAt = (family: string): string => {
  const [width, height] = shapes[family]!.pt;
  const px = shapes[family]!.px_per_pt;
  return `${LANDSCAPE_AT}, ${width * px} x ${height * px} px`;
};
/** The landscape's placeholders that name a size, each for the row of its family's painting (the kit's `LANDSCAPE_STOOD_FOR`; tests/app/menu-landscape.test.ts holds the two equal where the kit's script holds its list). */
export const LANDSCAPE_ART_OF: Readonly<Record<string, string>> = Object.fromEntries(FAMILIES.map((family) => [landscapeAt(family), paintingOf(family)]));
/** True for the landscape's placeholder, by either name. */
const isLandscape = (el: LayoutElement): boolean => el.name === LANDSCAPE_AT || Object.hasOwn(LANDSCAPE_ART_OF, el.name);
/** The row a top element of a file stands for, or null: the Title's two by their names, the landscape by its name, and by the file's own family where it names no size. */
function rowOf(el: LayoutElement, family: string): string | null {
  if (Object.hasOwn(TITLE_ART_OF, el.name)) return TITLE_ART_OF[el.name]!;
  if (Object.hasOwn(LANDSCAPE_ART_OF, el.name)) return LANDSCAPE_ART_OF[el.name]!;
  return el.name === LANDSCAPE_AT ? paintingOf(family) : null;
}

/**
 * A file with the Title's painting and its rider where the register holds them (`has`: a part of that name is
 * in the register). The file given is not changed: the answer is a copy where anything was laid, the same file
 * where nothing was. A file that names neither comes back as it is.
 */
export function withPaintings(file: LayoutFile, has: (part: string) => boolean): LayoutFile {
  let laid = false;
  const elements = file.elements.map((el): LayoutElement => {
    const part = rowOf(el, file.shape);
    if (part === null || el.part !== undefined || !has(part)) return el;
    laid = true;
    // The placeholder's look (its fill, its edge) and its words go; its box, its bleed and its strength stay.
    // The layer keeps its `picture`: what reads the file after (the review door's bands) still knows it for a
    // picture; where an element names a part the part is what is drawn (src/ui/compose.ts).
    const { fill: _fill, stroke: _stroke, stroke_w: _width, children: _words, ...rest } = el;
    return { ...rest, part };
  });
  return laid ? { ...file, elements } : file;
}

/**
 * A file as it stands over a ride: the landscape's placeholder left out, nothing else moved. The file given is
 * not changed: the answer is a copy where the place stood, the same file where none did.
 */
export function overRide(file: LayoutFile): LayoutFile {
  return file.elements.some(isLandscape) ? { ...file, elements: file.elements.filter((el) => !isLandscape(el)) } : file;
}
