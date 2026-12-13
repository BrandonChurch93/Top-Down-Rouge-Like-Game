// RIDING THE DEV PAGE'S RIDE TO A STEP OF THE RULES (the keeper's row O3486, Dec 12, 2026). For the stills tool alone: nothing of the
// game and nothing of a ride reads it.
//
// A step is one input of a ride, as a stored ride counts them (tools/view.mjs, `--clock step`). The world's tick rises with a step,
// but NOT while a hand of cards is open: there the world's tick stands still for as many steps as the hand stays open (a STAND).
// `toTheStep` is the way the dev page rides to a step (dev.ts, rideToStep), set here so that a test can ride it on a ride of its
// own, with no page and no browser.

/** What a ride says after it was played on: how it ended (`reached`, or the ride's own word where it ended sooner), the world's tick and the steps played. */
export interface Rode { end: string; tick: number; step: number }

/** A ride as this file plays it: where it stands now, played on until the world's tick is `tick`, played on by `steps` steps exactly. */
export interface StepRide<T extends Rode> {
  now(): T;
  toTick(tick: number): T;
  on(steps: number): T;
}

/** The ride played on until `step` steps are played, the world's tick by the world's tick. */
export function toTheStep<T extends Rode>(ride: StepRide<T>, step: number): T {
  let got = ride.now();
  while (got.step < step && got.end === 'reached') got = ride.toTick(got.tick + 1);
  return got;
}
