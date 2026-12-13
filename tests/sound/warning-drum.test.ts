// "What the rider hears: one war horn of the land, low and long, then two drum beats at 1.0 s and 2.0 s"
// (game-plan/ENEMIES-bosses.md l.59). The drum's row of the sound list (game-plan/SOUND.md l.1636): "At 1.0 s and
// 2.0 s of every boss warning, after the horn ... One beat per file; code plays it twice."
//
// HIS ORDER (the lead's mails cm227 of Dec 12, 2026, 2:56 AM MT, (c), and cm228 of 3:37 AM MT: "Your next pick, the
// drums two beats at their times and the lords entrance after them, the failing test first: yes").
// THE NAMES OF THE TWO TIMES (the data's builder's mail of Dec 12, 2026, 3:34 AM MT; his working pick, not built,
// no head yet): "TWO names in views.prose, read as value only like your other two: boss_warning_drum_first_at_s
// (1.0 s) and boss_warning_drum_second_at_s (2.0 s) ... Until then read by name as you say".
//
// WHY THIS FILE (MEASURED on d1c74bfc, Dec 12, 2026, tests/sound/lord-entrance.test.ts, its last test, and this
// file red before the cure): a warning fired the drum ONCE, and its one voice started at the warning's first tick
// with the horn. The count reads no clock and the rules send no event at the second beat's time.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: the two lines above, with their two times; the cue of the drum's row stands in the
//       pairing at every warning.
//   (B) THE TABLE src/sound/beats.json names that cue alone, a name of the data for each of the plan's two times,
//       in their order, and no number.
//   (C) THE PLAN'S BUDGET hands the drum its two times the day the data holds both names, and they are the plan's;
//       until then it hands none (which of the two it is today is logged).
//   (D) TWO BEATS, EACH AT ITS TIME: by a budget that hands the drum two times, a warning starts two voices of the
//       drum and none at once; each is told a time of the audio context, the moment's own and the beat's time
//       after it. The horn sounds at once as before. A lord's warning beats the same, and his entrance sounds at
//       once. Through the count of a sitting.
//   (E) A BUDGET THAT HANDS NO TIMES sounds the drum as it did: one voice, at once.
//   (F) THE COUNT IS NOT MOVED: a warning fires the drum once, whatever the budget; the two beats are the
//       engine's.
//   (G) THE PAUSE HOLDS A BEAT THAT IS STILL TO COME: it is stopped unheard, and when the Pause ends it is told a
//       new time, as far ahead as it had left; a beat that has begun plays out; one Pause after another.
//   (H) A COVER LETS THE BEATS TO COME GO, as it drops every cue played once: none sounds when the cover is off.
//   (I) A RUN THAT ENDS OR BEGINS lets them go: no drum over the menus. The moves of such a moment say so, and no
//       other moment's do.
//   (J) A BEAT TO COME HOLDS NO PLACE among the voices the budget counts.
//   (K) A CONTEXT THAT TELLS NO TIME sounds the drum once, at once: nothing can be told ahead.
//
// PICKS of the cure (src/sound/beats.ts, src/sound/budget.ts, src/sound/engine.ts, src/sound/count.ts), each the
// reading easiest to undo, for the first listening stop; the numbers go on from tests/sound/lord-entrance.test.ts:
//  16. WHOSE TIME THE BEATS RIDE: the audio context's own, from the moment the warning is heard, each voice told
//      its time ahead (the browser starts it to the sample). The count reads no clock and the rules send no event
//      at 2.0 s; nothing of the rules or of a stored ride is moved. To undo: `ahead` of the engine.
//  17. UNTIL THE DATA HOLDS THE TWO NAMES the plan's budget hands no times and the drum sounds once, at once, as
//      it did: no number is typed for them. To undo: nothing; the names are read the day they stand.
//  18. A PAUSE HOLDS THE BEATS (the warning's time stands while the game is paused); a cover lets them go (a cue
//      played once is dropped under a cover: its moment is past); a run that ends or begins lets them go.
//      To undo: `stay`, `go` and `hush` of the engine.
//  19. A BEAT TO COME holds no place among the voices counted, takes no voice and is taken by none: it is of the
//      highest group, and a place held for a voice that does not sound yet would cut a sound short for nothing.
//      To undo: a `keep` of its voice in `strike`.
//  20. THE LORD'S ENTRANCE STAYS AT THE WARNING'S FIRST TICK. The plan reads two ways: l.186, "The two drum beats
//      sound, THEN the lord's own entrance sound alone"; and each entrance's own row (e.g. l.1405: "During the 3.0 s
//      entry warning the lord's title shows and its own entrance sound plays"), whose sounds are up to as long as
//      the whole warning, so that one begun after the second beat would sound on past the lock of the ring, under
//      the lord's own track ("From ring lock"). The pairing holds it at the warning; it is left there, where the
//      horn of another fight stands. To undo: a line of it in src/sound/beats.json with a time of its own.
//
// NOT HELD HERE, each said: what a real browser sounds like (no file exists; ElevenLabs is 0); how far the rules'
// time and the sound's drift apart inside one warning (not measured).
//
// No number of the game is typed here: each is read from the plan's own line or asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { views } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/index';
import type { SimEvent } from '../../src/sim/index';
import * as door from '../../src/sound/index';
import { ANY, COVER, CUE_IDS, DROPS_OVER, SoundEngine, SoundSession, TRIGGER_NAMES, cueCounts, movesOf, pairing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, Moves, SoundBudget, SourceLike, TriggerName } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
const BOSSES = readFileSync(join(ROOT, 'game-plan/ENEMIES-bosses.md'), 'utf8');
/** The table of the cure, read as the text it is. */
const TABLE_PATH = join(ROOT, 'src/sound/beats.json');

