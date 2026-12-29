// The sound engine: Web Audio buffers only, a tap to start, and a gate that silences and restores the game's
// sound round anything that covers the whole screen (game-plan/STORES.md section 4: "sound staying silent
// after a full screen ad is on the ad plugin's own fault list").
//
// It plays nothing today: it holds no buffer, reads no file and calls no address (kit/08: "every sound event
// fires in code and is counted, silent until a file exists"; ElevenLabs is 0). A buffer is handed to it
// decoded, by whoever one day holds a file. It reads no clock of the machine: a cue starts when it is fired.
// The one time it reads is the audio context's own, which runs with the sound it plays, and the things it
// schedules are the end of a ramp by which a loop ends, the way back of the music from a drop, the beats of a cue
// that beats and the fades of a change of track. Sound never holds a gate: nothing here is awaited and nothing
// here throws at the caller.
//
// The engine names no window: the app hands it the maker of the audio context, a test hands it a fake.
import { musicList, settingNumber } from '../data/index';
import { factsOf, planBudget, sameCapOf } from './budget';
import type { CueFacts, SoundBudget } from './budget';
import { Chain } from './chain';
import { isCut } from './cuts';
import { MusicDrop, dipShare } from './drop';
import type { Drop } from './drop';
import { ELITE_RATE } from './elite';
import { Loops, isLoop } from './loops';
import type { Stoppable } from './loops';
import { waitsForGate } from './gate';
import { afterStinger, dipsMusic, isStinger, isTrack } from './tracks';
import { Varier, oneAThing } from './vary';

/** The faces of Web Audio the engine uses. An AudioContext, a GainNode and an AudioBufferSourceNode fit them. */
export interface ParamLike {
  value: number;
  /** The value holds from a time of the context on (an AudioParam has it). */
  setValueAtTime?(value: number, at: number): unknown;
  /** The value runs in a straight line to a new one, reached at a time of the context (an AudioParam has it). */
  linearRampToValueAtTime?(value: number, at: number): unknown;
  /** What was told for a time of the context and after is forgotten (an AudioParam has it). */
  cancelScheduledValues?(at: number): unknown;
}
export interface GainLike {
  gain: ParamLike;
  connect(to: unknown): unknown;
}
/** A filter of Web Audio (a BiquadFilterNode fits it): its kind by the browser's word, and the frequency it turns at. */
export interface FilterLike {
  type: string;
  /** The highest frequency the browser lets it stand at is the param's own `maxValue` (an AudioParam has it). */
  frequency: ParamLike & { readonly maxValue?: number };
  connect(to: unknown): unknown;
}
/** A setting of a limiter, with the bounds the browser lets it stand between (an AudioParam has them). */
export interface BoundedLike {
  value: number;
  readonly minValue?: number;
  readonly maxValue?: number;
}
/**
 * The browser's limiter (a DynamicsCompressorNode fits it): the loudness it starts to hold at, in decibels under
 * the whole; how softly it starts; how hard it holds; how fast it takes hold and lets go.
 */
export interface LimiterLike {
  threshold: BoundedLike;
  knee: BoundedLike;
  ratio: BoundedLike;
  attack: BoundedLike;
  release: BoundedLike;
  connect(to: unknown): unknown;
}
export interface SourceLike {
  buffer: unknown;
  loop: boolean;
  connect(to: unknown): unknown;
  /** Starts the voice: at once, or at a time of the context. */
  start(at?: number): void;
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
  /**
   * Where the voice's loop begins and ends, in seconds of its buffer (an AudioBufferSourceNode has them). The
   * engine sets them on a loop's voice whose buffer came with its two loop points, and on no other.
   */
  loopStart?: number;
  loopEnd?: number;
}
/**
 * The two loop points of a loop's file (game-plan/SOUND.md l.215: "A loop is looped in memory, between two loop
 * points that a build script measures and writes beside the file, so that it repeats with no gap"), in seconds of
 * the decoded buffer. No file of the game has them today.
 */
export interface LoopPoints {
  startS: number;
  endS: number;
}
/**
 * A take of a cue (game-plan/SOUND.md l.135: "A take is a different recording of the same sound, and every take is
 * kept"): a decoded buffer and, beside it, the two loop points of its file where it has them. No file of the game
 * holds one today.
 */
