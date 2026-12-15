// "Hits, shots and footfalls play at a random rate between 0.94 and 1.06 ... and within about 2 dB of loudness"
// (game-plan/SOUND.md l.136). "A sound that carries meaning has one take and no change of pitch or loudness" (l.137).
//
// HIS ORDER (the lead's mail of Dec 12, 2026, Q7): "PIECES NOW ... the values asked of the datas builder first; no
// number is typed in src. ... rate 0.94 to 1.06 and about 2 dB (SOUND.md l.136); a sound that carries meaning has
// one take and no change (l.137) ... Where the plan gives no number, a working pick in work/PICKS.md, marked for
// the first listening stop. The chance is never drawn from the sim, so that no stored ride moves. Failing test
// first."
// THE DATA (the data's builder's head 9bccd7a2, his mail of Dec 12, 2026, 1:44 AM MT): the three numbers stand
// under the names sound_varied_rate_min, sound_varied_rate_max and sound_varied_loudness_dB.
//
// WHY THIS FILE: before it stood every voice of a cue started at one rate and one loudness, the browser's own: the
// same sword cut, the same hoof, the same every time.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, the data's three numbers are the numbers of those words, and the budget reads each
//       by its name.
//   (B) WHICH ROWS: a row varies that is played once, is no track of the music, has more than one take and is no
//       row whose takes are one a thing. No other does.
//   (C) UNDER THE PLAN'S BUDGET every voice of a row that varies starts at a rate inside the plan's two bounds and
//       sounds through a volume of its own inside the plan's decibels, into the effects' volume; neither is the
//       same at every voice.
//   (D) NO CHANGE for every other row: its voice is started at the browser's own rate and loudness, as before.
//   (E) A LOW VOICE (the elite form's move, l.157) keeps the elite's one fixed rate and varies in loudness.
//   (F) A BUDGET THAT HANDS NONE of the three changes nothing; one that hands the rate alone moves the rate alone,
//       the loudness alone the loudness alone; half a range is none.
//   (G) THE DRAW IS THE SOUND'S OWN: two engines fired alike sound alike; the voices of another cue between, and a
//       firing that starts no voice, move nothing on.
//   (H) src/sound/vary.ts types no number of the game and reads no chance and no clock of the machine.
//
// PICKS of the cure (src/sound/vary.ts, src/sound/engine.ts), each the reading easiest to undo:
//   1. WHICH ROWS. The plan names "hits, shots and footfalls" and the list has no column for them; it has `takes`,
//      and the plan gives takes by how often a sound is heard (l.133: "a sound heard many times a second has up to
//      5 takes ... about once a second has up to 3. A rare sound has 1") and ties one take to no change (l.137). So
//      a row of more than one take, played once, varies. To undo: `varies` in src/sound/vary.ts.
//   2. A ROW WHOSE TAKES ARE ONE A THING does not vary: each take is the only take of its thing (l.133: "Each take
//      is the only take of its surface, so it is a first take"). It is told by the row's own words, as the plan
//      says of a set (l.138: "its name says so"), by no id and no number: ", one a " in its name, or "one take for
//      each" in when it plays (the bell of two banks, "so that the ear knows the bank"). To undo: SET_WORDS.
//   3. THE LOUDNESS is drawn evenly from the plan's decibels under the take's own level to as many over it. To
//      undo: `loudnessOf`.
//   4. THE RATE is drawn evenly between the two bounds.
//   5. A LOW VOICE takes no rate of the draw: l.157 writes "one fixed step lower", and the top of a lowered range
//      would reach into the bottom of the regular's. To undo: the line of `low` in the engine's `voice`.
//   6. THE CHANCE is a hash of the cue's name and of the count of the voices it has started in this engine, by
//      src/core/rng.ts: no draw of the sim, no chance of the machine. Every sitting starts each row on the same
//      draws. To undo: `Varier.next`.
//
// NOT HELD, each said: "the same take never plays twice in a row" (my head 321bb3f6, tests/sound/takes.test.ts,
// not under this one); "pickups that chain step up in pitch and reset after a pause" (l.136; held since by
// tests/sound/gem-chain.test.ts, not by this one); "a family sound is pitched down for a larger body and up for
// a smaller one" (l.136): NOT BUILT, the plan gives it no number;
// what a real browser sounds like (no file exists; ElevenLabs is 0).
//
// No number of the game is typed here: each is asked of the data by its name or read from the plan's own line.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, proseNumber, soundCues, views } from '../../src/data/index';
import { BUDGET_NAMES, CUE_IDS, ELITE_RATE, SoundEngine, isLoop, isTrack, planBudget, planLevels, varies } from '../../src/sound/index';
import type { ContextLike, GainLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.133, l.136, l.137, l.138), the numbers of each read out of it. */
const RATE_WORDS = /play at a random rate between ([\d.]+) and ([\d.]+)/;
const LOUDNESS_WORDS = /within about ([\d.]+) dB of loudness/;
const NO_CHANGE = 'a sound that carries meaning has one take and no change of pitch or loudness';
const MOST_TAKES_WORDS = /a sound heard many times a second has up to (\d+) takes/;
const SET_SAYS = 'its name says so';

