// O3046, O3047 (found by the contract builder on the real loop, tests/sim/integration/crow-sweep-ride.test.ts):
// what a crow's act says of its end, on the module's own bed (./driver.ts: the real enemies module, a stub
// for every other). The contract's E15 (src/sim/contract/types.ts, EnemyAct): "`since` is the first tick of
// that state and `until` the tick it ends". The card, ENEMIES-behaviours.md l.112 to l.121: the flock stands
// its tell, its head row is launched early by the time it needs to reach the entry edge as the band does
// (src/sim/enemies/crow.ts, lockSweep), it crosses, flies out past the far edge and rests its Recovery there.
// No number of the game is typed: every expected step is one the bed itself shows, a measure of the card by
// its name or a setting of the data. The bed is laid at a view of 1 by name: no clause here is of the view.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { crowSweep } from '../../../src/sim/enemies/crow';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';
import { makeHandBed } from './handbed';

const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';
const LAND = 'LA1';
const BODY = 'Carrion Crow-Swarm';

/** One step of a crow as the scene reads it: the step, its act's state and the step the act names as its end. */
interface Row { tick: number; state: string; until: number }
interface Flock { bed: Bed; flock: Enemy[]; rows: Map<number, Row[]>; left: Map<number, number> }

/** A flock of two ranks, three abreast, outside the left edge of the view and heading right; the rider far off its lane. */
function flockOf(): Flock {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const { state, data } = bed;
  const edge = state.view.x - state.view.w / 2;
  const out = data.number('spawn_ring_margin_L');
  const id = bodyId(data, LAND, BODY);
  state.rider.pos = { x: state.view.x, y: state.view.y + state.view.h / 2 - num(SWEEP, 'frontDepth_L') };
  const flock: Enemy[] = [];
  for (const rank of [0, 1]) {
    for (const file of [-1, 0, 1]) {
      const e = bed.put(id, 'event', { x: edge - out, y: state.view.y }, 1, { x: 1, y: 0 });
      e.pos = { x: edge - out - rank * e.radius * 2, y: state.view.y + file * e.radius * 2 };
      e.prev = { ...e.pos };
      flock.push(e);
    }
  }
  return { bed, flock, rows: new Map(flock.map((e) => [e.id, []])), left: new Map() };
}

const bandOf = (bed: Bed): Hazard | undefined => bed.state.hazards.find((h) => h.own['hand'] === 'crow.band' && h.phase !== 'spent');

/** The most steps a flock lives: its wait for a lane, the warning, the crossing's time twice over and the Recovery; `more` steps for a hold. */
function lifeOf(bed: Bed, more: number): number {
  const { ctx, data } = bed;
  return ctx.ticks(data.number('arrival_grace_s')) + ctx.ticks(data.number('despawn_far_delay_s')) + ctx.ticks(data.number('ev_stampede_warn_s'))
    + ctx.ticks(num(SWEEP, 'travelTime_s')) + ctx.ticks(num(SWEEP, 'travelTime_s')) + ctx.ticks(num(SWEEP, 'recovery_s')) + more;
}

/** One step, and what each crow's act says after it; a crow first seen gone has left on this step. */
function step(f: Flock): void {
  f.bed.step();
  const tick = f.bed.state.clock.tick;
  for (const e of f.flock) {
    if (e.gone) {
      if (!f.left.has(e.id)) f.left.set(e.id, tick);
      continue;
    }
    f.rows.get(e.id)!.push({ tick, state: e.act?.state ?? 'move', until: e.act?.until ?? tick });
  }
}

/** Steps until `stop` says so or the flock's life is over; true when it stopped. `each` runs before each step. */
function run(f: Flock, stop: () => boolean, more = 0, each?: () => void): boolean {
  for (let i = lifeOf(f.bed, more); i > 0 && !stop(); i--) {
    each?.();
    step(f);
  }
  return stop();
}

const allGone = (f: Flock) => (): boolean => f.flock.every((e) => e.gone);
const rowsOf = (f: Flock, e: Enemy, state: string): Row[] => f.rows.get(e.id)!.filter((r) => r.state === state);
/** The step a crow's strike is first seen on. */
const launchOf = (f: Flock, e: Enemy): number => rowsOf(f, e, 'strike')[0]!.tick;