export interface Take {
  buffer: unknown;
  points?: LoopPoints;
}
export interface ContextLike {
  readonly state: string;
  /** The context's own time in seconds, which runs with the sound it plays (an AudioContext has it). */
  readonly currentTime?: number;
  readonly destination: unknown;
  resume(): Promise<void>;
  close?(): Promise<void>;
  createGain(): GainLike;
  createBufferSource(): SourceLike;
  /** A filter (an AudioContext has it). The engine asks for one only where the budget dulls the music on the Pause. */
  createBiquadFilter?(): FilterLike;
  /** A limiter (an AudioContext has it). The engine asks for one only where the budget hands a peak for the master. */
  createDynamicsCompressor?(): LimiterLike;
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
/** The browser's word for a filter that lets the low through and dulls what lies above its frequency. */
const LOWPASS = 'lowpass';
/** The drop of the music the dulling follows: the Pause's (src/sound/drop.ts). */
const PAUSE_DROP: Drop = 'pause';

/** The volumes as the plan's settings open them. */
export const planLevels = (): SoundLevels => ({
  masterPct: settingNumber('audio_master_pct'),
  sfxPct: settingNumber('audio_sfx_pct'),
  musicPct: settingNumber('audio_music_pct'),
});

/** The names of what may cover the sound: a thing over the whole screen (an ad, a store sheet), the page in the background. */
export const COVER = { fullScreen: 'fullScreen', background: 'background' } as const;

/** One tick of a rate: a unit, not a number of the game. */
const ONE_TICK = 1;

/** Where a buffer begins, in its own seconds: a place, not a number of the game. */
const BUFFER_BEGINS_S = 0;

/** No takes, the place of the first take among those handed, and the step to the take after one: counts, not numbers of the game. */
const NO_TAKES = 0;
const NO_STINGS = 0;
const NO_DIPS = 0;
const FIRST_TAKE = 0;
const NEXT_TAKE = 1;

/** True where two points make a loop: each a number with an end, the start not before the buffer begins, the end after the start. */
// PICK (l.215 says not what two points that make no loop do): they are told to no voice and the whole buffer
// loops, as before; nothing is thrown. To undo: this test, where `hold` asks it.
const makesLoop = (points: LoopPoints): boolean =>
  Number.isFinite(points.startS) && Number.isFinite(points.endS) && points.startS >= BUFFER_BEGINS_S && points.endS > points.startS;

/** A voice of a cue played once that sounds, as the budget counts it. */
interface Shot {
  cue: string;
  source: SourceLike;
  facts: CueFacts;
}

/**
 * A beat of a cue that beats (src/sound/beats.ts) which is not over: its voice, told the time of the context it
 * starts at; or, while the Pause holds it, no voice and the seconds it had left to that time.
 */
interface Beat {
  cue: string;
  source: SourceLike | null;
  at: number;
  left: number;
}

interface Buses {
  context: ContextLike;
  master: GainLike;
  sfx: GainLike;
  music: GainLike;
  /** The filter that dulls the music on the Pause, with the frequency it is dulled at and the one it stands open at; absent where nothing is dulled. */
  dull?: { filter: FilterLike; dullHz: number; openHz: number };
}

export class SoundEngine {
  private buses: Buses | null = null;
  /**
   * The takes of each cue, in the order they were handed (game-plan/SOUND.md l.135), each a buffer and beside it
   * the two loop points that came with it, where they came and make a loop.
   */
  private readonly takes = new Map<string, Take[]>();
  /** The buffer of the take each cue's last voice played (`nextTake`). */
  private readonly played = new Map<string, unknown>();
  /** Whether a cue's takes are one a thing (src/sound/vary.ts, `oneAThing`), asked of the list once a cue. */
  private readonly things = new Map<string, boolean>();
  private readonly covers = new Set<string>();
  private readonly loops = new Loops<Stoppable>();
  /** The voices that sound of each cue played once that a moment can cut short (src/sound/cuts.ts), oldest first. */
  private readonly shots = new Map<string, SourceLike[]>();
  /** The voices of the cues played once that sound, oldest first: kept only where the budget counts voices. */
  private readonly live: Shot[] = [];
  /** The voices of a flood of gems that sound, where the budget holds the gem ticks. */
  private readonly floods = new Set<SourceLike>();
  /** The audio context's time at which each cue last started a voice: kept only where the budget holds a time. */
  private readonly last = new Map<string, number>();
  /**
   * The volume of its own of each voice that has one: a loop's, where the budget hands a ramp, a track's, where
   * the budget hands a ramp or a fade, and that of a voice that varies in loudness (src/sound/vary.ts). It dies
   * with its voice.
   */
  private readonly owns = new WeakMap<SourceLike, GainLike>();
  /** The draws of the voices that vary (game-plan/SOUND.md l.136; src/sound/vary.ts). */
  private readonly varier: Varier;
  /** The chain of the gems, which step up in pitch (game-plan/SOUND.md l.109, l.136; src/sound/chain.ts). */
  private readonly chain: Chain;
  /** The drops of the music that are on (game-plan/SOUND.md l.187, l.188; src/sound/drop.ts). */
  private readonly drops: MusicDrop;
  /** The beats that are not over, in the order they were asked for (src/sound/beats.ts). */
  private beats: Beat[] = [];
  /** True while the music is dulled (src/sound/engine.ts, `dull`). */
  private dulled = false;
  /** The voice of a track played once that sounds, with its cue (`only`); none while no such track sounds. */
  private once: { cue: string; source: SourceLike } | null = null;
  /** The voices of the music list's stingers that sound (`sting`). */
  private readonly stings = new Set<SourceLike>();
  /** The voices that sound of the stingers the music dips under (`dip`). */
  private readonly dips = new Set<SourceLike>();
  /**
   * The track that got its voice last and has not been ended, with its own volume and that volume as the browser
   * made it (`dip`); none before a track sounds through a volume of its own.
   */
  private playing: { source: SourceLike; gain: ParamLike; full: number } | null = null;
  /**
   * The cues that wait for the gate (src/sound/gate.ts), each with the audio context's time at its last asking
   * (none where the context tells none) and whether it was asked low.
   */
  private readonly waiting = new Map<string, { at: number | undefined; low: boolean }>();
  /** True while the master volume goes a way it was told as a line (`turn`): out under a cover, or back after it. */
  private lined = false;
  private levels: SoundLevels;

  constructor(private readonly makeContext: () => ContextLike, levels: SoundLevels = planLevels(), readonly budget: SoundBudget = planBudget()) {
    this.levels = { ...levels };
    this.varier = new Varier(budget);
    this.chain = new Chain(budget);
    this.drops = new MusicDrop(budget);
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
      let context: ContextLike | undefined;
      try {
        context = this.makeContext();
        this.buses = this.connect(context);
        this.set();
        this.dull();
      } catch {
        // Audio is optional. Don't lose the press or keep a half-wired mixer for the next one.
        this.buses = null;
        this.dulled = false;
        try { void context?.close?.().catch(() => undefined); } catch { /* Already unavailable. */ }
        return;
      }
      // A loop asked for before the tap gets its voice now.
      this.fill();
    }
    this.wake();
  }

  private connect(context: ContextLike): Buses {
    const master = context.createGain();
    const sfx = context.createGain();
    const music = context.createGain();
    sfx.connect(master);
    const dull = this.filter(context);
    if (dull) {
      music.connect(dull.filter);
      dull.filter.connect(master);
    } else music.connect(master);
    const limiter = this.limiter(context);
    if (limiter) {
      master.connect(limiter);
      limiter.connect(context.destination);
    } else master.connect(context.destination);
    return { context, master, sfx, music, ...(dull ? { dull } : {}) };
  }

  private async wake(): Promise<void> {
    const context = this.buses?.context;
    try {
      if (context && context.state !== RUNNING) await context.resume();
    } catch { /* A refused wake can retry on the same mixer at the next press. */ }
  }

  /**
   * The volumes are written. The master: on its way where the covers turned (`turned`: the first cover laid, the
   * last one lifted); left alone where a cover or a lift changed nothing (`same`) and it goes a way told as a
   * line; else written at once, to nothing under a cover and to the setting's share with none.
   */
  private set(how: 'turned' | 'same' | 'written' = 'written'): void {
    if (!this.buses) return;
    if (how === 'turned') this.turn();
    else if (!this.lined || (how === 'written' && !this.covered)) this.master();
    this.buses.sfx.gain.value = this.levels.sfxPct / PERCENT;
    this.music();
  }

