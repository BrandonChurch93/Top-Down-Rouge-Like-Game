// THE FIRST HELD ELITE RETURNS elite_return_gap_s AFTER A MIDDLE BOSS ENDS, slain or a Runner who got away,
// and the later ones a gap apart each (the lead's order en5 of Dec 9, 2026, 8:58 AM MT, ruled a fault of the
// code against the plan; found by the contract builder's probe on LA1.6, seed 20261203: the fight over at
// step 14,789 and the held Houndmaster on the field at step 14,790).
// The plan: ENEMIES-elites.md l.69 (the Houndmaster's card: "Returns 0.50 s after a middle boss"); l.19
// ("after a middle boss ends (whether slain or an escaped Runner) and waves resume, withdrawn elites return
// in their original arrival order spaced `elite_return_gap_s` 0.50 s apart"); ENEMIES-bosses.md l.71 ("After
// a middle boss dies they come back in the order they first arrived, one every 0.5 s (`elite_return_gap_s`
// = 0.5)").
//
// WHAT IS HELD:
//  1. on the director's own bed (the loop with this part's two modules, a stub for every other): an elite
//     taken off and held, then the director's `resume`: nobody returns before the gap is over, and the held
//     one stands on the field from exactly the gap's ticks after the tick of the call;
//  2. there, two held: the second a gap after the first, in the order they left;
//  3. on the REAL LOOP, every module the game's own, a middle boss SLAIN with an elite held: the elite's first
//     tick on the field is the gap's ticks after the tick the boss's module called `resume`;
//  4. on the real loop, a RUNNER WHO GOT AWAY with an elite held: the same. One word of the director's ends
//     both fights (src/sim/boss/index.ts: the kill, and `leave`), and both are ridden here.
// The tick of the call is read by a tap on the module's `resume`, which hands the call on untouched.
// Every number of the game is read by its name from the data. What it does NOT hold: the edge a return
// comes through (./elite-return.test.ts, ./elite-top.test.ts), the health and the timers it comes with
// (./run.test.ts, ./kept-note.test.ts), a return deferred by a map's walls (./walls.test.ts), an elite that
// fell due in the fight (./elite-return.test.ts: elite_resume_delay_s).
import { describe, expect, it, onTestFinished } from 'vitest';
import { enemyById } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { levels, settingNumber } from '../../../src/data/index';
import { OPEN_FIELD, mapShape } from '../../../src/sim/field/maps';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { AwayRider, BED_SEEDS } from '../integration/bed';
import { VIEW_OF_ONE } from '../enemies/driver';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;
const data = buildData();
const GAP = 'elite_return_gap_s';
const returnedIn = (events: readonly SimEvent[]): Extract<SimEvent, { type: 'eliteReturned' }>[] =>
  events.filter((e): e is Extract<SimEvent, { type: 'eliteReturned' }> => e.type === 'eliteReturned');

