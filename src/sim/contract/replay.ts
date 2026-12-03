// The replay file (work/PHASE-1-MAP.md, 3.7; kit/05-ARCHITECTURE.md, the sim).
import type { InputEvent } from './inputs';
import type { CapRowName, Checkpoint, RunEnd, RunStart } from './types';

/** The version of the replay file's shape. Raised when a field changes. */
export const REPLAY_FORMAT = 1;

export interface ReplayFile {
  format: number;
  seed: number;
  /** The hash of the data set the run was made on. A replay made on another data set is refused by name. */
  dataHash: string;
  buildCommit: string;
  /** The start, as wide as RunStart; it holds the modelWay switch of ruling O10. */
  start: RunStart;
  capRow: CapRowName;
  /** Every input with its tick, in the order taken. */
  inputs: InputEvent[];
  /** How many times step() was called. The replay calls it as often. */
  steps: number;
  checkpoints: Checkpoint[];
  /** The end of the run; null for a run recorded before its end. */
  end: RunEnd | null;
}

/** The name of the refusal of a replay made on another data set. */
export class ReplayDataSetError extends Error {
  constructor(readonly replayHash: string, readonly dataHash: string) {
    super(`This replay was made on the data set ${replayHash}; the data set here is ${dataHash}. It is refused and not played.`);
    this.name = 'ReplayDataSetError';
  }
}

/** The name of the refusal of a replay of another file format. */
export class ReplayFormatError extends Error {
  constructor(readonly format: unknown) {
    super(`This replay has the format ${String(format)}; this build reads the format ${REPLAY_FORMAT}.`);
    this.name = 'ReplayFormatError';
  }
}
