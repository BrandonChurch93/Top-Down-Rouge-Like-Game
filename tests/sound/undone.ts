// An end of a loop that is undone on its own tick, found on a ride.
//
// The sound takes the events of the rules one by one, in the order the rules say them (src/sound/session.ts,
// src/sound/count.ts). A loop that is not sounding and is told to end loses nothing; if a later event of the
// same tick then starts it, it sounds on from the very tick its row meant it to fall silent, and nobody hears
// a cut. That is how the Mosquito Queen's wing buzz was never cut (the map's row of the lead's mail of Dec 6,
// 2026, 12:49 PM MT): it started at the tell of the Swoop and ended at the lock of that tell, and a lane's lock
// is said on the first tick of its tell, before the tell (src/sim/boss/skylord.ts, laneLocks).
//
// HIS RULING (the lead's mail of Dec 6, 2026, 1:04 PM MT): "The standing test over every ride (no end of a
// loop finds nothing and is followed by its start on that tick): YES."
//
// A moment that both ends and starts a loop is another thing and no fault: it leaves the loop sounding by the
// sound's own rule (src/sound/count.ts, movesOf), and its end is not among the moves at all. An end that finds
// its loop sounding and is followed by its start is no fault of this kind either: the loop was cut and came back.
import { SoundCounter, isLoop } from '../../src/sound/index';
import type { Moves } from '../../src/sound/index';
import type { RunStart, SimEvent } from '../../src/sim/index';

/** A loop whose end found nothing and whose start came after it on that tick. */
export interface Undone {
  cue: string;
  /** The tick of the first such moment of the ride. */
  tick: number;
  /** How many such moments the ride held. */
  times: number;
}

/** Hears the moves of one ride, moment by moment, as the sound's own count does, and keeps the ends undone. */
export class UndoneWatch {
  private readonly held = new Set<string>();
  /** The loops an end of this tick found not sounding. */
  private readonly missed = new Set<string>();
  private at: number | null = null;
  private readonly found = new Map<string, Undone>();

  private apply(tick: number | null, moves: Moves): void {
    for (const cue of moves.end) if (!this.held.delete(cue)) this.missed.add(cue);
    for (const cue of moves.fire) {
      if (!isLoop(cue)) continue;
      if (tick !== null && this.missed.delete(cue)) {
        const had = this.found.get(cue);
        if (had) had.times += 1;
        else this.found.set(cue, { cue, tick, times: 1 });
      }
      this.held.add(cue);
    }
  }

  /** The moves of the run's start: a moment of its own, before every tick. */
  begin(moves: Moves): void {
    this.apply(null, moves);
    this.missed.clear();
  }

  /** The moves of one event of the rules, with the tick it carries. */
  take(tick: number, moves: Moves): void {
    if (tick !== this.at) {
      this.at = tick;
      this.missed.clear();
    }
    this.apply(tick, moves);
  }

  /** The loops whose end was undone, in the order they were first found. */
  faults(): Undone[] {
    return [...this.found.values()];
  }
}

/** The ends undone on one ride's events, heard from the run's start on. */
export function undoneOf(events: readonly SimEvent[], start: RunStart): Undone[] {
  const counter = new SoundCounter(start);
  const watch = new UndoneWatch();
  watch.begin(counter.beginMoves());
  for (const event of events) watch.take(event.tick, counter.eventMoves(event));
  return watch.faults();
}

/** One line a fault, for a test's message. */
export const undoneLine = (where: string, fault: Undone): string =>
  `${where}: an end of the loop ${fault.cue} found it not sounding and its start came after it on the same tick, ${fault.times} times, first on tick ${fault.tick}`;
