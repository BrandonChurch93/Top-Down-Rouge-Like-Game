// The bed of the director's tests: the loop of the rules (src/sim/loop/) with the two real modules of this
// part and a stub for every other.
import { vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { firstRideStart, stubBoss, stubModules } from '../../../src/sim/contract/index';
import type { BossModule, CapRowName, Enemy, Modules, RunStart, SimEvent, State } from '../../../src/sim/contract/index';
import { createSim } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';
import { director } from '../../../src/sim/director/index';
import { enemies } from '../../../src/sim/enemies/index';

export const ROOT = join(import.meta.dirname, '..', '..', '..');

/** A file of the repository as text. */
export function text(...path: string[]): string {
  return readFileSync(join(ROOT, ...path), 'utf8');
}

/** A seed of a test: any whole number, no number of the game. */
export const SEED = 1;

/**
 * The limit a test of this folder that rides a level names for itself, in ms (the lead's rule of Dec 3, 2026,
 * 2:59 PM MT: "a test that rides a level names its own limit"): a length of the runner's patience, no number
 * of the game. The runner's own default (5,000 ms) was passed on a loaded machine by a ride that takes under
 * 4,000 ms alone; each test that carries this limit says beside it, or in work/reports/enemies_builder.md,
 * what it took alone and inside a whole run. The longer rides of the folder name longer limits of their own.
 * The lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...;
 * none stands on vitest's own 5,000": every test file that imports this bed takes this limit, and a test
 * that names a longer one of its own keeps that.
 */
export const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The limit of a test that rides a whole level or more, in ms: its own, no number of the game (the same rule). */
export const LEVEL_RIDE_LIMIT_MS = 600_000;

export interface BedOptions {
  capRow?: CapRowName;
  seed?: number;
  start?: Partial<RunStart>;
  modules?: Partial<Modules>;
}

/** Called after every step, with the events of that step. */
export type Each = (state: State, events: SimEvent[]) => void;

export interface Bed {
  sim: Sim;
  state: State;
  /** Every event sent so far. */
  events: SimEvent[];
  /** Run world ticks until the wave clock stands at `seconds`, or the run ends, or the wave clock stops. */
  toWave(seconds: number, each?: Each): void;
  /** Run `n` steps. */
  steps(n: number, each?: Each): void;
}

export function makeBed(options: BedOptions = {}): Bed {
  const modules: Modules = { ...stubModules(), enemies, director, ...options.modules };
  const start: RunStart = { ...firstRideStart(), ...options.start };
  const sim = createSim(start, options.seed ?? SEED, options.capRow ?? 'computer', modules);
  const events: SimEvent[] = [];
  const one = (each?: Each): void => {
    const sent = sim.step().events;
    events.push(...sent);
    each?.(sim.state, sent);
  };
  return {
    sim,
    state: sim.state,
    events,
    toWave(seconds, each) {
      const to = sim.ctx.ticks(seconds);
      // The wave clock stands during a fight: a bound on the steps keeps a held clock from running for ever.
      let left = (to - sim.state.clock.wave) * 2 + sim.ctx.ticks(sim.data.level(sim.state.meta.start.level).lengthS);
      while (sim.state.clock.wave < to && sim.state.run.end === null && left-- > 0) one(each);
    },
    steps(n, each) {
      for (let i = 0; i < n; i++) one(each);
    },
  };
}

/** The bodies the enemies module owns that are on the field. */
export function mine(state: State): Enemy[] {
  return state.enemies.filter((e) => e.owner === 'enemies' && !e.gone);
}

/** How far a body lies past the edge of the view; under 0 when some of it is inside. */
export function pastEdge(state: State, e: Enemy): number {
  return Math.max(Math.abs(e.pos.x - state.view.x) - state.view.w / 2 - e.radius, Math.abs(e.pos.y - state.view.y) - state.view.h / 2 - e.radius);
}

/** The middle value of a list of numbers. */
export function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/** A boss double: at a warning the elites withdraw and the clock is held for a fight of ev_min_gap_s; then the boss dies. */
export function bossDouble(): BossModule {
  let until = -1;
  let fight = -1;
  return {
    ...stubBoss,
    warning(state, ctx) {
      if (state.due.bossWarning === null) return;
      fight = state.due.bossWarning;
      state.due.bossWarning = null;
      ctx.emit({ type: 'bossWarning', fight, card: ctx.data.level(state.meta.start.level).fights[fight]!.card });
      ctx.modules.director.withdrawElites(state, ctx);
      state.clock.held = 'fight';
      until = state.clock.tick + ctx.ticks(ctx.data.number('ev_min_gap_s'));
    },
    move(state, ctx) {
      if (state.clock.held !== 'fight' || state.clock.tick < until) return;
      const row = ctx.data.level(state.meta.start.level).fights[fight]!;
      state.fightsDone.push(fight);
      ctx.emit({ type: 'bossKilled', fight, card: row.card, last: row.last });
      if (row.last) state.clock.held = 'cleared';
      else {
        state.clock.held = 'none';
        ctx.modules.director.resume(state, ctx);
      }
    },
  };
}
