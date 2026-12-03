// A double of the loop for the riders' tests: a sim that takes the rider's inputs, keeps the record of them and
// plays a made-up world for a made-up count of ticks. It is no rule of the game and holds no number of it: the
// length of its run, what it puts in the counts and how it ends are the test's own.
import { REPLAY_FORMAT, makeFixture } from '../../src/sim/contract/index';
import type { CapRowName, InputBody, InputEvent, ReplayFile, RunStart, SimData, SimEvent, State } from '../../src/sim/contract/index';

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
    }
    this.steps++;
    state.run.gateTick++;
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
