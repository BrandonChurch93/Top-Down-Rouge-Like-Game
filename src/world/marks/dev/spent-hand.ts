// A SPENT STRIKE BY HAND, for the marks' dev page of a pack (dev/pack.ts): the sheet of the look of a hazard
// that is seen and hurts no more (numbers.ts, SPENT; paint.ts, paintSpent; src/contracts/world.ts,
// WorldItem.seen; the lead's ruling of Dec 6, 2026, 3:30 PM MT: "the look of a spent strike: yours, a sheet
// first when the word stands"; his rule of Dec 5, 3:56 AM MT, point 3: "a dev lay that hands the word by hand").
//
// The scene of this head writes no `seen`, the rider's rule spends no hazard that stays to be seen, and the
// painter's lever is off (SPENT.inGame), so this page's painter stands on the line of every mark
// (dev/own-mark.ts) and hands each danger mark IN ITS STRIKE, and the item the scene lists a second time for
// its pale line, to the painter's own hand (paint.ts, spentByHand) with the contract's word and the look the
// sheet asks by name. Every other item goes to the game's painter as it came. No file of the game reads this.
//
// A SWEPT CONE'S STRIKE: the scene of this head lists the fan the rules hold live (it grows with the blade),
// and the outline of a spent mark is the mark's own, whole and fixed (LR279): asked `fan`, the page hands
// the WHOLE fan as locked, by the same sum as dev/sweep-hand.ts hands it for the strike that hurts.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { SPENT } from '../numbers';
import type { SpentLook } from '../numbers';
import { spentByHand } from '../paint';
import { overOwnMark } from './own-mark';

let look: SpentLook | null = null;
/** Of a swept cone: its whole angle in radians and the way its blade turns (1 with the state's growing angle, -1 against it); else null. */
let fan: { full: number; turn: 1 | -1 } | null = null;
let built: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  if (look === null || it.form !== 'live') {
    built(it, sink);
    return;
  }
  if (!it.line) handed++;
  const whole = fan !== null && it.look.startsWith('sector') ? { angle: it.angle + fan.turn * (fan.full / 2 - it.arc), arc: fan.full / 2 } : {};
  spentByHand({ ...it, ...whole, seen: SPENT.word } as WorldItem, sink, look);
};

/** From now on hand every danger mark in its strike as a spent one in the look `to` (null: the game as built). To be called once the door was, and after every other hand of the page. */
export function spentOver(to: SpentLook | null, whole: { full: number; turn: 1 | -1 } | null = null): void {
  look = to;
  fan = to === null ? null : whole;
  // One view stands on a mark's line at a time (dev/own-mark.ts): put only where a look is asked.
  if (to === null) return;
  const stands = overOwnMark(over);
  if (stands !== null) built = stands;
}

/** How many marks the page handed as spent since it began. */
export const spentHanded = (): number => handed;
