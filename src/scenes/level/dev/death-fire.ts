// THE RIDE TO THE KNIGHT'S DEATH INSIDE HIS OWN FIREBALL'S BLAST (the mapper's row O1831: "a fire's picture
// lies across the horse's legs and across the white shape of the felling hit"; the keeper's word of Dec 11,
// 2026, 8:38 AM MT: "a look that shows the fire across the horse's legs needs Fireball put in the hand by a
// seeded state"; floor reader 3: two rides by chance dealt none). A page's ride for a still (death-fire-
// still.mjs; dev.ts, deathFireRide): nothing of it is the game's. The sim is the caller's: this file makes
// none and writes nothing into a state.
import type { InputBody, Sim, SimEvent, State } from '../../../sim/index';
import { FIREBALL_LOOK } from '../kinds';
import { rideInputs } from './ride';

/** What a ride is asked: the first seed, how many seeds after one another at the most, the most steps of each. */
export interface DeathFireAsk { seed: number; seeds: number; most: number; hz: number }

/** How a ride ended: the knight felled, the run over by another road, or the steps spent. */
export type DeathFireEnd = 'death' | 'runOver' | 'stepCap';

/** What a ride found: `found` only where the knight was felled with a blast of his Fireball about his own place. */
export interface DeathFireFound { sim: Sim; found: boolean; seed: number; end: DeathFireEnd; steps: number; blasts: number; tried: number }

/**
 * The Fireball's circles in the rules' list, tell or live, that hold the knight's own place.
 * PICK: his place inside the circle, not the two circles touching. Reason: the picture then lies across him
 * and not beside him. To undo: add the knight's radius (kinds.ts, riderRadius) to the reach.
 */
export function blastsAtKnight(state: State): number {
  const { x, y } = state.rider.pos;
  let n = 0;
  for (const s of state.shapes) {
    if (s.weapon !== FIREBALL_LOOK || s.shape.kind !== 'circle') continue;
    if (Math.hypot(s.shape.x - x, s.shape.y - y) <= s.shape.r) n++;
  }
  return n;
}

/**
 * The inputs of the ride: the stick is never touched, so the knight stands where the level set him and the
 * foes come to him. A hand of cards is answered by its first card (ride.ts, rideInputs); a rise is refused.
 * PICK: he stands. Reason: the Fireball strikes where a foe is, and the foes that fell him stand at him, so a
 * blast about his place at the felling step is likely; the flight of ride.ts keeps the foes off. To undo:
 * rideInputs for every step.
 */
export function standInputs(state: State, hz: number): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay === null) return [];
  if (overlay.kind === 'revive') return state.run.gateTick < overlay.inputFrom ? [] : [{ type: 'prompt', prompt: 'revive', rise: false }];
  return rideInputs(state, hz);
}

/**
 * Ride a sim of the caller's making, seed after seed, each to the end of its run or `most` steps, by the real
 * rules: the first on which the knight is felled with a blast of his Fireball about his own place at the
 * felling step. Where none is, the last ride is given with `found` false.
 */
export function deathFireRideOf(make: (seed: number) => Sim, ask: DeathFireAsk, each: (state: State, events: readonly SimEvent[]) => void): DeathFireFound {
  let last: DeathFireFound | null = null;
  const seeds = Math.max(1, ask.seeds);
  for (let k = 0; k < seeds; k++) {
    const seed = ask.seed + k;
    const sim = make(seed);
    let steps = 0;
    for (; steps < ask.most && sim.state.run.end === null; steps++) {
      const report = sim.step(standInputs(sim.state, ask.hz));
      each(sim.state, report.events);
    }
    const end = sim.state.run.end;
    const blasts = blastsAtKnight(sim.state);
    const how: DeathFireEnd = end === null ? 'stepCap' : end.route === 'death' ? 'death' : 'runOver';
    last = { sim, seed, end: how, steps, blasts, tried: k + 1, found: how === 'death' && blasts > 0 };
    if (last.found) return last;
  }
  return last!;
}
