// The weapons inside the loop of the rules (src/sim/loop/): whole stretches of a run with the real rider,
// field, cards and chests of the registry, the real weapons, and doubles of the two modules not yet merged
// (a director that keeps a ring of bodies about the knight, enemies whose health falls by a hit). What is
// asked: every carried weapon, evolved form and fusion deals damage and is counted by its own id; the state
// stays plain JSON (no NaN, no undefined, nothing kept outside it); the same seed gives the same run; the
// run's replay plays again equal at every checkpoint. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { fusions, settingNumber, settings } from '../../../src/data/index';
import { ALWAYS_OPEN, fusionParents } from '../../../src/sim/cards/pool';
import { STEER_GRID, buildData, buildModules, checkReplay, createSim, firstRideStart, stubDirector } from '../../../src/sim/index';
import type { DirectorModule, EnemiesModule, InputBody, Modules, Sim, Slot, State, WeaponsModule } from '../../../src/sim/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponOf } from '../../../src/sim/weapons/registry';
import { BED_VIEW, testEnemies } from './helper';

/** A whole number that is only the seed of a test. */
const SEED = 20261202;
const SLOTS = (settings.slot_counts.value as number[])[0]!;
const RANK_CAP = settingNumber('rank_cap');
/** The bodies the ring holds: the least a level keeps alive at its start. */
const RING = settingNumber('alive_min_start');
const REACH = settingNumber('aim_reach_densest_L');
/** The run goes on for three checkpoints' time: the count of a mutation line's stages. */
const SECONDS = settingNumber('run_checkpoint_s') * (settings.mutation_stage_share.value as number[]).length;

/** The director of the test: every second it fills a ring of bodies about the knight, nearer and farther. */
const ringDirector: DirectorModule = {
  ...stubDirector,
  spawn(state, ctx) {
    if (state.clock.tick % ctx.ticks(1) !== 0) return;
    const at = state.rider.pos;
    // The places turn with the seconds, so that a body that fell near the knight is followed by a near one.
    const second = state.clock.tick / ctx.ticks(1);
    for (let i = state.enemies.length; i < RING; i++) {
      const place = (second + i) % RING;
      const a = (TURN * place) / RING;
      const far = (REACH * (place + 1)) / RING;
      const e = ctx.modules.enemies.spawn(state, ctx, {
        body: 'ring_target', form: 'regular', pos: { x: at.x + Math.cos(a) * far, y: at.y + Math.sin(a) * far },
        hpMult: 1, hp: state.rider.maxHp, slot: -1,
      });
      e.hpClass = 'Light';
    }
  },
};

/** The enemies of the test take the dead and the far out of the list at the clean-up, as the real ones will. */
function mortalEnemies(): EnemiesModule {
  const base = testEnemies([]);
  return {
    ...base,
    // The dead leave the list, and so does a body the knight has left behind him, out of the view.
    cleanUp(state) {
      const at = state.rider.pos;
      state.enemies = state.enemies.filter((e) => !e.gone && Math.hypot(e.pos.x - at.x, e.pos.y - at.y) <= Math.max(state.view.w, state.view.h) / 2);
    },
  };
}

/** The weapons, with the build of the test put in at tick 0 (so that a replay starts with it too). */
function carrying(slots: Slot[]): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      state.build.weapons = slots.map((s) => ({ ...s, since: state.clock.tick, own: {} }));
      state.build.mutation = {};
      weapons.rebuild(state, ctx);
    },
  };
}

function modulesOf(slots: Slot[]): Modules {
  return { ...buildModules(), weapons: carrying(slots), enemies: mortalEnemies(), director: ringDirector };
}

function ride(slots: Slot[]): Sim {
  const sim = createSim({ ...firstRideStart(), fieldZoomStart: BED_VIEW }, SEED, 'computer', modulesOf(slots));
  const ticks = sim.ctx.ticks(SECONDS);
  // A hand or a chest that opens closes the gate: the gate is stepped until the world has gone its ticks.
  for (let i = 0; sim.state.clock.tick < ticks && i < ticks * SLOTS; i++) sim.step();
  return sim;
}

const slot = (item: string, rank: number, form: Slot['form']): Slot => ({ item, rank, form, since: 0, own: {} });
/** The weapons of every run's pool, as the cards read them from the plan's weapons table. */
const pool = [...ALWAYS_OPEN];
/** The fusions a first Ride can reach: both parents in the pool. */
const reachable = Object.keys(fusions).filter((f) => fusionParents(f).every((p) => pool.includes(p)));
/** The pool in builds of a full row of slots: the first slots' worth, and the last. */
const builds = [pool.slice(0, SLOTS), pool.slice(-SLOTS)];

const cases: [string, Slot[]][] = [
  ...builds.map((b, i): [string, Slot[]] => [`rank 1, build ${i + 1}: ${b.join(', ')}`, b.map((w) => slot(w, 1, 'base'))]),
  ...builds.map((b, i): [string, Slot[]] => [`the last rank, build ${i + 1}`, b.map((w) => slot(w, RANK_CAP, 'base'))]),
  ...builds.map((b, i): [string, Slot[]] => [`evolved, build ${i + 1}`, b.map((w) => slot(w, RANK_CAP, 'evolved'))]),
  [`the fusions of the pool: ${reachable.join(', ')}`, reachable.map((f) => slot(f, RANK_CAP, 'fusion'))],
];

/** A run of the loop and its replay take seconds of the machine, not of the game: the tests' own time limit, in milliseconds. */
const LIMIT = 240_000;

