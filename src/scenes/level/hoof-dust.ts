// THE BADGER'S HOOF DUST: WHETHER A STRIDE'S DUST IS BORN ON A TICK (kinds.ts, RING_HOOF_DUST; the lead's row
// of Dec 7, 2026, 12:39 PM MT; game-plan/boss-cards/LA1-borderland-keep.md l.93: "Through each throw's tell
// its nose and whiskers twitch toward the rider's hoofbeats, and a small ring of hoof-dust puffs under the
// horse with every stride. When the horse stops, the puffs stop").
//
// Four things together, each read where its owner says it and none reckoned here:
//   1. A STRIDE FALLS on this tick of the rules: `strideFallsOn(tick)` of the effects' painter's
//      src/world/effects/hoof.ts ("no formula copied"). The tick is the rules' own (State.clock.tick), the one
//      his painter of the knight counts the gallop by.
//   2. THE KNIGHT RIDES: the pair "says nothing of whether he rides" (the effects' painter, 12:45 PM MT).
//      PICK (LA1 l.93 "with every stride"; the effects' painter's yes of 12:36 PM MT, "no stride born on a
//      tick poseAt draws a halt (speed 0, down or fallen)"): he rides where his own item of this tick would
//      say a speed over none and he is not down, by the same two reads the item makes (model.ts, the rider's
//      item: `speed` the length of Rider.vel, FLAG.down at no health). The fallen horse of a death is a down
//      knight. To undo: drop `rides`.
//   3. A TELL OF THE KEG LOB IS ON.
//      PICK (LA1 l.93 "Through each throw's tell"; `bombardier.lob.tell_s`): a ring of the Keg Lob stands on
//      the field in its phase `tell` on this tick (kegs.ts, isLobRing: a round mark of the boss under the kit
//      card Bo1's name). The Bombardier's wind-up before the keg leaves the hand is NOT taken for the tell:
//      the scene is handed no word for which attack a wind-up is of (Enemy.act.card is '' through it and
//      BossFight.pose says the phase alone), and the role's bag is not read. The rings of the Split and of
//      the Lit Fuse are not rings of the Keg Lob. To undo: change `lobTold`.
//   4. THE KNIGHT IS NOT STILL as the rules count it: the count `still` of the fight's kept Hold Still is 0,
//      read through the bosses' builder's reader `holdStillKept(fight)` of src/sim/boss/bombardier-la1.ts
//      ("the still knight read through the reader of the boss builder ..., never the bag by its key"). The
//      reader answers null where the fight keeps no Hold Still (another boss's fight, the Bombardier with no
//      signature): such a fight kicks no dust.
//      The lead's order of Dec 7, 2026, 3:19 PM MT ("the dust reads holdStillKept in place of the guard you
//      wrote round holdStillOwn"). Before it the scene asked `holdStillOwn`, which throws there, inside a
//      guard that took every throw for "keeps none"; a fault in the reading is now thrown on.
import type { BossFight, State } from '../../sim/contract';
import { holdStillKept } from '../../sim/boss/bombardier-la1';
import { strideFallsOn } from '../../world/effects/hoof';
import { isLobRing } from './kegs';

/** The rules' count of the ticks the knight has stood, of a fight that keeps Hold Still; null of any other fight (4 of the head). */
export function stoodTicks(fight: BossFight): number | null {
  const kept = holdStillKept(fight);
  return kept === null ? null : kept.still;
}

/** True while a ring of the Keg Lob stands in its tell (the PICK of 3). */
export function lobTold(state: State): boolean {
  return state.hazards.some((h) => isLobRing(h) && h.phase === 'tell');
}

/** True where the knight's own item of this tick says he rides: a speed over none, and not down (the PICK of 2). */
export function rides(state: State): boolean {
  const r = state.rider;
  return r.hp > 0 && (r.vel.x !== 0 || r.vel.y !== 0);
}

/** True on a tick a stride's dust is born (the four of the head, in the order they cost least). */
export function hoofDustBorn(state: State): boolean {
  const fight = state.boss;
  if (fight === null) return false;
  if (!strideFallsOn(state.clock.tick) || !rides(state) || !lobTold(state)) return false;
  return stoodTicks(fight) === 0;
}