/** The plan's own words of what the rider hears at a warning, with the two times (game-plan/ENEMIES-bosses.md l.59). */
const HEARS_WORDS = /What the rider hears: one war horn of the land, low and long, then two drum beats at ([\d.]+) s and ([\d.]+) s\./;
/** The drum's row (game-plan/SOUND.md l.1636): its id, the two times of when it plays, and what the code does with its one file. */
const DRUM_ROW = /^\| (S\d+) \| Warning drum beat \([^)]*\) \| At ([\d.]+) s and ([\d.]+) s of every boss warning, after the horn[^|]*\| [^|]*One beat per file; code plays it twice\.[^|]*\|/m;
/** The plan's words of a lord's entrance (game-plan/SOUND.md l.186) and of when each entrance's own row sounds. */
const ENTRANCE_WORDS = /The two drum beats sound, then the lord's own entrance sound alone/;
const ENTRANCE_ROW = /^\| (D\d+) \| [^|]*: entrance \| During the [\d.]+ s entry warning the lord's title shows and its own entrance sound plays/gm;

/** The role word a lord's fight carries (src/sim/contract/events.ts). */
const LORD = 'lord';
/** One, none: counts of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;
/** How near two times are that are the same but for the rounding of a sum. */
const DIGITS = 9;
/** A made reading of the audio context's own time, in seconds. */
const NOW_S = 12;
/**
 * Made numbers of this file, not the plan's (the lead's mail cm228: "your tests carry their own"): two times of a
 * beat after its moment, a step of time shorter than the first, one that lies between the two, and one longer
 * than both.
 */
const MADE_FIRST_S = 0.75;
const MADE_SECOND_S = 1.75;
const SHORT_S = 0.25;
const BETWEEN_S = 1.25;
const LONG_S = 5;
/** A made number of a fight and a made tick. */
const FIGHT = 1;
const TICK = 0;

