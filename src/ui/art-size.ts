// How large a single picture is drawn in its box (the lead's ruling of Dec 6, 2026, 2:17 AM MT, "a rule of the
// drawing, for every picture and not this one: a picture is never drawn larger than its file; where a carried
// layout's box is larger than the file, the picture is drawn at its file's size in the middle of its box").
// The case that brought it: the chest's burst on the upright phone lays its rising items in boxes larger than
// the items' files (tests/world/sheets/items.test.ts), and the files are not made larger (picture room).
// One pure function, so that the painter (src/ui/paint.ts `art`) and the sheets' test read one rule.

/** A size in device pixels: a box's, a file's, a drawn picture's. */
export interface ArtSize { width: number; height: number }

const WHOLE = 1; // a picture at its file's own size: a unit

/**
 * The size a picture of the file's size is drawn at in a box: the file whole in the box with its shape kept
 * (research/round7/compose/SCHEMA.md l.95, `contain`), and never larger than the file: where the box holds
 * more than the file on both sides, the file's own size. Both in device pixels. The painter lays it in the
 * middle of the box. A file or a box with no size draws nothing.
 */
export function artSize(box: ArtSize, file: ArtSize): ArtSize {
  if (!(file.width > 0) || !(file.height > 0) || !(box.width > 0) || !(box.height > 0)) return { width: 0, height: 0 };
  const scale = Math.min(WHOLE, box.width / file.width, box.height / file.height);
  return { width: file.width * scale, height: file.height * scale };
}