/** The three numbers of the plan, each by its name in the data. */
const MIN = proseNumber('sound_varied_rate_min');
const MAX = proseNumber('sound_varied_rate_max');
const DB = proseNumber('sound_varied_loudness_dB');

/** The decibel's own measure: twenty of them to a tenfold of loudness. Units, not numbers of the game. */
const TENFOLD = 10;
const DB_OF_A_TENFOLD = 20;
const loudness = (dB: number): number => Math.pow(TENFOLD, dB / DB_OF_A_TENFOLD);

const rows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
const takesOf = (cue: string): number => Number(rows[cue]?.['takes']);
const wordsOf = (cue: string, column: string): string => String(rows[cue]?.[column] ?? '').toLowerCase();
/** One take: a row that has no other. A count, not a number of the game. */
const ONE_TAKE = 1;
/** This file's own reading of pick 2, from the list's two columns. */
const oneAThing = (cue: string): boolean => wordsOf(cue, 'name').includes(', one a ') || wordsOf(cue, 'plays_when').includes('one take for each');
/** This file's own reading of picks 1 and 2: the rows that vary. */
const VARIED = CUE_IDS.filter((cue) => !(cue in musicList) && !isLoop(cue) && takesOf(cue) > ONE_TAKE && !oneAThing(cue));
const UNCHANGED = CUE_IDS.filter((cue) => !VARIED.includes(cue));

/** The voices a test starts of each row: a count of the test, any number well over one. */
const VOICES = 24;
/** A made reading of the audio context's own time, in seconds, and a made step of it longer than every time of the plan's budget. */
const NOW_S = 12;
const LONG_S = 5;
/** The three volumes the engine makes at its tap: the master, the effects, the music. */
const BUSES = 3;
const FULL = 1;
/** One voice, one value, and none: counts, not numbers of the game. */
const ONE = 1;
const NONE = 0;
/** Made numbers of this file, not the plan's: a range of rates and a loudness in decibels. */
const MADE_MIN = 0.5;
const MADE_MAX = 0.75;
const MADE_DB = 9;

interface FakeGain extends GainLike { to: unknown[] }
/** The parts of the fake a test reads: the rate a voice was started at; untouched it is no number. */
interface FakeSource extends SourceLike { playbackRate: { value: number }; to: unknown[]; stops: number }

class FakeContext implements ContextLike {
  state = 'running';
  currentTime = NOW_S;
  readonly destination = {};
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = { gain: { value: FULL }, to: [], connect(to) { this.to.push(to); return to; } };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, playbackRate: { value: Number.NaN }, to: [], stops: 0,
      connect(to) { this.to.push(to); return to; }, start() {}, stop() { this.stops++; },
    };
    this.sources.push(source);
    return source;
  }
}