/** The table and its reader, as the sound's door hands them once the cure is in: absent before it. */
const beatNames = (door as unknown as { beatNames?: Readonly<Record<string, readonly string[]>> }).beatNames;
const BEAT_CUES = (door as unknown as { BEAT_CUES?: readonly string[] }).BEAT_CUES;
/** The budget's own place for the times of the cues that beat: cue id to the seconds after its moment. */
type Beats = Readonly<Record<string, readonly number[]>>;
const beatsOf = (budget: SoundBudget): Beats | undefined => (budget as { beatsAtS?: Beats }).beatsAtS;
/** The moves of a moment, with the cues whose beats to come are let go. */
const hushOf = (moves: Moves): readonly string[] | undefined => (moves as { hush?: readonly string[] }).hush;

/** The cues the pairing fires at a trigger, each with the keys it is paired with there. */
const pairedAt = (trigger: TriggerName): { cue: string; keys: string[] }[] =>
  CUE_IDS.map((cue) => ({ cue: cue as string, keys: (pairing[cue] ?? []).filter((pair) => pair.trigger === trigger).map((pair) => pair.key) })).filter((of) => of.keys.length > NONE);

const HORNS = pairedAt('bossWarning.land');
const DRUMS = pairedAt('bossWarning').filter((of) => of.keys.includes(ANY));
const ENTRANCES = pairedAt('bossWarning.lord');
/** The drum, by the plan's row. */
const DRUM = DRUM_ROW.exec(PLAN)?.[ONE] ?? 'no drum in the plan';
/** The two times of the plan, by the drum's row. */
const PLAN_TIMES = (DRUM_ROW.exec(PLAN) ?? []).slice(ONE + ONE).map(Number);

/** A voice of the stand-in context: the cue of its buffer, the times it was told to start at (none: at once), its stops. */
interface FakeSource extends SourceLike { starts: (number | undefined)[]; stops: (number | undefined)[] }

class FakeContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = NOW_S;
  readonly destination = {};
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: ONE }, connect: (to) => to };
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, starts: [], stops: [], onended: null,
      connect: (to) => to,
      start(at?: number) { this.starts.push(at); },
      // A browser tells a voice that was stopped that it is over: the engine must not lose a held beat by it.
      stop(at?: number) { this.stops.push(at); this.onended?.({} as never); },
    };
    this.sources.push(source);
    return source;
  }
}

const cueOf = (source: FakeSource): string => (source.buffer as { cue: string }).cue;

/** The plan's budget with made times for the drum, with none, and with no cap and no window of its own. */
const plain = (): SoundBudget => {
  const budget = { ...planBudget() } as SoundBudget & { beatsAtS?: Beats };
  delete budget.beatsAtS;
  return budget;
};
const made = (): SoundBudget => ({ ...plain(), beatsAtS: { [DRUM]: [MADE_FIRST_S, MADE_SECOND_S] } }) as SoundBudget;

/** An engine that has had its tap, with a buffer for every cue and a context of made time. */
function engine(budget: SoundBudget) {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  for (const cue of CUE_IDS) sound.hold(cue, { cue });
  /** The voices of a cue, in the order they were made. */
  const voices = (cue: string): FakeSource[] => context.sources.filter((source) => source.loop === false && cueOf(source) === cue);
  /** The voices of the drum that are told a time and were not stopped: the beats that will sound or have sounded. */
  const beats = (): number[] => voices(DRUM).filter((source) => source.stops.length === NONE).map((source) => source.starts[NONE]!);
  const pass = (s: number): void => { context.currentTime! += s; };
  const now = (): number => context.currentTime!;
  return { sound, context, voices, beats, pass, now };
}

const first = firstRideStart();
/** A fight's warning, as the contract sends it. */
const warning = (card: string, more: { role?: string } = {}): SimEvent => ({ type: 'bossWarning', fight: FIGHT, card, tick: TICK, ...more });
const BOSS = warning('a card of no lord');
const ended: SimEvent = { tick: TICK, type: 'runEnded', route: 'death', bankedGold: NONE };

/** A sitting whose run has begun, heard by an engine of the budget; `warn` is a warning heard. */
function sitting(budget: SoundBudget) {
  const of = engine(budget);
  const session = new SoundSession();
  of.sound.hear(session.runBegins(first));
  const hear = (event: SimEvent): void => of.sound.hear(session.event(event));
  const app = (name: 'pause' | 'resume'): void => of.sound.hear(session.app(name));
  return { ...of, session, hear, app };
}

