// ONE TRACK PLAYS AT A TIME, AND A CHANGE OF TRACK IS A FADE OUT AND A FADE IN (game-plan/SOUND.md l.184, a
// PROPOSAL of the plan: "one track plays at a time: the land's track in a level, the boss track from ring lock to
// the boss's death, the lord track in a lord fight, the home track in the menus. The changes are made in code (a
// fade out, a fade in) and cost no credit."; the music list's own words for a land's track, l.1681 to l.1688:
// "Fades in at level start and plays through the level").
//
// HIS RULING (the lead's mail cm209 of Dec 12, 2026): "you pick your next piece inside your own folders, with its
// reason in your record, and build on ... the next sweep of your own folders for a rule of the plan that no test
// holds, a failing test first."
// THE DATA'S BUILDER (his mail of Dec 12, 2026, 4:14 AM MT, STATED by him, working picks with no row): the names
// of the two fades are sound_music_fade_in_s and sound_music_fade_out_s, apart from sound_cleared_fade_ms.
// THE LEAD (his mail cm228 of Dec 12, 2026, of a thing the plan gives no number): "the data reads its numbers from
// the plan alone; where its name holds no number nothing is dulled, and your tests carry their own."
//
// READ BEFORE THE TEST (the tree of 16018388): every track of the music list but one is a loop, and the data ends
// it where another track begins (src/sound/ends.json). One track is played once (the ending's, "it plays once
// and holds its last chord until `CONTINUE`") and no line ends it: when the next track begins it would sound on
// under it for as long as its file lasts. Nothing in the engine held one track at a time; a track ended by the
// loops' ramp and none began by one.
//
// The plan gives the fades no number, so none stands anywhere today and this file types none of the game: the
// times it rides with are made ones of its own, handed in a made budget, and the day the data holds either name
// the plan's budget reads it with no turn of the code.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand; the list has tracks that loop and a track played once; a land's track "fades in".
//   (B) THE NAMES OF THE TWO FADES are the data's builder's, in a table of their own; the plan's budget hands
//       each the day the data holds its name and not before.
//   (C) ONE AT A TIME, whatever the data says: of any two tracks of the list, when the second gets its voice the
//       first has none, and it does not come back when its file is laid in again.
//   (D) A TRACK ASKED FOR AGAIN: a track that loops keeps its one voice; a track played once that is fired again
//       while it sounds has one voice, the new one.
//   (E) NOTHING ELSE IS A TRACK: a stinger of the music list, a loop of the effects and a cue played once end no
//       track and are ended by none.
//   (F) THE FADE OUT: where the budget hands its time a track's own volume runs in a straight line from where it
//       stands to nothing over it and its voice stops at the end, whether its own end or another track's beginning
//       ended it; a loop that is no track ends by the loops' ramp; with no fade out handed a track ends by the
//       loops' ramp, as before, and with neither at once.
//   (G) THE FADE IN: where the budget hands its time a track's voice starts at once, at nothing, and its own volume
//       runs in a straight line to its full over it; nothing else fades in; with none handed a track begins at
//       its full and its volume is told nothing, as before.
//   (H) A CHANGE: the one runs out while the other runs in; a track ended on its way in runs out from where it
//       stands and never back up.
//   (I) A BROWSER whose context tells no time, or whose volumes know no ramp: a track begins at its full and ends
//       at once, and one track still plays at a time.
//   (J) THE PLAN'S BUDGET of today fades a track in only if the data holds the name.
//   (K) THROUGH THE SOUND'S OWN MOVES: the track played once is fired by its line of the pairing and ended by no
//       line; the next track's line fires it, and the engine then sounds that one alone.
//
// PICKS of the cure (src/sound/engine.ts, src/sound/budget.ts), each the reading easiest to undo, for the first
// listening stop; they go on from the twenty-five of tests/sound/limiter.test.ts and tests/sound/plan-budget.test.ts:
//  26. WHO HOLDS THE RULE: the engine, at the moment a track gets its voice, for every track of the music list (the
//      data's `kind`, not an id), whatever the pairing and the ends say: the plan's "The changes are made in code".
//      The data's ends stand as they are. To undo: `only` of the engine.
//  27. WHICH OF TWO: the track that gets its voice last plays; the other's voice ends and a loop is asked for no
//      longer, so that it does not start again under the new one.
//  28. EVERY TRACK FADES IN, not the lands' alone (the list says "Fades in" of the lands' tracks; l.184 says it of
//      "the changes"), where the budget hands the time; a stinger never.
//  29. THE WAY OF A FADE: a straight line of the track's own volume on the audio context's own time, as a loop's
//      ramp (the pick of src/sound/engine.ts, `end`); the fade in starts at nothing and ends at the volume as the
//      browser made it, no number typed for "full".
//  30. WITH NO FADE OUT HANDED a track ends as a loop ends, by the loops' ramp where the budget hands one (today's
//      way), a track played once too.
//  31. UNTIL THE DATA HOLDS THE NAMES nothing fades in and a track ends as before: no number is typed.
//
// NOT HELD, each said: what a real browser sounds like (no file of music exists; ElevenLabs is 0); whether two
// lines of the data can ask two tracks at one moment through a whole run (the engine holds the rule either way);
// the count of a run (src/sound/count.ts) is not turned: it counts what is fired, and sounds nothing.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, views } from '../../src/data/index';
import * as door from '../../src/sound/index';
import { ANY, BUDGET_NAMES, BUDGET_OWED, BUDGET_TO_COME, BUDGET_WAITS, CUE_IDS, CUT_CUES, LOOP_CUES, SoundEngine, ends, isLoop, movesOf, pairing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, ParamLike, Signal, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.184). */
const ONE_WORDS = 'one track plays at a time';
const CHANGE_WORDS = 'The changes are made in code (a fade out, a fade in)';
/** The music list's own words of a land's track (the column `where`). */
const FADES_IN_WORDS = 'Fades in at level start';

