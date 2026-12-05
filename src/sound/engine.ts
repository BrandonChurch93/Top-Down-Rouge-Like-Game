// The sound engine: Web Audio buffers only, a tap to start, and a gate that silences and restores the game's
// sound round anything that covers the whole screen (game-plan/STORES.md section 4: "sound staying silent
// after a full screen ad is on the ad plugin's own fault list").
//
// It plays nothing today: it holds no buffer, reads no file and calls no address (kit/08: "every sound event
// fires in code and is counted, silent until a file exists"; ElevenLabs is 0). A buffer is handed to it
// decoded, by whoever one day holds a file. It reads no clock of the machine: a cue starts when it is fired.
// The one time it reads is the audio context's own, which runs with the sound it plays, and the one thing it
// schedules is the end of a ramp by which a loop ends. Sound never holds a gate: nothing here is awaited and
// nothing here throws at the caller.
//
// The engine names no window: the app hands it the maker of the audio context, a test hands it a fake.
import { musicList, settingNumber } from '../data/index';
import { isCut } from './cuts';
import { ELITE_RATE } from './elite';
import { Loops, isLoop } from './loops';
import type { Stoppable } from './loops';

/** The faces of Web Audio the engine uses. An AudioContext, a GainNode and an AudioBufferSourceNode fit them. */
export interface ParamLike {
  value: number;
  /** The value holds from a time of the context on (an AudioParam has it). */
  setValueAtTime?(value: number, at: number): unknown;
  /** The value runs in a straight line to a new one, reached at a time of the context (an AudioParam has it). */
  linearRampToValueAtTime?(value: number, at: number): unknown;
}
export interface GainLike {
  gain: ParamLike;
  connect(to: unknown): unknown;
}
export interface SourceLike {
  buffer: unknown;
  loop: boolean;
  connect(to: unknown): unknown;
  start(): void;
  /** Stops the voice: at once, or at a time of the context. */
  stop(at?: number): void;
  /**
   * How fast the buffer is played (an AudioBufferSourceNode has it). The engine sets it on the voice of a cue
   * that plays low (src/sound/elite.ts) and leaves every other voice at the browser's own.
   */
  playbackRate?: { value: number };
  /**
   * The browser calls it when the voice has played out or was stopped (an AudioBufferSourceNode has it). The
   * engine sets it on the voice of a cue a moment can cut short, and reads no clock to know the voice is over.
   */
  onended?: ((event: never) => unknown) | null;
}
export interface ContextLike {
  readonly state: string;
  /** The context's own time in seconds, which runs with the sound it plays (an AudioContext has it). */
  readonly currentTime?: number;
  readonly destination: unknown;
  resume(): Promise<void>;
  createGain(): GainLike;
  createBufferSource(): SourceLike;
}

/** The three volumes of the settings screen, in per cent. */
export interface SoundLevels {
  masterPct: number;
  sfxPct: number;
  musicPct: number;
}

// PICK (game-plan/STORES.md l.176 says the gate "silences and restores", not how): the master volume goes to nothing
// under a cover and back to the setting's share after it, and a context the cover put to sleep is woken.

/** A hundred per cent: a unit, not a number of the game. */
const PERCENT = 100;
const SILENT = 0;
const RUNNING = 'running';

/** The volumes as the plan's settings open them. */
export const planLevels = (): SoundLevels => ({
  masterPct: settingNumber('audio_master_pct'),
  sfxPct: settingNumber('audio_sfx_pct'),
  musicPct: settingNumber('audio_music_pct'),
});

/** What the engine is held to beside the volumes. A thing left out is not held. */
export interface SoundBudget {
  /** The length of the ramp by which a loop ends, in seconds. With none a loop ends at once. */
  rampS?: number;
}

/** The names of what may cover the sound: a thing over the whole screen (an ad, a store sheet), the page in the background. */
export const COVER = { fullScreen: 'fullScreen', background: 'background' } as const;

interface Buses {
  context: ContextLike;
  master: GainLike;
  sfx: GainLike;
  music: GainLike;
}

export class SoundEngine {
  private buses: Buses | null = null;
  private readonly buffers = new Map<string, unknown>();
  private readonly covers = new Set<string>();
  private readonly loops = new Loops<Stoppable>();
  /** The voices that sound of each cue played once that a moment can cut short (src/sound/cuts.ts), oldest first. */
  private readonly shots = new Map<string, SourceLike[]>();
  /** The volume of its own of each voice that has one: a loop's, where the budget hands a ramp. It dies with its voice. */
  private readonly owns = new WeakMap<SourceLike, GainLike>();
  private levels: SoundLevels;

