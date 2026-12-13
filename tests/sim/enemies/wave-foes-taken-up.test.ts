// O158, THE FOES OF THE WAVES AT A TAKE-UP FROM THE STORE, ON A REAL RIDE (the lead's order fr10zl of Dec 12,
// 2026, 11:35 PM MT, to floor reader 10: "ONE test over it: a ride saved with a slow and a burn on foes of a
// wave, taken up by the new door: the same count and kinds, the same health, at the edge, no status").
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md l.125, H4: "For waves, place the saved enemy counts at legal
//   screen-edge positions, in stable order ... Respawn them with their matching saved type and current health".
// THE LEAD'S READING OF IT (the same order): "a foe of a wave comes back with his type and his health and
//   nothing else of the old field, so no status and no tell."
// WHAT IS NEW HERE beside tests/sim/enemies/resumed.test.ts (clause 4 lays a status, a slow and a stun BY HAND
// on one body of the enemies' own bed and calls the enemies' door alone) and tests/sim/director/resumed.test.ts
// (the places, on the director's bed with a stub for the weapons): the slow and the Burn are laid BY THE
// WEAPONS on a ride of the real loop with every real module of the registry, and the take-up is the loop's
// own door, `resumeRide`, with the modules of that ride.
// ONE CLAUSE, one test a ride (the view of 1 on each seed of the bed, each closer view on the bed's first seed):
//   a ride of the first level is ridden until, among the waves' own foes (form `regular`), one burns and one
//   is slowed, with no decision open and no boss on the field; it is saved there; the save is taken up by
//   `resumeRide`. Then, of every body of the enemies that is no part:
//     (a) the same count and kinds: the same bodies in the same order of the list, each its id, body, role,
//         class and form;
//     (b) the same health: each its `hp` and `maxHp` as saved (the witness: a burning one stood under its
//         whole health in the save);
//     (c) at the edge: each stands with its whole circle past the screen's edge, where it stood the step
//         before (the witness: one stood in the view in the save, and the level is an open field);
//     (d) no status: the bag is empty, the slow and the stun are off, and nothing is shown;
//     (e) and none comes back by itself: on the first step after the take-up no status pays on any of them,
//         and a body that no hit and no laying of that step names is still unslowed, unstunned, shows
//         nothing and does not burn.
// NOT HELD HERE: a body's strike, a knock, a part, a hazard (the enemies' file); the order and the draws of
// the places, the walls, a warned event (the director's file); the boss and its helpers (the boss's clause);
// the weapons' shapes (the weapons' clause); the app's road to the door.
// THE VIEW: the clause reads the screen's edge, so it rides the view of 1 BY NAME and each closer view the
// data names (./driver, VIEW_OF_ONE and closerViews); no row of the setting is typed.
// No number of the game is typed: the weapons' ranks are read from the data by the settings' names, the
// bound of the ride is the level's own length, the seeds are the bed's (BED_SEEDS).
import { describe, expect, it } from 'vitest';
import { settings } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { buildModules, createSim, resumeRide, sharedStatus } from '../../../src/sim/index';
import type { Enemy, Modules, SimEvent, State, WeaponsModule } from '../../../src/sim/index';
import { weapons } from '../../../src/sim/weapons/index';
import { pastEdge } from '../director/driver';
import { BED_SEEDS, EveryTickRider, data, level, start } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, closerViews } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;
/** The weapon that lays the Burn and the one that slows, by their ids; the row of each that says so, by the setting's name. */
const BURNER = { item: 'fireball', says: 'w_fireball_burn' } as const;
const SLOWER = { item: 'frost_horn', says: 'w_horn_chill_stacks' } as const;
/** A rank is its row's place in the setting's list, counted from this. */
const FIRST_RANK = 1;
/** Counts of the test's own. */
const NONE = 0;
const WHOLE_SPEED = 1;

/** The lowest rank of a weapon whose row holds the word asked (a yes, or a count above nought), read from the data. */
function lowestRank(name: SettingName): number {
  const rows = settings[name].value;
  if (!Array.isArray(rows)) throw new Error(`the witness: the setting ${name} is no list of a value a rank`);
  const at = rows.findIndex((v) => v === true || (typeof v === 'number' && v > NONE));
  if (at < NONE) throw new Error(`the witness: no rank of the setting ${name} holds the word`);
  return at + FIRST_RANK;
}

/**
 * The real weapons with the two weapons in the build from the start (as tests/sim/weapons/real_ride.ts carries
 * one), and the rider's health made whole on every tick in the module's own step: the clause asks the foes,
 * not the bed rider's life.
 */
function carrying(): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      for (const w of [BURNER, SLOWER]) {
        const rank = lowestRank(w.says);
        const held = state.build.weapons.find((s) => s.item === w.item);
        if (held) held.rank = Math.max(held.rank, rank);
        else state.build.weapons.push({ item: w.item, rank, form: 'base', since: state.clock.tick, own: {} });
      }
      weapons.rebuild(state, ctx);
    },
    fire(state, ctx) {
      state.rider.hp = state.rider.maxHp;
      weapons.fire(state, ctx);
    },
  };
}

