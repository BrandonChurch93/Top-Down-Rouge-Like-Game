// O2757: THE HOUNDMASTER'S WITHDRAWAL AT A BOSS'S WARNING CANCELS A PENDING KENNEL CALL, held on a ride that
// no weapon's change can move.
//
// THE PLAN'S LINES.
//  - game-plan/ENEMIES-elites.md l.69, of the Houndmaster: "On boss warning (LR4), cancels pending Kennel Call
//    or Chain-Collar Lash and withdraws preserving health and cooldown".
//  - game-plan/ENEMIES-elites.md l.19, of every elite: "every living elite halts, cancels any in-progress
//    attack tell, active ground hazard, rally link or pending summon, and withdraws".
//  - The card, l.75: "One neutral broken spawn circle per clamped hound"; the hounds are born at the strike.
//
// WHY THIS FILE. tests/sim/integration/houndmaster-withdrawal-ride.test.ts held the clause on a seeded ride of
// the bed whose warning happened to cut a Kennel Call's tell. The knight's weapons moved, the seeded rides
// with them, and on the round's cut no ride of 24 probed cuts a Kennel Call any more (that file's head on the
// cut says so: "NOT HELD HERE: a Kennel Call under way at the warning"). Here the moment is made, not met.
//
// HOW IT RIDES (the way of field-cleared.test.ts beside this file). The real loop and the real modules
// (createSim, buildModules). The test's own are:
//  - the level's first elite is made due on the ride's first tick, by the loop's own word of it
//    (State.due.elites, written before the director's step), and the director brings nobody after him, so
//    that every body born of him is a hound of his call and no other body's card is on the field;
//  - the knight stands where he is and answers what is asked of him as the bed's every-tick rider does; his
//    health is kept whole on every tick;
//  - the knight's weapons are taken away once the elite has arrived, so that the Houndmaster is hit by nothing
//    and a round that moves a weapon moves nothing here;
//  - the warning is the first fight's of the level, a middle boss's, made due (State.due.bossWarning) on the
//    first tick his Kennel Call's tell stands with its circles.
// The same ride is ridden twice: once left alone, to show that the call was pending indeed (hounds are born
// of it); once with the warning.
//
// NOT HELD HERE: "or Chain-Collar Lash" (held by the integration file's rides); "preserving ... cooldown"; his
// return after the fight; a lord's warning.
// No number of the game is typed: each is read by its name.
import { describe, expect, it, vi } from 'vitest';
import { buildData, firstRideStart } from '../../../../src/sim/contract/index';
import type { DataId, Enemy, Hazard, LevelId, Modules, RunStart, State } from '../../../../src/sim/contract/index';
import { buildModules, createSim, enemyById } from '../../../../src/sim/index';
import type { Sim, SimEvent } from '../../../../src/sim/index';
import { BED_SEEDS, EveryTickRider } from '../../integration/bed';
import { idByName } from './bed';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. Each rides the real loop
 * (createSim), so it has the long limit of the lead's rule of Dec 4, 2026, 1:22 AM MT.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

const data = buildData();
const SEED = BED_SEEDS[0];
/** His card, by its heading in the plan and the data; the body the heading names, after its comma. */
const KENNEL = 'Kennel Call, Houndmaster';
const MASTER = KENNEL.slice(KENNEL.indexOf(',') + 2);
/** The contract's word of a neutral circle where a body will stand (types.ts, DANGER_MARK_KINDS, R71). */
const SPOT = 'spot';

interface Ride {
  sim: Sim;
  state: State;
  /** The elite: his number and his body. */
  id: number;
  body: DataId;
  step(): SimEvent[];
}

/** The levels of a land ("LA1"), in the plan's order: each id the data holds, from the land's first on. */
function levelsOf(land: string): LevelId[] {
  const out: LevelId[] = [];
  // The loop's bound: no land holds more levels than the longest land of the data's own table.
  const most = Math.max(...data.tables.levels.map((l) => l.levels.length));
  for (let n = 1; n <= most; n++) {
    const id = `${land}.${n}` as LevelId;
    try { data.level(id); } catch { return out; }
    out.push(id);
  }
  return out;
}

/**
 * A ride of a level whose first elite arrives on its first ticks, alone: the slot is named due once, before
 * the director's first step, and the director's step is not called again. Null when no elite arrived within a
 * second.
 */
