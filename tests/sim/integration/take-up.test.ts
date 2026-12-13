// O158, clause 1 of the row: THE GUARD OF THE BED AFTER A TAKE-UP FROM THE STORE, OVER THE REAL REGISTRY.
// RED BY INTENT IN TWO CLAUSES UNTIL THE FILLERS STAND: this file rides in no round by itself.
// WHAT THE PLAN SAYS: game-plan/GAME-PLAN-exact-rules.md l.125, H4: "Resume restores the saved wave clock,
// health, build, position, facing, XP and gold; no offline simulation. For waves, place the saved enemy
// counts at legal screen-edge positions, in stable order" and "Respawn them with their matching saved type
// and current health"; l.119, H1: "Do not attempt to save moving attack shots or tell progress for resuming
// combat". THE ROW (work/INTEGRATION.md, "O158, the row for the mapper", clause 1): "A guard of the bed:
// after a take-up no hazard of an enemy, no shot and no weapon's shape under way stands, every body keeps
// its id, kind and health, and the same save taken up twice gives the same state."
// WHY THIS FILE: the loop's own test (tests/sim/loop/resume-ride.test.ts) holds the door on the doubles,
// where no module lays anything anew; V1's test (tests/app/resume-from-store-field.test.ts) holds the
// player's road through the app and its store. Between them nothing rode the real modules through the
// loop's `resumeRide` itself: this file does, on the bed's first level and first seed.
// THE RIDE: the bed's stander, who never steers, stepped until the field holds a body, a hazard under way
// and a weapon's shape together with no decision open; that state as the text a store would hold is the
// save. Nothing of the app or of its store is here.
// One clause a test:
//   the witness: the save holds bodies, a hazard under way and a weapon's shape, in the waves, with no
//     decision open and no end;
//   THE RED CONTROL: the guard tells each fault on states that hold one: the save read against itself gives
//     a line for every hazard and every shape and none for a body; with both lists emptied by hand it gives
//     none; a body's health changed, a body taken out, two bodies changed about and a body added each give
//     a line;
//   no hazard stands under way after the take-up (RED until the enemies' clause stands);
//   no weapon's shape stands after the take-up (RED until the weapons' clause stands);
//   every body stands with its id, its kind and its health, in the save's order, and none is lost;
//   the take-up steps no tick: the world's tick and the gate's stand as saved;
//   the same save taken up twice gives the same state, and the two stay one over a second of steps.
// NOT HELD HERE: where a body stands after the take-up (the enemies' and the director's test); a status and
// a knock on a body; a fight (the boss's, the roles' and the lords' tests: a save of this file holds none);
// a weapon's clocks; the knight (V1's file; the rider's and the field's clause); a decision open in the
// save; the app's call.
// No number of the game is typed: the level and its time are the data's, the seed is the bed's first, and
// every count is of what the ride met.
import { describe, expect, it } from 'vitest';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, level, start } from './bed';
import { rideLimit } from './limits';
import { bodiesOf, bodyFaults, shapeFaults, shapesOf, strikeFaults, strikesOf, takeUp, takeUpFaults } from './take-up';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** The bound of the ride: the level's own time. A bound of the test. */
const BOUND = ticksOf(level.lengthS);
/** Steps ridden after a take-up, to see two rides stay one: a second of the rules. */
const AFTER = ticksOf(ONCE);

/** The field holds what a take-up must lay anew, and nothing stands in the way of taking it up plainly. */
const inTheThick = (state: State): boolean =>
  state.run.overlay === null && state.run.end === null && state.boss === null &&
  bodiesOf(state).length > NONE && strikesOf(state).length > NONE && shapesOf(state).length > NONE;

/** The save: the stander's ride at the first step its field is in the thick of it, as the text a store would hold. */
function ridden(): string {
  const sim = createSim(start, BED_SEEDS[0], 'computer', buildModules());
  const rider = new StandRider();
  let steps = NONE;
  while (!inTheThick(sim.state)) {
    if (steps >= BOUND) throw new Error(`No body, hazard and weapon's shape stood together in ${steps} steps.`);
    sim.step(rider.inputs(sim.state));
    steps += ONCE;
  }
  return JSON.stringify(sim.state);
}
/** One such ride for every clause; no clause writes to it (each reads the text anew). */
let once: string | null = null;
const save = (): string => (once ??= ridden());
const saved = (): State => JSON.parse(save()) as State;

