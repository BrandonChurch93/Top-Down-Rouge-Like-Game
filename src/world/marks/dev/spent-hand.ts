// A SPENT STRIKE BY HAND, for the marks' dev page of a pack (dev/pack.ts): the sheet of the look of a hazard
// that is seen and hurts no more (numbers.ts, SPENT; paint.ts, paintSpent; src/contracts/world.ts,
// WorldItem.seen; the lead's ruling of Dec 6, 2026, 3:30 PM MT: "the look of a spent strike: yours, a sheet
// first when the word stands"; his rule of Dec 5, 3:56 AM MT, point 3: "a dev lay that hands the word by hand").
//
// The scene of this head writes no `seen`, the rider's rule spends no hazard that stays to be seen, and the
// painter's lever is off (SPENT.inGame), so this page's painter stands on the line of every mark
// (dev/own-mark.ts) and hands each danger mark of the picture, in its strike or in its tell (a mark laid
// under a spent group is spent in its tell: src/sim/contract/seen.ts), and the item the scene lists a second
// time for its pale line, to the painter's own hand (paint.ts, spentByHand) with the contract's word. The look is
// the one ruled (the lead, Dec 6, 2026, 5:56 PM MT: the two edge lines, nothing inside). No file of the game
// reads this.
//
// ONE view stands on a mark's line at a time (dev/own-mark.ts), and this one is put last: so it hands each
// item first as the page's views of a swept cone and of a bolt hand it (dev/sweep-hand.ts, sweptAs: a swept
// cone's strike as the WHOLE fan as locked with the part crossed beside it, a beam's fan with the beam's
// breadth and line; dev/bolt-hand.ts, boltAs: a piece with the one line's name, its list and its two
// numbers), each itself where that view is asked nothing. The outline of a spent mark is the mark's own,
// whole and fixed (LR279).
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { SPENT } from '../numbers';
import { spentByHand } from '../paint';
import { boltAs } from './bolt-hand';
import { overOwnMark } from './own-mark';
import { sweptAs } from './sweep-hand';

let on = false;
let built: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  const to = boltAs(sweptAs(it));
  if (!on) {
    built(to, sink);
    return;
  }
  if (!it.line) handed++;
  spentByHand({ ...to, seen: SPENT.word } as WorldItem, sink);
};

/** From now on hand every danger mark of the picture as a spent one (false: the game as built, and the page's other views). To be called once the door was, and after every other hand of the page. */
export function spentOver(to: boolean): void {
  on = to;
  // One view stands on a mark's line at a time (dev/own-mark.ts): put only where it is asked.
  if (!to) return;
  const stands = overOwnMark(over);
  if (stands !== null) built = stands;
}

/** How many marks the page handed as spent since it began. */
export const spentHanded = (): number => handed;
