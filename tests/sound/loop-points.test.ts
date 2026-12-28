// A LOOP IS LOOPED BETWEEN ITS TWO LOOP POINTS (game-plan/SOUND.md l.215, a PROPOSAL of the plan: "Every sound is
// decoded into memory before the first fight and played from there. A loop is looped in memory, between two loop
// points that a build script measures and writes beside the file, so that it repeats with no gap."; kit/06-ASSETS.md
// l.339, of a supplied track: "with the start and the loop points written beside it (5.8, point 3)").
//
// HIS RULING (the lead's mail cm209 of Dec 12, 2026): "you pick your next piece inside your own folders, with its
// reason in your record, and build on ... the next sweep of your own folders for a rule of the plan that no test
// holds, a failing test first."
//
// READ BEFORE THE TEST (the tree of 59aef3b8): a loop's voice is told to loop (src/sound/engine.ts, `voice`:
// `source.loop = loop`) and nothing else; `hold(cue, buffer)` takes a buffer and no point; no file of src/sound and
// no test of tests/sound names a loop point. An MP3 (l.214: "Every file is an MP3") carries a little silence at
// its head and its end, so a buffer looped whole repeats WITH a gap: the plan's two points are what closes it.
//
// No file of sound exists today and no build script of sound: no point is measured, so none stands in the data
// and none in src, and this file types none of the game. The points it rides with are made ones of its own,
// handed beside a made buffer, as whoever one day holds a file will hand the measured ones.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand; the list has loops of the effects, tracks that loop and cues played once.
//   (B) EVERY LOOP OF THE LIST, held with two points: its one voice loops, and is told the two points as they
//       were handed, each cue its own, before the voice starts.
//   (C) WITH NO POINT HANDED every loop's voice loops and is told no point: the whole buffer, as before.
//   (D) A CUE PLAYED ONCE, held with two points: its voice does not loop and is told no point.
//   (E) THE POINTS GO WITH THE BUFFER: a buffer laid in again with other points gives the next voice the new
//       ones, and one laid in again with none gives it none; the voice that sounds keeps what it was told.
//   (F) A LOOP ASKED FOR BEFORE IT COULD SOUND (before its buffer, before the tap) gets its voice with the points.
//   (G) POINTS THAT MAKE NO LOOP are told to no voice, and the whole buffer loops; a start at the buffer's very
//       beginning is a loop point as any other.
//   (H) UNDER THE PLAN'S BUDGET as under none.
//
// PICKS of the cure (src/sound/engine.ts), each the reading easiest to undo, for the first listening stop; they go
// on from the forty-four of tests/sound/cover-fade.test.ts:
//  45. THE POINTS ARE HANDED BESIDE THE BUFFER by whoever holds the file ("writes beside the file"): the engine
//      reads no file. They are seconds of the buffer, the unit in which a browser's voice takes them (STATED, not
//      read today: an AudioBufferSourceNode has `loopStart` and `loopEnd`, in seconds).
//  46. NO POINT HANDED: the whole buffer loops, as before. That is every loop of today: no file exists.
//  47. A CUE PLAYED ONCE is told no point, handed or not.
//  48. THE POINTS GO WITH THE BUFFER: a buffer laid in again brings its own or none; a voice that already sounds
//      keeps what it was told.
//  49. POINTS THAT MAKE NO LOOP (the end not after the start, a start before the buffer begins, a thing that is no
//      number or has no end) are told to no voice: the whole buffer loops, and nothing is thrown.
//
// NOT HELD, each said: that a build script measures the points and writes them beside the file (no file and no
// script of sound today); "the start" of kit/06-ASSETS.md l.339 (where a track begins to play is no loop point);
// an end past the buffer's own length (the engine knows no length; the browser's own rule); "no gap at the join"
// by ear (game-plan/SOUND.md l.224, a test on real phones; nothing is heard; ElevenLabs is 0).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList } from '../../src/data/index';
import { CUE_IDS, LOOP_CUES, SoundEngine, isLoop, isTrack, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
const KIT = readFileSync(join(ROOT, 'archive/pre-mvp/kit/06-ASSETS.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.215). */
const LOOP_WORDS = 'A loop is looped in memory, between two loop points that a build script measures and writes beside the file, so that it repeats with no gap.';
/** The kit's own words (kit/06-ASSETS.md l.339). */
const KIT_WORDS = 'with the start and the loop points written beside it';

/** Counts of a test, not numbers of the game. */
const NONE = 0;
const ONE = 1;
const FULL = 1;
/** Made seconds of this file, not the game's and not a file's: where a made buffer's loop begins and ends. */
const START_S = 2;
const END_S = 30;
/** A made step, in seconds, by which the made points of one cue stand apart from the next cue's. */
const STEP_S = 0.25;

/** The two points of a loop as the cure takes them beside the buffer: seconds of the buffer. */
interface Points { startS: number; endS: number }
/** `hold` as the cure makes it: the buffer, and beside it the points where a file has them. */
type Hold = (cue: string, buffer: unknown, points?: Points) => void;

/** What a voice was told of its loop at the moment it started. */
interface Told { loop: boolean; loopStart: number | undefined; loopEnd: number | undefined }
interface FakeSource extends SourceLike {
  /** As an AudioBufferSourceNode has them; left out by this stand-in until someone tells them. */
  loopStart?: number;
  loopEnd?: number;
  started: number;
  stopped: number;
  atStart: Told | null;
}

/** A stand-in for the browser's audio context: it keeps every voice made. It tells no time, as a plain one. */
class FakeContext implements ContextLike {
  state = 'running';
  readonly destination = { way: 'out' };
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    this.state = 'running';
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: FULL }, connect: (to) => to };
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, started: NONE, stopped: NONE, atStart: null,
      connect: (to) => to,
      start() {
        this.started++;
        this.atStart = { loop: this.loop, loopStart: this.loopStart, loopEnd: this.loopEnd };
      },
      stop() { this.stopped++; },
    };
    this.sources.push(source);
    return source;
  }
}

