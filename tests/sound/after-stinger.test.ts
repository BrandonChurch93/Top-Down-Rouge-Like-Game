// AFTER THE STINGER THE SCREEN'S OWN PIECE PLAYS (game-plan/SOUND.md l.189, a PROPOSAL of the plan: "Victory and
// Defeat are one stinger each ... After the stinger the screen's own piece plays and keeps playing while the screen
// is up, S024 on Victory and S026 on Defeat (section 7)"; the music list's own words for the two, the column
// `where`: "While the Victory screen is up, after the clear stinger", "While the Defeat screen is up, after the
// defeat stinger").
//
// HIS RULING (the lead's mail cm209 of Dec 12, 2026): "you pick your next piece inside your own folders, with its
// reason in your record, and build on ... the next sweep of your own folders for a rule of the plan that no test
// holds, a failing test first."
//
// READ BEFORE THE TEST (the tree of fbfc7ab5): the pairing fires a stinger at the run's end and the screen's own
// track when its screen stands, each by a line of its own. Nothing makes the track wait: where the screen stands
// while the stinger still sounds (the list's own words for the defeat stinger: "as Defeat opens") the two sound at
// one time, the track under its stinger. One track plays at a time (tests/sound/one-track.test.ts), and a stinger
// is no track: that rule does not part them.
//
// No number of the game is typed here: the two tracks are read from the plan's own line and from the list's
// words, the stingers from the list's `kind`, the lines from the pairing. The times are made ones of this file.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand; the tracks the plan's line names are the tracks whose row of the list says
//       "after the ... stinger", each a track that loops; the list has stingers.
//   (B) THE SOUND'S DOOR tells them: `afterStinger` is true for those tracks and for no other cue of the list,
//       `isStinger` for the stingers of the music list and for no other.
//   (C) THE TRACK WAITS: fired while a stinger sounds it has no voice; when the stinger's voice is over it has its
//       one voice, made at that moment; asked again it has no second.
//   (D) NOTHING TO WAIT FOR: with no stinger fired, with the stinger over, with no file for the stinger, and with
//       a stinger dropped under a cover, the track has its voice at once.
//   (E) NO OTHER TRACK WAITS for a stinger; and a stinger that begins while such a track sounds takes no voice
//       from it and gives it no second.
//   (F) TWO STINGERS: the track waits until the last is over. A TRACK ASKED AND ENDED before the stinger is over
//       (its screen was left) gets no voice when it is over.
//   (G) THROUGH THE SOUND'S OWN MOVES: the stinger's line of the pairing, then the track's: no voice of the track
//       until the stinger is over.
//   (H) WITH THE PLAN'S BUDGET as the data stands the same holds.
//
// PICKS of the cure (src/sound/tracks.ts, src/sound/engine.ts), each the reading easiest to undo, for the first
// listening stop; they go on from the sixty-four of tests/sound/sets.test.ts:
//  65. WHICH TRACKS: those whose row of the music list says so in its own words ("after the ... stinger", the
//      column `where`); no id is typed. To undo: `afterStinger` of src/sound/tracks.ts.
//  66. WHICH STINGER: any stinger of the music list that sounds. The list calls them "the clear stinger" (two rows
//      are stingers of a clear) and "the defeat stinger", names and not ids. To undo: a table of the names.
//  67. WHEN A STINGER IS OVER: when the browser says its voice is (the voice's `onended`), as the engine knows of
//      every voice; no clock is read and no length of a file. To undo: `sting` of the engine.
//  68. A TRACK THAT WAITS is asked for, as a loop before its file is: what ends it (src/sound/ends.json: its
//      screen is left) ends the asking, and it gets no voice. It waits for its voice alone: a stinger that begins
//      while it sounds (the reveal's, "the menu or victory music dips under it") stops nothing.
//
// NOT HELD, each said: what a real browser sounds like (no file of music exists; ElevenLabs is 0); that the
// stinger and the screen fall as the list says in a real sitting (the app's own lines send them); a track played
// once that the list would put after a stinger (the list has none: (A) holds each is a loop).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList } from '../../src/data/index';
import * as door from '../../src/sound/index';
import { ANY, CUE_IDS, SoundEngine, isLoop, movesOf, pairing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, Signal, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own line (game-plan/SOUND.md l.189), with the two tracks it names. */
const PLAN_LINE = /After the stinger the screen's own piece plays and keeps playing while the screen is up, ([A-Z]\d+) on Victory and ([A-Z]\d+) on Defeat/;
/** The music list's own words, in its column `where`, of a track that plays after a stinger. */
const AFTER_WORDS = /\bafter the ([a-z]+) stinger\b/;

/** The music list by cue, and the word of its column `kind` for a track (a stinger is the other). */
const music = musicList as unknown as Readonly<Record<string, Record<string, string | number | null>>>;
const TRACK_KIND = 'track';
const whereOf = (cue: string): string => String(music[cue]!['where']);
const tracks = Object.keys(music).filter((cue) => music[cue]!['kind'] === TRACK_KIND);
const stingers = Object.keys(music).filter((cue) => music[cue]!['kind'] !== TRACK_KIND);
/** The tracks the list puts after a stinger, and every other track. */
const after = tracks.filter((cue) => AFTER_WORDS.test(whereOf(cue)));
const others = tracks.filter((cue) => !after.includes(cue));

/** The two readers of the cure, as the sound's door hands them once it is in: absent before it. */
const readers = door as unknown as { afterStinger?: (cue: string) => boolean; isStinger?: (cue: string) => boolean };

/** A made reading of the audio context's own time, in seconds, and a made step of it. */
const NOW_S = 12;
const STEP_S = 5;
const FULL = 1;
/** One, none: counts of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;

/** A made voice: when it was made, the times it was started at, each stop it was told, and whether the browser said it is over. */
interface FakeSource extends SourceLike { made: number; starts: (number | undefined)[]; stops: (number | undefined)[]; over: boolean }

/** A made browser: it tells the context's time; its volumes know no ramp, so a voice that ends stops at once. */
class FakeContext implements ContextLike {
  state = 'running';
  clock = NOW_S;
  readonly destination = { way: 'out' };
  readonly sources: FakeSource[] = [];
  get currentTime(): number {
    return this.clock;
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: FULL }, connect: (to) => to };
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, made: this.clock, starts: [], stops: [], over: false,
      connect: (to) => to,
      start(at?: number) { this.starts.push(at); },
      stop(at?: number) { this.stops.push(at); },
    };
    this.sources.push(source);
    return source;
  }
}