const near = (heard: readonly number[], wanted: readonly number[], what?: string): void => {
  expect(heard.length, what).toBe(wanted.length);
  heard.forEach((time, nth) => expect(time, what).toBeCloseTo(wanted[nth]!, DIGITS));
};

describe('the plan\'s words of the warning drum, and the table that names its times', () => {
  it('(A) the plan\'s words stand: two beats, at two times, after the horn; one file, played twice', () => {
    const hears = HEARS_WORDS.exec(BOSSES);
    const row = DRUM_ROW.exec(PLAN);
    expect(hears).not.toBeNull();
    expect(row).not.toBeNull();
    expect(PLAN_TIMES.length).toBe(ONE + ONE);
    expect(hears!.slice(ONE).map(Number)).toEqual(PLAN_TIMES);
    expect(PLAN_TIMES[NONE]!).toBeGreaterThan(NONE);
    expect(PLAN_TIMES[ONE]!).toBeGreaterThan(PLAN_TIMES[NONE]!);
    // The cue of that row stands in the pairing at every warning, and is the only one that does.
    expect(DRUMS.map((of) => of.cue)).toEqual([DRUM]);
    // The two readings of the lord's entrance (pick 20) stand in the plan as this file quotes them.
    expect(PLAN).toMatch(ENTRANCE_WORDS);
    expect([...PLAN.matchAll(ENTRANCE_ROW)].map(([, id]) => id)).toEqual(ENTRANCES.map((of) => of.cue));
    console.log(`the plan: the drum ${DRUM} beats at ${PLAN_TIMES.join(' s and ')} s of a warning; ${ENTRANCES.length} entrances of lords sound "during" it`);
  });

  it('(B) src/sound/beats.json names the drum alone, a name of the data for each of the plan\'s times, and no number', () => {
    expect(beatNames, 'the sound\'s door hands the table').toBeDefined();
    expect(Object.keys(beatNames!)).toEqual([DRUM]);
    expect(BEAT_CUES).toEqual([DRUM]);
    const names = beatNames![DRUM]!;
    expect(names.length).toBe(PLAN_TIMES.length);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^[a-z_]+$/);
    expect(JSON.parse(readFileSync(TABLE_PATH, 'utf8'))).toEqual(beatNames);
    expect(readFileSync(TABLE_PATH, 'utf8').replace(/"[^"]*"/g, '')).not.toMatch(/\d/);
  });

  it('(C) the plan\'s budget hands the drum the plan\'s two times the day the data holds both names, and none before', () => {
    expect(beatNames, 'the sound\'s door hands the table').toBeDefined();
    const prose = views.prose as unknown as Readonly<Record<string, { value?: number } | undefined>>;
    const names = beatNames![DRUM]!;
    const held = names.filter((name) => prose[name]?.value !== undefined);
    const beats = beatsOf(planBudget());
    if (held.length === names.length) expect(beats?.[DRUM]).toEqual(PLAN_TIMES);
    else expect(beats?.[DRUM]).toBeUndefined();
    console.log(`the data holds ${held.length} of the drum's ${names.length} names (${names.join(', ')}): the plan's budget hands the drum ${beats?.[DRUM] === undefined ? 'no times, and it sounds once, at once (pick 17)' : `the times ${beats[DRUM]!.join(' s and ')} s`}`);
  });
});

