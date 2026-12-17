// "The reveal view opens; the menu or victory music dips under it" (game-plan/SOUND.md l.1708, the music list's
// own row of S030, "Stinger: Mount won").
//
// WHY THIS FILE: before it the music's volume moved for five drops (a warning, the level-up hand, the chest, the
// Pause, a lord's entrance: src/sound/drop.ts) and for no stinger. A mount won was heard with the menu's or the
// Victory screen's track at its full under it. And the stinger is itself a row of the music list: it sounds
// through the music's one volume, so a drop laid on that volume alone would take the stinger down with the track.
//
// WHAT IT HOLDS
//   (A) THE LIST'S WORDS: the plan's row stands; the stingers the music dips under are read from the list's own
//       column `where`, there is one at least, each is a stinger played once with a line of the pairing, and the
//       sound's reader names the same.
//   (B) UNDER THE PLAN'S BUDGET, for every track of the list and every such stinger: as the stinger gets its voice
//       the track stands under its own level by the plan's decibels of a drop, at once; the stinger is heard at
//       the level the track had; neither moves while the stinger sounds, and the track keeps its one voice.
//   (C) WHEN THE BROWSER SAYS THE STINGER IS OVER the track rises from where it stands to its own level, in a
//       straight line over the plan's time to recover, and stays there.
//   (D) A STINGER WHOSE ROW SAYS NO DIP moves no volume.
//   (E) TWO VOICES of such a stinger at once: the dip holds until the last is over, and is not deeper for two.
//   (F) BESIDE A DROP both are heard, the drop on the music's one volume and the dip on the track's own; the end
//       of one leaves the other; a run that begins, which ends every drop, leaves the dip to the stinger's own end.
//   (G) A BUDGET WITH NO DECIBELS OF A DROP dips nothing; one with decibels and no time to recover is back at once.
//   (H) A TRACK THAT IS NOT SETTLED, by the plan's budget (which hands no fade in today) and by one with made
//       fades: one that gets its voice while such a stinger sounds begins under the dip and comes back when the
//       stinger is over; one still on its way in stands no higher for the dip than it stood and no higher than
//       the dip; one ended while the dip is on runs out its fade and is not raised again; one the list puts after
//       a stinger waits for this stinger as for any, and is not dipped when it comes.
//   (I) A BROWSER whose context tells no time, or whose volumes know no ramp, or both: the track stands under the
//       dip at once and is back at once as the stinger is over.
//   (J) WHAT CHANGES NOTHING: the browser's word that the stinger is over, said twice; and a budget that hands no
//       ramp and no fade, where a track has no volume of its own: such a track is not dipped (a pick).
//   (K) THE PREMISES OF THE ASKS ABOVE (the map's row O4207), beside (A): the list says the dip of no track; and
//       under the plan's drop every track stands where `near` tells it from its own level.
//
// THE PICKS, each marked in src and in the report (work/reports/land-7.md): which stingers (the list's words, no
// id typed); how deep (the plan says "dips" and no number: as under the level-up hand); from when to when (the
// stinger's voice, from its start to the browser's word that it is over); where it is laid (the track's own
// volume; the stinger and the music's one volume are untouched, as tests/sound/vary.test.ts, (D), holds of every
// row of one take).
//
// WHAT IT DOES NOT HOLD: that the app says `app.mountWon` as the reveal view opens (the app's own tests); how deep
// a dip is right to the ear (the first listening stop); what a real browser sounds like (no file exists;
// ElevenLabs is 0).
//
// No number of the game is typed here: each is asked of the data by its name or read from the plan's own line.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, proseNumber } from '../../src/data/index';
import * as door from '../../src/sound/index';
import { DROPS, SoundEngine, isLoop, pairing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, Drop, GainLike, Moves, ParamLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own row (game-plan/SOUND.md l.1708), with the cue it names. */
const PLAN_ROW = /\| ([A-Z]\d+) \| Stinger: Mount won \| The reveal view opens; the menu or victory music dips under it \|/;
/** The music list's own words, in its column `where`, of a stinger the music dips under. */
const DIP_WORDS = /\bmusic dips under it\b/;

/** The music list by cue, and the word of its column `kind` for a track (a stinger is the other). */
const music = musicList as unknown as Readonly<Record<string, Record<string, string | number | null>>>;
const TRACK_KIND = 'track';
const whereOf = (cue: string): string => String(music[cue]!['where']);
const tracks = Object.keys(music).filter((cue) => music[cue]!['kind'] === TRACK_KIND);
const stingers = Object.keys(music).filter((cue) => music[cue]!['kind'] !== TRACK_KIND);
/** The stingers the list says the music dips under, and every other stinger. */
const dippers = stingers.filter((cue) => DIP_WORDS.test(whereOf(cue)));
const plain = stingers.filter((cue) => !dippers.includes(cue));

/** The reader of the cure, as the sound's door hands it once it is in: absent before it. */
const readers = door as unknown as { dipsMusic?: (cue: string) => boolean };

/** The plan's two numbers of a drop of the music (game-plan/SOUND.md l.187), each by its name in the data. */
const DROP_DB = proseNumber('sound_music_drop_dB');
const RECOVER_S = proseNumber('sound_music_drop_recover_s');

/** The decibel's own measure: twenty of them to a tenfold of loudness. Units, not numbers of the game. */
const TENFOLD = 10;
const DB_OF_A_TENFOLD = 20;
/** The share of a volume left under a drop of so many decibels. */
const under = (dB: number): number => Math.pow(TENFOLD, -dB / DB_OF_A_TENFOLD);

/** A made reading of the audio context's own time, in seconds, and a made step of it. */
const NOW_S = 12;
const STEP_S = 5;
const FULL = 1;
/** One, none, two and a half: counts and shares of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;
const TWO = 2;
const HALF = 0.5;
/** How near two volumes are that are the same but for the rounding of a share. */
const DIGITS = 9;
const near = (heard: number, wanted: number, what: string): void => expect(heard, what).toBeCloseTo(wanted, DIGITS);

/** A write of a volume: it holds from a time on, or is reached at a time by a straight line. */
interface Step { kind: 'set' | 'ramp'; value: number; at: number }

/** A stand-in for an AudioParam that keeps what it was told and reads its value as the browser would at a time. */
class FakeParam implements ParamLike {
  steps: Step[];
  constructor(private readonly clock: () => number, first: number) {
    this.steps = [{ kind: 'set', value: first, at: clock() }];
  }
  get value(): number {
    return this.at(this.clock());
  }
  set value(value: number) {
    this.steps.push({ kind: 'set', value, at: this.clock() });
  }
  setValueAtTime(value: number, at: number): void {
    this.steps.push({ kind: 'set', value, at });
  }
  linearRampToValueAtTime(value: number, at: number): void {
    this.steps.push({ kind: 'ramp', value, at });
  }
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

/** A made volume: it keeps what it was joined to. */
interface FakeGain extends GainLike { gain: FakeParam; to: unknown }
/** A made voice: what it was joined to, the times it was started at, each stop it was told, and whether the browser said it is over. */
interface FakeSource extends SourceLike { to: unknown; starts: (number | undefined)[]; stops: (number | undefined)[]; over: boolean }

/** A made browser: it tells the context's time, its volumes know a ramp, and every join is kept. */
class FakeContext implements ContextLike {
  state = 'running';
  clock = NOW_S;
  readonly destination = { way: 'out' };
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  get currentTime(): number {
    return this.clock;
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = {
      gain: new FakeParam(() => this.clock, FULL), to: null,
      connect(to: unknown) { this.to = to; return to; },
    };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, to: null, starts: [], stops: [], over: false,
      connect(to: unknown) { this.to = to; return to; },
      start(at?: number) { this.starts.push(at); },
      stop(at?: number) { this.stops.push(at); },
    };
    this.sources.push(source);
    return source;
  }
}

/** The cue a made voice plays: every buffer of this file says its cue. */
const cueOf = (source: FakeSource): string => (source.buffer as { cue: string }).cue;

/** The moves of a moment that fires nothing and begins or ends drops of the music. */
const moment = (drop: readonly Drop[], lift: readonly Drop[] = []): Moves => ({ end: [], cut: [], fire: [], low: [], drop: [...drop], lift: [...lift] });

/** An engine over a made browser, tapped, with a file for every cue of the music list. */
function engine(budget: SoundBudget) {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  for (const cue of Object.keys(music)) sound.hold(cue, { cue });
  const pass = (s: number): void => { context.clock += s; };
  /** True for a voice that sounds: it was started, the browser has not said it is over and it was told no stop. */
  const sounds = (source: FakeSource): boolean => source.starts.length > NONE && !source.over && source.stops.length === NONE;
  /** The voices of a cue that sound, in the order they were made. */
  const voicesOf = (cue: string): FakeSource[] => context.sources.filter((source) => cueOf(source) === cue && sounds(source));
  /** The one voice of a cue that sounds. */
  const voiceOf = (cue: string): FakeSource => {
    const found = voicesOf(cue);
    expect(found.length, `${cue}: one voice that sounds`).toBe(ONE);
    return found[NONE]!;
  };
  /** The browser says a voice is over: it played out. */
  const over = (source: FakeSource): void => {
    source.over = true;
    source.onended?.(undefined as never);
  };
  /** How loud a voice is heard at a time of the context (now, with none): every volume on its way out, one times the next. */
  const levelOf = (source: FakeSource, time: number = context.clock): number => {
    let level = FULL;
    let node = source.to;
    while (node !== context.destination) {
      const gain = context.gains.find((one) => one === node);
      expect(gain, `${cueOf(source)}: its way out goes through volumes alone`).toBeDefined();
      level *= gain!.gain.at(time);
      node = gain!.to;
    }
    return level;
  };
  /** A track gets its voice and is past its way in: the voice, and how loud it is heard with nothing over it. */
  const settled = (track: string): { voice: FakeSource; base: number } => {
    expect(sound.fire(track), `${track}: the track has a voice`).toBe(true);
    pass((budget.musicFadeInS ?? NONE) + STEP_S);
    const voice = voiceOf(track);
    const base = levelOf(voice);
    expect(base, `${track}: heard`).toBeGreaterThan(NONE);
    return { voice, base };
  };
  /** A stinger gets a voice. */
  const stings = (cue: string): FakeSource => {
    const before = voicesOf(cue).length;
    expect(sound.fire(cue), `${cue}: the stinger has a voice`).toBe(true);
    const found = voicesOf(cue);
    expect(found.length, `${cue}: one voice more`).toBe(before + ONE);
    return found[found.length - ONE]!;
  };
  const begin = (...drops: Drop[]): void => sound.hear(moment(drops));
  const end = (...drops: Drop[]): void => sound.hear(moment([], drops));
  return { sound, context, pass, voiceOf, over, levelOf, settled, stings, begin, end };
}

/** The plan's budget with the decibels of a drop, or its time to recover, or both taken out. */
const without = (...names: ('musicDropDb' | 'musicRecoverS')[]): SoundBudget => {
  const budget = { ...planBudget() };
  for (const name of names) delete budget[name];
  return budget;
};

describe('the stingers the music dips under, by the list\'s own words', () => {
  it('(A) the plan\'s row stands, the list says it of a stinger played once that the pairing fires, and the sound reads the same', () => {
    const [, named] = PLAN_ROW.exec(PLAN)!;
    expect(dippers.length).toBeGreaterThan(NONE);
    expect(dippers).toContain(named);
    for (const cue of dippers) {
      expect(tracks, cue).not.toContain(cue);
      expect(isLoop(cue), cue).toBe(false);
      expect((pairing[cue] ?? []).length, `${cue}: a line of the pairing`).toBeGreaterThan(NONE);
    }
    expect(DROP_DB).toBeGreaterThan(NONE);
    expect(RECOVER_S).toBeGreaterThan(NONE);
    expect(planBudget()).toMatchObject({ musicDropDb: DROP_DB, musicRecoverS: RECOVER_S });
    expect(tracks.length).toBeGreaterThan(NONE);
    console.log(`stinger dip: ${dippers.length} of the ${stingers.length} stingers of the music list say the music dips under them (${dippers.join(', ')}); ${tracks.length} tracks; the plan's drop ${DROP_DB} dB (a share of ${under(DROP_DB).toFixed(3)}), ${RECOVER_S} s to recover`);
    expect(typeof readers.dipsMusic, 'the sound\'s door hands a reader of the list\'s words').toBe('function');
    expect(Object.keys(music).filter((cue) => readers.dipsMusic!(cue))).toEqual(dippers);
  });

  // The map's row O4207: in the case above the ask that no dipper is a track cannot fall, for this file itself
  // parts the tracks from the stingers by the one word of the list; and its ask that the plan's drop is over
  // nothing lets through a drop too small for `near` to tell from none, under which every ask of a dip below
  // would pass with no dip. The asks here hold what those lean on.
  it('(K) the list says the dip of no track, and under the plan\'s drop every track stands where `near` tells it from its own level', () => {
    expect(tracks.filter((cue) => DIP_WORDS.test(whereOf(cue)))).toEqual([]);
    for (const track of tracks) {
      const { base } = engine(planBudget()).settled(track);
      expect(base * under(DROP_DB), `${track}: under the plan's drop`).not.toBeCloseTo(base, DIGITS);
    }
  });
});

describe('the music dips under such a stinger and the stinger is heard whole', () => {
  it('(B) as the stinger gets its voice every track stands under its own level by the plan\'s decibels, at once, and the stinger at the level the track had', () => {
    for (const dipper of dippers) {
      for (const track of tracks) {
        const what = `${track} under ${dipper}`;
        const of = engine(planBudget());
        const { voice, base } = of.settled(track);
        const stinger = of.stings(dipper);
        near(of.levelOf(voice), base * under(DROP_DB), `${what}: the track, at once`);
        near(of.levelOf(stinger), base, `${what}: the stinger, at once`);
        of.pass(STEP_S);
        near(of.levelOf(voice), base * under(DROP_DB), `${what}: the track, while the stinger sounds`);
        near(of.levelOf(stinger), base, `${what}: the stinger, while it sounds`);
        expect(of.voiceOf(track), `${what}: the track keeps its one voice`).toBe(voice);
      }
    }
  });

  it('(C) when the browser says the stinger is over the track rises in a straight line over the plan\'s time to recover, and stays', () => {
    for (const dipper of dippers) {
      for (const track of tracks) {
        const what = `${track} after ${dipper}`;
        const of = engine(planBudget());
        const { voice, base } = of.settled(track);
        const stinger = of.stings(dipper);
        of.pass(STEP_S);
        const low = base * under(DROP_DB);
        const ended = of.context.clock;
        of.over(stinger);
        near(of.levelOf(voice), low, `${what}: as the stinger is over, where it stood`);
        near(of.levelOf(voice, ended + RECOVER_S * HALF), low + (base - low) * HALF, `${what}: half the time to recover later`);
        near(of.levelOf(voice, ended + RECOVER_S), base, `${what}: the time to recover later`);
        of.pass(RECOVER_S + STEP_S);
        near(of.levelOf(voice), base, `${what}: later still`);
        expect(of.voiceOf(track), `${what}: the track keeps its one voice`).toBe(voice);
      }
    }
  });

  it('(D) a stinger whose row says no dip moves no volume', () => {
    expect(plain.length).toBeGreaterThan(NONE);
    for (const stinger of plain) {
      for (const track of tracks) {
        const what = `${track} under ${stinger}`;
        const of = engine(planBudget());
        const { voice, base } = of.settled(track);
        const sting = of.stings(stinger);
        near(of.levelOf(voice), base, `${what}: the track, at once`);
        near(of.levelOf(sting), base, `${what}: the stinger`);
        of.pass(STEP_S);
        of.over(sting);
        near(of.levelOf(voice), base, `${what}: the track, the stinger over`);
        near(of.levelOf(voice, of.context.clock + RECOVER_S), base, `${what}: the track, later`);
      }
    }
  });

  it('(E) two voices of such a stinger at once: the dip is no deeper for two and holds until the last is over', () => {
    const budget = planBudget();
    const track = tracks[NONE]!;
    for (const dipper of dippers) {
      const what = `${track} under two of ${dipper}`;
      const of = engine(budget);
      const { voice, base } = of.settled(track);
      const low = base * under(DROP_DB);
      const first = of.stings(dipper);
      of.pass((budget.onceWindowS ?? NONE) + STEP_S);
      const second = of.stings(dipper);
      expect(second, what).not.toBe(first);
      near(of.levelOf(voice), low, `${what}: two sound`);
      near(of.levelOf(second), base, `${what}: the second stinger`);
      of.over(first);
      near(of.levelOf(voice), low, `${what}: the first over`);
      of.pass(RECOVER_S * TWO);
      near(of.levelOf(voice), low, `${what}: the first long over`);
      const ended = of.context.clock;
      of.over(second);
      near(of.levelOf(voice), low, `${what}: as the last is over`);
      near(of.levelOf(voice, ended + RECOVER_S), base, `${what}: the time to recover after the last`);
    }
  });
});

describe('the dip beside the drops of the music', () => {
  it('(F) a dip and a drop at once are both heard; the end of one leaves the other; a run that begins leaves the dip to the stinger\'s end', () => {
    const HAND: Drop = 'hand';
    const ENTRANCE: Drop = 'entrance';
    expect([...DROPS]).toContain(HAND);
    expect([...DROPS]).toContain(ENTRANCE);
    const track = tracks[NONE]!;
    for (const dipper of dippers) {
      // Under the level-up hand: the hand's drop is laid on the music's one volume and the dip on the track's own, so
      // both are heard: the track stands two drops deep, and the stinger one, as every voice of the music does.
      {
        const what = `${track} under the hand and ${dipper}`;
        const of = engine(planBudget());
        const { voice, base } = of.settled(track);
        const low = base * under(DROP_DB);
        const both = base * under(DROP_DB + DROP_DB);
        of.begin(HAND);
        near(of.levelOf(voice), low, `${what}: the hand alone`);
        const stinger = of.stings(dipper);
        near(of.levelOf(voice), both, `${what}: both`);
        near(of.levelOf(stinger), low, `${what}: the stinger, under the hand`);
        of.end(HAND);
        near(of.levelOf(voice), both, `${what}: as the hand is over, where it stood`);
        near(of.levelOf(voice, of.context.clock + RECOVER_S), low, `${what}: the hand over, the stinger sounds`);
        of.pass(RECOVER_S + STEP_S);
        near(of.levelOf(voice), low, `${what}: later, the stinger sounds`);
        const ended = of.context.clock;
        of.over(stinger);
        near(of.levelOf(voice, ended + RECOVER_S), base, `${what}: the stinger over too`);
      }
      // Under a lord's entrance the music is silent, with the dip or without it; the dip's end leaves it silent.
      {
        const what = `${track} under ${dipper} and an entrance`;
        const of = engine(planBudget());
        const { voice, base } = of.settled(track);
        const stinger = of.stings(dipper);
        of.begin(ENTRANCE);
        expect(of.levelOf(voice), `${what}: both`).toBe(NONE);
        of.pass(STEP_S);
        of.over(stinger);
        expect(of.levelOf(voice), `${what}: the stinger over`).toBe(NONE);
        expect(of.levelOf(voice, of.context.clock + RECOVER_S), `${what}: later`).toBe(NONE);
        of.pass(RECOVER_S + STEP_S);
        const ended = of.context.clock;
        of.end(ENTRANCE);
        near(of.levelOf(voice, ended + RECOVER_S), base, `${what}: the entrance over too`);
      }
      // What ends every drop (a run that begins or ends) ends no dip: the stinger's own end does.
      {
        const what = `${track} under ${dipper}, every drop ended`;
        const of = engine(planBudget());
        const { voice, base } = of.settled(track);
        const stinger = of.stings(dipper);
        of.end(...DROPS);
        near(of.levelOf(voice), base * under(DROP_DB), `${what}: at once`);
        near(of.levelOf(voice, of.context.clock + RECOVER_S), base * under(DROP_DB), `${what}: later`);
        of.pass(STEP_S);
        const ended = of.context.clock;
        of.over(stinger);
        near(of.levelOf(voice, ended + RECOVER_S), base, `${what}: the stinger over`);
      }
    }
  });

  it('(G) a budget with no decibels of a drop dips nothing; one with decibels and no time to recover is back at once', () => {
    const track = tracks[NONE]!;
    for (const dipper of dippers) {
      {
        const what = `${track} under ${dipper}, no decibels`;
        const of = engine(without('musicDropDb'));
        const { voice, base } = of.settled(track);
        const stinger = of.stings(dipper);
        near(of.levelOf(voice), base, `${what}: the track`);
        near(of.levelOf(stinger), base, `${what}: the stinger`);
        of.pass(STEP_S);
        of.over(stinger);
        near(of.levelOf(voice), base, `${what}: the stinger over`);
      }
      {
        const what = `${track} under ${dipper}, no time to recover`;
        const of = engine(without('musicRecoverS'));
        const { voice, base } = of.settled(track);
        const stinger = of.stings(dipper);
        near(of.levelOf(voice), base * under(DROP_DB), `${what}: the track`);
        near(of.levelOf(stinger), base, `${what}: the stinger`);
        of.pass(STEP_S);
        of.over(stinger);
        near(of.levelOf(voice), base, `${what}: back at once as the stinger is over`);
      }
    }
  });
});

/** Made times of a fade in and a fade out, in seconds: the data hands none today; a test's own, not numbers of the game. */
const MADE_IN_S = 4;
const MADE_OUT_S = 2;

describe('the dip and a track that is not settled', () => {
  it('(H) voiced under the dip a track begins under it; on its way in it stands no higher; ended meanwhile it is not raised; put after a stinger it waits, undipped', () => {
    /** The plan's budget as it is, and the same with made fades. */
    const faded: SoundBudget = { ...planBudget(), musicFadeInS: MADE_IN_S, musicFadeOutS: MADE_OUT_S };
    const budgets: [string, SoundBudget][] = [['the plan\'s budget', planBudget()], ['made fades', faded]];
    /** A quarter and three quarters of a way: shares of a test. */
    const QUARTER = HALF * HALF;
    const MOST = ONE - QUARTER;
    /** How loud a track is heard, settled, with nothing over it: asked of an engine of its own. */
    const baseOf = (track: string, budget: SoundBudget): number => engine(budget).settled(track).base;
    const waiting = tracks.filter((track) => door.afterStinger(track) && isLoop(track));
    const free = tracks.filter((track) => !door.afterStinger(track));
    const looped = free.filter((track) => isLoop(track));
    expect(waiting.length).toBeGreaterThan(NONE);
    expect(free.length).toBeGreaterThan(NONE);
    expect(looped.length).toBeGreaterThan(NONE);
    for (const dipper of dippers) {
      for (const [name, budget] of budgets) {
        /** The fade in of this budget, none with none handed; its fade out, the ramp where no fade out is handed. */
        const IN_S = budget.musicFadeInS ?? NONE;
        const OUT_S = budget.musicFadeOutS ?? budget.rampS ?? NONE;
        expect(OUT_S, `${name}: a time for a track to end over`).toBeGreaterThan(NONE);
        /** The share of its level a track stands at, half its way in: half with a fade in, all of it with none. */
        const HALF_IN = IN_S > NONE ? HALF : ONE;
        // A track that gets its voice while the stinger sounds: its way in ends under the dip.
        for (const track of free) {
          const what = `${name}: ${track} voiced under ${dipper}`;
          const base = baseOf(track, budget);
          const low = base * under(DROP_DB);
          const of = engine(budget);
          const stinger = of.stings(dipper);
          const began = of.context.clock;
          expect(of.sound.fire(track), `${what}: the track has a voice`).toBe(true);
          const voice = of.voiceOf(track);
          near(of.levelOf(voice, began + IN_S * HALF), low * HALF_IN, `${what}: half its way in`);
          of.pass(IN_S + STEP_S);
          near(of.levelOf(voice), low, `${what}: in, under the dip`);
          const ended = of.context.clock;
          of.over(stinger);
          near(of.levelOf(voice), low, `${what}: as the stinger is over, where it stood`);
          near(of.levelOf(voice, ended + RECOVER_S * HALF), low + (base - low) * HALF, `${what}: half the time to recover later`);
          near(of.levelOf(voice, ended + RECOVER_S), base, `${what}: the time to recover later`);
        }
        // A track ended while the dip is on: it runs out its fade from under the dip, is told its one stop, and
        // the stinger's end raises it no more.
        for (const track of looped) {
          const what = `${name}: ${track} ended under ${dipper}`;
          const of = engine(budget);
          const { voice, base } = of.settled(track);
          const low = base * under(DROP_DB);
          const stinger = of.stings(dipper);
          of.pass(STEP_S);
          near(of.levelOf(voice), low, `${what}: under the dip`);
          const left = of.context.clock;
          of.sound.hear({ ...moment([]), end: [track] });
          expect(voice.stops, `${what}: told its one stop, at the fade's end`).toEqual([left + OUT_S]);
          near(of.levelOf(voice), low, `${what}: as it is ended, where it stood`);
          near(of.levelOf(voice, left + OUT_S * HALF), low * HALF, `${what}: half its way out`);
          of.pass(OUT_S * HALF);
          of.over(stinger);
          near(of.levelOf(voice), low * HALF, `${what}: as the stinger is over`);
          near(of.levelOf(voice, left + OUT_S * MOST), low * QUARTER, `${what}: most of its way out, the stinger over`);
          expect(of.levelOf(voice, left + OUT_S), `${what}: out`).toBe(NONE);
          expect(of.levelOf(voice, left + OUT_S + RECOVER_S), `${what}: later`).toBe(NONE);
          expect(voice.stops, `${what}: no stop more`).toEqual([left + OUT_S]);
        }
        // A track the list puts after a stinger: asked for while this stinger sounds it has no voice; it gets one
        // as the stinger is over, and comes in whole.
        for (const track of waiting) {
          const what = `${name}: ${track} asked under ${dipper}`;
          const base = baseOf(track, budget);
          const of = engine(budget);
          const stinger = of.stings(dipper);
          expect(of.sound.fire(track), `${what}: no voice yet`).toBe(false);
          expect(of.context.sources.filter((source) => cueOf(source) === track).length, `${what}: no voice made`).toBe(NONE);
          of.pass(STEP_S);
          const ended = of.context.clock;
          of.over(stinger);
          const voice = of.voiceOf(track);
          near(of.levelOf(voice, ended + IN_S * HALF), base * HALF_IN, `${what}: half its way in`);
          of.pass(IN_S + STEP_S);
          near(of.levelOf(voice), base, `${what}: in, whole`);
        }
      }
      // A track on its way in as the stinger starts, by the made fades: lower than the dip it stays where it
      // stood, higher it falls to the dip; either way it is whole again the time to recover after the stinger.
      for (const share of [QUARTER, MOST]) {
        const track = free[NONE]!;
        const what = `${track}, ${share} of its way in, under ${dipper}`;
        const base = baseOf(track, faded);
        const low = base * under(DROP_DB);
        const of = engine(faded);
        expect(of.sound.fire(track), `${what}: the track has a voice`).toBe(true);
        const voice = of.voiceOf(track);
        of.pass(MADE_IN_S * share);
        const stood = of.levelOf(voice);
        near(stood, base * share, `${what}: where it stood`);
        const stinger = of.stings(dipper);
        const held = Math.min(stood, low);
        near(of.levelOf(voice), held, `${what}: at once`);
        of.pass(MADE_IN_S + STEP_S);
        near(of.levelOf(voice), held, `${what}: while the stinger sounds`);
        const ended = of.context.clock;
        of.over(stinger);
        near(of.levelOf(voice), held, `${what}: as the stinger is over, where it stood`);
        near(of.levelOf(voice, ended + RECOVER_S), base, `${what}: the time to recover later`);
        of.pass(RECOVER_S + STEP_S);
        near(of.levelOf(voice), base, `${what}: later still`);
      }
    }
  });
});

/** What a made browser lacks: its context tells no time, its volumes know no ramp. */
interface Lack { time: boolean; ramps: boolean }
/** A made volume of a browser that lacks something: what it was joined to is kept. */
interface PoorGain extends GainLike { to: unknown }

/** A made browser that lacks something: as the whole one of this file, but for what it lacks. */
class PoorContext implements ContextLike {
  state = 'running';
  clock = NOW_S;
  readonly destination = { way: 'out' };
  readonly gains: PoorGain[] = [];
  readonly sources: FakeSource[] = [];
  constructor(private readonly lack: Lack) {}
  get currentTime(): number | undefined {
    return this.lack.time ? undefined : this.clock;
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): PoorGain {
    const gain: PoorGain = {
      gain: this.lack.ramps ? { value: FULL } : new FakeParam(() => this.clock, FULL), to: null,
      connect(to: unknown) { this.to = to; return to; },
    };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, to: null, starts: [], stops: [], over: false,
      connect(to: unknown) { this.to = to; return to; },
      start(at?: number) { this.starts.push(at); },
      stop(at?: number) { this.stops.push(at); },
    };
    this.sources.push(source);
    return source;
  }
}