/** What a voice was started as: its rate, the loudness of a volume of its own (none: it has none), where it sounds into. */
interface Heard { rate: number; own: number | undefined; into: unknown }

/** An engine after its tap with a buffer for every cue: handed no budget it holds the plan's. */
function engine(budget?: SoundBudget) {
  const context = new FakeContext();
  const sound = budget === undefined ? new SoundEngine(() => context) : new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  for (const cue of CUE_IDS) sound.hold(cue, { cue });
  const [, sfx, music] = context.gains;
  const read = (source: FakeSource): Heard => {
    const [first] = source.to;
    const own = context.gains.indexOf(first as FakeGain) >= BUSES ? (first as FakeGain) : undefined;
    return { rate: source.playbackRate.value, own: own?.gain.value, into: own ? own.to[0] : first };
  };
  /**
   * One firing of a cue, well after the one before: its voice, which has played out when it is read. A cue that
   * beats (the engine's budget hands it times: the warning drum, the day the data holds its two names;
   * tests/sound/warning-drum.test.ts) gets a voice for each of its times and no other; each is started alike,
   * and the first is read.
   */
  const voice = (cue: string, low = false): Heard => {
    context.currentTime += LONG_S;
    const before = context.sources.length;
    const started = isLoop(cue) ? sound.fire(cue) : sound.fire(cue, low);
    expect(started, cue).toBe(true);
    const beats = sound.budget.beatsAtS?.[cue]?.length ?? ONE;
    expect(context.sources.length, cue).toBe(before + beats);
    const got = context.sources.slice(before);
    for (const source of got) expect(source.to.length, cue).toBe(ONE);
    if (isLoop(cue)) sound.stop(cue);
    else for (const source of got) source.onended?.(undefined as never);
    const [first, ...rest] = got.map(read);
    for (const heard of rest) expect(heard, cue).toEqual(first);
    return first!;
  };
  const voices = (cue: string, low = false): Heard[] => Array.from({ length: VOICES }, () => voice(cue, low));
  return { sound, context, sfx, music, voice, voices };
}

const distinct = (values: readonly (number | undefined)[]): number => new Set(values).size;

describe('the plan\'s words of a varied sound, and the numbers under their names', () => {
  it('(A) the plan\'s words stand, the data holds their numbers and the budget reads each by its name', () => {
    const [, min, max] = RATE_WORDS.exec(PLAN)!;
    const [, dB] = LOUDNESS_WORDS.exec(PLAN)!;
    expect(PLAN).toContain(NO_CHANGE);
    expect(MIN).toBe(Number(min));
    expect(MAX).toBe(Number(max));
    expect(DB).toBe(Number(dB));
    expect(MIN).toBeLessThan(MAX);
    expect(DB).toBeGreaterThan(NONE);
    expect(BUDGET_NAMES).toMatchObject({ rateMin: 'sound_varied_rate_min', rateMax: 'sound_varied_rate_max', loudnessDb: 'sound_varied_loudness_dB' });
    expect(planBudget()).toMatchObject({ rateMin: MIN, rateMax: MAX, loudnessDb: DB });
    // The elite's one step lower lies under the whole range (pick 5 keeps it so).
    expect(ELITE_RATE).toBeLessThan(MIN);
  });

  it('(B) a row varies that is played once, has more than one take and is no row whose takes are one a thing', () => {
    expect(VARIED.length).toBeGreaterThan(NONE);
    expect(UNCHANGED.length).toBeGreaterThan(NONE);
    expect(CUE_IDS.filter((cue) => varies(cue))).toEqual(VARIED);
    // The plan's sets (l.138: "A row with more than 5 takes in the list is a set ... its name says so") are rows
    // one a thing, and so is every row one a thing a row of more than one take.
    expect(PLAN).toContain(SET_SAYS);
    const most = Number(MOST_TAKES_WORDS.exec(PLAN)![1]);
    const sets = CUE_IDS.filter((cue) => takesOf(cue) > most);
    expect(sets.length).toBeGreaterThan(NONE);
    for (const cue of sets) expect(oneAThing(cue), cue).toBe(true);
    const things = CUE_IDS.filter(oneAThing);
    for (const cue of things) expect(takesOf(cue), cue).toBeGreaterThan(ONE_TAKE);
    for (const cue of CUE_IDS) expect(Number.isInteger(takesOf(cue)) && takesOf(cue) >= ONE_TAKE, cue).toBe(true);
    console.log(`varied sounds: ${VARIED.length} rows vary, ${UNCHANGED.length} do not (of them ${UNCHANGED.filter((cue) => takesOf(cue) === ONE_TAKE).length} of one take, ${UNCHANGED.filter(isLoop).length} loops, ${things.length} one a thing: ${things.join(', ')})`);
  });
});