  /** The master volume is written at once: nothing under a cover, the setting's share with none. No line goes on. */
  private master(): void {
    if (!this.buses) return;
    const gain = this.buses.master.gain;
    const now = this.now();
    if (this.lined && now !== undefined) gain.cancelScheduledValues?.(now);
    this.lined = false;
    gain.value = this.covered ? SILENT : this.levels.masterPct / PERCENT;
  }

  /**
   * The covers turned: "The game's sound fades ... before the ad shows, and resumes when it closes", "fade out
   * ... and come back the same way" (game-plan/SOUND.md l.218). Where the budget hands the time of the fade the
   * master volume runs from where it stands, in a straight line on the audio context's own time, to nothing under
   * the cover and to the setting's share after it. With no time handed, a context that tells no time or a volume
   * that knows no line, it is written at once.
   */
  // PICK (l.218 says "fades" and "come back the same way", and no shape): a straight line, from where the volume
  // stands, so that a turn in the middle is no jump; one whole time for each way, and one time for both ways and
  // for every cover. To undo: this method writes at once.
  // PICK (l.218, "the engine is suspended before the ad shows"): nothing is awaited here. The engine tells the
  // browser the line and returns; that the ad shows when the way out is done is the app's.
  // PICK (the plan says not what a volume moved under a cover does to the fade): it does not stop the way out and
  // is where the sound comes back to; moved on the way back it is written at once, as every move is (`set`).
  private turn(): void {
    if (!this.buses) return;
    const gain = this.buses.master.gain;
    const now = this.now();
    const fadeS = this.budget.coverFadeS;
    if (fadeS === undefined || now === undefined || !gain.setValueAtTime || !gain.linearRampToValueAtTime) {
      this.master();
      return;
    }
    const from = gain.value;
    gain.cancelScheduledValues?.(now);
    gain.setValueAtTime(from, now);
    gain.linearRampToValueAtTime(this.covered ? SILENT : this.levels.masterPct / PERCENT, now + fadeS);
    this.lined = true;
  }

  /**
   * The music's volume: the setting's share, times the share a drop leaves of it (game-plan/SOUND.md l.187: "the
   * music drops 6 dB under a warning and the level-up hand"; l.188; src/sound/drop.ts). Where the music is on its
   * way back from a drop the volume is told its way: from where it stands now, in a straight line, to where the
   * way ends, on the audio context's own time.
   */
  // PICK (the plan says not where a drop is laid): on the music's one volume, beside the setting's share; no
  // volume is added to the engine for it. A browser whose volume knows no ramp is back at once. To undo: this
  // method.
  private music(): void {
    if (!this.buses) return;
    const gain = this.buses.music.gain;
    const level = this.levels.musicPct / PERCENT;
    const now = this.now();
    const { share, to, until } = this.drops.shareAt(now);
    if (now !== undefined) gain.cancelScheduledValues?.(now);
    if (now === undefined || to === undefined || until === undefined || !gain.setValueAtTime || !gain.linearRampToValueAtTime) {
      gain.value = level * (to ?? share);
      return;
    }
    gain.setValueAtTime(level * share, now);
    gain.linearRampToValueAtTime(level * to, until);
  }

  /**
   * The filter that dulls the music on the Pause (game-plan/SOUND.md l.188: "Code lowers and dulls the music on
   * Pause. The dulling is a PROPOSAL of the land reader and is tried at the same stop"), as the tap makes it; none
   * where nothing is dulled.
   */
  // PICK (the plan says "dulls" and no more; the lead's mail cm227 of Dec 12, 2026: "build ... the dulling at a
  // working strength of your choice"): a filter that lets the low through, on the music alone, between the music's
  // volume and the master; made only where the budget hands a strength (musicPauseDullHz) and the browser makes a
  // filter and tells the highest frequency it may stand at. Open, it stands at that highest, which is the
  // browser's own: no number is typed for "not dulled". Else the music goes to the master as it did. To undo:
  // this method and `dull`.
  private filter(context: ContextLike): Buses['dull'] {
    const dullHz = this.budget.musicPauseDullHz;
    const filter = dullHz === undefined ? undefined : context.createBiquadFilter?.();
    const openHz = filter?.frequency.maxValue;
    if (dullHz === undefined || filter === undefined || openHz === undefined) return undefined;
    filter.type = LOWPASS;
    filter.frequency.value = openHz;
    return { filter, dullHz: Math.min(dullHz, openHz), openHz };
  }

  /**
   * "A limiter on the master holds the peak when the horde is thick" (game-plan/SOUND.md l.177; the peak, l.176:
   * "with the true peak not above -1 dB"): the limiter the master's volume goes through to the way out; none where
   * the budget hands no peak or the browser makes none.
   */
  // PICK (the plan says "a limiter" and names none; both lines are a PROPOSAL of the plan): the browser's own
  // compressor, between the master's volume and the way out, so that every sound passes it; it starts to hold at
  // the peak, taken as decibels under the whole however its sign is written, and no higher than the browser lets;
  // its knee at the browser's least, its ratio at the browser's most, its attack at the browser's least, each the
  // browser's own bound, and a setting whose bound the browser does not tell left as it was made; its release is
  // the browser's. No number is typed. A compressor is no wall: whether the true peak stays under the plan's is
  // measured on a recording of real play (l.176), at the first listening stop. To undo: this method and its three
  // lines in `tap`.
  private limiter(context: ContextLike): LimiterLike | undefined {
    const peakDb = this.budget.masterPeakDb;
    const limiter = peakDb === undefined ? undefined : context.createDynamicsCompressor?.();
    if (peakDb === undefined || limiter === undefined) return undefined;
    const under = -Math.abs(peakDb);
    limiter.threshold.value = Math.min(under, limiter.threshold.maxValue ?? under);
    limiter.knee.value = limiter.knee.minValue ?? limiter.knee.value;
    limiter.ratio.value = limiter.ratio.maxValue ?? limiter.ratio.value;
    limiter.attack.value = limiter.attack.minValue ?? limiter.attack.value;
    return limiter;
  }

