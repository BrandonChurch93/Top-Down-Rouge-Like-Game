// THE NAME OF A CARD OF A CHANGE TAKES THE LINES ITS OWN WORDS TELL (row O2912 of work/OWED.md; found by floor
// reader 9 on the built page of a judged ride, the iPad at Text size 150: "the card's name on two lines stands
// hard under the badge"; floor reader 1's tests/ui/choice-badge-name.test.ts).
// Every carried file of the chest's choice gives a card's name a room of the lines its SAMPLE name tells, one
// line in all but two cards, and lets the name take two (`lines`). A change whose name tells two lines in a
// room one line high was drawn small about the room's middle, its first capitals over the foot of the badge
// above and inside the badge's box.
// PICK (game-plan/SCREENS-run.md, Screen 21, names what a card holds and no height; src/ui/layouts stay byte for
// byte the carry's, so the binder lays it, as the file itself lays the card whose sample tells two lines: the
// room two lines high, the card taller by a line, the picture in the middle of the card's height still):
// - the name's room grows to the lines the composer tells its words (src/ui/line-break.ts `linesTold`); what
//   stands under the name in the card comes down by as much; what has no words and stands in the middle of the
//   card's height (the picture, the light behind it) stays in the middle; the card is taller by as much;
// - the cards of one row (one top and one height in the file) take the tallest's height, so a row stays even;
// - a card under a card that grew comes down by as much;
// - where a card would then pass the first thing the file lays under the cards, or the foot of the ground that
//   holds them all (the window's own layer), nothing is moved at all: the look stays the file's.
// A room is never closed: a name of one line in a room of two stays as the file lays it.
// With no table of widths yet (the app lays the screen again when it has come) nothing is moved.
// To undo: return [] before the first line of `layNameRooms`.
import type { LayoutElement, LayoutFile } from './layouts';

/** One card that was given room. */
export interface Roomed { card: string; lines: number; by: number }

/** Give the name of every card of `elements` the room of its own lines; what was moved, for a test. NOT BUILT YET: the failing test first. */
export function layNameRooms(_elements: LayoutElement[], _file: Pick<LayoutFile, 'shape' | 'text_scale'>, _isCard: (el: LayoutElement) => boolean, _isBadge: (el: LayoutElement) => boolean): Roomed[] {
  return [];
}