/** The names the data's builder gave (his mail of Dec 12, 2026, 4:14 AM MT), by the budget's thing. */
const FADE_NAMES = { musicFadeInS: 'sound_music_fade_in_s', musicFadeOutS: 'sound_music_fade_out_s' } as const;
type Fade = keyof typeof FADE_NAMES;
/** The table of the fades' names, as the sound's door hands it once the cure is in: absent before it. */
const FADES = (door as unknown as { BUDGET_FADES?: Readonly<Record<string, string>> }).BUDGET_FADES;
const prose = views.prose as unknown as Record<string, { value?: number } | undefined>;

/** The music list by cue, and the word of its column `kind` for a track (a stinger is the other). */
const music = musicList as unknown as Readonly<Record<string, Record<string, string | number | null>>>;
const TRACK_KIND = 'track';
const tracks = Object.keys(music).filter((cue) => music[cue]!['kind'] === TRACK_KIND);
const stingers = Object.keys(music).filter((cue) => music[cue]!['kind'] !== TRACK_KIND);
const loopTracks = tracks.filter(isLoop);
const onceTracks = tracks.filter((cue) => !isLoop(cue));
/** A loop of the effects and a cue played once, neither of the music. */
const aLoop = LOOP_CUES.find((cue) => !(cue in musicList))!;
const aCue = CUE_IDS.find((cue) => !(cue in musicList) && !isLoop(cue) && !CUT_CUES.includes(cue))!;

/** A made reading of the audio context's own time, in seconds, and a made step of it longer than every time of this file. */
const NOW_S = 12;
const LONG_S = 50;
/**
 * Made times of this file, in seconds, not the plan's: a fade in, a fade out and a ramp of the loops, no two the
 * same, the fade out longer than half the fade in.
 */
