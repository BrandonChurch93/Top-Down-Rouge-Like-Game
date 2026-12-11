// THE HOUNDMASTER'S WITHDRAWAL AT A BOSS'S WARNING CANCELS A CHAIN-COLLAR LASH IN ITS STRIKE, held on a ride
// that no weapon's change and no rider's change can move.
//
// THE PLAN'S LINES.
//  - game-plan/ENEMIES-elites.md l.69, of the Houndmaster: "On boss warning (LR4), cancels pending Kennel Call
//    or Chain-Collar Lash and withdraws preserving health and cooldown".
//  - game-plan/ENEMIES-elites.md l.19, of every elite: "every living elite halts, cancels any in-progress
//    attack tell, active ground hazard, rally link or pending summon, and withdraws".
//  - The card, l.88: "Strike: 0.22 s, stationary feet, moving chain-head hurtbox ... sweeping straight out
//    3.20 L along the locked lane, Hit once".
//
// WHY THIS FILE. tests/sim/integration/houndmaster-withdrawal-ride.test.ts held the moment on a seeded ride of
// the bed whose warning happened to cut a lash's strike. The seeded rides moved twice with the rounds, and on
// the join of the fifth round (aab567c1 over afdbda1a, Dec 10, 2026) no ride of 24 probed cuts a lash's
// strike any more: that file's head there says so ("THE LASH'S STRIKE CUT BY A WARNING IS HELD ON NO RIDE OF
// THIS FILE NOW"). Here the moment is made, not met.
//
// HOW IT RIDES (the way of field-cleared.test.ts beside this file). The real loop and the real modules
// (createSim, buildModules). The test's own are:
//  - the level's first elite is made due on the ride's first tick, by the loop's own word of it
//    (State.due.elites, written before the director's step), and the director brings nobody after him;
//  - the knight stands where he is and answers what is asked of him as the bed's every-tick rider does; his
//    health is kept whole on every tick;
//  - the knight's weapons are taken away once the elite has arrived, so that the Houndmaster is hit by nothing
//    and a round that moves a weapon moves nothing here;
//  - the warning is the first fight's of the level, a middle boss's, made due (State.due.bossWarning) on the
//    first tick his lash stands in its strike with a hazard of his not spent.
// The same ride is ridden twice: once left alone, to show that the strike was under way indeed (his hazard
// stays live on every tick to the strike's end); once with the warning.
// NO HIT OF THE KNIGHT IS ASKED: whether the lash hits the knight who stands hangs on the hounds beside him
// (on this file's first draft of the ride, at the settings' own view, a hound of an earlier call grazed him
// inside the strike and the lash did not hit; MEASURED Dec 10, 2026, 8:33 PM MT), so the control is the
// hazard that stays live and not a hit.
//
// THIS TEST IS NOT ABOUT THE VIEW: the ride starts at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// SHOWN RED (two throwaway changes of src/sim/enemies/index.ts, each put back at once and compared equal with
// a kept copy; on the ride as it stands, Dec 10, 2026, 8:35 PM MT): with no leave() at a withdrawal, 1 failed
// of 2 ("he is off the field"); with the body let go and the hand's own leave left out, 1 failed of 2
// ("nothing of his is on the field: expected [ 'live of "Chain-Collar Lash"' ] to deeply equal []"). The
// first test, the control, was green both times.
//
// NOT HELD HERE: the lash's tell cut by a warning (held by the integration file's second ride); a Kennel Call
// (the sibling of this file on the join, kennel-call-withdrawn.test.ts); "preserving ... cooldown"; his
// return after the fight; the Cross-Snap of the veteran; a lord's warning.
// No number of the game is typed: each is read by its name.
import { describe, expect, it, vi } from 'vitest';
import { buildData, firstRideStart } from '../../../../src/sim/contract/index';
import type { DataId, Enemy, Hazard, LevelId, Modules, RunStart, State } from '../../../../src/sim/contract/index';
import { ZOOM_NONE, buildModules, createSim, enemyById } from '../../../../src/sim/index';
import type { Sim, SimEvent } from '../../../../src/sim/index';
import { BED_SEEDS, EveryTickRider } from '../../integration/bed';
import { idByName } from './bed';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. Each rides the real loop
 * (createSim), so it has the long limit of the lead's rule of Dec 4, 2026, 1:22 AM MT.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
const TWO = ONE + ONE;
const NO_ID = -ONE;