describe('the director\'s bed: a held elite returns elite_return_gap_s after `resume`, the next a gap after it (ENEMIES-elites.md l.19, l.69; ENEMIES-bosses.md l.71)', () => {
  /** A bed at a view of one with the level's first `n` elites on the field, the ordinary bodies taken off each second. */
  function withElites(n: number): { b: ReturnType<typeof makeBed>; clear: (state: State) => void } {
    const b = makeBed({ start: { fieldZoomStart: VIEW_OF_ONE } });
    const ctx = b.sim.ctx;
    const level = b.sim.data.level(b.state.meta.start.level);
    const clear = (state: State): void => {
      if (state.clock.wave % b.sim.data.stepHz !== 0) return;
      for (const e of mine(state)) if (e.form === 'regular' || e.form === 'event') b.sim.modules.enemies.remove(state, ctx, e.id, 'silent');
    };
    b.toWave(level.eliteTimesS[n - 1]!, clear);
    b.steps(1);
    expect(b.events.filter((e) => e.type === 'eliteArrived').length).toBe(n);
    return { b, clear };
  }

  it('one held: nobody returns before the gap is over, and it stands on the field from the gap\'s ticks after the call', { timeout: LIMIT_MS }, () => {
    const { b, clear } = withElites(1);
    const ctx = b.sim.ctx;
    const gap = ctx.ticks(settingNumber(GAP));
    expect(gap).toBeGreaterThan(1);
    b.sim.modules.director.withdrawElites(b.state, ctx);
    expect(b.state.director.heldElites.length).toBe(1);
    b.sim.modules.director.resume(b.state, ctx);
    const resumed = b.state.clock.tick;
    const seen = b.events.length;
    b.steps(gap - 1, clear);
    expect(returnedIn(b.events.slice(seen)), 'no return before the gap is over').toEqual([]);
    expect(b.state.director.heldElites.length).toBe(1);
    b.steps(1, clear);
    const back = returnedIn(b.events.slice(seen));
    expect(back.length).toBe(1);
    expect(enemyById(b.state, back[0]!.id)!.spawnTick - resumed).toBe(gap);
    expect(b.state.director.heldElites).toEqual([]);
  });

  it('two held: the first the gap after the call, the second a gap after the first, in the order they left', { timeout: LIMIT_MS }, () => {
    const { b, clear } = withElites(2);
    const ctx = b.sim.ctx;
    const gap = ctx.ticks(settingNumber(GAP));
    b.sim.modules.director.withdrawElites(b.state, ctx);
    const left = b.state.director.heldElites.map((h) => h.body);
    expect(left.length).toBe(2);
    b.sim.modules.director.resume(b.state, ctx);
    const resumed = b.state.clock.tick;
    const seen = b.events.length;
    b.steps(gap * left.length, clear);
    const back = returnedIn(b.events.slice(seen));
    expect(back.map((e) => e.body)).toEqual(left);
    expect(back.map((e) => enemyById(b.state, e.id)!.spawnTick - resumed)).toEqual(left.map((_, i) => gap * (i + 1)));
  });
});

/** The first level of the data on an Open Field (no wall defers a return there) that holds a fight `pick` names, and that fight. */
function levelWith(pick: (role: string | undefined, last: boolean) => boolean): { id: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const id = `LA${land.number}.${lv.level}` as LevelId;
      const row = data.level(id);
      const fight = row.fights.findIndex((f) => pick(f.row.role, f.last));
      if (fight < 0 || row.eliteTimesS.length === 0) continue;
      const sim = createSim({ ...firstRideStart(data), level: id, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
      if (mapShape(sim.state) === OPEN_FIELD) return { id, fight };
    }
  }
  throw new Error('no such level on an Open Field');
}

interface Ended {
  /** The ticks at which the boss's module called the director's `resume`. */
  resumed: number[];
  /** The events of the step the fight ended on. */
  atEnd: SimEvent[];
  /** How many elites the director held as the fight ended. */
  held: number;
  /** The first tick on the field of each elite that returned after it, in the order they returned. */
  back: number[];
}

/**
 * A ride of the real loop: the level's first elite brought on (the wave clock set one tick before its time),
 * the warning of the fight made due on the next step, the fight ridden to its lock; then `end` ends it.
 * 'slain': the boss takes its whole health in one hit. 'away': the rider keeps far from it (the bed's own
 * rider of addendum 005) until it is gone. The knight is kept whole on every tick: these are a measure's
 * hands, no player's.
 */
