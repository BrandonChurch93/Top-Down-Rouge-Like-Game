// O3475, THE DIRECTOR'S HALF: A CROW FLOCK NOT LAUNCHED AT THE SAVE IS WARNED AGAIN WHOLE AND SWEEPS ONCE (the
// keeper's row O3475 of Dec 12, 2026, behind O158, whose head 25ddbd9d is not changed: new commits on top).
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md l.119, H1: "Do not attempt to save moving attack shots or tell
//   progress for resuming combat."; l.125, H4: "For waves, place the saved enemy counts at legal screen-edge
//   positions, in stable order".
//   game-plan/ENEMIES-behaviours.md l.114: "One sweep per wave block (`crow_sweep_limit_per_block`); one event
//   in play. The group forms outside one screen edge, not in the middle of a crowd"; l.115, the lane is marked
//   for the stampede's warning; l.118: "Recovery: 0.40 s after crossing, harmless and outside the screen."
// THE ROW O158, clause 2: "a warned event of the director begins its warning again whole".
// WHAT STOOD: O158 took a sweep for its flock's own and let every crow of it rest and leave at a take-up,
//   launched or not: a sweep that was told and saved before its launch was never flown, and its turn of the
//   event clock was spent on nothing.
// One clause a test, on the director's bed (the real loop, the real enemies and director, a stub for the
// rest), a level whose stampede is a sweep, the flock saved in its warning before its launch:
//   1. after the take-up the bodies of the flock stand where they were saved, outside the edge they formed
//      at, and every other body of the enemies is put on a spawn place of the director's: two numbers of the
//      stream `spawn.place` for each of those others and none for a crow;
//   2. no mark of the sweep stands after the take-up; on the first step the sweep is said again, once, and
//      its lane stands in its tell again, the same lane, a whole warning of the stampede long from that step;
//   3. it sweeps once: the band goes live on the tick the new warning ends, the flock crosses and leaves with
//      no kill, no second band is laid and the sweep is not said a third time;
//   4. a flock that was launched at the save flies no second sweep, as O158 has it: its bodies are put on
//      spawn places with the others, nothing is said, no band is laid, they rest and leave (green before the
//      cure and after: the guard of what O158 keeps);
//   5. the same save taken up twice gives the same state, and the two rides stay one ride;
//   6. the word the enemies lay in the bag of a kept crow and the word the director's door reads are one
//      word, by their two names (the director does not import the enemies' folder, so the word stands twice;
//      1 to 3 fail if the two part, this clause says why). Clauses 0 and 5 are green before the cure and
//      after, as 4 is: 0 a witness, 5 the guard of the door's one answer.
// NOT HELD HERE: the enemies' half on their own bed (tests/sim/enemies/resumed.test.ts, 9 and 12 to 14); a
// flock between walls; a flock whose rider moved between the save's warning and the take-up (the bed's rider
// stands). Not a test of the view: the bed is laid at a view of 1 by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { ZOOM_NONE, levelId, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, LevelId, Modules, SimEvent, State } from '../../../src/sim/contract/index';
import { director } from '../../../src/sim/director/index';
import { SWEEP_KEPT, SWEEP_ROLE, sweepBody } from '../../../src/sim/director/sweep';
import { KEPT_FLOCK } from '../../../src/sim/enemies/crow';
import { enemies } from '../../../src/sim/enemies/index';
import { resumeRide } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';
import { RIDE_LIMIT_MS, makeBed, mine, pastEdge } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;
/** The view of 1 by name: the field shown whole. */
const VIEW_OF_ONE = ZOOM_NONE;
/** The numbers of the stream a place takes: a count of the door's, no number of the game. */
const DRAWS_A_PLACE = 2;
/** A share of the test's own: how far into the time before its launch the flock is saved. */
const PART = 1 / 2;
/** The seconds a test waits for a thing of a sweep: a limit of the test, no number of the game. */
const WAIT_S = 30;

const data = makeBed().sim.data;
const IDS: LevelId[] = levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));
/** The first level whose stampede is a Crow Sweep. */
const SWEEP_LEVEL = IDS.find((x) => sweepBody(data, data.level(x)) !== null)!;

