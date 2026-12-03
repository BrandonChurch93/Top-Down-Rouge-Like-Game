// The count of the sound cues a run fires (M10 of work/PHASE-2-MAP.md; kit/08: "every sound event fires in
// code and is counted, silent until a file exists"). It imports nothing of the app or the browser: the riders
// count a run headless under Node with it, and the app counts with the same table.
import type { RunStart, SimEvent } from '../sim/contract/index';
import { CUES_OF_TODAY, CUE_IDS, cuesOf } from './pairing';
import { newMemory, signalsOf, signalsOfStart } from './signals';
import type { SoundMemory } from './signals';
import type { Signal } from './triggers';

/** The cues a list of signals fires: a cue two signals of one moment both name fires once. */
export function cuesOfSignals(signals: readonly Signal[]): string[] {
  const found: string[] = [];
  for (const signal of signals) for (const cue of cuesOf(signal)) if (!found.includes(cue)) found.push(cue);
  return found;
}

/** Counts the cues of one run, event by event. */
export class SoundCounter {
  private readonly memory: SoundMemory;
  private readonly tally: Record<string, number> = {};

  constructor(private readonly start: RunStart) {
    this.memory = newMemory(start);
  }

  private count(cues: string[]): string[] {
    for (const cue of cues) this.tally[cue] = (this.tally[cue] ?? 0) + 1;
    return cues;
  }

  /** The run begins: the land's bed and music, the starter's loop. The cues fired. */
  begin(): string[] {
    return this.count(cuesOfSignals(signalsOfStart(this.memory, this.start)));
  }

  /** One event of the rules: the cues it fires (none, one or many), counted. */
  event(event: SimEvent): string[] {
    return this.count(cuesOfSignals(signalsOf(event, this.memory)));
  }

  /** A signal the rules do not send (the app's, the scene's, CONTRACT 3's when it is cut): the cues fired, counted. */
  signal(signal: Signal): string[] {
    return this.count(cuesOf(signal));
  }

  /** How often each cue fired, by cue id; a cue that never fired is absent. */
  counts(): Record<string, number> {
    return { ...this.tally };
  }
}

/**
 * The riders' one function: a run's events in, the count by cue out. The run's beginning is counted with
 * them (the land's bed, its music, the starter's loop), as the start alone tells it.
 */
export function cueCounts(events: readonly SimEvent[], start: RunStart): Record<string, number> {
  const counter = new SoundCounter(start);
  counter.begin();
  for (const event of events) counter.event(event);
  return counter.counts();
}

/** A count read against the lists (M10): what fired, what the rides did not reach, what fired that the list lacks. */
export interface Reach {
  /** The cues that fired, in the data's order. */
  fired: string[];
  /** The cues the rules of today can fire that did not: named, they fail nothing. */
  notReached: string[];
  /** A cue counted that is no cue of the sound list, or that no event of today may fire: there must be none. */
  outside: string[];
}

export function reachOf(counts: Readonly<Record<string, number>>): Reach {
  const fired = new Set(Object.keys(counts).filter((cue) => (counts[cue] ?? 0) > 0));
  const today = new Set(CUES_OF_TODAY);
  return {
    fired: CUE_IDS.filter((cue) => fired.has(cue)),
    notReached: CUES_OF_TODAY.filter((cue) => !fired.has(cue)),
    outside: [...fired].filter((cue) => !today.has(cue)),
  };
}