describe('the dip in a browser that lacks the time or the ramp', () => {
  it('(I) the track stands under the dip at once and is back at once as the stinger is over', () => {
    const track = tracks[NONE]!;
    for (const lack of [{ time: true, ramps: false }, { time: false, ramps: true }, { time: true, ramps: true }] as Lack[]) {
      for (const dipper of dippers) {
        const what = `${track} under ${dipper}, ${JSON.stringify(lack)}`;
        const context = new PoorContext(lack);
        const sound = new SoundEngine(() => context, planLevels(), planBudget());
        sound.tap();
        for (const cue of Object.keys(music)) sound.hold(cue, { cue });
        /** How loud a voice is heard now: every volume on its way out, one times the next. */
        const levelOf = (source: FakeSource): number => {
          let level = FULL;
          let node = source.to;
          while (node !== context.destination) {
            const gain = context.gains.find((one) => one === node);
            expect(gain, `${what}: the way out goes through volumes alone`).toBeDefined();
            level *= gain!.gain.value;
            node = gain!.to;
          }
          return level;
        };
        const voiceOf = (cue: string): FakeSource => {
          const found = context.sources.filter((source) => cueOf(source) === cue);
          expect(found.length, `${what}: one voice of ${cue}`).toBe(ONE);
          return found[NONE]!;
        };
        expect(sound.fire(track), `${what}: the track has a voice`).toBe(true);
        const voice = voiceOf(track);
        const base = levelOf(voice);
        expect(base, `${what}: heard`).toBeGreaterThan(NONE);
        expect(sound.fire(dipper), `${what}: the stinger has a voice`).toBe(true);
        const stinger = voiceOf(dipper);
        near(levelOf(voice), base * under(DROP_DB), `${what}: the track, at once`);
        near(levelOf(stinger), base, `${what}: the stinger`);
        context.clock += STEP_S;
        near(levelOf(voice), base * under(DROP_DB), `${what}: the track, while the stinger sounds`);
        stinger.over = true;
        stinger.onended?.(undefined as never);
        near(levelOf(voice), base, `${what}: back at once as the stinger is over`);
        context.clock += RECOVER_S + STEP_S;
        near(levelOf(voice), base, `${what}: later`);
        expect(voice.stops, `${what}: the track was told no stop`).toEqual([]);
      }
    }
  });
});