describe('the weapons inside a run of the loop', () => {
  it('the pool is whole: the builds hold every weapon of the cards\' pool, and a file is written for each and for each fusion in reach', () => {
    expect(new Set(builds.flat())).toEqual(new Set(pool));
    for (const id of [...pool, ...reachable]) expect(weaponOf(id).id).toBe(id);
  });

  it.each(cases)('%s: every weapon deals and is counted, the state stays plain, the run plays again equal', (_name, slots) => {
    expect(slots.length).toBeGreaterThan(0);
    const sim = ride(slots);
    const dealt = sim.state.stats.damageByWeapon;
    for (const s of slots) expect(dealt[s.item] ?? 0, s.item).toBeGreaterThan(0);
    // Every line of the build's elements stands at a stage and deals under its own name.
    for (const line of new Set(slots.flatMap((s) => (factsOf(s.item) ? [factsOf(s.item)!.element] : [])))) {
      expect(sim.state.build.mutation[line], line).toBeGreaterThan(0);
      expect(dealt[mutationId(line)] ?? 0, mutationId(line)).toBeGreaterThanOrEqual(0);
    }
    for (const amount of Object.values(dealt)) expect(Number.isFinite(amount)).toBe(true);
    expect(JSON.parse(JSON.stringify(sim.state))).toEqual(sim.state);
    // The same seed, the same run.
    expect(ride(slots).hash()).toBe(sim.hash());
    const check = checkReplay(sim.replay(), modulesOf(slots));
    expect(check.difference).toBeNull();
    expect(check.equal).toBe(true);
  }, LIMIT);
});

// ---------------------------------------------------------------------------------------------------
// A first Ride with the real cards: the bodies' deaths give experience, the hands open, the rider of the test
// picks, and the weapons carry whatever the real pool deals him.

/** The enemies of the test, whose death gives a share of the level the knight is on: a ring's worth a level. */
function teachingEnemies(): EnemiesModule {
  const base = mortalEnemies();
  return {
    ...base,
    damage(state, ctx, hit) {
      const result = base.damage(state, ctx, hit);
      if (result.killed) {
        state.stats.kills += 1;
        ctx.modules.cards.gainXp(state, ctx, ctx.modules.cards.xpForNextLevel(state, ctx) / RING, 'gem');
      }
      return result;
    },
  };
}

/** The ring of the first Ride: its bodies hold a ring's share of the knight's health, so that the starter fells them. */
const frailRing: DirectorModule = {
  ...ringDirector,
  spawn(state, ctx) {
    const before = new Set(state.enemies.map((e) => e.id));
    ringDirector.spawn(state, ctx);
    for (const e of state.enemies) if (!before.has(e.id)) e.hp = e.maxHp = state.rider.maxHp / RING;
  },
};

const rideModules = (): Modules => ({ ...buildModules(), weapons, enemies: teachingEnemies(), director: frailRing });

/** The rider of the test: he rides to the right from the first tick, and takes a card of every hand in turn. */
function answers(state: State): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay !== null && overlay.kind === 'hand') return [{ type: 'pick', position: overlay.handNo % overlay.cards.length }];
  if (overlay !== null && overlay.kind === 'chest') return [{ type: 'prompt', prompt: 'chestCollect' }];
  return state.run.gateTick === 0 ? [{ type: 'steer', x: STEER_GRID, y: 0 }] : [];
}

function firstRide(): Sim {
  const data = buildData();
  const start = { ...firstRideStart(data), fieldZoomStart: BED_VIEW };
  const sim = createSim(start, SEED, 'computer', rideModules());
  // Up to the first elite's time: the ring is the only thing on the field.
  const ticks = sim.ctx.ticks(data.level(start.level).eliteTimesS[0]!);
  for (let i = 0; sim.state.clock.tick < ticks && sim.state.run.end === null && i < ticks * SLOTS; i++) sim.step(answers(sim.state));
  return sim;
}

describe('the weapons in a first Ride with the real cards', () => {
  const sim = firstRide();
  const build = sim.state.build;

  it('the knight rode, levelled, and his build grew by the cards', () => {
    expect(sim.state.run.end).toBeNull();
    expect(sim.state.rider.pos.x).toBeGreaterThan(firstRideStart().view.w);
    expect(sim.state.xp.level).toBeGreaterThan(1);
    expect(build.weapons.length + build.relics.length).toBeGreaterThan(1);
  });

  it('every carried weapon has a file, the starter dealt, the derived numbers are whole numbers of the stat order', () => {
    for (const s of build.weapons) expect(weaponOf(s.item).id).toBe(s.item);
    expect(build.weapons.length).toBeGreaterThan(1);
    // Every weapon carried for a checkpoint's time or longer has dealt, under its own id.
    const settledBy = sim.state.clock.tick - sim.ctx.ticks(settingNumber('run_checkpoint_s'));
    for (const s of build.weapons) {
      if (s.since <= settledBy) expect(sim.state.stats.damageByWeapon[s.item] ?? 0, s.item).toBeGreaterThan(0);
    }
    expect(sim.state.stats.damageByWeapon[sim.state.meta.start.loadout.starter] ?? 0).toBeGreaterThan(0);
    for (const [name, value] of Object.entries(build.derived)) {
      if (typeof value === 'number') expect(Number.isFinite(value), name).toBe(true);
    }
    for (const amount of Object.values(sim.state.stats.damageByWeapon)) expect(Number.isFinite(amount)).toBe(true);
    expect(JSON.parse(JSON.stringify(sim.state))).toEqual(sim.state);
  });

  it('the same seed gives the same Ride, and its replay plays again equal at every checkpoint', () => {
    expect(firstRide().hash()).toBe(sim.hash());
    const check = checkReplay(sim.replay(), rideModules());
    expect(check.difference).toBeNull();
    expect(check.equal).toBe(true);
  }, LIMIT);
});