/** A made buffer of each cue, one and the same however often it is asked: a voice is known by the buffer it plays. */
const buffers = new Map<string, { of: string }>();
const bufferOf = (cue: string): { of: string } => {
  const made = buffers.get(cue) ?? { of: cue };
  buffers.set(cue, made);
  return made;
};

/** The made points of the nth cue of a list: each cue its own, so that none can pass for another's. */
const pointsOf = (nth: number): Points => ({ startS: START_S + nth * STEP_S, endS: END_S + nth * STEP_S });
const POINTS = pointsOf(NONE);
const OTHER = pointsOf(ONE);

/** An engine over a made browser, after its tap unless the test taps it: under no budget, or under the plan's. */
function engine(planned = false, tapped = true) {
  const context = new FakeContext();
  const sound = planned ? new SoundEngine(() => context) : new SoundEngine(() => context, planLevels(), {} as SoundBudget);
  if (tapped) sound.tap();
  /** The cue's buffer is laid in, with points beside it or with none. */
  const hold = (cue: string, points?: Points): void => (sound.hold as Hold).call(sound, cue, bufferOf(cue), points);
  /** The voices made for a cue, oldest first. */
  const voices = (cue: string): FakeSource[] => context.sources.filter((source) => source.buffer === bufferOf(cue));
  /** Every voice the made browser was asked for, whatever it plays: one made with another buffer, or with none, is among them. */
  const all = (): FakeSource[] => context.sources;
  return { sound, hold, voices, all };
}

/** What a voice that loops between two points was told when it started. */
const between = (points: Points): Told => ({ loop: true, loopStart: points.startS, loopEnd: points.endS });
/** What a voice that loops its whole buffer was told when it started: no point. */
const WHOLE: Told = { loop: true, loopStart: undefined, loopEnd: undefined };
/** What a voice played once was told when it started: no loop and no point. */
const ONCE: Told = { loop: false, loopStart: undefined, loopEnd: undefined };

const effectLoops = LOOP_CUES.filter((cue) => !(cue in musicList));
const loopTracks = LOOP_CUES.filter(isTrack);
const onceCues = CUE_IDS.filter((cue) => !isLoop(cue));
const onceTracks = onceCues.filter(isTrack);
const aLoop = effectLoops[NONE]!;
const aLoopTrack = loopTracks[NONE]!;

describe('the plan\'s words of the loop points', () => {
  it('(A) the plan\'s words stand; the list has loops of the effects, tracks that loop and cues played once', () => {
    expect(PLAN).toContain(LOOP_WORDS);
    expect(KIT).toContain(KIT_WORDS);
    expect(effectLoops.length).toBeGreaterThan(NONE);
    expect(loopTracks.length).toBeGreaterThan(NONE);
    expect(onceTracks.length).toBeGreaterThan(NONE);
    expect(onceCues.length).toBeGreaterThan(onceTracks.length);
    expect(POINTS.endS).toBeGreaterThan(POINTS.startS);
    console.log(`the sound list: ${LOOP_CUES.length} loops (${effectLoops.length} of the effects, ${loopTracks.length} tracks that loop), ${onceCues.length} cues played once (${onceTracks.length} of them tracks)`);
  });
});