const MADE_IN_S = 2;
const MADE_OUT_S = 3;
const MADE_RAMP_S = 0.25;
/** A made value the data might one day hold under a name: any number. */
const MADE_VALUE = 1.75;
/** The three volumes the engine makes at its tap, in the order it makes them: the master, the effects, the music. */
const BUSES = 3;
const MUSIC = 2;
const FULL = 1;
/** One, none, a half, two: counts and shares of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;
const HALF = 0.5;
const TWO = 2;
/** How near two volumes are that are the same but for the rounding of a share. */
const DIGITS = 9;

/** A write of a value: it holds from a time on, or is reached at a time by a straight line. */
interface Step { kind: 'set' | 'ramp'; value: number; at: number }

/** A stand-in for an AudioParam that keeps what it was told and reads its value as the browser would at a time. */
class FakeParam implements ParamLike {
  steps: Step[];
  /** How often it was told anything. */
  told = NONE;
  constructor(private readonly clock: () => number, first: number) {
    this.steps = [{ kind: 'set', value: first, at: clock() }];
  }
  get value(): number {
    return this.at(this.clock());
  }
  set value(value: number) {
    this.told++;
    this.steps.push({ kind: 'set', value, at: this.clock() });
  }
  setValueAtTime(value: number, at: number): void {
    this.told++;
    this.steps.push({ kind: 'set', value, at });
  }
  linearRampToValueAtTime(value: number, at: number): void {
    this.told++;
    this.steps.push({ kind: 'ramp', value, at });
  }
  /** As the browser: what was told for that time and after is forgotten, a ramp that would end after it too. */
  cancelScheduledValues(at: number): void {
    this.steps = this.steps.filter((step, nth) => nth === NONE || step.at < at);
  }
  /** The value at a time of the context. */
  at(time: number): number {
    // A sort keeps the order of equals: of two writes at one time the later holds.
    const steps = [...this.steps].sort((a, b) => a.at - b.at);
    let value = steps[NONE]!.value;
    let since = steps[NONE]!.at;
    for (const step of steps) {
      if (step.at <= time) {
        value = step.value;
        since = step.at;
      } else {
        if (step.kind === 'ramp') value += (step.value - value) * (time - since) / (step.at - since);
        break;
      }
    }
    return value;
  }
}

interface FakeGain extends GainLike { to: unknown[] }
/** A made voice: what it was joined into, the times it was started at, and each stop it was told (none: at once). */
interface FakeSource extends SourceLike { to: unknown[]; starts: (number | undefined)[]; stops: (number | undefined)[] }

/** What a made browser can do: tell the context's time, run a volume in a line. */
interface Browser { time: boolean; ramps: boolean }
const WHOLE_BROWSER: Browser = { time: true, ramps: true };

class FakeContext implements ContextLike {
  state = 'running';
  /** The made time, which a test moves; the context tells it only where the browser tells a time. */
  clock = NOW_S;
  readonly destination = { way: 'out' };
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  constructor(private readonly browser: Browser) {}
  get currentTime(): number | undefined {
    return this.browser.time ? this.clock : undefined;
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = {
      gain: this.browser.ramps ? new FakeParam(() => this.clock, FULL) : { value: FULL },
      to: [],
      connect(to) { this.to.push(to); return to; },
    };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, to: [], starts: [], stops: [],
      connect(to) { this.to.push(to); return to; },
      start(at?: number) { this.starts.push(at); },
      stop(at?: number) { this.stops.push(at); },
    };
    this.sources.push(source);
    return source;
  }
}

/** The cue a made voice plays: every buffer of this file says its cue. */
const cueOf = (source: FakeSource): string => (source.buffer as { cue: string }).cue;

