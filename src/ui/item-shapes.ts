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