describe('an engine that is handed no budget varies as the plan says', () => {
  it('(C) every voice of a row that varies starts at a rate inside the plan\'s bounds, through a volume of its own inside the plan\'s decibels', () => {
    const { sfx, voices } = engine();
    let rates = 0;
    for (const cue of VARIED) {
      const heard = voices(cue);
      for (const { rate, own, into } of heard) {
        expect(rate, cue).toBeGreaterThanOrEqual(MIN);
        expect(rate, cue).toBeLessThanOrEqual(MAX);
        expect(own, cue).toBeGreaterThanOrEqual(loudness(-DB));
        expect(own, cue).toBeLessThanOrEqual(loudness(DB));
        expect(into, cue).toBe(sfx);
      }
      expect(distinct(heard.map((voice) => voice.rate)), cue).toBeGreaterThan(ONE);
      expect(distinct(heard.map((voice) => voice.own)), cue).toBeGreaterThan(ONE);
      rates += heard.length;
    }
    console.log(`varied sounds: ${rates} voices of ${VARIED.length} rows, each inside ${MIN} to ${MAX} and ${loudness(-DB)} to ${loudness(DB)} (${DB} dB)`);
  });

  it('(D) no other row changes: a row of one take, a loop, a track, a row whose takes are one a thing', () => {
    const { sfx, music, voice } = engine();
    for (const cue of UNCHANGED) {
      const { rate, own, into } = voice(cue);
      expect(rate, cue).toBeNaN();
      // A loop sounds through a volume of its own, which its ramp runs down (tests/sound/ramp.test.ts): at full. A
      // track of the music too, the one played once among them: it ends by that ramp where another track begins
      // (tests/sound/one-track.test.ts).
      expect(own, cue).toBe(isLoop(cue) || isTrack(cue) ? FULL : undefined);
      expect(into, cue).toBe(cue in musicList ? music : sfx);
    }
  });

  it('(E) a low voice keeps the elite\'s one rate and varies in loudness', () => {
    const { sfx, voices } = engine();
    const low = Object.keys(views.eliteMoveSounds.cues).filter((cue) => VARIED.includes(cue));
    expect(low.length).toBeGreaterThan(NONE);
    for (const cue of low) {
      const heard = voices(cue, true);
      for (const { rate, own, into } of heard) {
        expect(rate, cue).toBe(ELITE_RATE);
        expect(own, cue).toBeGreaterThanOrEqual(loudness(-DB));
        expect(own, cue).toBeLessThanOrEqual(loudness(DB));
        expect(into, cue).toBe(sfx);
      }
      expect(distinct(heard.map((voice) => voice.own)), cue).toBeGreaterThan(ONE);
    }
  });
});