  constructor(private readonly makeContext: () => ContextLike, levels: SoundLevels = planLevels(), readonly budget: SoundBudget = {}) {
    this.levels = { ...levels };
  }

  /** True once a tap has started the sound. */
  get started(): boolean {
    return this.buses !== null;
  }

  /** True while something covers the whole screen (or the page is away) and the sound is held silent. */
  get covered(): boolean {
    return this.covers.size > 0;
  }

  /** The master volume as it stands: nothing while covered or before the tap, else the setting's share. */
  get level(): number {
    return this.buses ? this.buses.master.gain.value : SILENT;
  }

  /**
   * The tap to start: a browser lets sound begin only inside a touch or a press. The first tap makes the
   * audio context and its three volumes; every tap wakes a context the browser has put to sleep.
   */
  tap(): void {
    if (!this.buses) {
      const context = this.makeContext();
      const master = context.createGain();
      const sfx = context.createGain();
      const music = context.createGain();
      sfx.connect(master);
      music.connect(master);
      master.connect(context.destination);
      this.buses = { context, master, sfx, music };
      this.set();
      // A loop asked for before the tap gets its voice now.
      this.fill();
    }
    this.wake();
  }

  private wake(): void {
    const context = this.buses?.context;
    // The browser may refuse (no touch yet): the next tap asks again.
    if (context && context.state !== RUNNING) context.resume().catch(() => undefined);
  }

  private set(): void {
    if (!this.buses) return;
    this.buses.master.gain.value = this.covered ? SILENT : this.levels.masterPct / PERCENT;
    this.buses.sfx.gain.value = this.levels.sfxPct / PERCENT;
    this.buses.music.gain.value = this.levels.musicPct / PERCENT;
  }

  /** The settings screen moved a volume. */
  setLevels(levels: SoundLevels): void {
    this.levels = { ...levels };
    this.set();
  }

  /** Something covers the whole screen: the game's sound is silent until every cover is off again. */
  cover(why: string = COVER.fullScreen): void {
    this.covers.add(why);
    this.set();
  }

  /** The cover is off: with no other cover left the sound is back as it was, and a sleeping context is woken. */
  uncover(why: string = COVER.fullScreen): void {
    this.covers.delete(why);
    this.set();
    if (!this.covered) this.wake();
  }

  /** A decoded buffer for a cue. No file of the game holds one today. */
  hold(cue: string, buffer: unknown): void {
    this.buffers.set(cue, buffer);
    // A loop asked for before it had a buffer gets its voice now.
    this.fill();
  }

  /** True when the cue has a buffer to play. */
  has(cue: string): boolean {
    return this.buffers.has(cue);
  }

  /**
   * A voice for a cue, joined to its volume and started; null before the tap or with no buffer for it. A low
   * voice is started at the rate of an elite form's move (game-plan/SOUND.md l.157; src/sound/elite.ts).
   */
  private voice(cue: string, loop: boolean, low = false): SourceLike | null {
    const buses = this.buses;
    if (!buses || !this.buffers.has(cue)) return null;
    const source = buses.context.createBufferSource();
    source.buffer = this.buffers.get(cue);
    source.loop = loop;
    if (low && source.playbackRate) source.playbackRate.value = ELITE_RATE;
    const volume = cue in musicList ? buses.music : buses.sfx;
    // A loop that ends by a ramp sounds through a volume of its own, which the ramp runs down.
    const own = loop && this.budget.rampS !== undefined ? buses.context.createGain() : null;
    if (own) {
      source.connect(own);
      own.connect(volume);
      this.owns.set(source, own);
    } else source.connect(volume);
    source.start();
    return source;
  }

  /**
   * The voice of a loop, which ends by a ramp where the budget hands one (game-plan/SOUND.md l.167, l.1543:
   * "fade out in about 80 ms and are not cut"): its volume runs in a straight line from where it stands to
   * nothing over the ramp's length, and the voice stops at the ramp's end.
   */
  // HIS RULING (the lead's mail of Dec 5, 2026, 2:30 PM MT): "A loop ends by a ramp: YES ... the ramps length a
  // setting read by name."
  // PICK (the plan names the length and not the curve, nor whose time the ramp is read on): a straight line, on
  // the audio context's own time, read when the end comes. A browser whose volume knows no ramp, or whose
  // context tells no time, ends the loop at once, as before. To undo: `end` below.
  private loopVoice(cue: string): Stoppable | null {
    const source = this.voice(cue, true);
    if (source === null) return null;
    return { stop: () => this.end(source) };
  }