/** The cue a made voice plays: every buffer of this file says its cue. */
const cueOf = (source: FakeSource): string => (source.buffer as { cue: string }).cue;

/** An engine over a made browser, tapped, with a file for every cue of the music list but those named. */
function engine(budget: SoundBudget, without: readonly string[] = []) {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  for (const cue of Object.keys(music)) if (!without.includes(cue)) sound.hold(cue, { cue });
  const pass = (): void => { context.clock += STEP_S; };
  const voices = (cue: string): FakeSource[] => context.sources.filter((source) => cueOf(source) === cue);
  /** True for a voice that sounds: it was started, the browser has not said it is over and it was told no stop. */
  const sounds = (source: FakeSource): boolean => source.starts.length > NONE && !source.over && source.stops.length === NONE;
  /** The cues that sound now, a cue as often as it has voices, in the order the voices were made. */
  const heard = (): string[] => context.sources.filter(sounds).map(cueOf);
  /** The browser says a voice is over: it played out. */
  const over = (source: FakeSource): void => {
    source.over = true;
    source.onended?.(undefined as never);
  };
  /** The one voice of a cue that sounds. */
  const voiceOf = (cue: string): FakeSource => {
    const found = voices(cue).filter(sounds);
    expect(found.length, `${cue}: one voice that sounds`).toBe(ONE);
    return found[NONE]!;
  };
  return { sound, context, pass, voices, heard, over, voiceOf };
}

