// THE LINES OF A PLATE WITH A KEY CAP STAND IN THE ROOM THE CAP LEAVES (the lead's ruling (A) of Dec 6, 2026,
// 10:35 AM MT on the sixth reader's sixteenth table: "THE TOOL ROW ON THE COMPUTER: the room is the lit face from
// the inner rim to the key cap, NEVER the plate's outer box [...] within 1.0, lit and dimmed alike"; his order of
// Dec 7, 2026, 3:33 AM MT: "C1, C2 and C4 of table 27: owed in the same round"; reader 6's table 27, C4, as his
// table 28 holds it: "Skip 3.0 / 3.5 left, computer").
//
// READ: src/ui/strip-words.ts `capRooms` (the third screens helper's) moves a word of ONE line that keeps the
// mark for its capitals, ALONE in the middle of its plate (Reroll, Hold, Banish). Skip's plate holds TWO lines
// (the word and what the pass gives back), so neither keeps the mark and both stand as the file lays them: in
// the middle between the plate's OUTER box and the cap. This file is the stand-in for that one case in a file
// of the screens' own, until the rule's own file takes it (said to its owner by mail).
//
// HERE: the words of one line each, set in the middle across, that stand two or more on one plate of the kit (or
// on a piece painted as a plate's dead form), one under the other on one middle, none of them marked for its
// capitals and no other word seen on the plate, with a key cap (src/ui/tail-plates.json `caps`) on the plate
// beside them at their rows: each box is moved, as wide as laid, by the same step, so that the boxes' middle is
// the middle of the room from the inner rim of the plate's lit flat face to the cap's near edge (to the other
// inner rim on a side with no cap). Left as laid: every other word; a plate whose face the table does not tell.
// PICK (easiest to undo: the one call in src/ui/compose.ts comes out): the ruling names the tool row and "the
// word"; read here for the lines of a tool's plate as well, since the reader measures them against that room.
// No Pixi here: plain data and sums. Called after `capRooms`; the boxes are changed in `items` in place.
import type { Item } from './compose';
import type { PlateWords } from './strip-words';

/**
 * The lines of a plate beside its key cap are moved into the cap's room. NOT YET: this is the door alone, so
 * that the test that fails today stands (red first); nothing is moved.
 */
export function capRoomLines(items: Item[], kit: PlateWords): void {
  void items;
  void kit;
}