/** The bodies of the enemies on the field that are no part, in the list's order. */
const bodies = (state: State): Enemy[] => state.enemies.filter((e) => e.owner === 'enemies' && !e.gone && e.form !== 'part');
/** The foes of the waves among them. */
const ofWaves = (state: State): Enemy[] => bodies(state).filter((e) => e.form === 'regular');
const burns = (e: Enemy): boolean => sharedStatus(e).burning === true;
const slowed = (e: Enemy): boolean => e.slowMult < WHOLE_SPEED;
const kinds = (e: Enemy) => ({ id: e.id, body: e.body, role: e.role, hpClass: e.hpClass, form: e.form });
const health = (e: Enemy) => ({ id: e.id, hp: e.hp, maxHp: e.maxHp });
/** The ids of the bodies a step's events name as hit or as laid a status on. */
function named(events: readonly SimEvent[]): Set<number> {
  const ids = new Set<number>();
  for (const ev of events) if (ev.type === 'enemyHit' || ev.type === 'statusLaid') ids.add(ev.id);
  return ids;
}

/** A ride of the first level on the real registry, saved where a foe of a wave burns and one is slowed. */
function savedInAWave(seed: number, view: number): { save: State; modules: Modules; steps: number } {
  const modules: Modules = { ...buildModules(), weapons: carrying() };
  const sim = createSim({ ...start, fieldZoomStart: view }, seed, 'computer', modules);
  const rider = new EveryTickRider(seed);
  const state = sim.state;
  // No ride is longer than the level's own length in steps.
  const bound = sim.ctx.ticks(level.lengthS);
  let steps = 0;
  const there = (): boolean => state.run.overlay === null && state.boss === null && ofWaves(state).some(burns) && ofWaves(state).some(slowed);
  while (steps < bound && state.run.end === null && !there()) {
    sim.step(rider.inputs(state));
    steps += 1;
  }
  expect(state.run.end, `the witness: the ride goes on (${steps} steps)`).toBeNull();
  expect(there(), `the witness: within the level's length (${steps} of ${bound} steps) a foe of a wave burns and one is slowed, no decision open, no boss on the field`).toBe(true);
  return { save: structuredClone(state), modules, steps };
}

/** The view of 1 on each seed of the bed, and each closer view the data names on the bed's first seed. */
const CASES = [
  ...BED_SEEDS.map((seed) => ({ view: VIEW_OF_ONE, seed })),
  ...closerViews(data).map((view) => ({ view, seed: BED_SEEDS[0] })),
];

describe('O158, the foes of the waves at a take-up from the store, on a real ride (exact-rules l.125, H4)', () => {
  it.each(CASES)('a ride saved with a Burn and a slow on foes of a wave and taken up by resumeRide: the same count and kinds, the same health, at the edge, no status (the view $view, the seed $seed)', { timeout: LIMIT_MS }, ({ view, seed }) => {
    const { save, modules } = savedInAWave(seed, view);
    const before = bodies(save);
    // The witnesses, in the save.
    const burning = ofWaves(save).filter(burns);
    expect(burning.length, 'the witness: a foe of a wave burns in the save').toBeGreaterThan(NONE);
    expect(ofWaves(save).filter(slowed).length, 'the witness: a foe of a wave is slowed in the save').toBeGreaterThan(NONE);
    expect(burning.some((e) => e.hp < e.maxHp), 'the witness: a burning foe stands under its whole health').toBe(true);
    expect(before.some((e) => e.shown !== undefined), 'the witness: a body shows a status in the save').toBe(true);
    expect(before.some((e) => pastEdge(save, e) < NONE), 'the witness: a body stands in the view in the save').toBe(true);
    expect(save.field.bounds, 'the witness: the level is an open field, so every body has a place past the edge').toBeUndefined();

    const sim = resumeRide(structuredClone(save), modules);
    const after = bodies(sim.state);
    // (a) the same count and kinds, (b) the same health.
    expect(after.length).toBe(before.length);
    expect(after.map(kinds)).toEqual(before.map(kinds));
    expect(after.map(health)).toEqual(before.map(health));
    for (const e of after) {
      // (c) at the edge, where it stood the step before.
      expect(pastEdge(sim.state, e), `the body ${e.id} at ${e.pos.x}, ${e.pos.y}`).toBeGreaterThanOrEqual(NONE);
      expect(e.prev, `the body ${e.id}`).toEqual(e.pos);
      // (d) no status.
      expect(e.status, `the body ${e.id}`).toEqual({});
      expect(e.slowMult, `the body ${e.id}`).toBe(WHOLE_SPEED);
      expect(e.stunUntil, `the body ${e.id}`).toBe(NONE);
      expect(e.shown, `the body ${e.id}`).toBeUndefined();
    }

    // (e) and none comes back by itself on the first step.
    const ids = new Set(after.map((e) => e.id));
    const first = sim.step().events;
    expect(first.filter((ev: SimEvent) => ev.type === 'enemyHit' && ev.kind === 'status' && ids.has(ev.id)), 'a status paid on the first step').toEqual([]);
    const touched = named(first);
    for (const e of bodies(sim.state)) {
      if (!ids.has(e.id) || touched.has(e.id)) continue;
      expect(e.slowMult, `the body ${e.id}, a step on`).toBe(WHOLE_SPEED);
      expect(e.stunUntil, `the body ${e.id}, a step on`).toBe(NONE);
      expect(e.shown, `the body ${e.id}, a step on`).toBeUndefined();
      expect(burns(e), `the body ${e.id}, a step on`).toBe(false);
    }
  });
});