/** An engine over a made browser, tapped, with a file for every cue of the music and the two others. */
function engine(budget: SoundBudget, browser: Partial<Browser> = {}) {
  const context = new FakeContext({ ...WHOLE_BROWSER, ...browser });
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  const lay = (cue: string): void => sound.hold(cue, { cue });
  for (const cue of [...Object.keys(music), aLoop, aCue]) lay(cue);
  const now = (): number => context.clock;
  const pass = (s: number): void => { context.clock += s; };
  const voices = (cue: string): FakeSource[] => context.sources.filter((source) => cueOf(source) === cue);
  /** True for a voice that sounds at a time: it was started and no stop it was told has come. */
  const soundsAt = (source: FakeSource, time: number): boolean => source.starts.length > NONE && source.stops.every((stop) => stop !== undefined && stop > time);
  /** The cues that sound now, a cue as often as it has voices, in the order the voices were made. */
  const heard = (): string[] => context.sources.filter((source) => soundsAt(source, now())).map(cueOf);
  const heardOf = (cues: readonly string[]): string[] => heard().filter((cue) => cues.includes(cue));
  /** The volume of its own a voice sounds through; none where it goes straight into one of the three. */
  const own = (source: FakeSource): FakeGain | undefined => {
    const first = source.to[NONE] as FakeGain;
    return context.gains.indexOf(first) >= BUSES ? first : undefined;
  };
  /** The volume of its own of a voice at a time from now; its full where it has none. */
  const volumeIn = (source: FakeSource, s: number): number => {
    const gain = own(source)?.gain;
    return gain instanceof FakeParam ? gain.at(now() + s) : gain?.value ?? FULL;
  };
  /** How often the volume of its own of a voice was told anything; none where it has none. */
  const told = (source: FakeSource): number => {
    const gain = own(source)?.gain;
    return gain instanceof FakeParam ? gain.told : NONE;
  };
  return { sound, context, lay, now, pass, voices, soundsAt, heard, heardOf, own, volumeIn, told };
}

const near = (heard: number, wanted: number, what?: string): void => expect(heard, what).toBeCloseTo(wanted, DIGITS);

/** A voice's own volume runs in a straight line from `from` now to nothing over `s`, and the voice stops at the end. */
function runsOut(of: ReturnType<typeof engine>, source: FakeSource, from: number, s: number, what: string): void {
  near(of.volumeIn(source, NONE), from, `${what}: now`);
  near(of.volumeIn(source, s * HALF), from * HALF, `${what}: half way`);
  near(of.volumeIn(source, s), NONE, `${what}: at the end`);
  near(of.volumeIn(source, s + LONG_S), NONE, `${what}: after`);
  expect(source.stops, what).toEqual([of.now() + s]);
}

/** A voice's own volume runs in a straight line from nothing now to its full over `s`. */
function runsIn(of: ReturnType<typeof engine>, source: FakeSource, s: number, what: string): void {
  expect(of.own(source), `${what}: a volume of its own`).toBeDefined();
  near(of.volumeIn(source, NONE), NONE, `${what}: now`);
  near(of.volumeIn(source, s * HALF), HALF, `${what}: half way`);
  near(of.volumeIn(source, s), FULL, `${what}: at the end`);
  near(of.volumeIn(source, s + LONG_S), FULL, `${what}: after`);
}