describe('what changes nothing of the dip', () => {
  it('(J) the browser\'s word said twice begins no way back anew; a track with no volume of its own is not dipped', () => {
    const track = tracks[NONE]!;
    for (const dipper of dippers) {
      // The browser says twice that the stinger is over: the way back runs on as it began.
      {
        const what = `${track} after ${dipper}, said twice`;
        const of = engine(planBudget());
        const { voice, base } = of.settled(track);
        const low = base * under(DROP_DB);
        const stinger = of.stings(dipper);
        of.pass(STEP_S);
        const ended = of.context.clock;
        of.over(stinger);
        of.pass(RECOVER_S * HALF);
        const half = low + (base - low) * HALF;
        near(of.levelOf(voice), half, `${what}: half the way back`);
        of.over(stinger);
        near(of.levelOf(voice), half, `${what}: said again, where it stood`);
        near(of.levelOf(voice, ended + RECOVER_S), base, `${what}: whole at the time it was to be`);
        of.pass(RECOVER_S + STEP_S);
        near(of.levelOf(voice), base, `${what}: later`);
      }
      // A budget that hands no ramp and no fade: a track goes into the music's one volume with none of its own,
      // and the dip, which is laid on a track's own volume, leaves it. A PICK, listed in the report.
      {
        const what = `${track} under ${dipper}, no volume of its own`;
        const bare: SoundBudget = { ...planBudget() };
        delete bare.rampS;
        delete bare.musicFadeInS;
        delete bare.musicFadeOutS;
        expect(bare.musicDropDb, `${what}: the decibels of a drop are handed`).toBe(DROP_DB);
        const of = engine(bare);
        const volumes = of.context.gains.length;
        const { voice, base } = of.settled(track);
        expect(of.context.gains.length, `${what}: no volume made for the track`).toBe(volumes);
        const stinger = of.stings(dipper);
        near(of.levelOf(voice), base, `${what}: the track`);
        near(of.levelOf(stinger), base, `${what}: the stinger`);
        of.pass(STEP_S);
        of.over(stinger);
        near(of.levelOf(voice), base, `${what}: the stinger over`);
        near(of.levelOf(voice, of.context.clock + RECOVER_S), base, `${what}: later`);
      }
    }
  });
});