describe('two beats, each at its time', () => {
  it('(D) a warning starts two voices of the drum and none at once: each is told the moment\'s time and its own after it', () => {
    const { hear, voices, now } = sitting(made());
    hear(BOSS);
    const drums = voices(DRUM);
    expect(drums.length).toBe(ONE + ONE);
    for (const drum of drums) {
      expect(drum.starts.length).toBe(ONE);
      expect(drum.stops).toEqual([]);
    }
    near(drums.map((drum) => drum.starts[NONE]!), [now() + MADE_FIRST_S, now() + MADE_SECOND_S]);
    // The horn of the land sounds at once, as before: one voice, told no time.
    const horn = HORNS.find((of) => voices(of.cue).length > NONE)!;
    expect(horn).toBeDefined();
    expect(voices(horn.cue).map((voice) => voice.starts)).toEqual([[undefined]]);
  });

  it('(D) a lord\'s warning beats the same, and his entrance sounds at once (pick 20)', () => {
    for (const entrance of ENTRANCES) {
      const { hear, voices, now } = sitting(made());
      hear(warning(entrance.keys[NONE]!, { role: LORD }));
      near(voices(DRUM).map((drum) => drum.starts[NONE]!), [now() + MADE_FIRST_S, now() + MADE_SECOND_S], entrance.cue);
      expect(voices(entrance.cue).map((voice) => voice.starts), entrance.cue).toEqual([[undefined]]);
      for (const horn of HORNS) expect(voices(horn.cue).length, horn.cue).toBe(NONE);
    }
    expect(ENTRANCES.length).toBeGreaterThan(ONE);
  });

  it('(D) a second warning of the sitting beats twice again, from its own moment', () => {
    const { hear, beats, pass, now } = sitting(made());
    hear(BOSS);
    const began = now();
    pass(LONG_S);
    hear(BOSS);
    near(beats(), [began + MADE_FIRST_S, began + MADE_SECOND_S, now() + MADE_FIRST_S, now() + MADE_SECOND_S]);
  });

  it('(E) a budget that hands no times sounds the drum as it did: one voice, at once', () => {
    const { hear, voices } = sitting(plain());
    hear(BOSS);
    expect(voices(DRUM).map((voice) => voice.starts)).toEqual([[undefined]]);
  });

  it('(F) the count is not moved: a warning fires the drum once, and the moves of a warning name it once', () => {
    expect(cueCounts([BOSS], first)[DRUM]).toBe(ONE);
    expect(cueCounts([warning(ENTRANCES[NONE]!.keys[NONE]!, { role: LORD })], first)[DRUM]).toBe(ONE);
    const session = new SoundSession();
    session.runBegins(first);
    const moves = session.event(BOSS);
    expect(moves.fire.filter((cue) => cue === DRUM)).toEqual([DRUM]);
    expect(hushOf(moves)).toBeUndefined();
  });

  it('(K) a context that tells no time sounds the drum once, at once', () => {
    const { hear, voices, context } = sitting(made());
    context.currentTime = undefined;
    hear(BOSS);
    expect(voices(DRUM).map((voice) => voice.starts)).toEqual([[undefined]]);
  });
});

