// Playing a replay file headless and checking it (work/PHASE-1-MAP.md, 3.7; kit/05-ARCHITECTURE.md, the sim).
import { REPLAY_FORMAT, ReplayDataSetError, ReplayFormatError, buildData } from '../contract/index';
import type { Checkpoint, InputEvent, Modules, ReplayFile, RunEnd, SimData } from '../contract/index';
import { frame, frameRules } from './accumulator';
import { createSim } from './sim';
import type { Sim } from './sim';

export interface PlayOptions {
  data?: SimData;
  /**
   * Play as a page drawing this many pictures a second would: each picture's length goes through the
   * accumulator, which says how many ticks it runs. Not given: one tick after another.
   */
  pictureRate?: number;
}

/**
 * Refuse, by name, a replay this build must not play: one of another file format (ReplayFormatError) or one
 * made on another data set (ReplayDataSetError). Nothing is played before the refusal.
 */
export function refuseReplay(file: ReplayFile, data: SimData = buildData()): void {
  if (file.format !== REPLAY_FORMAT) throw new ReplayFormatError(file.format);
  if (file.dataHash !== data.hash) throw new ReplayDataSetError(file.dataHash, data.hash);
}

/** The inputs of a file, by the tick of the gate at which each was taken. */
function inputsByTick(file: ReplayFile): Map<number, InputEvent[]> {
  const byTick = new Map<number, InputEvent[]>();
  let last = 0;
  for (const input of file.inputs) {
    if (!Number.isInteger(input.tick) || input.tick < last || input.tick >= file.steps) {
      throw new Error(`This replay holds an input at tick ${input.tick} that is out of order or beyond its ${file.steps} steps. It is not played.`);
    }
    last = input.tick;
    const list = byTick.get(input.tick);
    if (list) list.push(input);
    else byTick.set(input.tick, [input]);
  }
  return byTick;
}

/** Play a replay file from its start to its last step, headless, and give the sim as it then stands. */
export function playReplay(file: ReplayFile, modules: Modules, options: PlayOptions = {}): Sim {
  const data = options.data ?? buildData();
  refuseReplay(file, data);
  const inputs = inputsByTick(file);
  const sim = createSim(file.start, file.seed, file.capRow, modules, { data, buildCommit: file.buildCommit });
  let played = 0;
  const one = (): void => {
    sim.step(inputs.get(played) ?? []);
    played += 1;
  };
  if (options.pictureRate === undefined) {
    while (played < file.steps) one();
    return sim;
  }
  // PICK (work/PHASE-1-MAP.md l.260, S1; game-plan/STORES.md l.173): a picture rate is played as frames of
  // 1 / rate of a second through the accumulator, with no stall pause; a tick's inputs go with its own call.
  if (!(options.pictureRate > 0)) throw new Error(`A picture rate is above 0, got ${options.pictureRate}`);
  const rules = frameRules(data, null);
  const frameS = 1 / options.pictureRate;
  let carry = 0;
  while (played < file.steps) {
    const f = frame(carry, frameS, rules);
    carry = f.carry;
    for (let i = 0; i < f.ticks && played < file.steps; i++) one();
  }
  return sim;
}

/** The first checkpoint at which a played run and its file differ. */
export interface ReplayDifference {
  /** The place in the list of checkpoints, from 0. */
  index: number;
  recorded: Checkpoint | null;
  played: Checkpoint | null;
}

export interface ReplayCheck {
  /** True when every checkpoint is equal, there are as many, and the end is equal. */
  equal: boolean;
  /** How many checkpoints the file holds, and how many of them were equal before the first difference. */
  checkpoints: number;
  matched: number;
  difference: ReplayDifference | null;
  /** The end of the played run, and whether it equals the file's (route, tick, banked gold, run level, kills). */
  end: RunEnd | null;
  endEqual: boolean;
}

function sameCheckpoint(a: Checkpoint, b: Checkpoint): boolean {
  return a.gateTick === b.gateTick && a.tick === b.tick && a.why === b.why && a.hash === b.hash;
}

function sameEnd(a: RunEnd | null, b: RunEnd | null): boolean {
  if (a === null || b === null) return a === b;
  return a.route === b.route && a.tick === b.tick && a.bankedGold === b.bankedGold && a.runLevel === b.runLevel && a.kills === b.kills;
}

/**
 * Play a replay file headless and compare every checkpoint's tick, cause and state hash with the file's, and
 * the end with the file's end. A file of another data set or format is refused by name, not compared.
 */
export function checkReplay(file: ReplayFile, modules: Modules, options: PlayOptions = {}): ReplayCheck {
  const sim = playReplay(file, modules, options);
  const played = sim.state.log.checkpoints;
  const recorded = file.checkpoints;
  let matched = 0;
  while (matched < recorded.length && matched < played.length && sameCheckpoint(recorded[matched]!, played[matched]!)) matched += 1;
  const whole = matched === recorded.length && matched === played.length;
  const difference: ReplayDifference | null = whole
    ? null
    : { index: matched, recorded: recorded[matched] ?? null, played: played[matched] ?? null };
  const end = sim.state.run.end === null ? null : { ...sim.state.run.end };
  const endEqual = sameEnd(end, file.end);
  return { equal: whole && endEqual, checkpoints: recorded.length, matched, difference, end, endEqual };
}