function rideToEnd(level: { id: LevelId; fight: number }, end: 'slain' | 'away'): Ended {
  const modules = buildModules();
  const seed = BED_SEEDS[0];
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false, fieldZoomStart: VIEW_OF_ONE }, seed, 'computer', modules);
  const { state, ctx } = sim;
  const row = data.level(level.id);
  const resumed: number[] = [];
  const resume = modules.director.resume;
  modules.director.resume = (st, cx) => {
    resumed.push(st.clock.tick);
    resume(st, cx);
  };
  // The tap is taken off again when the test that rides here has ended, however it ends (row O3282, the lead's
  // ruling ct112: the eight module objects are the same for every ride of a test file, so a tap left on would
  // count the next ride's calls with its own).
  onTestFinished(() => { modules.director.resume = resume; });
  const rider = new AwayRider(seed, 'far');
  const step = (): SimEvent[] => {
    state.rider.hp = state.rider.maxHp;
    return sim.step(rider.inputs(state)).events;
  };
  const most = ctx.ticks(row.lengthS);
  // The first elite, on its own tick of the wave clock.
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.eliteTimesS[0]!) - 1;
  let elite = -1;
  for (let i = 0; i < most && elite < 0; i++) for (const e of step()) if (e.type === 'eliteArrived') elite = e.id;
  if (elite < 0) throw new Error(`${level.id}: no elite arrived`);
  // The warning, due on the next step; the elite is taken off with it and held.
  state.due.bossWarning = level.fight;
  for (let i = 0; i < most && (state.boss === null || state.boss.stage !== 'fight'); i++) step();
  if (state.boss === null) throw new Error(`${level.id}: no fight began`);
  let held = state.director.heldElites.length;
  let atEnd: SimEvent[] = [];
  if (end === 'slain') {
    const boss = enemyById(state, state.boss.enemyId)!;
    const before = ctx.events.length;
    sim.modules.boss.damage(state, ctx, boss, { enemyId: boss.id, amount: boss.maxHp, weapon: state.meta.start.loadout.starter, crit: false });
    atEnd = ctx.events.slice(before);
  } else {
    const cap = 2 * ctx.ticks(data.number('runner.escape_s')) + most;
    for (let i = 0; i < cap && state.boss !== null; i++) {
      held = state.director.heldElites.length;
      atEnd = step();
    }
  }
  if (state.boss !== null) throw new Error(`${level.id}: the fight did not end`);
  const back: number[] = [];
  const wait = ctx.ticks(settingNumber(GAP)) * (held + 1);
  for (let i = 0; i < wait; i++) for (const e of returnedIn(step())) back.push(enemyById(state, e.id)!.spawnTick);
  return { resumed, atEnd, held, back };
}

describe('the real loop: the held elite is back elite_return_gap_s after a middle boss ends (ENEMIES-elites.md l.19: "whether slain or an escaped Runner")', () => {
  it('a middle boss slain', { timeout: LIMIT_MS }, () => {
    const level = levelWith((_, last) => !last);
    const got = rideToEnd(level, 'slain');
    const gap = createSim({ ...firstRideStart(data), level: level.id }, BED_SEEDS[0], 'computer', buildModules()).ctx.ticks(settingNumber(GAP));
    expect(got.atEnd.some((e) => e.type === 'bossKilled'), `${level.id}: the boss is slain`).toBe(true);
    expect(got.held, `${level.id}: an elite was held as the fight ended`).toBe(1);
    expect(got.resumed.length).toBe(1);
    expect(got.back.map((tick) => tick - got.resumed[0]!), `${level.id}: its first tick on the field, counted from the tick of the boss's end`).toEqual([gap]);
  });

  it('a Runner who got away', { timeout: LIMIT_MS }, () => {
    const level = levelWith((role) => role === 'Runner');
    const got = rideToEnd(level, 'away');
    const gap = createSim({ ...firstRideStart(data), level: level.id }, BED_SEEDS[0], 'computer', buildModules()).ctx.ticks(settingNumber(GAP));
    expect(got.atEnd.some((e) => e.type === 'bossEscaped'), `${level.id}: the Runner got away`).toBe(true);
    expect(got.atEnd.some((e) => e.type === 'bossKilled')).toBe(false);
    expect(got.held, `${level.id}: an elite was held as the fight ended`).toBe(1);
    expect(got.resumed.length).toBe(1);
    expect(got.back.map((tick) => tick - got.resumed[0]!), `${level.id}: its first tick on the field, counted from the tick of the Runner's going`).toEqual([gap]);
  });
});