describe('O158, the row\'s clause 1; exact-rules l.125, H4 and l.119, H1: the guard of the bed after a take-up from the store, on the real registry', () => {
  it('the witness: the save holds bodies, a hazard under way and a weapon\'s shape, in the waves, with no decision open and no end', () => {
    const state = saved();
    expect(bodiesOf(state).length).toBeGreaterThan(NONE);
    expect(strikesOf(state).length).toBeGreaterThan(NONE);
    expect(shapesOf(state).length).toBeGreaterThan(NONE);
    expect(state.boss).toBeNull();
    expect(state.run.overlay).toBeNull();
    expect(state.run.end).toBeNull();
  });

  it('THE RED CONTROL: the guard tells a hazard, a shape and a body that is new, changed, out of its order or lost, and tells nothing of a field laid anew by hand', () => {
    const state = saved();
    expect(strikeFaults(state).length).toBe(strikesOf(state).length);
    expect(shapeFaults(state).length).toBe(shapesOf(state).length);
    expect(bodyFaults(state, state)).toEqual([]);
    expect(takeUpFaults(state, state).length).toBe(strikesOf(state).length + shapesOf(state).length);

    const anew = saved();
    anew.hazards = [];
    anew.shapes = [];
    expect(takeUpFaults(state, anew)).toEqual([]);

    const first = anew.enemies.findIndex((body) => !body.gone);
    const hurt = structuredClone(anew);
    hurt.enemies[first]!.hp -= ONCE;
    expect(bodyFaults(state, hurt).length).toBe(ONCE);

    const lost = structuredClone(anew);
    lost.enemies.splice(first, ONCE);
    expect(bodyFaults(state, lost).length).toBe(ONCE);

    const added = structuredClone(anew);
    const twin = structuredClone(added.enemies[first]!);
    twin.id = Math.max(...added.enemies.map((body) => body.id)) + ONCE;
    added.enemies.push(twin);
    expect(bodyFaults(state, added).length).toBe(ONCE);

    const second = anew.enemies.findIndex((body, at) => at > first && !body.gone);
    if (second > first) {
      const about = structuredClone(anew);
      const held = about.enemies[first]!;
      about.enemies[first] = about.enemies[second]!;
      about.enemies[second] = held;
      expect(bodyFaults(state, about).length).toBe(ONCE);
    }
  });

  it('H1, "Do not attempt to save moving attack shots or tell progress for resuming combat": no hazard stands under way after the take-up', () => {
    const sim = takeUp(save(), buildModules());
    expect(strikeFaults(sim.state)).toEqual([]);
  });

  it('the row\'s clause 6, "every shape under way is dropped": no weapon\'s shape stands after the take-up', () => {
    const sim = takeUp(save(), buildModules());
    expect(shapeFaults(sim.state)).toEqual([]);
  });

  it('H4, "Respawn them with their matching saved type and current health"; H1, "enemy IDs and health": every body stands with its id, its kind and its health, in the save\'s order, and none is lost', () => {
    const sim = takeUp(save(), buildModules());
    expect(bodyFaults(saved(), sim.state)).toEqual([]);
    expect(bodiesOf(sim.state)).toEqual(bodiesOf(saved()));
  });

  it('H4, "no offline simulation": the take-up steps no tick: the world\'s tick and the gate\'s stand as saved', () => {
    const before = saved();
    const sim = takeUp(save(), buildModules());
    expect(sim.state.clock.tick).toBe(before.clock.tick);
    expect(sim.state.run.gateTick).toBe(before.run.gateTick);
  });

  it('the row\'s clause 1: the same save taken up twice gives the same state, and the two stay one over a second of steps', () => {
    const one = takeUp(save(), buildModules());
    const two = takeUp(save(), buildModules());
    expect(one.state).toEqual(two.state);
    expect(one.hash()).toBe(two.hash());
    for (let step = NONE; step < AFTER; step++) {
      one.step();
      two.step();
    }
    expect(one.hash()).toBe(two.hash());
    expect(one.state.clock.tick).toBeGreaterThan(saved().clock.tick);
  });
});
