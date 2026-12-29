// The count of a whole sitting of the app: run after run, and the screens between them. The app's core holds
// one of these (src/app/core.ts); the riders count one run with SoundCounter (count.ts). Both read the same
// pairing and the same ends, and neither plays a sound: the moves are what the engine is handed (engine.ts,
// hear), when a file exists.
import type { BossFight, RunStart, SimEvent } from '../sim/contract/index';
import { movesOf } from './count';
import type { Moves } from './count';
import { isLoop } from './loops';
import { CUE_IDS } from './pairing';
import { newMemory, signalsOf, signalsOfStart } from './signals';
import type { SoundMemory } from './signals';
import { isTrack } from './tracks';
import { TRIGGER_NAMES, sourceOf } from './triggers';
import type { Signal, TriggerName } from './triggers';

/** A move of the app by its short name: `pause` is the trigger `app.pause`. */
type MoveOf<Name> = Name extends `app.${infer Move}` ? Move : never;
export type AppMove = MoveOf<TriggerName>;

const NO_MOVES: Moves = { end: [], cut: [], fire: [], low: [] };

export class SoundSession {
  constructor(protected readonly suppliedTracks?: ReadonlySet<string>) {}

  private memory: SoundMemory | null = null;
  private readonly tally: Record<string, number> = {};
  private readonly held = new Set<string>();

  protected take(moves: Moves): Moves {
    for (const cue of moves.end) this.held.delete(cue);
    for (const cue of moves.fire) {
      this.tally[cue] = (this.tally[cue] ?? 0) + 1;
      if (isLoop(cue)) this.held.add(cue);
    }
    return moves;
  }

  protected fromSignals(signals: readonly Signal[]): Moves {
    return this.take(movesOf(signals, this.suppliedTracks));
  }

  /** A run begins: the loops of the menus end; the land's bed and music and the starter's loop are asked for. */
  runBegins(start: RunStart, boss?: BossFight | null): Moves {
    this.memory = newMemory(start);
    const signals = signalsOfStart(this.memory, start);
    // Resume normally replays the warning and sends a new lock. Only a ring
    // still locked after that restore needs its missing sound history.
    if (!boss?.ring?.locked) return this.fromSignals(signals);
    this.memory.cards[boss.fight] = boss.card;
    const lord = boss.role === 'lord';
    if (lord) this.memory.lords[boss.fight] = true;
    const startMoves = movesOf(signals, this.suppliedTracks);
    startMoves.fire = startMoves.fire.filter(cue => isLoop(cue) && !isTrack(cue));
    this.take(startMoves);
    // The lord's music ended on the lethal blow, before the ring breaks.
    if (boss.stage === 'dying' || boss.stage === 'dead') return startMoves;
    // Use the real lord key for late local track selection. The ordinary
    // track is a wildcard; its named entries would replay entrance effects.
    const ring = this.fromSignals([lord
      ? { trigger: 'ringLocked.lord', key: boss.card }
      : { trigger: 'ringLocked', key: '' }]);
    return { ...startMoves, end: [...startMoves.end, ...ring.end], fire: [...startMoves.fire, ...ring.fire] };
  }

  /** One event of the rules. Before the first run there is none. */
  event(event: SimEvent): Moves {
    if (this.memory === null) return NO_MOVES;
    const signals = signalsOf(event, this.memory);
    // A Runner escape resumes the wave without bossKilled. The following
    // ringFell stops the fight loop but is also sent on actual kills.
    if (event.type === 'bossEscaped') signals.push({ trigger: 'levelGoesOn.land', key: this.memory.land });
    return this.fromSignals(signals);
  }

  /** A move of the app the rules do not report: a press, a screen that stands. */
  app(move: AppMove, key = ''): Moves {
    return this.signal({ trigger: `app.${move}`, key });
  }

  /** Any other signal the rules do not send (the scene's). */
  signal(signal: Signal): Moves {
    return this.fromSignals([signal]);
  }

  /**
   * The scene's signals of one tick, as the level's scene hands them out (`takeSignals()` of
   * src/contracts/level-scene.ts: a trigger and a key in plain words), taken one by one in the order they arose:
   * a prop that comes into view and leaves it in one tick starts its loop and ends it. A word that is no trigger
   * of the scene is the caller's error and is thrown, not passed over in silence.
   */
  scene(signals: readonly { trigger: string; key: string }[]): Moves {
    const end: string[] = [];
    const cut: string[] = [];
    const fire: string[] = [];
    const low: string[] = [];
    for (const { trigger, key } of signals) {
      const name = TRIGGER_NAMES.find((of) => of === trigger);
      if (name === undefined || sourceOf(name) !== 'scene') throw new Error(`The scene sent "${trigger}", which is no trigger of the scene in src/sound/triggers.ts`);
      const moves = this.signal({ trigger: name, key });
      end.push(...moves.end);
      cut.push(...moves.cut);
      fire.push(...moves.fire);
      low.push(...moves.low);
    }
    return { end, cut, fire, low };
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