  /** The dulling follows the Pause: on while the Pause's drop of the music is on, off when it ends. */
  // PICK (l.188 says the dulling of the Pause alone, and names no time for it): no warning, hand or chest dulls;
  // the dulling comes at once and goes over the time the music takes to recover, in a straight line of the
  // frequency on the audio context's own time, as the volume beside it does (src/sound/drop.ts). With no time to
  // recover, no time of the context or a frequency that knows no ramp it goes at once. To undo: this method.
  private dull(): void {
    const dull = this.buses?.dull;
    const dulled = this.drops.has(PAUSE_DROP);
    if (!dull || dulled === this.dulled) return;
    this.dulled = dulled;
    const frequency = dull.filter.frequency;
    const now = this.now();
    const recoverS = this.budget.musicRecoverS;
    if (now !== undefined) frequency.cancelScheduledValues?.(now);
    if (dulled || now === undefined || recoverS === undefined || !frequency.setValueAtTime || !frequency.linearRampToValueAtTime) {
      frequency.value = dulled ? dull.dullHz : dull.openHz;
      return;
    }
    frequency.setValueAtTime(dull.dullHz, now);
    frequency.linearRampToValueAtTime(dull.openHz, now + recoverS);
  }

  /** The settings screen moved a volume. */
  setLevels(levels: SoundLevels): void {
    this.levels = { ...levels };
    this.set();
  }

  /** Something covers the whole screen: the game's sound is silent until every cover is off again. */
  cover(why: string = COVER.fullScreen): void {
    const was = this.covered;
    this.covers.add(why);
    this.go();
    this.set(was ? 'same' : 'turned');
  }

  /** The cover is off: with no other cover left the sound is back as it was, and a sleeping context is woken. */
  uncover(why: string = COVER.fullScreen): void {
    const was = this.covered;
    this.covers.delete(why);
    this.set(was && !this.covered ? 'turned' : 'same');
    if (this.covered) return;
    this.wake();
    this.lift();
  }

  /**
   * No cover is left: what waited for the gate sounds ("The rise sound after an ad waits for the gate, 0.3 s at
   * most", game-plan/SOUND.md l.218; src/sound/gate.ts), each cue once, as a firing of this moment. Where the
   * budget hands the longest wait, a cue that has waited longer by the audio context's own time is let go.
   */
  // PICK (l.218 says not what waits when the rise is asked for twice under one cover): one voice, and its time
  // counts from the last asking, a rise in its own right. To undo: keep the first asking in `fire`.
  // PICK ("0.3 s at most" may bound the wait of the rise or the time the gate takes to be back; the engine holds
  // the first, on the one clock it reads, and the second is the app's): a rise that waited longer is let go, as
  // every cue played once under a cover is; a context put to sleep tells no later time, and so lets none go.
  // With no time handed (a budget made by hand without it) it waits for as long as the cover lies. To undo: the
  // line of `gateWaitS` here.
  private lift(): void {
    const held = [...this.waiting];
    this.waiting.clear();
    const most = this.budget.gateWaitS;
    const now = this.now();
    for (const [cue, { at, low }] of held) {
      if (most !== undefined && now !== undefined && at !== undefined && now - at > most) continue;
      this.fire(cue, low);
    }
  }

  /**
   * A decoded buffer for a cue, and beside it the two loop points of its file where it has them (game-plan/
   * SOUND.md l.215): the cue's one take, which takes the place of every take it held (`holdTakes` lays in more
   * than one). No file of the game holds one today.
   */
  // PICK (l.215: "a build script measures and writes beside the file"; the engine reads no file): the points are
  // handed with the buffer by whoever holds the file, in seconds of the buffer, and go with it: a buffer laid in
  // again brings its own or none. With none handed the whole buffer loops, as before. To undo: the third thing
  // handed here and its two lines of `voice`.
  hold(cue: string, buffer: unknown, points?: LoopPoints): void {
    this.holdTakes(cue, [points === undefined ? { buffer } : { buffer, points }]);
  }

  /**
   * The takes of a cue, laid in whole (game-plan/SOUND.md l.135: "A take is a different recording of the same
   * sound, and every take is kept"): each a decoded buffer and beside it its two loop points where its file has
   * them. They take the place of what the cue held; a laying of none leaves it none.
   */
  // PICK (l.135 and l.136 say not how the takes reach the engine): by a call of their own, whole. `hold` keeps
  // its reading, one buffer that takes the place of what was held, so that a buffer decoded anew (l.215: "Only
  // the playing music track is held decoded") piles up no take. To undo: this method, and `hold` holds the one.
  // PICK (a take is told by its buffer): the same buffer twice in one laying is one take.
  // PICK (the plan says nothing of takes laid in anew between two voices): the round goes on: where the take last
  // played is among those laid in, the next voice plays the one after it there; where it is not, the first.
  holdTakes(cue: string, takes: readonly Take[]): void {
    const held: Take[] = [];
    for (const { buffer, points } of takes) {
      if (held.some((take) => take.buffer === buffer)) continue;
      held.push(points !== undefined && makesLoop(points) ? { buffer, points } : { buffer });
    }
    if (held.length === NO_TAKES) this.takes.delete(cue);
    else this.takes.set(cue, held);
    if (!held.some((take) => take.buffer === this.played.get(cue))) this.played.delete(cue);
    // A loop asked for before it had a buffer gets its voice now.
    this.fill();
  }

  /** True when the cue has a buffer to play. */
  has(cue: string): boolean {
    return this.takes.has(cue);
  }

  /**
   * The take a new voice of a cue plays: "the same take never plays twice in a row" (game-plan/SOUND.md l.136).
   * It is asked only where a voice starts, so a firing that starts none moves no take on.
   */
  // PICK (l.136 says what never happens, not how the next take is found, and the engine reads no chance of the
  // machine): the takes go round in the order they were handed, the first take first; where no take of the cue
  // was played yet, `findIndex` tells the place before the first. A cue of one take plays it every time. To undo:
  // the line of `before`; a draw that leaves out the last take fits the same place.
  // PICK (l.133: a set's "take is the only take of its surface, so it is a first take and not a further take";
  // l.138; the bell of two banks, "one take for each of the TWO banks, so that the ear knows the bank"): a row
  // whose takes are one a thing (src/sound/vary.ts) is not sent round: it plays the take handed first, which
  // whoever holds the files hands for the place (the land's wall, the land's ground, the bank); the engine is
  // told no land and no bank. To undo: the line of `thing`.
  private nextTake(cue: string, takes: readonly Take[]): Take {
    let thing = this.things.get(cue);
    if (thing === undefined) this.things.set(cue, (thing = oneAThing(cue)));
    if (thing) return takes[FIRST_TAKE]!; // PICK
    const before = takes.findIndex((take) => take.buffer === this.played.get(cue));
    const take = takes[(before + NEXT_TAKE) % takes.length]!; // PICK
    this.played.set(cue, take.buffer);
    return take;
  }