describe('what holds a beat that is still to come, and what lets it go', () => {
  it('(G) the Pause before the first beat holds both: stopped unheard, and told a new time as far ahead when it ends', () => {
    const { hear, app, voices, beats, pass, now } = sitting(made());
    hear(BOSS);
    pass(SHORT_S);
    app('pause');
    expect(voices(DRUM).map((voice) => voice.stops.length)).toEqual([ONE, ONE]);
    expect(beats()).toEqual([]);
    // However long the Pause lasts.
    pass(LONG_S);
    expect(voices(DRUM).length).toBe(ONE + ONE);
    app('resume');
    near(beats(), [now() + MADE_FIRST_S - SHORT_S, now() + MADE_SECOND_S - SHORT_S]);
    expect(voices(DRUM).length).toBe(ONE + ONE + ONE + ONE);
  });

  it('(G) the Pause between the two leaves the first to play out and holds the second; one Pause after another', () => {
    const { hear, app, voices, beats, pass, now } = sitting(made());
    hear(BOSS);
    const began = now();
    pass(BETWEEN_S);
    app('pause');
    expect(voices(DRUM).map((voice) => voice.stops.length)).toEqual([NONE, ONE]);
    pass(LONG_S);
    app('resume');
    near(beats(), [began + MADE_FIRST_S, now() + MADE_SECOND_S - BETWEEN_S]);
    // A second Pause, before the held beat's new time: held again, with what it has left now.
    pass(SHORT_S);
    app('pause');
    near(beats(), [began + MADE_FIRST_S]);
    pass(LONG_S);
    app('resume');
    near(beats(), [began + MADE_FIRST_S, now() + MADE_SECOND_S - BETWEEN_S - SHORT_S]);
    // After both have begun a Pause stops none and its end starts none.
    pass(LONG_S);
    const voicesBefore = voices(DRUM).length;
    app('pause');
    app('resume');
    expect(voices(DRUM).length).toBe(voicesBefore);
    expect(beats().length).toBe(ONE + ONE);
  });

  it('(G) a beat that has played out is not held: the browser says it is over, and the Pause starts no third', () => {
    const { hear, app, voices, beats, pass } = sitting(made());
    hear(BOSS);
    pass(LONG_S);
    for (const drum of voices(DRUM)) drum.onended?.({} as never);
    app('pause');
    app('resume');
    expect(voices(DRUM).length).toBe(ONE + ONE);
    expect(beats().length).toBe(ONE + ONE);
  });

  it('(H) a cover lets the beats to come go: none sounds when the cover is off, and a beat that has begun plays out', () => {
    const { sound, hear, voices, beats, pass, now } = sitting(made());
    hear(BOSS);
    const began = now();
    pass(BETWEEN_S);
    sound.cover(COVER.background);
    expect(voices(DRUM).map((voice) => voice.stops.length)).toEqual([NONE, ONE]);
    pass(LONG_S);
    sound.uncover(COVER.background);
    near(beats(), [began + MADE_FIRST_S]);
    expect(voices(DRUM).length).toBe(ONE + ONE);
    // Held by a Pause and then covered, they are gone too: the Pause's end starts none.
    const held = sitting(made());
    held.hear(BOSS);
    held.app('pause');
    held.sound.cover();
    held.sound.uncover();
    held.app('resume');
    expect(held.beats()).toEqual([]);
    expect(held.voices(DRUM).length).toBe(ONE + ONE);
  });

  it('(I) a run that ends lets them go: no drum over the menus, under a Pause or not', () => {
    const { hear, voices, beats, pass } = sitting(made());
    hear(BOSS);
    pass(SHORT_S);
    hear(ended);
    expect(voices(DRUM).map((voice) => voice.stops.length)).toEqual([ONE, ONE]);
    expect(beats()).toEqual([]);
    const paused = sitting(made());
    paused.hear(BOSS);
    paused.app('pause');
    paused.hear(ended);
    paused.app('resume');
    expect(paused.beats()).toEqual([]);
    expect(paused.voices(DRUM).length).toBe(ONE + ONE);
    // A new run begins over beats left by the last: they are gone.
    const again = sitting(made());
    again.hear(BOSS);
    again.sound.hear(again.session.runBegins(first));
    expect(again.beats()).toEqual([]);
  });

  it('(I) the moves say so at a run\'s end and its beginning, and at no other moment', () => {
    for (const trigger of TRIGGER_NAMES) {
      const hush = hushOf(movesOf([{ trigger, key: '' }]));
      if (DROPS_OVER.includes(trigger)) expect(hush, trigger).toEqual([DRUM]);
      else expect(hush, trigger).toBeUndefined();
    }
    expect(DROPS_OVER.length).toBeGreaterThan(ONE);
  });

  it('(J) a beat to come holds no place among the voices counted: the horn alone is counted, and is not taken for them', () => {
    const { sound, hear, voices, beats, now } = sitting(made());
    const before = sound.effects;
    hear(BOSS);
    const horn = HORNS.find((of) => voices(of.cue).length > NONE)!;
    expect(sound.effects - before).toBe(ONE);
    expect(voices(horn.cue)[NONE]!.stops).toEqual([]);
    near(beats(), [now() + MADE_FIRST_S, now() + MADE_SECOND_S]);
  });
});
