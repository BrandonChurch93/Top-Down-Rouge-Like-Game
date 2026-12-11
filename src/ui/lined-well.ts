// THE LINED WELL, LAID FROM THE KIT (the scaffold builder for G2, Dec 9, 2026; the look sample's line settings
// 172 of research/round7/compose/STAND-INS.md Part 2: "The lined well's colours ... Drawn by code ...: a dark
// face and a 1 pt dim gold rim").
//
// The kit holds the lined well as one row, `well.lined` (KIT 121), a frame of nine parts with a face of its
// own: a WORKING PICTURE, NOT APPROVED. It is painted from the carried files' own well (its face's colour, its
// rim's colour and width, its corner), so that it stands where the well by code stood.
//
// The carried files hold the lined well BY CODE: an element with a face (`fill`) and a line round it
// (`stroke`), that names no part, holds nothing and says nothing, and whose name ends in the row's own first
// word (`display well`, `save well`: the composing library names every such well so). `layLinedWells` turns
// each into the kit's row: the element names the part, in its own box, which it does not move, and the colours
// by code are taken off it (`fill`, `stroke`, `stroke_w`, `radius`). How the painter lays the row (a frame, its
// band, its face) is the register's row, read by its name; nothing of it is typed here.
// What lies over a well (a group's rows, its heads) are its neighbours in the tree and are not touched.
// A tree whose kit holds no such row stays as the file lays it.
// Pure: no canvas, no state. Any binder may call it once, after it has laid its tree.
import { COMMITTED } from './kit-register';
import type { KitRegister } from './kit-register';
import type { LayoutElement } from './layouts';

/** The kit's name of the lined well. */
export const LINED_WELL = 'well.lined';
/** A row's name is words joined by this sign; the first is the word of its kind. */
const JOINED_BY = '.';
/** The word a well's name ends in, as the carried files name it: the row's own first word. */
const ENDS_IN = new RegExp(`(^|\\s)${LINED_WELL.slice(0, LINED_WELL.indexOf(JOINED_BY))}$`);

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
/** A well by code: a face and a line round it in a box, no part, nothing held, nothing said, and a well by its name. */
export function isLinedWell(el: LayoutElement): boolean {
  return el.box !== undefined && el.fill !== undefined && el.stroke !== undefined && el.part === undefined && el.picture === undefined
    && kidsOf(el).length === 0 && el.text === undefined && el.text_key === undefined && ENDS_IN.test(el.name);
}

/** Every lined well by code in a tree is laid as the kit's row, in its own box. Tells how many it laid. */
export function layLinedWells(elements: readonly LayoutElement[], register: KitRegister = COMMITTED): number {
  if (register.parts[LINED_WELL] === undefined) return 0;
  let laid = 0;
  for (const el of elements) {
    if (isLinedWell(el)) {
      el.part = LINED_WELL;
      delete el.fill;
      delete el.stroke;
      delete el.stroke_w;
      delete el.radius;
      laid++;
    } else laid += layLinedWells(kidsOf(el), register);
  }
  return laid;
}