  /**
   * A voice for a cue, joined to its volume and started; null before the tap or with no buffer for it. A low
   * voice is started at the rate of an elite form's move (game-plan/SOUND.md l.157; src/sound/elite.ts). A voice
   * of a row that varies (l.136; src/sound/vary.ts) is started at a rate and a loudness of its own draw. A gem's
   * voice is started at the rate of its place in the chain (l.109, l.136; src/sound/chain.ts). A voice of a cue
   * of more than one take plays another take than the voice before it (l.136; `nextTake`).
   */
  // PICK (l.157 writes the elite form's sound "one fixed step lower, set once here: a playback rate of 0.89", and
  // the top of a lowered range of rates would reach into the bottom of the regular's): a low voice takes no rate of
  // the draw and keeps the elite's one; its loudness varies as the regular's does. To undo: the line of `!low`.
  // PICK (l.136 names the draw for "hits, shots and footfalls" and the chain for "pickups that chain", and a gem
  // tick has more than one take, so both would set its rate): a gem in a chain takes the chain's rate and no rate
  // of the draw; its loudness is drawn as before, and with no chain handed its rate is too. For the first
  // listening stop. To undo: the line of `step`.
  private voice(cue: string, loop: boolean, low = false, at?: number): SourceLike | null {
    const buses = this.buses;
    const takes = this.takes.get(cue);
    if (!buses || takes === undefined) return null;
    const track = isTrack(cue);
    // One track plays at a time: the others end as this one gets its voice.
    if (track) this.only();
    const source = buses.context.createBufferSource();
    const take = this.nextTake(cue, takes);
    source.buffer = take.buffer;
    source.loop = loop;
    // A loop is looped between the two loop points of the take it plays (l.215); a cue played once is told none. PICK.
    const points = loop ? take.points : undefined;
    if (points !== undefined) {
      source.loopStart = points.startS;
      source.loopEnd = points.endS;
    }
    if (low && source.playbackRate) source.playbackRate.value = ELITE_RATE;
    const volume = cue in musicList ? buses.music : buses.sfx;
    const turn = loop ? null : this.varier.next(cue);
    const step = !loop && factsOf(cue).gem ? this.chain.next(this.now()) : undefined; // PICK
    const rate = step ?? turn?.rate;
    if (!low && rate !== undefined && source.playbackRate) source.playbackRate.value = rate; // PICK
    // A loop that ends by a ramp sounds through a volume of its own, which the ramp runs down; a track that begins
    // or ends by a fade, or ends by the ramp, through one too; a voice that varies in loudness through one that
    // stands at its draw.
    const { rampS, musicFadeInS, musicFadeOutS } = this.budget;
    const ramped = loop && rampS !== undefined;
    const faded = track && (rampS ?? musicFadeInS ?? musicFadeOutS) !== undefined;
    const own = ramped || faded || turn?.loudness !== undefined ? buses.context.createGain() : null;
    if (own) {
      if (turn?.loudness !== undefined) own.gain.value = turn.loudness;
      source.connect(own);
      own.connect(volume);
      this.owns.set(source, own);
      if (track) {
        // The track that sounds, and its own volume as the browser made it: a dip is laid there (`dip`). A track
        // that gets its voice while the music is dipped begins under the dip. PICK.
        const full = own.gain.value;
        this.playing = { source, gain: own.gain, full };
        const share = this.dips.size > NO_DIPS ? dipShare(this.budget) : undefined;
        if (share !== undefined) own.gain.value = full * share;
        this.rise(own.gain);
      }
    } else source.connect(volume);
    // A voice told no time starts at once; a beat is told the time of the context it starts at.
    if (at === undefined) source.start();
    else source.start(at);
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
    // "After the stinger the screen's own piece plays" (l.189): a track the list puts after a stinger gets no
    // voice while a stinger sounds. It stays asked for, and `sting` gives it its voice.
    if (this.stings.size > NO_STINGS && afterStinger(cue)) return null;
    const source = this.voice(cue, true);
    if (source === null) return null;
    return { stop: () => this.end(source, cue) };
  }

  /**
   * A voice ends by a ramp: a loop's over the ramp's length, a track's over the fade out (game-plan/SOUND.md l.184:
   * "The changes are made in code (a fade out, a fade in)"). With no length handed, or in a browser that knows no
   * ramp or tells no time, it stops at once.
   */
  // PICK (l.184 names the fade out and no time for it; the data's builder has named it, src/sound/budget.ts,
  // BUDGET_FADES): a track ends over the fade out where the budget hands it, and where it hands none as a loop
  // ends, by the loops' ramp, as it did before; a track played once that gives way ends the same way. A track
  // ended on its way in runs out from where it stands: what its fade in was still told is forgotten first. To
  // undo: the line of `outS`.
  private end(source: SourceLike, cue: string): void {
    const track = isTrack(cue);
    if (this.playing?.source === source) this.playing = null;
    const outS = track ? this.budget.musicFadeOutS ?? this.budget.rampS : this.budget.rampS;
    const gain = this.owns.get(source)?.gain;
    const now = this.now();
    if (outS === undefined || gain === undefined || now === undefined || !gain.setValueAtTime || !gain.linearRampToValueAtTime) {
      source.stop();
      return;
    }
    const from = gain.value;
    if (track) gain.cancelScheduledValues?.(now);
    gain.setValueAtTime(from, now);
    gain.linearRampToValueAtTime(SILENT, now + outS);
    source.stop(now + outS);
  }