function rideOf(level: LevelId): Ride | null {
  const start: RunStart = { ...firstRideStart(data), level, firstRun: false };
  const built = buildModules();
  let told = false;
  const modules: Modules = {
    ...built,
    director: {
      ...built.director,
      spawn(state, ctx) {
        if (told) return;
        told = true;
        state.due.elites.push(0);
        built.director.spawn(state, ctx);
      },
    },
  };
  const sim = createSim(start, SEED, 'computer', modules);
  const state = sim.state;
  const answers = new EveryTickRider(SEED);
  const ride: Ride = {
    sim,
    state,
    id: -1,
    body: '' as DataId,
    step() {
      state.rider.hp = state.rider.maxHp;
      return sim.step(state.run.overlay !== null ? answers.inputs(state) : []).events;
    },
  };
  for (let i = 0; i < sim.ctx.ticks(1) && ride.id < 0; i++) {
    for (const e of ride.step()) if (e.type === 'eliteArrived') { ride.id = e.id; ride.body = e.body; }
  }
  if (ride.id < 0) return null;
  // Nothing hits him from here on.
  state.build.weapons = [];
  return ride;
}

/** The first level of his own land whose first elite he is and whose first fight is a middle boss's. */
function levelOfHis(): LevelId {
  const who = idByName(MASTER);
  for (const level of levelsOf(who.land)) {
    if (data.level(level).fights[0]?.last !== false) continue;
    const ride = rideOf(level);
    if (ride && ride.body === who.id) return level;
  }
  throw new Error(`No level of ${who.land} with a middle boss brings "${MASTER}" as its first elite`);
}

const his = (ride: Ride): Enemy | undefined => {
  const e = enemyById(ride.state, ride.id);
  return e === undefined || e.gone ? undefined : e;
};
/** What he has on the list that is not spent; and of it the neutral circles of a call. */
const marks = (ride: Ride): Hazard[] => ride.state.hazards.filter((h) => h.ownerId === ride.id && h.phase !== 'spent');
const spots = (ride: Ride): Hazard[] => marks(ride).filter((h) => h.mark?.kind === SPOT);
/** The bodies on the field that name him their parent (contract 3, E2). */
const children = (ride: Ride): number[] => ride.state.enemies.filter((e) => e.parent === ride.id).map((e) => e.id);

interface Pending {
  ride: Ride;
  /** The tick the tell stood on with its circles, the tick it ends on (the strike's first), and the circles. */
  tick: number;
  until: number;
  circles: number;
  hp: number;
  maxHp: number;
  /** The children he had before this call. */
  had: number[];
}

/** The ride on the first tick a Kennel Call of his is in its tell with a circle of his standing. */
function pending(level: LevelId): Pending {
  const ride = rideOf(level);
  if (ride === null) throw new Error(`${level}: no elite arrived`);
  const { sim, state } = ride;
  // The bound of the look: the time his slot would have taken to fall due, as field-cleared.test.ts bounds it.
  const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
  for (let i = 0; i < cap; i++) {
    const e = his(ride);
    if (e === undefined) throw new Error(`${level}: he left the field before a Kennel Call (tick ${state.clock.tick})`);
    if (e.act !== undefined && e.act.card === KENNEL && e.act.state === 'tell' && spots(ride).length > 0) {
      return { ride, tick: state.clock.tick, until: e.act.until, circles: spots(ride).length, hp: e.hp, maxHp: e.maxHp, had: children(ride) };
    }
    ride.step();
  }
  throw new Error(`${level}: no Kennel Call came to its tell in the time his slot would have taken to fall due`);
}

const LEVEL = levelOfHis();

