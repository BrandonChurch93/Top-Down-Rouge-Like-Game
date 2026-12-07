// The shape of an item's picture, as the items' pack ships it (public/assets/items/pack.json `sheets[]`: each
// file with its width and height in its own pixels). A binder that lays a picture by its shape reads it here
// (the chest's card lays a weapon taller than a named measure on its side: src/ui/binders/chest.ts, THE
// PICTURE'S FIELD).
// PICK (the lead's row of Dec 6, 2026, 1:04 PM MT, "a WEAPON whose picture is more than a named measure as high
// as wide", names no place the shape is read from; src/data holds no view of a picture's size): the pack's own
// row of the file (the pictures src/ui/item-art.ts names), read at build time as the kit's register is
// (src/ui/kit-register.ts). To undo: a view of
// src/data that gives the shape by the item's id, and this file reads that.
/** A row of the pack's `sheets[]`, as far as this file reads it. */
interface Sheet { file: string; width: number; height: number }

// Read at build time: nothing is loaded from this path by the page. The pattern is relative to this file; a tree
// with no pack gives no row, and no picture has a shape.
const found = import.meta.glob<readonly Sheet[]>('../../public/assets/items/pack.json', { import: 'sheets', eager: true });

const isSheet = (row: unknown): row is Sheet => typeof row === 'object' && row !== null
  && typeof (row as Sheet).file === 'string' && typeof (row as Sheet).width === 'number' && typeof (row as Sheet).height === 'number'
  && (row as Sheet).width > 0 && (row as Sheet).height > 0;

const SHAPES: ReadonlyMap<string, Sheet> = new Map(Object.values(found)
  .flatMap((sheets) => (Array.isArray(sheets) ? sheets : []))
  .filter(isSheet)
  .map((sheet) => [sheet.file.replace(/\.\w+$/, ''), sheet] as const));

/** How many times as high as wide the picture of an item is; null where the pack holds no picture of that id. */
export function tallnessOf(id: string): number | null {
  const sheet = SHAPES.get(id);
  return sheet === undefined ? null : sheet.height / sheet.width;
}

/** The breadth and the height of an item's picture in its own pixels; null where the pack holds no picture of that id. */
export function sizeOf(id: string): readonly [number, number] | null {
  const sheet = SHAPES.get(id);
  return sheet === undefined ? null : [sheet.width, sheet.height];
}

// ---------------------------------------------------------------------------------------------------------------
// THE INK OF A PICTURE ASLANT (the lead's ruling of Dec 6, 2026, 3:56 PM MT: "THE THIRD, aslant and 1.2 times as
// long [...] Wired only when the data gives the shape of the ink [...], red first; no number typed"; and of
// 4:12 PM MT: "the shape is read from the record of the item pack (public/assets/items/pack.json, or the table
// your item-shapes.ts holds made from it by a script), NOT from src/data; one test holds your table to the pack
// record, row by row, as the part-edges test holds its rows to the register").
// The pack's row gives a file's breadth and height, not where its ink lies when the file is turned. The table
// src/ui/item-ink.json is made by tests/ui/binders/item-ink.py from the pack's own files, a row a file, each
// with the file's size and sha256 as the pack's row has them (tests/ui/binders/item-ink.test.ts holds every row
// to the pack's, so a picture made anew turns the test red till the script is run again), and `aslant`: from the
// picture's middle to its ink's left, top, right and foot, in the picture's own pixels, when the picture is
// turned clockwise till its file's diagonal from the lower left to the upper right stands at the half of a
// quarter turn (the way the Greatsword's picture points).

/** A row of the table of the ink. */
export interface InkRow { size: readonly number[]; sha256: string; aslant: readonly number[] }

// Read at build time, as the pack is; a tree with no table gives no row, and no picture is laid aslant.
const inked = import.meta.glob<Record<string, InkRow>>('./item-ink.json', { import: 'pictures', eager: true });

const INK: ReadonlyMap<string, InkRow> = new Map(Object.values(inked).flatMap((rows) => Object.entries(rows ?? {})));

/** The rows of the table of the ink, by the item's id. */
export function inkRows(): ReadonlyMap<string, InkRow> {
  return INK;
}

/**
 * From the middle of an item's picture to its ink's left, top, right and foot when the picture stands aslant (its
 * file's diagonal at the half of a quarter turn), in the picture's own pixels; null where the table holds no row
 * of that id, or a row of another picture than the pack's (its size is not the pack's).
 */
export function inkAslantOf(id: string): readonly [number, number, number, number] | null {
  const [row, size] = [INK.get(id), sizeOf(id)];
  if (row === undefined || size === null || row.size.join() !== size.join()) return null;
  const [left, top, right, foot] = row.aslant;
  if (left === undefined || top === undefined || right === undefined || foot === undefined || !(left + right > 0) || !(top + foot > 0)) return null;
  return [left, top, right, foot];
}
