// THE APP MAKES THE SOUND ENGINE (work/OWED.md O73: "the app does not make the engine (no tap, no cover,
// `audio_mute_background` not read)").
//
// Two things, both the page's to wire (src/app/game.ts) and neither naming the browser:
//   HeardSession  the core's count of a sitting (src/sound/session.ts) that hands every answer on, so what the
//                 core counts is what the engine is told;
//   SoundDoor     the engine (src/sound/engine.ts) made over the page's audio context: started by the first
//                 press, silent while the page is hidden with Mute in background on, its three volumes the
//                 store's.
// Silent unless the caller supplies local cue files (src/sound/engine.ts, `hold`). No number
// of the game stands here: the volumes and the flag are the data's settings, read by their names.
import type { Moves } from '../sound/count';
import { cuesOf, OWN_TRACKS } from '../sound/pairing';
import { COVER, SoundEngine, planLevels } from '../sound/engine';
import type { ContextLike, SoundLevels } from '../sound/engine';
import { SoundSession } from '../sound/session';
import type { Signal } from '../sound/triggers';
import { flagWords, isChoice } from '../ui/settings-rows';
import { LocalTracks, suppliedCues, type SuppliedCues } from './supplied-cues';

const alternatives = Object.entries(OWN_TRACKS);

/** The settings of the three volumes, by the engine's names of them (game-plan/GAME-PLAN-settings.md, the Sound group; src/sound/engine.ts, planLevels). */
export const LEVEL_SETTINGS = { masterPct: 'audio_master_pct', sfxPct: 'audio_sfx_pct', musicPct: 'audio_music_pct' } as const;
/** The flag of the Sound group: "Silences all game audio when the tab or app moves to the background." (game-plan/SOUND.md l.203). */
export const MUTE_BACKGROUND = 'audio_mute_background';

/**
 * The count of a sitting that is heard: every door of the count that answers with moves hands them on, once,
 * in the order they were asked. `app` and `scene` go through `signal` (src/sound/session.ts), so they are
 * handed on there; an answer that moves no cue is not handed on.
 */
export class HeardSession extends SoundSession {
  constructor(private readonly heard: (moves: Moves) => void, suppliedTracks?: ReadonlySet<string>) {
    super(suppliedTracks);
  }

  protected override take(moves: Moves): Moves {
    super.take(moves);
    if (Object.values(moves).some((cues: readonly string[]) => cues.length > 0)) this.heard(moves);
    return moves;
  }

  protected override fromSignals(signals: readonly Signal[]): Moves {
    const moves = super.fromSignals(signals);
    const tracks = this.suppliedTracks;
    if (!(tracks instanceof LocalTracks)) return moves;
    // The fallback alone cannot tell an ordinary lord from the Archon.
    // Remember the original request, but never replay the ring's effects.
    const pending = tracks.pending;
    if (pending && (moves.end.includes(pending.fallback) || moves.end.includes(pending.id))) tracks.pending = undefined;
    for (const [id, fallback] of alternatives) {
      // A file present at ring lock can still fail its first decode.
      const exact = moves.fire.includes(id);
      if (!exact && !moves.fire.includes(fallback)) continue;
      tracks.pending = exact || signals.some(signal => cuesOf(signal).includes(id)) ? {
        id, fallback,
        switchTo: track => this.take({ end: [track === id ? fallback : id], fire: [track], cut: [], low: [] }),
      } : undefined;
    }
    return moves;
  }
}

/** What the door is made over: the page's way to an audio context (null where the browser has none), and the store's settings. */
export interface SoundDoorOptions {
  makeContext: (() => ContextLike) | null;
  setting(name: string): string | number;
  suppliedCues?: SuppliedCues;
}