const data = buildData();
const SEED = BED_SEEDS[NONE];
/** His card, by its heading in the plan and the data; the body the heading names, after its comma. */
const LASH = 'Chain-Collar Lash, Houndmaster';
const MASTER = LASH.slice(LASH.indexOf(',') + TWO);
/** The card's own name, before the comma: what its hazard and a hit of it are called (Hazard.attack). */
const ATTACK = LASH.slice(NONE, LASH.indexOf(','));
/** The part of a card that hits (Enemy.act.state). */
const STRIKE = 'strike';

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
  for (let n = ONE; n <= most; n++) {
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
  const start: RunStart = { ...firstRideStart(data), level, firstRun: false, fieldZoomStart: ZOOM_NONE };
  const built = buildModules();
  let told = false;
  const modules: Modules = {
    ...built,
    director: {
      ...built.director,
      spawn(state, ctx) {
        if (told) return;
        told = true;
        state.due.elites.push(NONE);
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
    id: NO_ID,
    body: '' as DataId,
    step() {
      state.rider.hp = state.rider.maxHp;
      return sim.step(state.run.overlay !== null ? answers.inputs(state) : []).events;
    },
  };
  for (let i = NONE; i < sim.ctx.ticks(ONE) && ride.id < NONE; i++) {
    for (const e of ride.step()) if (e.type === 'eliteArrived') { ride.id = e.id; ride.body = e.body; }
  }
  if (ride.id < NONE) return null;
  // Nothing hits him from here on.
  state.build.weapons = [];
  return ride;
}

/** The first level of his own land whose first elite he is and whose first fight is a middle boss's. */
function levelOfHis(): LevelId {
  const who = idByName(MASTER);
  for (const level of levelsOf(who.land)) {
    if (data.level(level).fights[NONE]?.last !== false) continue;
    const ride = rideOf(level);
    if (ride && ride.body === who.id) return level;
  }
  throw new Error(`No level of ${who.land} with a middle boss brings "${MASTER}" as its first elite`);
}

const his = (ride: Ride): Enemy | undefined => {
  const e = enemyById(ride.state, ride.id);
  return e === undefined || e.gone ? undefined : e;
};
/** What he has on the list that is not spent. */
const marks = (ride: Ride): Hazard[] => ride.state.hazards.filter((h) => h.ownerId === ride.id && h.phase !== 'spent');
/** The hits the knight took of his lash among a tick's events. */
const lashed = (events: readonly SimEvent[]): number => events.filter((e) => e.type === 'riderHit' && e.attack === ATTACK).length;

interface Struck {
  ride: Ride;
  /** The tick the strike stood on with a hazard of his, the tick it ends on, and what he had on the list. */
  tick: number;
  until: number;
  standing: string[];
  hp: number;
  maxHp: number;
}

/** The ride on the first tick a lash of his is in its strike with a hazard of his not spent. */
function struck(level: LevelId): Struck {
  const ride = rideOf(level);
  if (ride === null) throw new Error(`${level}: no elite arrived`);
  const { sim, state } = ride;
  // The bound of the look: the time his slot would have taken to fall due, as field-cleared.test.ts bounds it.
  const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[NONE]!);
  for (let i = NONE; i < cap; i++) {
    const e = his(ride);
    if (e === undefined) throw new Error(`${level}: he left the field before a lash's strike (tick ${state.clock.tick})`);
    if (e.act !== undefined && e.act.card === LASH && e.act.state === STRIKE && marks(ride).length > NONE) {
      return { ride, tick: state.clock.tick, until: e.act.until, standing: marks(ride).map((h) => `${h.phase} of "${h.attack}"`), hp: e.hp, maxHp: e.maxHp };
    }
    ride.step();
  }
  throw new Error(`${level}: no lash came to its strike in the time his slot would have taken to fall due`);
}

const LEVEL = levelOfHis();

describe(`${MASTER}'s Chain-Collar Lash in its strike at a middle boss's warning, on the real loop (${LEVEL})`, () => {
  it('the ride is whole: left alone, the strike that stands goes on, his hazard live on every tick to the strike\'s end', () => {
    const p = struck(LEVEL);
    const { ride } = p;
    expect(p.standing).toEqual([`live of "${ATTACK}"`]);
    // More than the one tick the warning takes to begin: the strike is still under way on the tick after.
    expect(p.until - p.tick).toBeGreaterThan(TWO);
    expect(ride.state.boss).toBeNull();
    const seen: string[] = [];
    // The loop's bound: the strike's own end.
    while (ride.state.clock.tick < p.until - ONE) {
      ride.step();
      const e = his(ride);
      seen.push(`${e?.act?.card === LASH ? e.act.state : 'no lash'}, ${marks(ride).map((h) => `${h.phase} of "${h.attack}"`).join('+')}`);
    }
    console.log(`LASH LEFT ALONE: ${LEVEL}, seed ${SEED}: the strike stood on tick ${p.tick} (${p.standing.join('; ')}), to end on tick ${p.until}; on each of the ${seen.length} ticks after it: ${[...new Set(seen)].join(' | ')}`);
    expect(seen.length).toBeGreaterThan(ONE);
    expect([...new Set(seen)]).toEqual([`${STRIKE}, live of "${ATTACK}"`]);
  });

  it('the warning cancels it (l.69): he withdraws on the warning\'s first tick, his live hazard is gone, and nothing of his stands, hits or is said in his name on that tick or on any tick to the lock', () => {
    const p = struck(LEVEL);
    const { ride } = p;
    const { sim, state } = ride;
    expect(sim.data.level(LEVEL).fights[NONE]!.last, 'the first fight is a middle boss\'s').toBe(false);
    expect(state.boss).toBeNull();
    // The warning, made due now; the steps to its start (a reward may hold it, exact-rules F1).
    state.due.bossWarning = NONE;
    let first: SimEvent[] = [];
    for (let i = NONE; i < sim.ctx.ticks(ONE) && !first.some((e) => e.type === 'bossWarning'); i++) first = ride.step();
    expect(first.some((e) => e.type === 'bossWarning'), 'the warning started').toBe(true);
    const tick0 = state.clock.tick;
    // The strike was still under way when the warning began: it had not ended.
    expect(tick0, 'the warning began inside the lash\'s strike').toBeLessThan(p.until);
    // ON THE WARNING'S FIRST TICK.
    expect(first.filter((e) => e.type === 'eliteWithdrawn').map((e) => (e.type === 'eliteWithdrawn' ? e.id : NO_ID)), 'he withdraws on the warning\'s first tick').toEqual([ride.id]);
    expect(his(ride), 'he is off the field').toBeUndefined();
    expect(marks(ride).map((h) => `${h.phase} of "${h.attack}"`), 'nothing of his is on the field').toEqual([]);
    expect(lashed(first), 'the lash hits nobody on that tick').toBe(NONE);
    expect(first.filter((e) => (e.type === 'enemyBeat' || e.type === 'attackBeat') && e.id === ride.id).map((e) => e.type), 'no beat is told in his name on that tick').toEqual([]);
    // "preserving health" (l.69): the director holds him with the health he had.
    expect(state.director.heldElites.map((h) => ({ body: h.body, hp: h.hp, maxHp: h.maxHp }))).toEqual([{ body: ride.body, hp: p.hp, maxHp: p.maxHp }]);
    // TO THE LOCK, which lies past the tick the strike would have ended on.
    const lockAt = sim.ctx.ticks(sim.data.number('boss_warning_s'));
    expect(tick0 + lockAt, 'the watch runs past the tick the strike would have ended on').toBeGreaterThan(p.until);
    let locked = NO_ID;
    for (let i = NONE; i < sim.ctx.ticks(sim.data.level(LEVEL).eliteTimesS[NONE]!) && state.clock.tick - tick0 < lockAt && state.run.end === null; i++) {
      const events = ride.step();
      const at = state.clock.tick - tick0;
      if (events.some((e) => e.type === 'ringLocked')) locked = at;
      expect(his(ride), `he is off the field ${at} ticks into the warning`).toBeUndefined();
      expect(marks(ride).length, `nothing of his is on the field ${at} ticks into the warning`).toBe(NONE);
      expect(lashed(events), `the lash hits nobody ${at} ticks into the warning`).toBe(NONE);
      expect(events.filter((e) => (e.type === 'enemyBeat' || e.type === 'attackBeat' || e.type === 'hazardEnded') && e.id === ride.id).map((e) => e.type), `nothing is said in his name ${at} ticks into the warning`).toEqual([]);
    }
    expect(locked, 'the ring locked on the plan\'s tick').toBe(lockAt);
    expect(state.run.end).toBeNull();
    expect(state.director.heldElites.map((h) => h.body), 'the director holds him still').toEqual([ride.body]);
    console.log(`LASH CUT BY A WARNING: ${LEVEL}, seed ${SEED}: the strike stood on tick ${p.tick} (${p.standing.join('; ')}), to end on tick ${p.until}; the warning began on tick ${tick0}; he withdrew on it with health ${p.hp} of ${p.maxHp}; the ring locked ${locked} ticks after`);
  });
});
