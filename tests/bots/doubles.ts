// A double of the loop for the riders' tests: a sim that takes the rider's inputs, keeps the record of them and
// plays a made-up world for a made-up count of ticks. It is no rule of the game and holds no number of it: the
// length of its run, what it puts in the counts and how it ends are the test's own.
import { REPLAY_FORMAT, makeFixture } from '../../src/sim/contract/index';
import type { CapRowName, InputBody, InputEvent, ReplayFile, RunStart, SimData, SimEvent, State, ViewSize } from '../../src/sim/contract/index';
import * as hudTop from '../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../src/ui/window-rule';
import type { BarKind } from '../../bots/bar-view';
import type { HudStrip } from '../../bots/command';
import type { WindowRule } from '../../bots/levels-ride';

/** A share as a percent: a unit, no number of the game. */
const PERCENT = 100;
/** The first Text size, as bots/run.mjs and bots/levels.mjs take it. */
export const TEXT_PCT = textScales()[0]! * PERCENT;

/** The app's whole view of a window of config/showcase.json under a kind of bar: its one call (src/ui/hud-top.ts, windowView). */
export function appView(name: string, size: { width: number; height: number }, data: SimData, kind?: BarKind): ViewSize {
  const win = referenceWindow(name, size);
  return hudTop.windowView(win, layoutWindow(win), data, TEXT_PCT, kind);
}

/**
 * The app's window rule as bots/run.mjs and bots/levels.mjs hand it in, of the app's own functions: the strip's
 * share, the window's whole view, the family and the rule of the bar's view. It is the one rule the riders'
 * tests hand to a command or a ride (the lead's order of Dec 5, 2026, 1:24 AM MT: `viewOf` and `bar` are owed,
 * and a ride without them throws); it serves as the command's strip and as the levels' window rule.
 */
export function appRule(from = 'the test'): WindowRule & HudStrip {
  return {
    shareOf: (name, size) => hudTop.hudTopShareOf(referenceWindow(name, size), TEXT_PCT),
    viewOf: (name, size, data, kind) => appView(name, size, data, kind),
    familyOf: (name, size) => layoutWindow(referenceWindow(name, size)).family,
    bar: hudTop,
    from,
  };
}

export interface DoubleScript {
  /** The world ticks the made-up run lasts. */
  ticks: number;
  /** How it ends. */
  route: 'clear' | 'death';
  /** Called once at the start, to lay what the test wants in the state. */
  lay?(state: State): void;
  /** Called each world tick before the clock moves. May send events. */
  each?(state: State, send: (event: SimEvent) => void): void;
}

export class DoubleSim {
  readonly state: State;
  readonly inputs: InputEvent[] = [];
  steps = 0;

  constructor(start: RunStart, seed: number, capRow: CapRowName, private readonly script: DoubleScript, data?: SimData) {
    this.state = makeFixture({ start, seed, capRow, data }).state;
    script.lay?.(this.state);
  }

  step(inputs: readonly InputBody[] = []): { worldTick: boolean; events: SimEvent[] } {
    const { state, script } = this;
    const events: SimEvent[] = [];
    for (const body of inputs) {
      const input = { ...body, tick: state.run.gateTick } as InputEvent;
      this.inputs.push(input);
      if (input.type === 'steer') state.rider.steer = { x: input.x, y: input.y };
      // Pause as the loop holds it (src/sim/loop/sim.ts, the inputs `pause` and `resume`): no world tick under it.
      if (input.type === 'pause' && state.run.pause === null) state.run.pause = { stage: 'menu' };
      if (input.type === 'resume' && state.run.pause !== null) state.run.pause = null;
    }
    this.steps++;
    state.run.gateTick++;
    if (state.run.pause !== null) return { worldTick: false, events };
    script.each?.(state, (e) => events.push(e));
    state.clock.tick++;
    state.clock.wave++;
    if (state.clock.tick >= script.ticks) {
      state.gold.banked = state.gold.banked || 0;
      state.run.phase = script.route === 'clear' ? 'victory' : 'defeat';
      state.run.end = { route: script.route, tick: state.clock.tick, bankedGold: state.gold.banked, runLevel: state.xp.level, kills: state.stats.kills };
      events.push({ type: 'runEnded', tick: state.clock.tick, route: script.route, bankedGold: state.gold.banked });
    }
    return { worldTick: true, events };
  }

  replay(): ReplayFile {
    const { meta, run, log } = this.state;
    return {
      format: REPLAY_FORMAT, seed: meta.seed, dataHash: meta.dataHash, buildCommit: meta.buildCommit, start: structuredClone(meta.start),
      capRow: meta.capRow.name, inputs: structuredClone(this.inputs), steps: this.steps, checkpoints: structuredClone(log.checkpoints),
      end: run.end === null ? null : { ...run.end },
    };
  }
}