describe('a loop is looped between the two points handed beside its buffer', () => {
  it('(B) every loop of the list, held with two points: its one voice loops and was told its own two points before it started', () => {
    const { sound, hold, voices } = engine();
    LOOP_CUES.forEach((cue, nth) => hold(cue, pointsOf(nth)));
    LOOP_CUES.forEach((cue, nth) => {
      sound.fire(cue);
      const made = voices(cue);
      expect(made.length, cue).toBe(ONE);
      expect(made[NONE]!.started, cue).toBe(ONE);
      expect(made[NONE]!.atStart, cue).toEqual(between(pointsOf(nth)));
    });
  });

  it('(C) with no point handed every loop\'s voice loops and is told no point: the whole buffer, as before', () => {
    const { sound, hold, voices } = engine();
    for (const cue of LOOP_CUES) hold(cue);
    for (const cue of LOOP_CUES) {
      sound.fire(cue);
      const made = voices(cue);
      expect(made.length, cue).toBe(ONE);
      expect(made[NONE]!.atStart, cue).toEqual(WHOLE);
      expect('loopStart' in made[NONE]!, cue).toBe(false);
      expect('loopEnd' in made[NONE]!, cue).toBe(false);
    }
  });

  it('(D) a cue played once, held with two points: its voice does not loop and is told no point', () => {
    const { sound, hold, voices } = engine();
    onceCues.forEach((cue, nth) => hold(cue, pointsOf(nth)));
    for (const cue of onceCues) {
      expect(sound.fire(cue), cue).toBe(true);
      const made = voices(cue);
      expect(made.length, cue).toBe(ONE);
      expect(made[NONE]!.atStart, cue).toEqual(ONCE);
      expect('loopStart' in made[NONE]!, cue).toBe(false);
      expect('loopEnd' in made[NONE]!, cue).toBe(false);
    }
  });

  it('(E) the points go with the buffer: laid in again with other points the next voice has the new ones, with none it has none; the voice that sounds keeps its own', () => {
    for (const cue of [aLoop, aLoopTrack]) {
      const { sound, hold, voices } = engine();
      hold(cue, POINTS);
      sound.fire(cue);
      // Laid in again while it sounds: no second voice, and the one that sounds is told nothing new.
      hold(cue, OTHER);
      expect(voices(cue).length, cue).toBe(ONE);
      expect(voices(cue)[NONE]!.loopStart, cue).toBe(POINTS.startS);
      expect(voices(cue)[NONE]!.loopEnd, cue).toBe(POINTS.endS);
      sound.stop(cue);
      sound.fire(cue);
      expect(voices(cue).map((voice) => voice.atStart), cue).toEqual([between(POINTS), between(OTHER)]);
      sound.stop(cue);
      hold(cue);
      sound.fire(cue);
      expect(voices(cue).map((voice) => voice.atStart), cue).toEqual([between(POINTS), between(OTHER), WHOLE]);
    }
  });

  it('(F) a loop asked for before it had a buffer gets its voice with the points when the buffer is laid in', () => {
    for (const cue of [aLoop, aLoopTrack]) {
      const { sound, hold, voices, all } = engine();
      expect(sound.fire(cue), cue).toBe(false);
      // No voice at all, whatever it would play: the engine has not been handed the cue's buffer yet, so a voice made
      // by now could not be known by that buffer.
      expect(all().length, cue).toBe(NONE);
      hold(cue, POINTS);
      expect(voices(cue).map((voice) => voice.atStart), cue).toEqual([between(POINTS)]);
    }
  });

  it('(F) a loop asked for before the tap gets its voice with the points at the tap', () => {
    for (const cue of [aLoop, aLoopTrack]) {
      const { sound, hold, voices } = engine(false, false);
      hold(cue, POINTS);
      expect(sound.fire(cue), cue).toBe(false);
      expect(voices(cue).length, cue).toBe(NONE);
      sound.tap();
      expect(voices(cue).map((voice) => voice.atStart), cue).toEqual([between(POINTS)]);
    }
  });

  it('(G) points that make no loop are told to no voice and the whole buffer loops, whatever was handed before', () => {
    const noLoop: readonly [string, Points][] = [
      ['the end at the start', { startS: START_S, endS: START_S }],
      ['the end before the start', { startS: END_S, endS: START_S }],
      ['a start before the buffer begins', { startS: -START_S, endS: END_S }],
      ['a start that is no number', { startS: Number.NaN, endS: END_S }],
      ['an end that is no number', { startS: START_S, endS: Number.NaN }],
      ['an end with no end', { startS: START_S, endS: Number.POSITIVE_INFINITY }],
    ];
    for (const [what, points] of noLoop) {
      for (const cue of [aLoop, aLoopTrack]) {
        const { sound, hold, voices } = engine();
        // Good points first, then the buffer laid in again with the ones that make no loop.
        hold(cue, POINTS);
        expect(() => hold(cue, points), what).not.toThrow();
        sound.fire(cue);
        expect(voices(cue).map((voice) => voice.atStart), `${cue}: ${what}`).toEqual([WHOLE]);
      }
    }
  });

  it('(G) a start at the buffer\'s very beginning is a loop point as any other', () => {
    const fromTheBeginning: Points = { startS: NONE, endS: END_S };
    for (const cue of [aLoop, aLoopTrack]) {
      const { sound, hold, voices } = engine();
      hold(cue, fromTheBeginning);
      sound.fire(cue);
      expect(voices(cue).map((voice) => voice.atStart), cue).toEqual([between(fromTheBeginning)]);
    }
  });

  it('(H) under the plan\'s budget as under none: a loop of the effects and a track that loops are told their points', () => {
    const { sound, hold, voices } = engine(true);
    hold(aLoop, POINTS);
    hold(aLoopTrack, OTHER);
    sound.fire(aLoop);
    sound.fire(aLoopTrack);
    expect(voices(aLoop).map((voice) => voice.atStart)).toEqual([between(POINTS)]);
    expect(voices(aLoopTrack).map((voice) => voice.atStart)).toEqual([between(OTHER)]);
  });
});
