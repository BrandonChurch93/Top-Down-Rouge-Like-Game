// The count of the sound cues a run fires (M10 of work/PHASE-2-MAP.md; kit/08: "every sound event fires in
// code and is counted, silent until a file exists"). It imports nothing of the app or the browser: the riders
// count a run headless under Node with it, and the app counts with the same table.
import type { RunStart, SimEvent } from '../sim/contract/index';
import { hushOf } from './beats';
import { cutsOf, isCut } from './cuts';
import { dropsOf } from './drop';
import type { Drop } from './drop';
import { endsOf } from './ends';
import { isLoop } from './loops';
import { lowOf } from './low';
import { CUES_OF_TODAY, CUE_IDS, cuesOf } from './pairing';
import { newMemory, signalsOf, signalsOfStart } from './signals';
import type { SoundMemory } from './signals';
import { TRACKS_SUPPLIED, oneTrack } from './tracks';
import type { Signal } from './triggers';

/**
 * The cues a list of signals fires: a cue two signals of one moment both name fires once, and of a track of a
 * place's own and the track that stands in for it one fires (src/sound/tracks.ts; `supplied` names the tracks of
 * their own that have a file).
 */
export function cuesOfSignals(signals: readonly Signal[], supplied: ReadonlySet<string> = TRACKS_SUPPLIED): string[] {
  const found: string[] = [];
  for (const signal of signals) for (const cue of cuesOf(signal)) if (!found.includes(cue)) found.push(cue);
  return oneTrack(found, supplied);
}

/** What one moment does to the sound: the loops it ends and the cues played once it cuts short, then the cues it fires. */
export interface Moves {
  /** The loops that end, each once. */
  end: string[];
  /** The cues played once that are cut short (src/sound/cuts.ts), each once: one voice of each stops. */
  cut: string[];
  /** The cues that fire, each once: a loop among them is asked for, and held if it sounds already. */
  fire: string[];
  /** Those of `fire` that play at the rate of an elite form's move (src/sound/elite.ts), each once. */
  low: string[];
  /**
   * The drops of the music that begin (game-plan/SOUND.md l.187, l.188; src/sound/drop.ts), each once. Absent
   * where none begins: a moment that says none has the four lists above and no other.
   */
  drop?: Drop[];
  /** The drops of the music that end, each once. Absent where none ends. */
  lift?: Drop[];
  /**
   * The cues whose beats still to come are let go (game-plan/SOUND.md l.1636; src/sound/beats.ts), each once.
   * Absent where none is.
   */
  hush?: string[];
}

/** A list with nothing in it: a count, not a number of the game. */
const NO_MOVE = 0;

/**
 * The moves of the signals of one moment.
 * PICK (game-plan/SOUND.md l.282, W008, "All the time the flail is carried", and l.1618, A063, one bed for the
 * Title and Main; the plan says not what a moment does that both ends and starts a loop): the loop is left
 * sounding. The evolved weapon keeps the loop of its base, the bed of two screens runs on from one to the other.
 */
export function movesOf(signals: readonly Signal[], supplied: ReadonlySet<string> = TRACKS_SUPPLIED): Moves {
  const fire = cuesOfSignals(signals, supplied);
  const end: string[] = [];
  for (const signal of signals) for (const cue of endsOf(signal)) if (!fire.includes(cue) && !end.includes(cue)) end.push(cue);
  // A cue played once is not held as a loop is: a moment that cuts it and fires it stops the voice that sounds
  // and starts a new one (the cut is taken first: SoundEngine.hear).
  const cut: string[] = [];
  for (const signal of signals) for (const cue of cutsOf(signal)) if (!cut.includes(cue)) cut.push(cue);
  const low = lowOf(signals).filter((cue) => fire.includes(cue));
  const moves: Moves = { end, cut, fire, low };
  // Each is a list with something in it or is absent: the app's door hands on a moment by its lists (src/app/
  // sound-door.ts, HeardSession), and a moment that only moves the music's level is handed on so.
  const { drop, lift } = dropsOf(signals);
  if (drop.length > NO_MOVE) moves.drop = drop;
  if (lift.length > NO_MOVE) moves.lift = lift;
  const hush = hushOf(signals);
  if (hush.length > NO_MOVE) moves.hush = hush;
  return moves;
}

