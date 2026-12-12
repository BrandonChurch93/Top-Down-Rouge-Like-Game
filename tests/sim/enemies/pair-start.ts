// WHERE AN ELITE PAIR IS SET SO THAT ITS SECOND CUT FOLLOWS, by the card's own numbers (the enemies' builder's
// pick, his mail of Dec 10, 2026, 5:00 PM MT: "set the pair where the card itself lets the second follow: the
// first landing at least minL from him, so the start no farther than reachL - minL from him on its assigned
// half, by the card's own numbers, none typed; no expect moved").
// game-plan/ENEMIES-behaviours.md l.141, the Crossing Pair's When: "Cut-in's 0.70 to 1.60 L range, assigned
// half and cap ... At the first landing position recheck range, terrain and safe route; skip the follow-up if
// any fail." l.142: "The first uses the predicted intercept. The second starts at the landed feet". l.144:
// "Each cut advances 1.50 L".
// Against a knight who stands the first cut is locked at him and carries the body its whole reach, through
// him: begun `d` from him it lands `reachL - d` past him. The second follows when that landing is in the
// range again, `reachL - d >= minL`; the first begins when `d >= minL`. So `d` lies from `minL` to
// `reachL - minL`, and the bed sets the body at the middle of that span, on its assigned half, square to his
// line. A bed that set it at the middle of the RANGE left the place its tell began from to the walk of its
// arrival's grace: the second cut hung on where that walk happened to end.
// The body is held where it is set until its tell begins (a root is a slow of nought, as the Charger of
// sand-ridges.test.ts is held), so that the tell begins from the set place and from no other; the root is
// lifted on the tell's first tick, before any travel. No number of the game is typed here.
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { bodyDef } from '../../../src/sim/enemies/index';
import { besideLine } from './driver';
import type { Bed } from './driver';

/** The state of a body in its tell, as the module names it. */
const TELL = 'tell';

/** How far from a knight who stands a pair's first cut begins so that its landing is in the card's range again: the middle of `minL` to `reachL - minL`. */
export function pairStartL(bed: Bed, e: Enemy): number {
  const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
  const most = card.reachL - card.minL;
  if (!card.pair) throw new Error(`The first card of ${e.body} (${e.form}) is no pair`);
  if (most < card.minL) throw new Error(`The card "${card.heading}" lets no second cut follow against a knight who stands: its reach less its least range lies under its least range`);
  return (card.minL + most) / 2;
}

/**
 * A pair that was put on the bed, set on its assigned half square to the knight's line at `pairStartL` and
 * held there until its first tell begins. The watch is the arrival's grace and the time a far body is given.
 */
export function pairAtItsStart(bed: Bed, e: Enemy): Enemy {
  const at = besideLine(bed.state, e.ai['side'] as number, pairStartL(bed, e));
  e.pos = { ...at };
  e.prev = { ...at };
  const watch = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
  e.slowMult = 0;
  let began = false;
  for (let i = 0; i < watch && !began; i++) {
    bed.step();
    began = e.ai['st'] === TELL;
  }
  e.slowMult = 1;
  if (!began) throw new Error(`The pair ${e.body} began no tell from its start in ${watch} ticks`);
  return e;
}