  /**
   * "one track plays at a time" (game-plan/SOUND.md l.184): as a track gets its voice every other track that
   * sounds ends, by its fade: a track that loops is asked for no longer, a track played once loses its voice.
   */
  // PICK (l.184: "The changes are made in code"; the data ends a track that loops where another begins,
  // src/sound/ends.json, and names no end of a track played once, the ending's, which would sound on under the
  // next): the engine holds the rule itself, for every track of the music list, whatever the pairing and the ends
  // say; the track that gets its voice last plays. To undo: this method and its line in `voice`.
  private only(): void {
    for (const cue of this.loops.cues()) if (isTrack(cue)) this.loops.end(cue);
    const once = this.once;
    if (!once) return;
    this.once = null;
    this.end(once.source, once.cue);
  }

  /** A track played once has its voice: it is the one that sounds until the browser says its voice is over, or another track begins. */
  private sole(cue: string, source: SourceLike): void {
    const before = source.onended;
    this.once = { cue, source };
    source.onended = (event: never) => {
      if (this.once?.source === source) this.once = null;
      return before?.(event);
    };
  }

  /**
   * A stinger of the music list has its voice: "After the stinger the screen's own piece plays and keeps playing
   * while the screen is up" (game-plan/SOUND.md l.189). While it sounds a track the list puts after a stinger is
   * given no voice (`loopVoice`); when the browser says the stinger's voice is over, and no other stinger sounds,
   * the track that was asked for gets its voice.
   */
  // PICK (the list calls them "the clear stinger" and "the defeat stinger", names and not ids, and two rows are
  // stingers of a clear): the track waits for any stinger of the music list that sounds. To undo: a table of the
  // names, asked here.
  // PICK (the plan says "after" and no time): a stinger is over when the browser says its voice is, as `sole` and
  // `keep` know of theirs; no clock is read and no length of a file. A track that waits is asked for as a loop
  // before its file is: what ends it meanwhile ends the asking. To undo: this method and its line in `fire`.
  private sting(source: SourceLike): void {
    const before = source.onended;
    this.stings.add(source);
    source.onended = (event: never) => {
      if (this.stings.delete(source)) this.fill();
      return before?.(event);
    };
  }

  /**
   * A stinger the music list says the music dips under has its voice (game-plan/SOUND.md l.1708: "The reveal view
   * opens; the menu or victory music dips under it"): the track that sounds stands under its own volume from now
   * until the browser says the last such voice is over, and then comes back over the budget's time to recover.
   */
  // PICK (the row names no moment but the stinger's own): the dip lasts as long as the stinger's voice, from its
  // start to the browser's word that it is over, as `sting` knows of it; no clock is read and no length of a
  // file. What ends a drop of the music ends no dip: its end is the voice's. To undo: this method and its line in
  // `fire`.
  private dip(source: SourceLike): void {
    const before = source.onended;
    if (this.dips.size === NO_DIPS) this.dipped(true);
    this.dips.add(source);
    source.onended = (event: never) => {
      if (this.dips.delete(source) && this.dips.size === NO_DIPS) this.dipped(false);
      return before?.(event);
    };
  }

  /**
   * The track that sounds goes under the dip (`on`) or comes back from it: down at once, to the budget's share of
   * its own volume; back in a straight line over the budget's time to recover, at once where the budget hands
   * none or the browser knows no ramp or tells no time.
   */
  // PICK (the stinger is a row of the music list and sounds through the music's one volume, as every row of one
  // take does, with no volume of its own: tests/sound/vary.test.ts, (D)): the dip is laid on the track's own
  // volume, where its fades are; the stinger and the music's one volume are untouched, so a drop of the music that
  // is on at the same time is heard too. A track with no volume of its own (a budget that hands no ramp and no
  // fade) is not dipped. A track on its way in stands no higher for the dip than it stood. To undo: this method.
  private dipped(on: boolean): void {
    const share = dipShare(this.budget);
    const playing = this.playing;
    if (share === undefined || playing === null) return;
    const { gain, full } = playing;
    const now = this.now();
    const from = gain.value;
    if (now !== undefined) gain.cancelScheduledValues?.(now);
    const recoverS = this.budget.musicRecoverS;
    if (on || recoverS === undefined || now === undefined || !gain.setValueAtTime || !gain.linearRampToValueAtTime) {
      gain.value = on ? Math.min(from, full * share) : full;
      return;
    }
    gain.setValueAtTime(from, now);
    gain.linearRampToValueAtTime(full, now + recoverS);
  }

  /**
   * A track begins by a fade in where the budget hands its time (l.184; the music list's "Fades in at level
   * start"): its own volume starts at nothing and runs in a straight line to where the browser made it, over that
   * time. With none handed, or in a browser that knows no ramp or tells no time, it begins at its full.
   */
  // PICK (the list says "Fades in" of the lands' tracks, l.184 of "the changes"; neither names a curve): every
  // track of the music list fades in, in a straight line on the audio context's own time, as a loop's ramp runs;
  // "full" is the volume as the browser made it, no number typed. To undo: this method's line in `voice`.
  private rise(gain: ParamLike): void {
    const inS = this.budget.musicFadeInS;
    const now = this.now();
    if (inS === undefined || now === undefined || !gain.setValueAtTime || !gain.linearRampToValueAtTime) return;
    const full = gain.value;
    gain.setValueAtTime(SILENT, now);
    gain.linearRampToValueAtTime(full, now + inS);
  }

  private fill(): string[] {
    return this.loops.fill((cue) => this.loopVoice(cue));
  }

  /** The audio context's own time, in seconds; none before the tap or in a browser that tells none. */
  private now(): number | undefined {
    return this.buses?.context.currentTime;
  }

  /** True where the budget counts the voices that sound: a cap of all the effects, of the same sound, of the mount effects. */
  private get counted(): boolean {
    const { effectVoices, sameWeapon, sameEnemy, sameInterface, hitVoices, mountEffects } = this.budget;
    return [effectVoices, sameWeapon, sameEnemy, sameInterface, hitVoices, mountEffects].some((cap) => cap !== undefined);
  }

  /** True where the budget holds a time between two voices of a cue: the window of one play, the gem ticks a second, the gap of l.152. */
  private get timed(): boolean {
    return this.budget.onceWindowS !== undefined || this.budget.gemTicksPerS !== undefined || this.budget.flinchGap === true;
  }