/** Counts the cues of one run, event by event, and knows which loops sound. */
export class SoundCounter {
  private readonly memory: SoundMemory;
  private readonly tally: Record<string, number> = {};
  private readonly held = new Set<string>();
  private readonly endings: Record<string, number> = {};
  /** For each cue a moment can cut short: how many of its firings no cut has answered yet. */
  private readonly open: Record<string, number> = {};
  private readonly shorts: Record<string, number> = {};
  private readonly lows: Record<string, number> = {};

  /** `supplied`: the tracks of their own that have a file (src/sound/tracks.ts); none today. */
  constructor(private readonly start: RunStart, private readonly supplied: ReadonlySet<string> = TRACKS_SUPPLIED) {
    this.memory = newMemory(start);
  }

  private take(moves: Moves): Moves {
    for (const cue of moves.end) {
      // An end of a loop that does not sound is no end: nothing is counted.
      if (this.held.delete(cue)) this.endings[cue] = (this.endings[cue] ?? 0) + 1;
    }
    for (const cue of moves.cut) {
      // A cut of a cue that has not fired, or whose every firing is cut already, is no cut: nothing is counted.
      // The count reads no clock: a firing whose length ran out uncut stays open, and a later cut is counted
      // against it (the engine, which knows the voice is over, stops nothing then).
      const left = this.open[cue] ?? 0;
      if (left > 0) {
        this.open[cue] = left - 1;
        this.shorts[cue] = (this.shorts[cue] ?? 0) + 1;
      }
    }
    for (const cue of moves.fire) {
      this.tally[cue] = (this.tally[cue] ?? 0) + 1;
      if (isLoop(cue)) this.held.add(cue);
      if (isCut(cue)) this.open[cue] = (this.open[cue] ?? 0) + 1;
    }
    for (const cue of moves.low) this.lows[cue] = (this.lows[cue] ?? 0) + 1;
    return moves;
  }

  /** The run begins: the land's bed and music, the starter's loop. The cues fired. */
  begin(): string[] {
    return this.beginMoves().fire;
  }

  /** One event of the rules: the cues it fires (none, one or many), counted. */
  event(event: SimEvent): string[] {
    return this.eventMoves(event).fire;
  }

  /** A signal the rules do not send (the app's, the scene's): the cues fired, counted. */
  signal(signal: Signal): string[] {
    return this.signalMoves(signal).fire;
  }

  /** As begin(), with the loops it ends: what the engine is handed (SoundEngine.hear). */
  beginMoves(): Moves {
    return this.take(movesOf(signalsOfStart(this.memory, this.start), this.supplied));
  }

  /** As event(), with the loops it ends. */
  eventMoves(event: SimEvent): Moves {
    return this.take(movesOf(signalsOf(event, this.memory), this.supplied));
  }

  /** As signal(), with the loops it ends. */
  signalMoves(signal: Signal): Moves {
    return this.take(movesOf([signal], this.supplied));
  }

  /** The loops that sound now, in the data's order: started, and not ended since. */
  loops(): string[] {
    return CUE_IDS.filter((cue) => this.held.has(cue));
  }

  /** How often each loop ended, by cue id; an end of a loop that did not sound is not counted. */
  ended(): Record<string, number> {
    return { ...this.endings };
  }

  /** How often each cue played once was cut short, by cue id; a cut that met no firing is not counted. */
  cutShort(): Record<string, number> {
    return { ...this.shorts };
  }

  /** How often each cue fired, by cue id; a cue that never fired is absent. */
  counts(): Record<string, number> {
    return { ...this.tally };
  }

  /** How often each cue fired at the rate of an elite form's move, by cue id: a part of counts(), not beside it. */
  lowered(): Record<string, number> {
    return { ...this.lows };
  }
}

/**
 * The riders' one function: a run's events in, the count by cue out. The run's beginning is counted with
 * them (the land's bed, its music, the starter's loop), as the start alone tells it.
 */
export function cueCounts(events: readonly SimEvent[], start: RunStart, supplied: ReadonlySet<string> = TRACKS_SUPPLIED): Record<string, number> {
  const counter = new SoundCounter(start, supplied);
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
