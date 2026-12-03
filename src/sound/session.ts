// The count of a whole sitting of the app: run after run, and the screens between them. The app's core holds
// one of these (src/app/core.ts); the riders count one run with SoundCounter (count.ts). Both read the same
// pairing and the same ends, and neither plays a sound: the moves are what the engine is handed (engine.ts,
// hear), when a file exists.
import type { RunStart, SimEvent } from '../sim/contract/index';
import { movesOf } from './count';
import type { Moves } from './count';
import { isLoop } from './loops';
import { CUE_IDS } from './pairing';
import { newMemory, signalsOf, signalsOfStart } from './signals';
import type { SoundMemory } from './signals';
import type { Signal, TriggerName } from './triggers';

/** A move of the app by its short name: `pause` is the trigger `app.pause`. */
type MoveOf<Name> = Name extends `app.${infer Move}` ? Move : never;
export type AppMove = MoveOf<TriggerName>;

const NO_MOVES: Moves = { end: [], fire: [] };

export class SoundSession {
  private memory: SoundMemory | null = null;
  private readonly tally: Record<string, number> = {};
  private readonly held = new Set<string>();

  private take(moves: Moves): Moves {
    for (const cue of moves.end) this.held.delete(cue);
    for (const cue of moves.fire) {
      this.tally[cue] = (this.tally[cue] ?? 0) + 1;
      if (isLoop(cue)) this.held.add(cue);
    }
    return moves;
  }

  /** A run begins: the loops of the menus end; the land's bed and music and the starter's loop are asked for. */
  runBegins(start: RunStart): Moves {
    this.memory = newMemory(start);
    return this.take(movesOf(signalsOfStart(this.memory, start)));
  }

  /** One event of the rules. Before the first run there is none. */
  event(event: SimEvent): Moves {
    return this.memory === null ? NO_MOVES : this.take(movesOf(signalsOf(event, this.memory)));
  }

  /** A move of the app the rules do not report: a press, a screen that stands. */
  app(move: AppMove, key = ''): Moves {
    return this.signal({ trigger: `app.${move}`, key });
  }

  /** Any other signal the rules do not send (the scene's, CONTRACT 3's when it is cut). */
  signal(signal: Signal): Moves {
    return this.take(movesOf([signal]));
  }

  /** The loops that sound now, in the data's order. */
  loops(): string[] {
    return CUE_IDS.filter((cue) => this.held.has(cue));
  }

  /** How often each cue fired since the app started, by cue id; a cue that never fired is absent. */
  counts(): Record<string, number> {
    return { ...this.tally };
  }
}