  /**
   * True for a firing that comes too soon after the last voice of its cue: inside the window of one play ("one
   * play for an attack inside 0.05 s however many bodies it strikes", game-plan/SOUND.md l.166), or, for a gem
   * tick, sooner than the budget's ticks a second allow ("held to about ten a second", l.170), or, for a sound
   * that is not on every flinch, sooner than its gap ("It does not play on every flinch: the build sets the
   * shortest gap between two plays", l.152; src/sound/budget.ts, CueFacts.spareS). Each counts from the last
   * voice of the cue that started: a firing refused moves nothing on.
   */
  // PICK (l.166 says the window "for every hit and status row"; the engine is fired cue by cue and a second voice
  // of any one sound inside the window is the same sound twice at once): the window holds every cue played once,
  // not the hit and status rows alone. To undo: a test of the cue's kind here.
  // PICK (l.170, "the gem tick is held to about ten a second"; the list has two gem ticks, the small and the
  // large): each of the two is held by itself. To undo: one time for both in `last`.
  private tooSoon(cue: string, facts: CueFacts): boolean {
    const now = this.now();
    const before = this.last.get(cue);
    if (now === undefined || before === undefined) return false;
    const since = now - before;
    const { onceWindowS, gemTicksPerS, flinchGap } = this.budget;
    if (onceWindowS !== undefined && since < onceWindowS) return true;
    if (flinchGap === true && facts.spareS !== null && since < facts.spareS) return true;
    return facts.gem && gemTicksPerS !== undefined && since * gemTicksPerS < ONE_TICK;
  }

  /**
   * True for a gem tick fired while a flood of gems sounds: "the gem tick is held to about ten a second, and a
   * flood of gems is one sound" (game-plan/SOUND.md l.170). The many gems that arrive at once are heard as the
   * flood's one sound and not as that sound with the ticks under it.
   */
  // PICK (l.170 says a flood is one sound, not how long a flood lasts, nor what a budget with no gem rule does):
  // a flood lasts for as long as a voice of its own cue sounds; a tick that sounds when the flood comes sounds
  // on; the rule is held where the budget hands the gem ticks a second, the other half of the plan's sentence,
  // and by no budget that leaves that out. To undo: `underFlood` returns false.
  private underFlood(facts: CueFacts): boolean {
    return facts.gem && this.floods.size > SILENT;
  }

  /** True where the budget holds the gem ticks, and so the flood that stands for them. */
  private get floodHeld(): boolean {
    return this.budget.gemTicksPerS !== undefined;
  }

  /** A voice that sounds is taken for a new one: it stops at once and holds no place. */
  private take(shot: Shot): void {
    this.forget(shot.source);
    shot.source.stop();
  }

  /** A voice is over (it played out, was cut or was taken): it holds no place among the voices counted. */
  private forget(source: SourceLike): void {
    this.floods.delete(source);
    const at = this.live.findIndex((shot) => shot.source === source);
    if (at < 0) return;
    const [shot] = this.live.splice(at, 1);
    const kept = this.shots.get(shot!.cue);
    const among = kept?.indexOf(source) ?? -1;
    if (among >= 0) kept!.splice(among, 1);
  }

  /** The oldest of the voices are taken until fewer than `cap` are left: "A new play replaces the oldest" (l.165). */
  private replace(voices: readonly Shot[], cap: number | undefined): void {
    if (cap === undefined) return;
    for (const shot of voices.slice(0, Math.max(voices.length - cap + ONE_TICK, SILENT))) this.take(shot);
  }

  /**
   * Room for a new voice of a cue played once, by the budget (game-plan/SOUND.md l.164 to l.171). False when the
   * cap of all the effects is full of voices it may not take: the firing starts no voice.
   *
   * Of the same sound, and of the mount effects, the oldest voice gives way. Of all the effects, the voice taken
   * is the oldest of the lowest group of priority that sounds, and never one of a higher group than the new
   * voice's ("A lower group never takes a voice from a higher one"), never the hurt sound's ("The hurt sound
   * always wins") and never a loop's.
   */
  // PICK (l.164, l.171 say which group may take from which, not which voice of it, nor what a loop is to the
  // count): the oldest voice of the lowest group; a loop of the effects counts among them, is asked for and held
  // as it always was, and is never taken, since a loop that is taken would stay silent for as long as its state
  // lasts. A new voice that would need more places than it may take takes none. To undo: `victims` below.
  private room(cue: string, facts: CueFacts): boolean {
    const { effectVoices, mountEffects } = this.budget;
    if (effectVoices !== undefined && facts.effect) {
      const over = this.effects - effectVoices + ONE_TICK;
      if (over > this.victims(facts).length) return false;
    }
    this.replace(this.live.filter((shot) => shot.cue === cue), sameCapOf(facts.same, this.budget));
    if (facts.mount) this.replace(this.live.filter((shot) => shot.facts.mount), mountEffects);
    if (effectVoices !== undefined && facts.effect) {
      const over = this.effects - effectVoices + ONE_TICK;
      for (const shot of this.victims(facts).slice(0, Math.max(over, SILENT))) this.take(shot);
    }
    return true;
  }

  /** The voices a new one of these facts may take, the first to go first: the lowest group, and in a group the oldest. */
  private victims(facts: CueFacts): Shot[] {
    const may = this.live.filter((shot) => shot.facts.effect && !shot.facts.hurt && shot.facts.place >= facts.place);
    // A sort keeps the order of equals: the oldest of a group stays first.
    return may.sort((a, b) => b.facts.place - a.facts.place);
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
    // PICK (l.218 names the ad; the engine is told a cover, not what covers): the rise waits under any cover,
    // the page in the background too; before the tap nothing waits. To undo: a test of the cover's name here.
    if (this.covered && this.buses && waitsForGate(cue)) this.waiting.set(cue, { at: this.now(), low });
    if (this.covered || !this.buses || !this.takes.has(cue)) return false;
    // A cue the budget hands times beats: its voices start at those times after this moment, none at once.
    const times = this.budget.beatsAtS?.[cue];
    const moment = this.now();
    if (times !== undefined && moment !== undefined) return this.ahead(cue, times, moment);
    // With no budget handed a cue is asked nothing: every firing is a voice, as it was.
    const facts = this.counted || this.timed ? factsOf(cue) : null;
    if (facts && (this.underFlood(facts) || this.tooSoon(cue, facts) || (this.counted && !this.room(cue, facts)))) return false;
    const voice = this.voice(cue, false, low);
    if (voice === null) return false;
    this.keep(cue, voice, facts);
    if (isTrack(cue)) this.sole(cue, voice);
    if (isStinger(cue)) this.sting(voice);
    if (dipsMusic(cue)) this.dip(voice);
    return true;
  }

