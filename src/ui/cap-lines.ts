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
import tailPlates from './tail-plates.json';
import type { Item } from './compose';
import type { PlateWords } from './strip-words';

const HALF = 2;
/** Two places are one where they differ by less than this (sums of halves of a point). */
const HAIR = 1e-6;
/** The kit's key caps, by the beginnings of their parts' names (src/ui/tail-plates.json `caps`). */
export const KEY_CAPS = (tailPlates as unknown as { caps: string[] }).caps;
type Word = Item & { kind: 'text' };
const midX = (it: Item): number => it.rect.x + it.rect.width / HALF;
const midY = (it: Item): number => it.rect.y + it.rect.height / HALF;

/** The lines of a plate beside its key cap are moved into the room the cap leaves, each by the same step. */
export function capRoomLines(items: Item[], kit: PlateWords): void {
  // What a word stands on: the last thing drawn before it, no word, that holds its middle (as `capRooms` finds it).
  const under = (n: number): number => {
    const [mx, my] = [midX(items[n]!), midY(items[n]!)];
    for (let i = n - 1; i >= 0; i -= 1) {
      const it = items[i]!;
      if (it.kind === 'text' || (it.piece === undefined && it.fill === null)) continue;
      if (mx >= it.rect.x && mx <= it.rect.x + it.rect.width && my >= it.rect.y && my <= it.rect.y + it.rect.height) return i;
    }
    return -1;
  };
  const on = items.map((it, n) => (it.kind === 'text' && it.alpha > 0 ? under(n) : -1));
  for (const at of new Set(on.filter((i) => i >= 0))) {
    const plate = items[at]!;
    if (!(kit.plate(plate) || kit.dead(plate))) continue;
    const words = items.filter((_, i) => on[i] === at) as Word[];
    // Two lines or more, each of one line and set in the middle across, none marked for its capitals (such a word is `capRooms`' own).
    if (words.length < HALF || words.some((w) => w.caps === true || w.align !== 'center' || w.lines !== 1)) continue;
    const mx = midX(words[0]!);
    if (words.some((w) => Math.abs(midX(w) - mx) > HAIR)) continue;
    const top = Math.min(...words.map((w) => w.rect.y));
    const foot = Math.max(...words.map((w) => w.rect.y + w.rect.height));
    const caps = items.filter((it, i) => i > at && it.kind !== 'text' && it.piece !== undefined && it.alpha > 0 && KEY_CAPS.some((cap) => it.piece!.part.startsWith(cap))
      && it.rect.y < foot && it.rect.y + it.rect.height > top && (mx < it.rect.x || mx > it.rect.x + it.rect.width)
      && it.rect.x >= plate.rect.x - HAIR && it.rect.x + it.rect.width <= plate.rect.x + plate.rect.width + HAIR && it.rect.y >= plate.rect.y - HAIR && it.rect.y + it.rect.height <= plate.rect.y + plate.rect.height + HAIR);
    const room = caps.length === 0 ? null : kit.ends(plate);
    if (room === null) continue;
    for (const cap of caps) {
      const drawn = kit.across(cap);
      if ((drawn.left + drawn.right) / HALF > mx) room.right = Math.min(room.right, drawn.left);
      else room.left = Math.max(room.left, drawn.right);
    }
    const by = (room.left + room.right) / HALF - mx;
    if (by !== 0) for (const word of words) word.rect = { ...word.rect, x: word.rect.x + by };
  }
}