const registry = (): Modules => ({ ...stubModules(), enemies, director });
/** A state under way with a ctx, no door called and no step made. */
function resumeRideOff(state: State): Sim {
  const { resumed: _a, ...e } = enemies;
  const { resumed: _b, ...d } = director;
  return resumeRide(state, { ...stubModules(), enemies: e, director: d });
}
const bands = (state: State): Hazard[] => state.hazards.filter((h) => h.own['hand'] === 'crow.band' && h.phase !== 'spent');
const crows = (state: State): Enemy[] => mine(state).filter((e) => e.role === SWEEP_ROLE);
const others = (state: State): Enemy[] => mine(state).filter((e) => e.role !== SWEEP_ROLE);
const said = (events: readonly SimEvent[]): string[] => events.flatMap((ev) => (ev.type === 'eventStarted' ? [ev.kind] : []));
const place = (e: Enemy) => ({ id: e.id, pos: e.pos, prev: e.prev });
const lane = (h: Hazard) => ({ shape: h.shape, x: h.own['x'], y: h.own['y'], dx: h.own['dx'], dy: h.own['dy'], len: h.own['len'], sweep: h.own['sweep'] });

interface Own { next: Record<string, number> }

/**
 * A ride of the sweep's level with a flock formed and its lane told: no other event is due in it. `launched`
 * false: saved PART of the way from the telling to the launch, every crow in its tell; true: saved on the
 * first tick a crow of it is in its strike.
 */
function flocked(launched: boolean): { save: State; band: Hazard; saidAt: number } {
  const bed = makeBed({ start: { level: SWEEP_LEVEL, fieldZoomStart: VIEW_OF_ONE } });
  const { sim } = bed;
  const state = sim.state;
  bed.steps(1);
  const own = state.director.own as unknown as Own;
  const never = sim.data.level(SWEEP_LEVEL).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
  const bound = WAIT_S * sim.data.stepHz;
  // A body of the waves stands first, so that the take-up has a body to put on a spawn place beside the flock.
  for (let i = 0; i < bound && others(state).length === 0; i++) bed.steps(1);
  own.next['stampede'] = state.clock.wave / sim.data.stepHz;
  let saidAt = -1;
  for (let i = 0; i < bound && bands(state).length === 0; i++) {
    bed.steps(1, (_s, events) => { if (said(events).includes('stampede')) saidAt = state.clock.tick; });
  }
  const band = bands(state)[0];
  if (band === undefined || saidAt < 0) throw new Error('the witness: no sweep was told within the wait');
  const launch = band.own['launch'] as number;
  if (launched) {
    for (let i = 0; i < bound && !crows(state).some((e) => e.act?.state === 'strike'); i++) bed.steps(1);
    if (!crows(state).some((e) => e.act?.state === 'strike')) throw new Error('the witness: no crow was launched within the wait');
  } else {
    bed.steps(Math.floor((launch - state.clock.tick) * PART));
    if (!(state.clock.tick < launch) || !crows(state).every((e) => e.act?.state === 'tell')) throw new Error('the witness: the flock is saved before its launch, every crow in its tell');
  }
  if (others(state).length === 0) throw new Error('the witness: a body that is no crow stands in the save');
  return { save: structuredClone(state), band: structuredClone(band), saidAt };
}