  /**
   * A cue that beats fires ("One beat per file; code plays it twice", "At 1.0 s and 2.0 s of every boss warning",
   * game-plan/SOUND.md l.1636): a voice for each time the budget hands it, told the time of the audio context
   * that lies so many seconds after this moment. True when a beat was asked for.
   */
  // PICK (the plan names the two times of the warning; the count reads no clock and the rules send no event at
  // the second): the beats ride the audio context's own time from the moment the warning is heard, each voice
  // told its time ahead, which a browser starts to the sample. To undo: this method and its line in `fire`.
  // PICK (l.164 to l.171 say nothing of a voice that does not sound yet): a beat holds no place among the voices
  // the budget counts, takes no voice and is taken by none; it is of the highest group. To undo: a `keep` of its
  // voice in `strike`.
  private ahead(cue: string, times: readonly number[], moment: number): boolean {
    const held = this.drops.has(PAUSE_DROP);
    for (const left of times) {
      const beat: Beat = { cue, source: null, at: moment + left, left };
      this.beats.push(beat);
      if (!held) this.strike(beat, moment);
    }
    return times.length > SILENT;
  }

  /** A beat gets its voice, told its time: as far after `moment` as the beat has left. It is over when the browser says its voice is. */
  private strike(beat: Beat, moment: number): void {
    beat.at = moment + beat.left;
    beat.source = this.voice(beat.cue, false, false, beat.at);
    if (beat.source === null) {
      this.drop(beat);
      return;
    }
    beat.source.onended = () => this.drop(beat);
  }

  /** A beat is over or let go: it is held no longer. */
  private drop(beat: Beat): void {
    this.beats = this.beats.filter((other) => other !== beat);
  }

  /** The voice of a beat that has not begun is stopped unheard; true when it was. A beat that has begun plays out. */
  private unheard(beat: Beat, now: number): boolean {
    const source = beat.source;
    if (source === null || beat.at <= now) return false;
    // The browser will say the stopped voice is over: that is no end of the beat.
    source.onended = null;
    source.stop();
    beat.source = null;
    beat.left = beat.at - now;
    return true;
  }

  /**
   * The Pause begins: a beat that is still to come is stopped unheard and keeps the time it had left. The Pause
   * ends: each beat held gets a new voice, told a time as far ahead as it had left.
   */
  // PICK (the plan counts the beats' times "of every boss warning", and the warning's time stands while the game
  // is paused): the Pause holds the beats to come. To undo: the line of `stay` in `hear`.
  private stay(held: boolean): void {
    const now = this.now();
    if (now === undefined) return;
    for (const beat of [...this.beats]) {
      if (held) this.unheard(beat, now);
      else if (beat.source === null) this.strike(beat, now);
    }
  }

  /**
   * The beats still to come are let go, all of them or those of some cues: each voice that has not begun is
   * stopped unheard, each beat the Pause holds is forgotten. A beat that has begun plays out.
   */
  // PICK (the plan says not what a cover or the run's end does to a beat still to come): a cover lets them go, as
  // it drops every cue played once, whose moment is past when the cover is off; a run that ends or begins lets them
  // go (src/sound/beats.ts, hushOf). To undo: the line of `go` in `cover`, and that of `hush` in `hear`.
  private go(cues?: readonly string[]): void {
    const now = this.now();
    for (const beat of [...this.beats]) {
      if (cues !== undefined && !cues.includes(beat.cue)) continue;
      if (beat.source === null || (now !== undefined && this.unheard(beat, now))) this.drop(beat);
    }
  }

  /**
   * A voice of a cue played once is kept until it has played out (the browser says so), is cut or is taken: among
   * the voices the budget counts, and, for a cue a moment can cut short, among the voices of its cue. The time it
   * started at is kept where the budget holds a time.
   */
  private keep(cue: string, voice: SourceLike, facts: CueFacts | null): void {
    const now = this.now();
    if (now !== undefined && this.timed) this.last.set(cue, now);
    const list = isCut(cue) ? this.shots.get(cue) ?? [] : null;
    if (list) {
      this.shots.set(cue, list);
      list.push(voice);
    }
    const counted = facts !== null && this.counted;
    if (counted) this.live.push({ cue, source: voice, facts });
    const flood = facts !== null && facts.flood && this.floodHeld;
    if (flood) this.floods.add(voice);
    if (!list && !counted && !flood) return;
    voice.onended = () => {
      const at = list?.indexOf(voice) ?? -1;
      if (at >= 0) list!.splice(at, 1);
      this.forget(voice);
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
    const voice = this.shots.get(cue)?.shift();
    if (!voice) return;
    this.forget(voice);
    voice.stop();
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
   * voice, then the cues fire, those the moment names low at the rate of an elite form's move. The drops of the
   * music the moment ends and begins are taken first (src/sound/drop.ts): before the tap and under a cover too,
   * so that the music stands where it should when it is heard. Before them the beats still to come that the
   * moment lets go are let go; with the Pause's drop the beats to come are held, and struck anew when it ends.
   */
  hear(moves: { end: readonly string[]; cut?: readonly string[]; fire: readonly string[]; low?: readonly string[]; drop?: readonly Drop[]; lift?: readonly Drop[]; hush?: readonly string[] }): void {
    if (moves.hush) this.go(moves.hush);
    if (moves.drop || moves.lift) {
      const held = this.drops.has(PAUSE_DROP);
      if (this.drops.take(moves.drop ?? [], moves.lift ?? [], this.now())) this.music();
      this.dull();
      if (this.drops.has(PAUSE_DROP) !== held) this.stay(!held);
    }
    for (const cue of moves.end) this.stop(cue);
    for (const cue of moves.cut ?? []) this.cut(cue);
    for (const cue of moves.fire) this.fire(cue, moves.low?.includes(cue) ?? false);
  }

  /** How many effect voices sound now, as the budget counts them (src/sound/budget.ts). */
  get effects(): number {
    return this.live.filter((shot) => shot.facts.effect).length + this.loops.cues().filter((cue) => factsOf(cue).effect).length;
  }

  /** True while a loop has its voice. */
  sounding(cue: string): boolean {
    return this.loops.sounding(cue);
  }
}