describe('the plan\'s words of one track at a time, and the names of the two fades', () => {
  it('(A) the plan\'s words stand; the list has tracks that loop and a track played once; a land\'s track fades in', () => {
    expect(PLAN).toContain(ONE_WORDS);
    expect(PLAN).toContain(CHANGE_WORDS);
    expect(loopTracks.length).toBeGreaterThan(ONE);
    expect(onceTracks.length).toBeGreaterThan(NONE);
    expect(stingers.length).toBeGreaterThan(NONE);
    expect(isLoop(aLoop)).toBe(true);
    expect(isLoop(aCue)).toBe(false);
    const fadingIn = tracks.filter((cue) => String(music[cue]!['where']).startsWith(FADES_IN_WORDS));
    expect(fadingIn.length).toBeGreaterThan(NONE);
    console.log(`the music list: ${tracks.length} tracks, ${loopTracks.length} that loop and ${onceTracks.length} played once (${onceTracks.join(', ')}); ${stingers.length} stingers; ${fadingIn.length} tracks the list says fade in`);
  });

  it('(B) the two fades have names of the data\'s builder, in a table of their own; the plan\'s budget hands each the day the data holds its name', () => {
    expect(FADES, 'the sound\'s door hands the table of the fades\' names').toEqual(FADE_NAMES);
    const others = [...Object.values(BUDGET_NAMES), ...BUDGET_WAITS, ...Object.values(BUDGET_OWED), ...Object.values(BUDGET_TO_COME)] as string[];
    for (const [field, name] of Object.entries(FADE_NAMES) as [Fade, string][]) {
      expect(others, name).not.toContain(name);
      expect(Object.keys(BUDGET_NAMES), field).not.toContain(field);
      // As the data stands: the data's number where it holds the name, nothing where it does not.
      expect(planBudget()[field], `${field} as the data stands`).toBe(prose[name]?.value);
      // The day the data holds the name (a made value, laid in this file's memory of the data and in no file).
      const kept = prose[name];
      prose[name] = { ...kept, value: MADE_VALUE };
      try {
        expect(planBudget()[field], `${field} the day the data holds ${name}`).toBe(MADE_VALUE);
      } finally {
        if (kept === undefined) delete prose[name];
        else prose[name] = kept;
      }
      expect(planBudget()[field], `${field} after`).toBe(kept?.value);
    }
  });
});

describe('one track plays at a time', () => {
  it('(C) of any two tracks of the list, when the second gets its voice the first has none, and it does not come back', () => {
    let pairs = NONE;
    for (const first of tracks) {
      for (const second of tracks) {
        if (first === second) continue;
        pairs++;
        const of = engine({});
        const what = `${first} then ${second}`;
        expect(of.sound.fire(first), what).toBe(true);
        expect(of.heardOf(tracks), `${what}: the first alone`).toEqual([first]);
        expect(of.sound.fire(second), what).toBe(true);
        expect(of.heardOf(tracks), `${what}: the second alone`).toEqual([second]);
        if (isLoop(first)) expect(of.sound.sounding(first), `${what}: the first is no loop that sounds`).toBe(false);
        // Its file laid in again gives the first no voice: it is asked for no longer.
        of.lay(first);
        expect(of.heardOf(tracks), `${what}: after the first's file is laid in again`).toEqual([second]);
        expect(of.voices(first).length, `${what}: voices of the first`).toBe(ONE);
        expect(of.voices(second).length, `${what}: voices of the second`).toBe(ONE);
      }
    }
    expect(pairs).toBe(tracks.length * (tracks.length - ONE));
    console.log(`one track at a time: ${pairs} ordered pairs of the ${tracks.length} tracks of the music list`);
  });

  it('(D) a track that loops, asked for again, keeps its one voice; a track played once, fired again while it sounds, has the new voice alone', () => {
    for (const cue of loopTracks) {
      const of = engine({});
      expect(of.sound.fire(cue)).toBe(true);
      expect(of.sound.fire(cue), `${cue} again`).toBe(false);
      expect(of.voices(cue).length, cue).toBe(ONE);
      expect(of.heardOf(tracks), cue).toEqual([cue]);
      expect(of.voices(cue)[NONE]!.stops, cue).toEqual([]);
    }
    for (const cue of onceTracks) {
      const of = engine({});
      expect(of.sound.fire(cue)).toBe(true);
      expect(of.sound.fire(cue), `${cue} again`).toBe(true);
      const [older, newer] = of.voices(cue);
      expect(of.voices(cue).length, cue).toBe(TWO);
      expect(of.soundsAt(older!, of.now()), `${cue}: the older voice`).toBe(false);
      expect(of.soundsAt(newer!, of.now()), `${cue}: the newer voice`).toBe(true);
      expect(of.heardOf(tracks), cue).toEqual([cue]);
    }
  });

  it('(E) a stinger of the music list, a loop of the effects and a cue played once end no track and are ended by none', () => {
    const [first, second] = loopTracks as [string, string];
    for (const other of [...stingers, aLoop, aCue]) {
      const of = engine({});
      expect(of.sound.fire(first)).toBe(true);
      expect(of.sound.fire(other), other).toBe(true);
      expect(of.heard(), `${other} over ${first}`).toEqual([first, other]);
      expect(of.sound.fire(second)).toBe(true);
      expect(of.heard(), `${other} when ${second} begins`).toEqual([other, second]);
      for (const once of onceTracks) {
        expect(of.sound.fire(once)).toBe(true);
        expect(of.heard(), `${other} when ${once} begins`).toEqual([other, once]);
      }
    }
  });

  it('(K) through the sound\'s own moves: the track played once is fired by its line and ended by none; the next track\'s line fires it, and that one alone sounds', () => {
    for (const once of onceTracks) {
      const line = pairing[once]?.[NONE];
      expect(line, `${once}: a line of the pairing`).toBeDefined();
      expect(ends[once], `${once}: the data names no end of a cue played once`).toBeUndefined();
      // A track that loops, begun by the same trigger at another key: the screen the player goes to next.
      const next = loopTracks.find((cue) => pairing[cue]?.some((other) => other.trigger === line!.trigger && other.key !== line!.key && other.key !== ANY));
      expect(next, `${once}: a track begun by "${line!.trigger}" at another key`).toBeDefined();
      const nextLine = pairing[next!]!.find((other) => other.trigger === line!.trigger && other.key !== line!.key && other.key !== ANY)!;
      const of = engine({});
      const first = movesOf([line as Signal]);
      expect(first.fire, `${line!.trigger} ${line!.key}`).toContain(once);
      of.sound.hear(first);
      expect(of.heardOf(tracks)).toEqual([once]);
      const then = movesOf([nextLine as Signal]);
      expect(then.fire, `${nextLine.trigger} ${nextLine.key}`).toContain(next);
      expect(then.end, `${nextLine.trigger} ${nextLine.key} ends no cue played once`).not.toContain(once);
      of.sound.hear(then);
      expect(of.heardOf(tracks), `${once}, then ${next} at "${nextLine.trigger} ${nextLine.key}"`).toEqual([next]);
    }
  });
});