describe('O3475, the director\'s half: a crow flock not launched at the save is warned again whole and sweeps once', () => {
  it('0. the witness: a level of the data has a sweep for its stampede', () => {
    expect(SWEEP_LEVEL).toBeDefined();
  });

  it('1. after the take-up the flock stands where it was saved, outside the edge; every other body is put on a spawn place, two numbers of the stream each, none for a crow', { timeout: LIMIT_MS }, () => {
    const { save } = flocked(false);
    const flock = crows(save);
    expect(flock.length, 'the witness: the flock').toBeGreaterThan(0);
    const from = resumeRideOff(structuredClone(save)).ctx.stream('spawn.place').draws;
    const sim = resumeRide(structuredClone(save), registry());
    expect(crows(sim.state).map(place)).toEqual(flock.map(place));
    for (const e of crows(sim.state)) expect(pastEdge(sim.state, e), `the crow ${e.id}`).toBeGreaterThanOrEqual(0);
    const rest = others(sim.state);
    expect(rest.map((e) => e.id)).toEqual(others(save).map((e) => e.id));
    for (const e of rest) {
      expect(pastEdge(sim.state, e), `the body ${e.id}`).toBeGreaterThanOrEqual(0);
      expect(e.prev).toEqual(e.pos);
    }
    expect(sim.ctx.stream('spawn.place').draws - from).toBe(rest.length * DRAWS_A_PLACE);
  });

  it('2. no mark of the sweep stands after the take-up; on the first step it is said again, once, and its lane stands in its tell again, the same lane, a whole warning long', { timeout: LIMIT_MS }, () => {
    const { save, band } = flocked(false);
    const sim = resumeRide(structuredClone(save), registry());
    expect(sim.state.hazards.filter((h) => h.owner === 'enemies')).toEqual([]);
    const first = sim.step().events;
    expect(said(first)).toEqual(['stampede']);
    const again = bands(sim.state);
    expect(again.map(lane)).toEqual([lane(band)]);
    const whole = sim.ctx.ticks(sim.data.number('ev_stampede_warn_s'));
    expect(again.map((h) => [h.phase, h.liveAt])).toEqual([['tell', sim.state.clock.tick + whole]]);
    expect(band.liveAt, 'the witness: the first warning would have ended sooner').toBeLessThan(sim.state.clock.tick + whole);
  });

  it('3. it sweeps once: the band goes live on the tick the new warning ends, the flock crosses and leaves with no kill, no second band is laid and it is not said again', { timeout: LIMIT_MS }, () => {
    const { save } = flocked(false);
    const sim = resumeRide(structuredClone(save), registry());
    const flock = crows(sim.state).map((e) => e.id);
    const kills = sim.state.stats.kills;
    const first = sim.step().events;
    const liveAt = bands(sim.state)[0]?.liveAt ?? -1;
    const seen = new Set<number>(bands(sim.state).map((h) => h.id));
    const words: string[] = [...said(first)];
    const killed: SimEvent[] = [];
    let live = -1;
    let struck = false;
    const bound = WAIT_S * sim.data.stepHz;
    for (let i = 0; i < bound && crows(sim.state).length > 0; i++) {
      const events = sim.step().events;
      words.push(...said(events));
      killed.push(...events.filter((ev) => ev.type === 'enemyKilled'));
      for (const h of bands(sim.state)) {
        seen.add(h.id);
        if (h.phase === 'live' && live < 0) live = sim.state.clock.tick;
      }
      if (crows(sim.state).some((e) => e.act?.state === 'strike')) struck = true;
    }
    expect(live, 'the band is live from the tick the new warning ends').toBe(liveAt);
    expect(struck, 'the flock was launched').toBe(true);
    expect(crows(sim.state), 'the flock left').toEqual([]);
    expect(sim.state.enemies.filter((e) => flock.includes(e.id) && !e.gone)).toEqual([]);
    expect(seen.size, 'one band and no second').toBe(1);
    expect(words).toEqual(['stampede']);
    expect(killed).toEqual([]);
    expect(sim.state.stats.kills).toBe(kills);
  });

  it('4. a flock launched at the save flies no second sweep: its bodies are put on spawn places with the others, nothing is said, no band is laid, and they leave', { timeout: LIMIT_MS }, () => {
    const { save } = flocked(true);
    const flock = crows(save);
    const from = resumeRideOff(structuredClone(save)).ctx.stream('spawn.place').draws;
    const sim = resumeRide(structuredClone(save), registry());
    expect(sim.ctx.stream('spawn.place').draws - from).toBe(mine(sim.state).length * DRAWS_A_PLACE);
    expect(crows(sim.state).map((e) => e.id)).toEqual(flock.map((e) => e.id));
    for (const e of crows(sim.state)) expect(e.prev).toEqual(e.pos);
    const words: string[] = [];
    let laid = 0;
    const bound = WAIT_S * sim.data.stepHz;
    for (let i = 0; i < bound && crows(sim.state).length > 0; i++) {
      words.push(...said(sim.step().events));
      laid += bands(sim.state).length;
    }
    expect(crows(sim.state), 'the flock left').toEqual([]);
    expect(laid).toBe(0);
    expect(words).toEqual([]);
  });

  it('5. the same save taken up twice gives the same state, and the two rides stay one ride', { timeout: LIMIT_MS }, () => {
    const { save } = flocked(false);
    const first = resumeRide(structuredClone(save), registry());
    const second = resumeRide(structuredClone(save), registry());
    expect(first.hash()).toBe(second.hash());
    expect(first.state).toEqual(second.state);
    const steps = WAIT_S * first.data.stepHz;
    for (let i = 0; i < steps; i++) {
      first.step();
      second.step();
    }
    expect(first.hash()).toBe(second.hash());
  });

  it('6. the word the enemies lay in the bag of a kept crow and the word the director\'s door reads are one word', () => {
    expect(SWEEP_KEPT).toBe(KEPT_FLOCK);
  });
});