  private end(source: SourceLike): void {
    const rampS = this.budget.rampS;
    const gain = this.owns.get(source)?.gain;
    const now = this.buses?.context.currentTime;
    if (rampS === undefined || gain === undefined || now === undefined || !gain.setValueAtTime || !gain.linearRampToValueAtTime) {
      source.stop();
      return;
    }
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(SILENT, now + rampS);
    source.stop(now + rampS);
  }

  private fill(): string[] {
    return this.loops.fill((cue) => this.loopVoice(cue));
  }

  /**
   * A cue fires, `low` at the rate of an elite form's move. With no buffer for it (every cue, today) or before
   * the tap, nothing sounds. True when a voice was started.
   *
   * A cue played once is dropped under a cover: its moment is past when the cover is off. A loop (src/sound/
   * loops.ts) is held: it has one voice, a firing while it sounds starts no second one, and under a cover it
   * runs on unheard below the silent master, so that the sound is back whole when the cover is off.
   */
  // PICK (game-plan/SOUND.md l.15 says a loop "is made to repeat without a gap", and the cue rows name the time
  // a loop sounds, e.g. l.414; the plan says not what a second asking does while it sounds, nor what a cover
  // does to either kind): one voice a loop, a second asking makes none (the lead's order of Dec 3, 1:04 AM
  // MT); a loop asked for before the tap or its buffer is remembered; under a cover a loop runs on unheard and
  // a cue played once is dropped.
  fire(cue: string, low = false): boolean {
    if (isLoop(cue)) {
      // A loop has one voice and one rate: no line of the elite forms starts one (tests/sound/elite.test.ts).
      this.loops.ask(cue);
      return this.fill().includes(cue);
    }
    if (this.covered) return false;
    const voice = this.voice(cue, false, low);
    if (voice !== null && isCut(cue)) this.keep(cue, voice);
    return voice !== null;
  }

  /** The voice of a cue a moment can cut short is kept until it has played out (the browser says so) or is cut. */
  private keep(cue: string, voice: SourceLike): void {
    const list = this.shots.get(cue) ?? [];
    this.shots.set(cue, list);
    list.push(voice);
    voice.onended = () => {
      const at = list.indexOf(voice);
      if (at >= 0) list.splice(at, 1);
    };
  }

  /**
   * A cue played once is cut short (the bud is crushed while it creaks, the bell strikes over the suction): one
   * voice of it stops. What cuts each such cue is src/sound/cuts.json. With no voice of it sounding (no file,
   * no tap, a cover, a voice that played out) nothing stops.
   */
  // PICK (game-plan/sound/cues.tsv l.614, B302, "stopped at once if the bud is crushed"; the moment that tells the
  // crush, bossBeat B303, carries no word of which bud): of several voices of one cue that sound at once, a cut
  // stops the oldest, one voice a cut. To undo: this method's one line, when a moment names its bud.
  cut(cue: string): void {
    this.shots.get(cue)?.shift()?.stop();
  }

  /** How many voices of a cue a moment can cut short sound now. */
  shotsOf(cue: string): number {
    return this.shots.get(cue)?.length ?? 0;
  }

  /**
   * A loop ends (the horde is gone, the weapon is laid down, the screen is left): its voice stops, by a ramp
   * where the budget hands one. What ends each loop is src/sound/ends.json.
   */
  stop(cue: string): void {
    this.loops.end(cue);
  }

  /**
   * The moves of one moment (SoundCounter.eventMoves): the loops that end stop and the cues cut short lose a
   * voice, then the cues fire, those the moment names low at the rate of an elite form's move.
   */
  hear(moves: { end: readonly string[]; cut?: readonly string[]; fire: readonly string[]; low?: readonly string[] }): void {
    for (const cue of moves.end) this.stop(cue);
    for (const cue of moves.cut ?? []) this.cut(cue);
    for (const cue of moves.fire) this.fire(cue, moves.low?.includes(cue) ?? false);
  }

  /** True while a loop has its voice. */
  sounding(cue: string): boolean {
    return this.loops.sounding(cue);
  }
}
