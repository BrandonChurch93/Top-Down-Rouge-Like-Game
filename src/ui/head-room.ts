// THE TITLE OF A HEADER THAT ENDS AFTER IT (the words rule, the lead's order of Dec 7, 2026: "every word judged on
// a container stands with the middle of its capitals body within 2 px of the middle of the painted face of its
// container, up and down and across"; his ruling (C): a word beside a picture stands in the middle of the room
// the picture leaves; his yes of Dec 8, 2026, 6:57 AM MT to the cure of CODEX in its own file).
// The files of the Codex lay a short header on the computer and on the sideways phone: the Back button, the seal
// (at Text 100 on the phone, at every size on the computer) and the title, and the plate ends after the title.
// The title's box is laid a few units from the seal and further from the plate's end, so the word stood 2.6 px
// right of the middle of its room on the sideways phone at Text 100 (MEASURED by tests/ui/words-middle-page-check.mjs
// on 5638a6007) and two units right of it at the larger Text sizes (reckoned from the files).
import edges from './part-edges.json';
import type { LayoutElement } from './layouts';

/** The header's plate and its title, by the names the composed files give them. */
export const HEAD_PLATE = 'header plate';
export const HEAD_TITLE = 'screen title';
/** A middle: of two. */
const HALF = 2;
type Box = [number, number, number, number];
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat_ends?: [number, number] }> }).parts;
const boxOf = (el: LayoutElement): Box | null => (el.box !== undefined && el.hidden !== true && el.box[2]! > 0 && el.box[3]! > 0 ? (el.box as Box) : null);
/** A thing that is drawn: a piece of the kit, a picture, a word. */
const drawn = (el: LayoutElement): boolean => el.part !== undefined || el.picture !== undefined || el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;

/**
 * The room of a header's title where the plate ends after it: from the end of the last thing drawn before the
 * title on the plate to the plate's inner rim at its right end (src/ui/part-edges.json `flat_ends`, at the
 * plate's height), in the file's units. Null where the rule does not hold: no plate or no title among
 * `elements`, a plate the table has no rim of, a title not set in the middle of its box, nothing before the
 * title on the plate (a word alone is the composer's), a thing after it on the plate (the title then stands with
 * its seal as the file lays them: the long header of the iPad and of the upright phone, whose wallet stands at
 * the plate's right end).
 */
export function headRoom(elements: readonly LayoutElement[]): { title: LayoutElement; from: number; to: number } | null {
  const plate = elements.find((el) => el.name === HEAD_PLATE);
  const title = elements.find((el) => el.name === HEAD_TITLE);
  const own = plate === undefined ? null : boxOf(plate);
  const word = title === undefined ? null : boxOf(title);
  const rim = plate?.part === undefined ? undefined : EDGES[plate.part];
  if (plate === undefined || title === undefined || own === null || word === null || rim?.flat_ends === undefined || title.align !== 'center') return null;
  // The things drawn on the plate: the file's top pieces whose box stands between the plate's ends, their middle on its rows.
  const on = elements.map((el) => ({ el, box: boxOf(el) })).filter((k): k is { el: LayoutElement; box: Box } => k.el !== plate && k.el !== title && k.box !== null && drawn(k.el)
    && k.box[0] >= own[0] && k.box[0] + k.box[2] <= own[0] + own[2] && k.box[1] + k.box[3] / HALF >= own[1] && k.box[1] + k.box[3] / HALF <= own[1] + own[3]);
  const middle = word[0] + word[2] / HALF;
  if (on.length === 0 || on.some((k) => k.box[0] + k.box[2] / HALF >= middle)) return null;
  // A plate in slices is drawn on its whole box: its rim by the box's height.
  return { title, from: Math.max(...on.map((k) => k.box[0] + k.box[2])), to: own[0] + own[2] - (rim.flat_ends[1] * own[3]) / rim.size[1] };
}

/** Where the title's box begins across in the middle of its room, on the file's whole unit; null where it stands there already or the room does not hold the box. */
function placeIn(room: { title: LayoutElement; from: number; to: number }): number | null {
  const [x, , wide] = room.title.box as Box;
  const at = Math.round((room.from + room.to) / HALF - wide / HALF);
  return at === x || at < room.from || at + wide > room.to ? null : at;
}

/**
 * Lays the title of such a header in the middle of its room, on the file's whole unit: the title's box is moved
 * across, its width, its height and its rows kept; nothing else of the header moves. Left as laid where the rule
 * does not hold (`headRoom`), where the room does not hold the box, and where the box stands on that unit already.
 * Changes `elements` in place, as a binder does.
 */
export function titleInRoom(elements: LayoutElement[]): void {
  const room = headRoom(elements);
  const at = room === null ? null : placeIn(room);
  if (room === null || at === null) return;
  const [, y, wide, high] = room.title.box as Box;
  room.title.box = [at, y, wide, high];
}

/**
 * THE SCREENS WHOSE SHORT HEADER IS LAID SO IN EVERY LOOK: the three of the Codex, by the ids their files carry. Another screen with a header of these names (the World
 * Map's) lays its own title by its own binder and is no thing of this rule.
 */
export const HEAD_SCREENS: ReadonlySet<string> = new Set(['codex_armoury', 'codex_bestiary', 'codex_achievements']);

/**
 * THE SAME FOR A FILE NO BINDER LAYS (row O2130, the second piece; the lead's order of Dec 9, 2026, 11:14 AM MT: "fixed and by the road alike"): the composer's first
 * pass. A file of one of `HEAD_SCREENS` is told again with its title in the middle of its room (`titleInRoom`); the file given is not changed. Any other file, a file
 * the rule does not hold of, and a file whose binder laid the title already come back as they are.
 */
export function headTitles<F extends { screen_id: string; elements: LayoutElement[] }>(file: F): F {
  const room = HEAD_SCREENS.has(file.screen_id) ? headRoom(file.elements) : null;
  const at = room === null ? null : placeIn(room);
  if (room === null || at === null) return file;
  const [, y, wide, high] = room.title.box as Box;
  return { ...file, elements: file.elements.map((el) => (el === room.title ? { ...el, box: [at, y, wide, high] } : el)) };
}