describe('a budget of made numbers', () => {
  const [aCue] = VARIED;

  it('(F) that hands none of the three changes nothing, and half a range is none', () => {
    for (const budget of [{}, { rateMin: MADE_MIN }, { rateMax: MADE_MAX }] satisfies SoundBudget[]) {
      const { context, sfx, voices } = engine(budget);
      for (const { rate, own, into } of voices(aCue!)) {
        expect(rate).toBeNaN();
        expect(own).toBeUndefined();
        expect(into).toBe(sfx);
      }
      expect(context.gains.length).toBe(BUSES);
    }
  });

  it('(F) that hands the rate alone moves the rate alone, inside its own bounds', () => {
    const { context, sfx, voices } = engine({ rateMin: MADE_MIN, rateMax: MADE_MAX });
    const heard = voices(aCue!);
    for (const { rate, own, into } of heard) {
      expect(rate).toBeGreaterThanOrEqual(MADE_MIN);
      expect(rate).toBeLessThanOrEqual(MADE_MAX);
      expect(own).toBeUndefined();
      expect(into).toBe(sfx);
    }
    expect(distinct(heard.map((voice) => voice.rate))).toBeGreaterThan(ONE);
    expect(context.gains.length).toBe(BUSES);
  });

  it('(F) that hands the loudness alone moves the loudness alone, inside its own decibels', () => {
    const { context, sfx, voices } = engine({ loudnessDb: MADE_DB });
    const heard = voices(aCue!);
    for (const { rate, own, into } of heard) {
      expect(rate).toBeNaN();
      expect(own).toBeGreaterThanOrEqual(loudness(-MADE_DB));
      expect(own).toBeLessThanOrEqual(loudness(MADE_DB));
      expect(into).toBe(sfx);
    }
    expect(distinct(heard.map((voice) => voice.own))).toBeGreaterThan(ONE);
    expect(context.gains.length).toBe(BUSES + heard.length);
    // A row that does not vary is left alone by it.
    const [still] = UNCHANGED.filter((cue) => !isLoop(cue));
    expect(engine({ loudnessDb: MADE_DB }).voice(still!)).toMatchObject({ own: undefined });
  });
});

describe('the draw is the sound\'s own', () => {
  const [aCue, another] = VARIED;

  it('(G) two engines fired alike sound alike', () => {
    expect(engine().voices(aCue!)).toEqual(engine().voices(aCue!).map((heard) => ({ ...heard, into: expect.anything() })));
    expect(distinct(engine().voices(aCue!).map((heard) => heard.rate))).toBeGreaterThan(ONE);
  });

  it('(G) the voices of another cue between move nothing on, and two rows are not one round', () => {
    const alone = engine().voices(aCue!).map(({ rate, own }) => ({ rate, own }));
    const among = engine();
    const mixed = Array.from({ length: VOICES }, () => {
      among.voice(another!);
      const { rate, own } = among.voice(aCue!);
      return { rate, own };
    });
    expect(mixed).toEqual(alone);
    expect(engine().voices(another!).map(({ rate, own }) => ({ rate, own }))).not.toEqual(alone);
  });

  it('(G) a firing that starts no voice moves nothing on', () => {
    const alone = engine().voices(aCue!).map(({ rate, own }) => ({ rate, own }));
    const refused = engine();
    const heard = Array.from({ length: VOICES }, () => {
      const { rate, own } = refused.voice(aCue!);
      // Inside the plan's window of one play (l.166) a second firing starts no voice.
      const before = refused.context.sources.length;
      expect(refused.sound.fire(aCue!)).toBe(false);
      expect(refused.context.sources.length).toBe(before);
      return { rate, own };
    });
    expect(heard).toEqual(alone);
  });
});

describe('src/sound/vary.ts', () => {
  it('(H) types no number but the decibel\'s two and a count\'s first and step, and reads no chance and no clock of the machine', () => {
    const text = readFileSync(new URL('../../src/sound/vary.ts', import.meta.url), 'utf8');
    const code = text
      .split('\n')
      .map((line) => line.replace(/\/\/.*$/, '').replace(/'[^']*'/g, ''))
      .filter((line) => !/^\s*(\/\*|\*)/.test(line))
      .join('\n');
    const typed = [...new Set(code.match(/\d+(?:[._]\d+)*/g) ?? [])].sort((a, b) => Number(a) - Number(b));
    expect(typed).toEqual([NONE, ONE, TENFOLD, DB_OF_A_TENFOLD].map(String));
    expect(code).not.toMatch(/Math\.random|\bDate\b|performance|setInterval|setTimeout/);
  });
});