/** The track waits for the stinger and gets its one voice as the stinger's is over. */
function waits(of: ReturnType<typeof engine>, track: string, stinger: string): void {
  const what = `${track} after ${stinger}`;
  expect(of.sound.fire(stinger), `${what}: the stinger has a voice`).toBe(true);
  of.pass();
  expect(of.sound.fire(track), `${what}: the track is given no voice while the stinger sounds`).toBe(false);
  expect(of.heard(), `${what}: while the stinger sounds`).toEqual([stinger]);
  expect(of.sound.sounding(track), what).toBe(false);
  of.pass();
  expect(of.heard(), `${what}: later, the stinger not over`).toEqual([stinger]);
  const end = of.context.clock;
  of.over(of.voiceOf(stinger));
  expect(of.heard(), `${what}: the stinger over`).toEqual([track]);
  expect(of.sound.sounding(track), what).toBe(true);
  expect(of.voices(track).map((voice) => voice.made), `${what}: its one voice is made as the stinger is over`).toEqual([end]);
  of.pass();
  of.sound.fire(track);
  expect(of.voices(track).length, `${what}: asked again, no second voice`).toBe(ONE);
}

/** The lines of the pairing of a cue that name no `any` part: each is a signal as it stands. */
const signalsOf = (cue: string): Signal[] => (pairing[cue] ?? []).filter((pair) => !pair.key.includes(ANY)).map((pair) => ({ trigger: pair.trigger, key: pair.key }));