export interface SoundDoor {
  readonly localCues?: Pick<ReturnType<typeof suppliedCues>, 'addFiles' | 'tracks'>;
  /** The engine; null where the browser has no audio context. */
  readonly engine: SoundEngine | null;
  /** A press or a touch: the first starts the sound, every one wakes it (game-plan/SOUND.md l.216, "No sound before the first tap"). */
  tap(): void;
  /**
   * THE PAGE SAYS ITS FIRST PICTURE STANDS (row O3078; the lead's row of Dec 11, 2026, 4:17 AM MT: "the press is
   * drawn at once, before the heavy work of the page"). The audio context is made now, outside every press, and
   * the first press makes none: it wakes the one made here. MEASURED on the built page that day (software
   * drawing): of the 308 ms the first press of RIDE held the page before its own picture, 195 ms were the making
   * of the context. NO SOUND BEFORE THE FIRST TAP stands (game-plan/SOUND.md l.216): the engine is not started
   * by this, no volume is made and no voice is given; a context a browser lets run before a touch plays nothing.
   * A browser that refuses a context here throws nothing at the page and is asked again at the first press, as
   * before. Said again, and after the first press, it does nothing.
   * PICK (the plan names no moment for the making; l.216 STATES only that the engine starts suspended until a
   * touch): the page's first picture. To undo: the page's one call.
   */
  ahead(): void;
  /** The page went out of sight, or came back. */
  hidden(is: boolean): void;
  /** Something of a store covers the whole screen, or left it (game-plan/SOUND.md l.218, "Under a full-screen ad the game makes no sound"). */
  covered(is: boolean): void;
  /** A setting moved: the volumes and the flag are read again. */
  settingsMoved(): void;
  /** The moves of a moment, as the count answered them. */
  hear(moves: Moves): void;
}

export function createSoundDoor(options: SoundDoorOptions): SoundDoor {
  const levels = (): SoundLevels => {
    const plan = planLevels();
    const of = (name: keyof SoundLevels): number => {
      const value = options.setting(LEVEL_SETTINGS[name]);
      return typeof value === 'number' ? value : plan[name];
    };
    return { masterPct: of('masterPct'), sfxPct: of('sfxPct'), musicPct: of('musicPct') };
  };
  // No setting is read as the door is made: the page makes it before the core whose store it reads. The engine
  // stands on the plan's own volumes (src/sound/engine.ts, planLevels) until the first press reads the store's.
  /** The context made ahead of the first press (`ahead`), until the engine takes it at that press; null where none was made. */
  let made: ContextLike | null = null;
  // The frame loop calls ahead repeatedly. After one attempt, retry only on user input.
  let canPrewarm = true;
  const make = options.makeContext;
  const engine = make === null ? null : new SoundEngine(() => (made ??= make()));
  const cues = engine && options.suppliedCues ? suppliedCues(options.suppliedCues, engine) : null;
  let away = false;
  let muted = false;
  /**
   * PICK (game-plan/SOUND.md l.217, "In the background the game is silent ... `audio_mute_background`, default
   * on. When the app is hidden ... the audio engine is suspended; sound returns when the player taps to go on";
   * it names no moment for a page that comes back with nothing to tap): the cover is on while the page is
   * hidden and the flag is on, and off when either ends; the engine wakes its context then, and a browser that
   * refuses is asked again at the next press (src/sound/engine.ts, uncover and tap).
   */
  function lay(): void {
    const mute = away && isChoice(flagWords()[0], options.setting(MUTE_BACKGROUND));
    if (mute === muted) return;
    muted = mute;
    if (mute) engine?.cover(COVER.background); else engine?.uncover(COVER.background);
  }
  return {
    engine,
    localCues: cues ?? undefined,
    tap() {
      if (engine === null) return;
      canPrewarm = false;
      if (!engine.started) engine.setLevels(levels());
      engine.tap();
      if (made && engine.started) cues?.start(made);
      made = null;
    },
    ahead() {
      if (!canPrewarm || make === null || engine === null || engine.started) return;
      canPrewarm = false;
      try { made = make(); } catch { made = null; }
    },
    hidden(is) { away = is; lay(); },
    covered(is) { if (is) engine?.cover(COVER.fullScreen); else engine?.uncover(COVER.fullScreen); },
    settingsMoved() { engine?.setLevels(levels()); lay(); },
    hear(moves) { engine?.hear(moves); cues?.hear(moves); },
  };
}