describe('O3046: a crow\'s tell names the step its strike begins on (contract 3, E15; ENEMIES-behaviours.md l.116, l.117)', () => {
  it('the set-up bites: the head row is launched before its band goes live', { timeout: RIDE_LIMIT_MS }, () => {
    const f = flockOf();
    expect(run(f, () => bandOf(f.bed) !== undefined)).toBe(true);
    const liveAt = bandOf(f.bed)!.liveAt;
    expect(run(f, allGone(f))).toBe(true);
    for (const e of f.flock) expect(launchOf(f, e)).toBeLessThan(liveAt);
  });

  it('from the step its lane is marked, every step of the tell names the step the strike is first seen on', { timeout: RIDE_LIMIT_MS }, () => {
    const f = flockOf();
    expect(run(f, () => bandOf(f.bed) !== undefined)).toBe(true);
    const marked = f.bed.state.clock.tick;
    expect(run(f, allGone(f))).toBe(true);
    for (const e of f.flock) {
      const tell = rowsOf(f, e, 'tell').filter((r) => r.tick >= marked);
      expect(tell.length).toBeGreaterThan(0);
      expect(tell.map((r) => r.until)).toEqual(tell.map(() => launchOf(f, e)));
    }
  });

  it('a crow held through its launch (Enemy.stunUntil) names its thaw on every step it is held, and strikes on that step', { timeout: RIDE_LIMIT_MS }, () => {
    const f = flockOf();
    expect(run(f, () => bandOf(f.bed) !== undefined)).toBe(true);
    const { state, ctx } = f.bed;
    const launch = bandOf(f.bed)!.own['launch'] as number;
    const held = f.flock[0]!;
    // Held from the step after the lane's marking to the Recovery's time past the launch: a count of steps of the card's own.
    const from = state.clock.tick + 1;
    const thaw = launch + ctx.ticks(num(SWEEP, 'recovery_s'));
    expect(thaw).toBeGreaterThan(launch);
    held.stunUntil = thaw;
    expect(run(f, allGone(f), thaw - from)).toBe(true);
    const tell = rowsOf(f, held, 'tell').filter((r) => r.tick >= from);
    expect(tell.length).toBe(thaw - from);
    expect(tell.map((r) => r.until)).toEqual(tell.map(() => thaw));
    expect(launchOf(f, held)).toBe(thaw);
    // The others, not held, left on the launch.
    for (const e of f.flock.slice(1)) expect(launchOf(f, e)).toBe(launch);
  });

  it('a crow whose hold ends before its launch names the launch on every step it is held', { timeout: RIDE_LIMIT_MS }, () => {
    const f = flockOf();
    expect(run(f, () => bandOf(f.bed) !== undefined)).toBe(true);
    const { state } = f.bed;
    const launch = bandOf(f.bed)!.own['launch'] as number;
    const held = f.flock[0]!;
    const from = state.clock.tick + 1;
    // Held for the half of the steps left to the launch.
    const thaw = from + Math.floor((launch - from) / 2);
    expect(thaw).toBeGreaterThan(from);
    expect(thaw).toBeLessThan(launch);
    held.stunUntil = thaw;
    expect(run(f, allGone(f))).toBe(true);
    const tell = rowsOf(f, held, 'tell').filter((r) => r.tick >= from);
    expect(tell.length).toBe(launch - from);
    expect(tell.map((r) => r.until)).toEqual(tell.map(() => launch));
    expect(launchOf(f, held)).toBe(launch);
  });
});