describe('after the stinger the screen\'s own piece plays', () => {
  it('(A) the plan\'s words stand; the tracks its line names are the tracks the list puts after a stinger, each a loop', () => {
    const named = PLAN_LINE.exec(PLAN);
    expect(named, 'the plan\'s line').not.toBeNull();
    const [, victory, defeat] = named as unknown as [string, string, string];
    expect(after.length).toBeGreaterThan(NONE);
    expect([...after].sort()).toEqual([victory, defeat].sort());
    for (const cue of after) expect(isLoop(cue), cue).toBe(true);
    expect(stingers.length).toBeGreaterThan(NONE);
    expect(others.length).toBeGreaterThan(NONE);
    for (const cue of stingers) expect(isLoop(cue), cue).toBe(false);
    console.log(`after a stinger: ${after.map((cue) => `${cue} ("${AFTER_WORDS.exec(whereOf(cue))![NONE]}")`).join(', ')}; ${stingers.length} stingers of the music list (${stingers.join(', ')}); ${others.length} other tracks`);
  });

  it('(B) the sound\'s door tells the tracks that play after a stinger, and the stingers', () => {
    expect(readers.afterStinger, 'the door hands `afterStinger`').toBeTypeOf('function');
    expect(readers.isStinger, 'the door hands `isStinger`').toBeTypeOf('function');
    const all = [...new Set([...CUE_IDS, ...Object.keys(music)])];
    expect(all.filter((cue) => readers.afterStinger!(cue))).toEqual(all.filter((cue) => after.includes(cue)));
    expect(all.filter((cue) => readers.isStinger!(cue))).toEqual(all.filter((cue) => stingers.includes(cue)));
    expect(readers.afterStinger!('no cue of the list')).toBe(false);
    expect(readers.isStinger!('no cue of the list')).toBe(false);
  });

  it('(C) fired while a stinger sounds the track has no voice; as the stinger\'s voice is over it has its one voice', () => {
    for (const track of after) for (const stinger of stingers) waits(engine({}), track, stinger);
  });

  it('(D) with no stinger that sounds the track has its voice at once', () => {
    for (const track of after) {
      const none = engine({});
      expect(none.sound.fire(track), `${track}: no stinger fired`).toBe(true);
      expect(none.heard()).toEqual([track]);
      for (const stinger of stingers) {
        const done = engine({});
        expect(done.sound.fire(stinger)).toBe(true);
        done.over(done.voiceOf(stinger));
        expect(done.sound.fire(track), `${track}: ${stinger} over before`).toBe(true);
        expect(done.heard()).toEqual([track]);

        const silent = engine({}, [stinger]);
        expect(silent.sound.fire(stinger), `${stinger}: no file, no voice`).toBe(false);
        expect(silent.sound.fire(track), `${track}: ${stinger} has no file`).toBe(true);
        expect(silent.heard()).toEqual([track]);

        const covered = engine({});
        covered.sound.cover();
        expect(covered.sound.fire(stinger), `${stinger}: dropped under a cover`).toBe(false);
        covered.sound.uncover();
        expect(covered.sound.fire(track), `${track}: ${stinger} was dropped under a cover`).toBe(true);
        expect(covered.heard()).toEqual([track]);
      }
    }
  });

  it('(E) no other track waits for a stinger; a stinger that begins while a track after a stinger sounds takes no voice from it', () => {
    for (const stinger of stingers) {
      for (const track of others) {
        const of = engine({});
        expect(of.sound.fire(stinger)).toBe(true);
        expect(of.sound.fire(track), `${track} under ${stinger}`).toBe(true);
        expect(of.heard(), `${track} under ${stinger}`).toEqual([stinger, track]);
      }
      for (const track of after) {
        const of = engine({});
        expect(of.sound.fire(track)).toBe(true);
        expect(of.sound.fire(stinger), `${stinger} over ${track}`).toBe(true);
        expect(of.heard(), `${stinger} over ${track}`).toEqual([track, stinger]);
        of.over(of.voiceOf(stinger));
        expect(of.heard(), `${track}: ${stinger} over`).toEqual([track]);
        expect(of.voices(track).length, `${track}: no second voice`).toBe(ONE);
      }
    }
  });

  it('(F) of two stingers the track waits for the last; a track asked and ended before the stinger is over gets no voice', () => {
    expect(stingers.length).toBeGreaterThan(ONE);
    const [first, second] = stingers as [string, string];
    for (const track of after) {
      const two = engine({});
      expect(two.sound.fire(first)).toBe(true);
      expect(two.sound.fire(second)).toBe(true);
      expect(two.sound.fire(track), `${track}: two stingers sound`).toBe(false);
      two.over(two.voiceOf(first));
      expect(two.heard(), `${track}: ${first} over, ${second} not`).toEqual([second]);
      two.pass();
      const end = two.context.clock;
      two.over(two.voiceOf(second));
      expect(two.heard(), `${track}: both over`).toEqual([track]);
      expect(two.voices(track).map((voice) => voice.made)).toEqual([end]);

      const left = engine({});
      expect(left.sound.fire(first)).toBe(true);
      expect(left.sound.fire(track)).toBe(false);
      left.sound.stop(track);
      left.over(left.voiceOf(first));
      expect(left.heard(), `${track}: asked, ended, then ${first} over`).toEqual([]);
      expect(left.voices(track).length, `${track}: asked and ended`).toBe(NONE);
    }
  });

  it('(G) through the sound\'s own moves: the stinger\'s line, then the track\'s: no voice of the track until the stinger is over', () => {
    const pairs: string[] = [];
    for (const track of after) {
      const screens = signalsOf(track);
      expect(screens.length, `${track}: a line of the pairing that is a signal as it stands`).toBeGreaterThan(NONE);
      for (const stinger of stingers) {
        for (const moment of signalsOf(stinger)) {
          for (const screen of screens) {
            const of = engine({});
            of.sound.hear(movesOf([moment]));
            expect(of.heard(), `${moment.trigger} ${moment.key}`).toEqual([stinger]);
            of.sound.hear(movesOf([screen]));
            expect(of.heard(), `${screen.trigger} ${screen.key} under ${stinger}`).toEqual([stinger]);
            of.over(of.voiceOf(stinger));
            expect(of.heard(), `${screen.trigger} ${screen.key}: ${stinger} over`).toEqual([track]);
            pairs.push(`${stinger} (${moment.trigger} ${moment.key}) then ${track} (${screen.trigger} ${screen.key})`);
          }
        }
      }
    }
    expect(pairs.length).toBeGreaterThan(NONE);
    console.log(`through the moves, ${pairs.length}: ${pairs.join('; ')}`);
  });

  it('(H) with the plan\'s budget as the data stands the track waits the same', () => {
    for (const track of after) for (const stinger of stingers) waits(engine(planBudget()), track, stinger);
  });
});