describe('a change of track is a fade out and a fade in', () => {
  const [first, second] = loopTracks as [string, string];
  const once = onceTracks[NONE]!;

  it('(F) the fade out: a track\'s own volume runs to nothing over the budget\'s time and its voice stops at the end, by its own end or by another track\'s beginning', () => {
    const budget: SoundBudget = { rampS: MADE_RAMP_S, musicFadeOutS: MADE_OUT_S };
    // Its own end.
    const byEnd = engine(budget);
    byEnd.sound.fire(first);
    byEnd.pass(LONG_S);
    byEnd.sound.stop(first);
    runsOut(byEnd, byEnd.voices(first)[NONE]!, FULL, MADE_OUT_S, `${first} ended`);
    // Another track's beginning, a track that loops and a track played once.
    for (const [going, coming] of [[first, second], [once, first], [first, once]] as const) {
      const of = engine(budget);
      of.sound.fire(going);
      of.pass(LONG_S);
      of.sound.fire(coming);
      runsOut(of, of.voices(going)[NONE]!, FULL, MADE_OUT_S, `${going} when ${coming} begins`);
      // It sounds on until its fade is out, and not after.
      expect(of.heardOf(tracks), `${going} under ${coming} while it fades`).toEqual([going, coming]);
      of.pass(MADE_OUT_S);
      expect(of.heardOf(tracks), `${coming} alone after the fade`).toEqual([coming]);
    }
  });

  it('(F) a loop that is no track ends by the loops\' ramp; with no fade out handed a track ends by that ramp, and with neither at once', () => {
    const both = engine({ rampS: MADE_RAMP_S, musicFadeOutS: MADE_OUT_S });
    both.sound.fire(aLoop);
    both.pass(LONG_S);
    both.sound.stop(aLoop);
    runsOut(both, both.voices(aLoop)[NONE]!, FULL, MADE_RAMP_S, `${aLoop}, a loop of the effects`);

    // The fade out alone: a loop of the effects has no ramp and ends at once.
    const fadeAlone = engine({ musicFadeOutS: MADE_OUT_S });
    fadeAlone.sound.fire(aLoop);
    fadeAlone.sound.stop(aLoop);
    expect(fadeAlone.voices(aLoop)[NONE]!.stops).toEqual([undefined]);
    fadeAlone.sound.fire(first);
    fadeAlone.sound.stop(first);
    runsOut(fadeAlone, fadeAlone.voices(first)[NONE]!, FULL, MADE_OUT_S, `${first} with the fade out alone`);

    // The loops' ramp alone: a track ends by it, as before; a track played once that gives way too.
    const rampAlone = engine({ rampS: MADE_RAMP_S });
    rampAlone.sound.fire(first);
    rampAlone.sound.stop(first);
    runsOut(rampAlone, rampAlone.voices(first)[NONE]!, FULL, MADE_RAMP_S, `${first} with the ramp alone`);
    rampAlone.sound.fire(once);
    rampAlone.pass(LONG_S);
    rampAlone.sound.fire(second);
    runsOut(rampAlone, rampAlone.voices(once)[NONE]!, FULL, MADE_RAMP_S, `${once} with the ramp alone, when ${second} begins`);

    // Neither: at once.
    const neither = engine({});
    neither.sound.fire(first);
    neither.sound.fire(once);
    expect(neither.voices(first)[NONE]!.stops).toEqual([undefined]);
    neither.sound.fire(second);
    expect(neither.voices(once)[NONE]!.stops).toEqual([undefined]);
  });

  it('(G) the fade in: every track\'s voice starts at once, at nothing, and its own volume runs to its full over the budget\'s time; nothing else fades in', () => {
    for (const cue of tracks) {
      const of = engine({ musicFadeInS: MADE_IN_S });
      expect(of.sound.fire(cue), cue).toBe(true);
      const [voice] = of.voices(cue);
      // It starts at once, as every voice told no time: the fade is its volume's, not a later start.
      expect(voice!.starts, cue).toEqual([undefined]);
      runsIn(of, voice!, MADE_IN_S, cue);
      // The voice goes into its own volume and that into the music's.
      expect(of.own(voice!)!.to, cue).toEqual([of.context.gains[MUSIC]]);
      expect(voice!.loop, cue).toBe(isLoop(cue));
    }
    for (const other of [...stingers, aLoop, aCue]) {
      const of = engine({ musicFadeInS: MADE_IN_S });
      expect(of.sound.fire(other), other).toBe(true);
      const [voice] = of.voices(other);
      expect(of.own(voice!), `${other}: no volume of its own`).toBeUndefined();
      expect(of.volumeIn(voice!, NONE), other).toBe(FULL);
    }
  });

  it('(G) with no fade in handed a track begins at its full and its volume is told nothing', () => {
    for (const budget of [{ rampS: MADE_RAMP_S }, { musicFadeOutS: MADE_OUT_S }, { rampS: MADE_RAMP_S, musicFadeOutS: MADE_OUT_S }] as SoundBudget[]) {
      for (const cue of [first, once]) {
        const of = engine(budget);
        expect(of.sound.fire(cue)).toBe(true);
        const [voice] = of.voices(cue);
        expect(of.own(voice!), cue).toBeDefined();
        expect(of.told(voice!), cue).toBe(NONE);
        expect(of.volumeIn(voice!, NONE), cue).toBe(FULL);
        expect(of.volumeIn(voice!, LONG_S), cue).toBe(FULL);
      }
    }
    // With no budget at all a track has no volume of its own, as before.
    const bare = engine({});
    bare.sound.fire(first);
    expect(bare.own(bare.voices(first)[NONE]!)).toBeUndefined();
    expect(bare.voices(first)[NONE]!.to).toEqual([bare.context.gains[MUSIC]]);
  });

  it('(H) a change: the one runs out while the other runs in; a track ended on its way in runs out from where it stands and never back up', () => {
    const budget: SoundBudget = { musicFadeInS: MADE_IN_S, musicFadeOutS: MADE_OUT_S };
    const of = engine(budget);
    of.sound.fire(first);
    of.pass(LONG_S);
    of.sound.fire(second);
    runsOut(of, of.voices(first)[NONE]!, FULL, MADE_OUT_S, `${first} going`);
    runsIn(of, of.voices(second)[NONE]!, MADE_IN_S, `${second} coming`);

    // Half way in, the next begins.
    expect(MADE_OUT_S).toBeGreaterThan(MADE_IN_S * HALF);
    const mid = engine(budget);
    mid.sound.fire(first);
    mid.pass(MADE_IN_S * HALF);
    near(mid.volumeIn(mid.voices(first)[NONE]!, NONE), HALF, `${first} half way in`);
    mid.sound.fire(second);
    const going = mid.voices(first)[NONE]!;
    runsOut(mid, going, HALF, MADE_OUT_S, `${first} ended half way in`);
    // At the moment its fade in would have ended it is lower than it stood, not at its full.
    const left = (MADE_OUT_S - MADE_IN_S * HALF) / MADE_OUT_S;
    near(mid.volumeIn(going, MADE_IN_S * HALF), HALF * left, `${first} where its fade in would have ended`);
    runsIn(mid, mid.voices(second)[NONE]!, MADE_IN_S, `${second} coming`);
  });

  it('(I) a browser whose context tells no time, or whose volumes know no ramp: a track begins at its full and ends at once, one at a time', () => {
    const budget: SoundBudget = { rampS: MADE_RAMP_S, musicFadeInS: MADE_IN_S, musicFadeOutS: MADE_OUT_S };
    for (const browser of [{ time: false }, { ramps: false }, { time: false, ramps: false }] as Partial<Browser>[]) {
      const what = JSON.stringify(browser);
      const of = engine(budget, browser);
      for (const [going, coming] of [[first, second], [second, once], [once, first]] as const) {
        if (of.heardOf(tracks).length === NONE) expect(of.sound.fire(going), what).toBe(true);
        expect(of.heardOf(tracks), `${what}: ${going}`).toEqual([going]);
        const voice = of.voices(going).at(-ONE)!;
        expect(of.volumeIn(voice, NONE), `${what}: ${going} at its full`).toBe(FULL);
        expect(of.sound.fire(coming), what).toBe(true);
        expect(voice.stops, `${what}: ${going} ends at once`).toEqual([undefined]);
        expect(of.heardOf(tracks), `${what}: ${coming} alone`).toEqual([coming]);
      }
    }
  });

  it('(J) the plan\'s budget of today fades a track in only if the data holds the name', () => {
    const budget = planBudget();
    const of = engine(budget);
    expect(of.sound.fire(first)).toBe(true);
    const [voice] = of.voices(first);
    const inS = prose[FADE_NAMES.musicFadeInS]?.value;
    expect(budget.musicFadeInS).toBe(inS);
    if (inS === undefined) {
      expect(of.told(voice!)).toBe(NONE);
      expect(of.volumeIn(voice!, NONE)).toBe(FULL);
    } else runsIn(of, voice!, inS, `${first} by the plan's budget`);
    console.log(`the plan's budget of today: fade in ${budget.musicFadeInS ?? 'none'}, fade out ${budget.musicFadeOutS ?? 'none'} (the data holds ${Object.values(FADE_NAMES).filter((name) => prose[name]?.value !== undefined).length} of the two names)`);
  });
});
