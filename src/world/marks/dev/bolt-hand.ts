// A BOLT'S LIST BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `bolt`): the sheet of a
// bolt of several pieces painted as ONE line (bolt-one.ts; the lead's rule of Dec 5, 2026, 3:56 AM MT, point
// 3: "a dev lay that hands the word by hand").
//
// The scene of this head hands no `boltPath`, and the painter's lever is off (numbers.ts, BOLT_ONE), so
// this page's painter stands on the line of every mark (dev/own-mark.ts) and hands the game's own painter
// each round-ended piece in its tell with the one line's name and the list. The item the scene lists a
// second time for the mark's pale line (`line`) is a piece in its tell too and goes the same way. Every
// other item goes as it came. No file of the game reads this one.
// THE TWO NUMBERS OF THE ONE LINE (src/contracts/world.ts, WorldItem.boltTold and WorldItem.boltOver): the
// scene of this head writes neither, so where the page asks it they are handed by hand too, the same two
// on every piece, as the contract says the scene will write them.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { BOLT_ONE, TRACK } from '../numbers';
import { overOwnMark } from './own-mark';

let list: readonly number[] | null = null;
let words: { boltTold: number; boltOver: number } | null = null;
let built: WorldPainter | null = null;
let handed = 0;

/** Whether the page hands an item its list: a round-ended piece in its tell, where a list is asked. */
const piece = (it: WorldItem): boolean => list !== null && it.form === 'tell' && it.look.startsWith('capsule');

/** An item as this page's view of a bolt hands it to the painter (itself where it goes as it came): for another view of the page that stands on the line in its place (dev/spent-hand.ts). */
export const boltAs = (it: WorldItem): WorldItem => (piece(it) ? { ...it, mark: `${TRACK.word}.${BOLT_ONE.word}`, boltPath: list, ...(words ?? {}) } as unknown as WorldItem : it);

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  if (piece(it) && !it.line) handed++;
  built(boltAs(it), sink);
};

/** From now on hand every piece its list (`null`: the game as built, each piece whole), and with it the line's two numbers (`null`: neither). To be called once the door was. */
export function boltsOver(to: readonly number[] | null, numbers: { boltTold: number; boltOver: number } | null = null): void {
  list = to;
  words = to === null ? null : numbers;
  // One view stands on a mark's line at a time (dev/own-mark.ts): put only where a list is asked.
  if (to === null) return;
  const stands = overOwnMark(over);
  if (stands !== null) built = stands;
}

/** How many pieces the page handed a list since it began. */
export const boltsHanded = (): number => handed;
