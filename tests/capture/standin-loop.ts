// A STAND-IN of the loop of the rules (src/sim/loop/, agent A's), for the tools and tests of capture until
// that loop is on main. It holds the same calls the tools use (createSim, step, hash, replay, frame,
// frameRules, refuseReplay) and a small part of the loop's work: the clocks, steering, Pause, the periodic
// checkpoint, the fights by the boss module and the end. It is no source of the rules and nothing ships it.
// tools/lib/replay-run.mjs loads it only while src/sim/loop/index.ts does not exist, and says so.
import {
  MODULE_NAMES, REPLAY_FORMAT, ReplayDataSetError, ReplayFormatError, SimCtx, buildData, gateClosed, hashState, makeState,
  maxStepsPerFrame,
} from '../../src/sim/contract/index';
import type {
  CapRow, CapRowName, Checkpoint, CheckpointWhy, InputBody, InputEvent, Modules, ReplayFile, RunStart, SimData, SimEvent, State,
} from '../../src/sim/contract/index';

/** Seconds in a minute: a unit of time, not a number of the game. */
const S_PER_MIN = 60;

export interface StandInSim {
  readonly state: State;
  readonly ctx: SimCtx;
  step(inputs?: readonly InputBody[]): { worldTick: boolean; events: SimEvent[]; checkpoints: Checkpoint[] };
  hash(): string;
  replay(): ReplayFile;
}

export function createSim(
  start: RunStart, seed: number, capRow: CapRow | CapRowName, modules: Modules, options: { data?: SimData; buildCommit?: string } = {},
): StandInSim {
  const data = options.data ?? buildData();
  const row = typeof capRow === 'string' ? data.capRow(capRow) : capRow;
  const state = makeState(start, seed, row, { data, buildCommit: options.buildCommit ?? '' });
  const ctx = new SimCtx(state, data, modules);
  for (const name of MODULE_NAMES) modules[name].init(state, ctx);
  const level = data.level(start.level);
  const fights = level.fights.map((f) => ctx.ticks(f.atS));
  const minute = ctx.ticks(S_PER_MIN);
  const every = ctx.ticks(data.number('run_checkpoint_s'));
  const inputs: InputEvent[] = [];
  let steps = 0;
  let endMarked = false;

  function checkpoints(): Checkpoint[] {
    if (ctx.asks.length === 0) return [];
    let asks: CheckpointWhy[] = [...new Set(ctx.asks)];
    ctx.asks = [];
    if (asks.length > 1) asks = asks.filter((why) => why !== 'livePlay');
    state.clock.sinceCheckpoint = 0;
    const hash = hashState(state);
    return asks.map((why) => {
      const made: Checkpoint = { gateTick: state.run.gateTick, tick: state.clock.tick, why, hash };
      state.log.checkpoints.push(made);
      return { ...made };
    });
  }

  ctx.checkpoint('rideStart');
  ctx.syncStreams();
  checkpoints();

  return {
    state,
    ctx,
    step(given = []) {
      const run = state.run;
      for (const body of given) {
        const input = { ...body, tick: run.gateTick } as InputEvent;
        inputs.push(input);
        if (run.end !== null) continue;
        if (input.type === 'steer') modules.rider.steer(state, ctx, input);
        else if (input.type === 'pause' && run.pause === null) {
          run.pause = { stage: 'menu' };
          ctx.checkpoint('pause');
        } else if (input.type === 'resume') run.pause = null;
      }
      steps += 1;
      const worldTick = !gateClosed(state);
      if (worldTick) {
        const clock = state.clock;
        clock.tick += 1;
        if (run.phase === 'settling') modules.field.settle(state, ctx);
        else {
          clock.sinceCheckpoint += 1;
          if (clock.held === 'none') {
            clock.wave += 1;
            clock.minute = Math.floor(clock.wave / minute);
            const fight = fights.indexOf(clock.wave);
            if (fight >= 0) {
              state.due.bossWarning = fight;
              modules.boss.warning(state, ctx);
            }
          }
          if (clock.held === 'cleared' && run.phase === 'live') modules.field.beginClear(state, ctx);
          if (clock.sinceCheckpoint >= every) ctx.checkpoint('livePlay');
        }
      }
      run.gateTick += 1;
      if (run.end !== null && !endMarked) {
        endMarked = true;
        ctx.checkpoint('end');
      }
      ctx.syncStreams();
      return { worldTick, checkpoints: checkpoints(), events: ctx.takeEvents() };
    },
    hash() {
      ctx.syncStreams();
      return hashState(state);
    },
    replay() {
      return {
        format: REPLAY_FORMAT, seed: state.meta.seed, dataHash: state.meta.dataHash, buildCommit: state.meta.buildCommit,
        start: structuredClone(state.meta.start), capRow: state.meta.capRow.name, inputs: structuredClone(inputs), steps,
        checkpoints: structuredClone(state.log.checkpoints), end: state.run.end === null ? null : { ...state.run.end },
      };
    },
  };
}

export function refuseReplay(file: ReplayFile, data: SimData = buildData()): void {
  if (file.format !== REPLAY_FORMAT) throw new ReplayFormatError(file.format);
  if (file.dataHash !== data.hash) throw new ReplayDataSetError(file.dataHash, data.hash);
}

export interface FrameRules { hz: number; maxFrameS: number; maxSteps: number; pauseOnStall: boolean; stallS: number | null }

export function frameRules(data: SimData, stallS: number | null): FrameRules {
  return { hz: data.stepHz, maxFrameS: data.number('sim_max_frame_dt_s'), maxSteps: maxStepsPerFrame(), pauseOnStall: data.on('pause_on_focus_loss'), stallS };
}

/** The accumulator of game-plan/BALANCE-feel.md, section 7: how many ticks a picture of `frameS` seconds runs. */
export function frame(carry: number, frameS: number, rules: FrameRules): { ticks: number; carry: number; clamped: boolean; stalled: boolean } {
  if (rules.pauseOnStall && rules.stallS !== null && frameS > rules.stallS) return { ticks: 0, carry: 0, clamped: true, stalled: true };
  const clamped = frameS > rules.maxFrameS;
  const total = carry + (clamped ? rules.maxFrameS : frameS) * rules.hz;
  const ticks = Math.min(Math.floor(total), rules.maxSteps);
  const rest = total - ticks;
  return { ticks, carry: rest - Math.floor(rest), clamped, stalled: false };
}