describe('O3047: no act of a crow names a step already past, and its recovery names the step it leaves on (contract 3, E15; ENEMIES-behaviours.md l.118)', () => {
  it('on every step of a sweep, from its forming to its leaving, the step an act names as its end is not past', { timeout: RIDE_LIMIT_MS }, () => {
    const f = flockOf();
    expect(run(f, allGone(f))).toBe(true);
    for (const e of f.flock) {
      const rows = f.rows.get(e.id)!;
      // The clause is asked of something: the crow was seen in each of its three stages.
      for (const state of ['tell', 'strike', 'recover']) expect(rowsOf(f, e, state).length, state).toBeGreaterThan(0);
      expect(rows.filter((r) => r.until < r.tick)).toEqual([]);
    }
  });

  it('every step of the recovery, the flight out past the far edge and the rest, names the step the crow is gone on', { timeout: RIDE_LIMIT_MS }, () => {
    const f = flockOf();
    expect(run(f, allGone(f))).toBe(true);
    const rest = f.bed.ctx.ticks(num(SWEEP, 'recovery_s'));
    for (const e of f.flock) {
      const recover = rowsOf(f, e, 'recover');
      // The set-up bites: the recovery is longer than the rest alone, so the flight out is in it.
      expect(recover.length).toBeGreaterThan(rest);
      expect(recover.map((r) => r.until)).toEqual(recover.map(() => f.left.get(e.id)!));
    }
  });

  it('a crow held in its flight out (Enemy.stunUntil) leaves that many steps later: held, its end stands off a step a step with its clocks; from its thaw every step names the step it is gone on', { timeout: RIDE_LIMIT_MS }, () => {
    const twin = flockOf();
    expect(run(twin, allGone(twin))).toBe(true);
    const f = flockOf();
    const held = f.flock[0]!;
    const hold = f.bed.ctx.ticks(num(SWEEP, 'recovery_s'));
    let thaw = -1;
    // Held from the step after its recovery is first seen, while it still flies out.
    const lay = (): void => {
      if (thaw >= 0 || held.act?.state !== 'recover') return;
      thaw = f.bed.state.clock.tick + 1 + hold;
      held.stunUntil = thaw;
    };
    expect(run(f, allGone(f), hold, lay)).toBe(true);
    expect(thaw).toBeGreaterThan(0);
    const gone = f.left.get(held.id)!;
    expect(gone).toBe(twin.left.get(twin.flock[0]!.id)! + hold);
    const recover = rowsOf(f, held, 'recover');
    // The step before the hold names the end as it was then, the twin's.
    expect(recover[0]!.until).toBe(twin.left.get(twin.flock[0]!.id));
    // Held (BALANCE-build.md LR80, the body's own clocks stand): each held step moves the end a step on, so
    // that it names the step it is gone on less the held steps still to come; never a step that is past.
    const heldRows = recover.filter((r) => r.tick >= thaw - hold && r.tick < thaw);
    expect(heldRows.length).toBe(hold);
    expect(heldRows.map((r) => r.until)).toEqual(heldRows.map((r) => gone - (thaw - 1 - r.tick)));
    expect(recover.filter((r) => r.until < r.tick)).toEqual([]);
    // From the thaw: the flight out that is left and the rest, each step naming the step the crow is gone on.
    const after = recover.filter((r) => r.tick >= thaw);
    expect(after.length).toBeGreaterThan(f.bed.ctx.ticks(num(SWEEP, 'recovery_s')));
    expect(after.map((r) => r.until)).toEqual(after.map(() => gone));
  });

  it('a crow a wall stops in its crossing rests where it stands: from that step its recovery names the step it is gone on', { timeout: RIDE_LIMIT_MS }, () => {
    // The hand alone on the hands' bed (./handbed.ts), whose `wall` is the share of a way a body may go: the
    // hand's keys `st` and `until` are what the module copies into Enemy.act (src/sim/enemies/index.ts, setAct).
    const bed = makeHandBed([crowSweep], undefined, VIEW_OF_ONE);
    const { state, ctx, data } = bed;
    const crow = bed.put(LAND, BODY, 'event', { x: 0, y: 0 });
    crow.pos = { x: state.view.x - state.view.w / 2 - data.number('spawn_ring_margin_L'), y: state.view.y };
    crow.prev = { ...crow.pos };
    keysOf(crow).fx = 1;
    keysOf(crow).fy = 0;
    bed.rider({ x: state.view.x, y: state.view.y + state.view.h });
    const wait = ctx.ticks(data.number('ev_stampede_warn_s')) + ctx.ticks(num(SWEEP, 'travelTime_s'));
    for (let i = 0; i < wait && keysOf(crow).st !== 'strike'; i++) bed.step();
    expect(keysOf(crow).st).toBe('strike');
    // A wall from the next step on: no share of its way is free.
    bed.wall = () => 0;
    bed.step();
    const stopped = state.clock.tick;
    const rest = ctx.ticks(num(SWEEP, 'recovery_s'));
    expect(keysOf(crow).st).toBe('recover');
    expect(keysOf(crow).until).toBe(stopped + rest);
    const named: number[] = [];
    for (let i = 0; i < rest && bed.escaped.length === 0; i++) {
      bed.step();
      if (bed.escaped.length === 0) named.push(keysOf(crow).until);
    }
    expect(bed.escaped).toEqual([crow.id]);
    expect(state.clock.tick).toBe(stopped + rest);
    expect(named.length).toBe(rest - 1);
    expect(named).toEqual(named.map(() => stopped + rest));
  });
});