describe(`${MASTER}'s pending Kennel Call at a middle boss's warning, on the real loop (${LEVEL})`, () => {
  it('the ride is whole: left alone, the call that stands in its tell bears its hounds when the tell ends', () => {
    const p = pending(LEVEL);
    const { ride } = p;
    expect(p.circles).toBeGreaterThan(0);
    expect(p.until).toBeGreaterThan(p.tick);
    expect(ride.state.boss).toBeNull();
    const summons: number[] = [];
    while (ride.state.clock.tick <= p.until) {
      for (const e of ride.step()) if (e.type === 'enemyBeat' && e.id === ride.id && e.beat === 'summon') summons.push(ride.state.clock.tick);
    }
    const born = children(ride).filter((id) => !p.had.includes(id));
    console.log(`KENNEL CALL LEFT ALONE: ${LEVEL}, seed ${SEED}: the tell stood on tick ${p.tick} with ${p.circles} circles, to end on tick ${p.until}; ${born.length} hounds born, the summon told on tick ${summons.join(', ')}; he had ${p.had.length} children before`);
    expect(born.length, 'a hound for each circle').toBe(p.circles);
    expect(summons).toHaveLength(1);
  });

  it('the warning cancels it (l.69): he withdraws on the warning\'s first tick, his circles are gone with no end told, and no hound is born of it on that tick or on any tick to the lock', () => {
    const p = pending(LEVEL);
    const { ride } = p;
    const { sim, state } = ride;
    expect(sim.data.level(LEVEL).fights[0]!.last, 'the first fight is a middle boss\'s').toBe(false);
    expect(state.boss).toBeNull();
    // The warning, made due now; the steps to its start (a reward may hold it, exact-rules F1).
    state.due.bossWarning = 0;
    let first: SimEvent[] = [];
    for (let i = 0; i < sim.ctx.ticks(1) && !first.some((e) => e.type === 'bossWarning'); i++) first = ride.step();
    expect(first.some((e) => e.type === 'bossWarning'), 'the warning started').toBe(true);
    const tick0 = state.clock.tick;
    // The call was still pending when the warning began: its tell had not ended.
    expect(tick0, 'the warning began inside the call\'s tell').toBeLessThan(p.until);
    // ON THE WARNING'S FIRST TICK.
    expect(first.filter((e) => e.type === 'eliteWithdrawn').map((e) => (e.type === 'eliteWithdrawn' ? e.id : -1)), 'he withdraws on the warning\'s first tick').toEqual([ride.id]);
    expect(his(ride), 'he is off the field').toBeUndefined();
    expect(marks(ride).map((h) => `${h.mark?.kind ?? 'no mark'} ${h.phase} of "${h.attack}"`), 'nothing of his is on the field').toEqual([]);
    expect(first.filter((e) => e.type === 'hazardEnded' && e.id === ride.id), 'a thing that was cancelled did not end: no word of an end').toEqual([]);
    expect(first.filter((e) => e.type === 'enemyBeat' && e.id === ride.id && e.beat === 'summon'), 'no summon is told').toEqual([]);
    expect(children(ride).filter((id) => !p.had.includes(id)), 'no hound is born').toEqual([]);
    // "preserving health" (l.69): the director holds him with the health he had.
    expect(state.director.heldElites.map((h) => ({ body: h.body, hp: h.hp, maxHp: h.maxHp }))).toEqual([{ body: ride.body, hp: p.hp, maxHp: p.maxHp }]);
    // TO THE LOCK, which lies past the tick the hounds were due on.
    const lockAt = sim.ctx.ticks(sim.data.number('boss_warning_s'));
    expect(tick0 + lockAt, 'the watch runs past the tick the tell would have ended on').toBeGreaterThan(p.until);
    let locked = -1;
    for (let i = 0; i < sim.ctx.ticks(sim.data.level(LEVEL).eliteTimesS[0]!) && state.clock.tick - tick0 < lockAt && state.run.end === null; i++) {
      const events = ride.step();
      const at = state.clock.tick - tick0;
      if (events.some((e) => e.type === 'ringLocked')) locked = at;
      expect(his(ride), `he is off the field ${at} ticks into the warning`).toBeUndefined();
      expect(marks(ride).length, `nothing of his is on the field ${at} ticks into the warning`).toBe(0);
      expect(children(ride).filter((id) => !p.had.includes(id)), `no hound is born ${at} ticks into the warning`).toEqual([]);
      expect(events.filter((e) => (e.type === 'enemyBeat' || e.type === 'attackBeat' || e.type === 'hazardEnded') && e.id === ride.id).map((e) => e.type), `nothing is said in his name ${at} ticks into the warning`).toEqual([]);
      // The director brings nobody on this ride, so a body born that is not the fight's own would be a hound.
      // The fight's own body (State.boss.enemyId) is born at the lock.
      expect(events.filter((e) => e.type === 'enemySpawned' && e.id !== state.boss?.enemyId).map((e) => (e.type === 'enemySpawned' ? e.body : '')), `no body but the fight's own is born ${at} ticks into the warning`).toEqual([]);
    }
    expect(locked, 'the ring locked on the plan\'s tick').toBe(lockAt);
    expect(state.run.end).toBeNull();
    expect(state.director.heldElites.map((h) => h.body), 'the director holds him still').toEqual([ride.body]);
    console.log(`KENNEL CALL CUT BY A WARNING: ${LEVEL}, seed ${SEED}: the tell stood on tick ${p.tick} with ${p.circles} circles, to end on tick ${p.until}; the warning began on tick ${tick0}; he withdrew on it with health ${p.hp} of ${p.maxHp}; no hound to the lock on tick ${tick0 + lockAt}`);
  });
});
