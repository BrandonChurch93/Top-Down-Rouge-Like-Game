// The plan's own budget of the sounds (game-plan/SOUND.md section 5.4, l.164 to l.170), read from the data by name.
// HIS RULING (the lead's mail of Dec 5, 2026, 2:30 PM MT): "The voice budget of game-plan/SOUND.md 5.4 (l.164 to
// l.170): YES ... every number read from the data by name, none typed in code." And of the ramp: "the ramps length
// a setting read by name."
//
// No number of the plan is typed here: each is read by proseNumber(name), by the name src/sound/budget.ts holds for
// it. What the engine does with a budget is held on made numbers in tests/sound/budget.test.ts and ramp.test.ts.
//
// TWO DAYS. The budget's own block is read twice: on the data as it stands, and on THE DAY THE DATA HOLDS EVERY
// NAME THE SOUND WAITS FOR (the owed names, the names to come, the names of a beating cue's times: src/sound/
// budget.ts, src/sound/beats.json). For that day a made value is laid under each such name the data does not hold,
// in this file's own memory of the data and in no file, and taken away after the block: the tests carry their own
// (the lead's mail cm228). WHY: READ on ff194480, Dec 12, 2026: the block held the budget's keys on today's data
// alone, and the fifth piece (4367a969) made the budget hand a cue's times the day the data holds their names; the
// data's builder's O3335 lays those names (agent/pipeline_builder-o3335-drum, 8ffe3f6b), and joined with it the
// keys' expect would have gone red with no test of mine to say so before.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { proseNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import { BUDGET_FADES, BUDGET_NAMES, BUDGET_OWED, BUDGET_TO_COME, BUDGET_WAITS, CUE_IDS, CUT_CUES, LOOP_CUES, SoundEngine, beatNames, factsOf, isLoop, planBudget } from '../../src/sound/index';
import type { SoundBudget } from '../../src/sound/index';
import type { ContextLike, GainLike, SourceLike } from '../../src/sound/index';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** The milliseconds of a second: a unit, not a number of the game. */
const MS_OF_A_SECOND = 1000;
/** The words the data writes a unit of time in (src/data/views.json, the column `unit` of a value of the prose). */
const UNIT_MS = 'ms';
const UNIT_S = 's';
/** No unit, and the end of a name of the data that says seconds. */
const NO_UNIT = '';
const NAME_OF_SECONDS = /_s$/;
/** The names of the plan's values for the sound all begin so (pipeline/views.where.tsv, the rows of the sound file). */
const SOUND_NAME = /^sound_/;
/** One place: a count of a test, not a number of the game. */
const ONE_PLACE = 1;
/** A made reading of the audio context's own time, in seconds, and a made step of it longer than every time of the plan's budget. */
const NOW_S = 12;
const LONG_S = 5;

const prose = views.prose as unknown as Record<string, { unit: string; value?: number } | undefined>;
/**
 * The things of the budget the data names: all but those the plan gives no number yet, which the data owes
 * (src/sound/budget.ts, BUDGET_OWED), those the data has yet to name (BUDGET_TO_COME), and the two fades of a
 * change of track (BUDGET_FADES).
 */
const YET: Readonly<Record<string, string>> = { ...BUDGET_OWED, ...BUDGET_TO_COME, ...BUDGET_FADES };
/** True for a name the data holds a value under, as this file's memory of the data stands. */
const held = (name: string): boolean => prose[name]?.value !== undefined;
/** Every name the sound waits for: those of YET, and those of the times of the cues that beat. */
const WAITED: readonly string[] = [...Object.values(YET), ...Object.values(beatNames).flat()];
/**
 * Made values of this file, not the plan's: the first a made day lays, and the step from one to the next, so that
 * no two names hold the same.
 */
const MADE_FIRST = 0.75;
const MADE_STEP = 0.5;
/** The thing of the budget that holds the times of the cues that beat (src/sound/budget.ts, BeatBudget). */
const BEATS = 'beatsAtS' satisfies keyof SoundBudget;
/** The one thing of the budget that is no number: the gap of game-plan/SOUND.md l.152, held or not (tests/sound/flinch-gap.test.ts). */
const THE_GAP = 'flinchGap' satisfies keyof SoundBudget;
/** The data's own file, read anew by the case of the day: what this file's memory of the data is measured against. */
const DATA_FILE = new URL('../../src/data/views.json', import.meta.url);
/** The days the budget's own block is read on. */
const DAYS = [
  { day: 'the data as it stands', made: false },
  { day: 'the day the data holds every name the sound waits for (made values, in memory)', made: true },
] as const;
type Named = keyof typeof BUDGET_NAMES;
const fields = Object.keys(BUDGET_NAMES) as Named[];
/** The number of the plan a thing of the budget is read from, in seconds where it is a time. */
const planned = (field: Named): number => {
  const name = BUDGET_NAMES[field];
  const value = proseNumber(name);
  return prose[name]!.unit === UNIT_MS ? value / MS_OF_A_SECOND : value;
};

interface FakeGain extends GainLike { ramps: [number, number][] }
interface FakeSource extends SourceLike { stops: (number | undefined)[]; cue?: string }

/** A stand-in for the browser's audio context, with a time of its own. */
class FakeContext implements ContextLike {
  state = 'running';
  currentTime = NOW_S;
  readonly destination = {};
  readonly sources: FakeSource[] = [];
  readonly gains: FakeGain[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = {
      ramps: [],
      gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime: (value: number, at: number) => { gain.ramps.push([value, at]); } },
      connect: (to) => to,
    };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = { buffer: null, loop: false, stops: [], connect: (to) => to, start() {}, stop(at?: number) { this.stops.push(at); } };
    this.sources.push(source);
    return source;
  }
}

/** An engine that is handed no budget: it holds its own. */
function engine() {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context);
  sound.tap();
  for (const cue of CUE_IDS) sound.hold(cue, { cue });
  const later = (cue: string): boolean => {
    context.currentTime += LONG_S;
    return sound.fire(cue);
  };
  const sounding = (): number => context.sources.filter((source) => source.stops.length === 0).length;
  return { sound, context, later, sounding };
}

const once = CUE_IDS.filter((cue) => !isLoop(cue) && !CUT_CUES.includes(cue));

describe.each(DAYS)('the plan\'s budget of the sounds, read by name: $day', ({ made }) => {
  /** The names a made day laid a value under: those the data did not hold. */
  const laid: string[] = [];
  beforeAll(() => {
    if (!made) return;
    for (const name of WAITED) {
      if (held(name)) continue;
      prose[name] = { unit: NO_UNIT, value: MADE_FIRST + laid.length * MADE_STEP };
      laid.push(name);
    }
  });
  afterAll(() => {
    for (const name of laid) delete prose[name];
  });

  it('the day is what it says: a made day holds every name the sound waits for, and takes none from the data', () => {
    // Measured against the data's own FILE, read anew, and not against what this block's beforeAll made: under a name
    // the file holds a value for, this file's memory of the data holds the file's value on either day (a made day takes
    // none from the data); under a name the file holds none for, the memory holds none as the data stands, and on a
    // made day the made value of the name's place among such names (it holds every name the sound waits for).
    const file = (JSON.parse(readFileSync(DATA_FILE, 'utf8')) as { prose: Record<string, { value?: number } | undefined> }).prose;
    const owed = WAITED.filter((name, at) => file[name]?.value === undefined && WAITED.indexOf(name) === at);
    for (const name of WAITED) {
      const want = file[name]?.value ?? (made ? MADE_FIRST + owed.indexOf(name) * MADE_STEP : undefined);
      expect(prose[name]?.value, name).toBe(want);
    }
    console.log(`sound budget, ${made ? 'a made day' : 'the data as it stands'}: of the ${WAITED.length} names the sound waits for the data holds ${WAITED.filter(held).length - laid.length}, ${laid.length} laid here (${laid.join(', ')})`);
  });

  it('a thing the data owes or has yet to name, and a beating cue\'s times, are handed as the data holds them, and not before', () => {
    const budget = planBudget() as SoundBudget & Readonly<Record<string, unknown>>;
    for (const [field, name] of Object.entries(YET)) expect(budget[field], `${field}: ${name}`).toBe(prose[name]?.value);
    for (const [cue, names] of Object.entries(beatNames)) {
      // Its times stand in the budget the day the data holds every one of its names, in the names' order.
      const times = names.every(held) ? names.map((name) => prose[name]!.value) : undefined;
      expect(budget.beatsAtS?.[cue], cue).toEqual(times);
      // With one name of its names not held, whichever it is, the cue is handed no time at all (src/sound/budget.ts, the
      // PICK of planBudget's loop of the cues that beat: a cue with one time of two would beat once at the wrong time).
      // Each held name in its turn is taken from this file's memory of the data for the one call and laid back as it
      // was, on either day: the data holds the names of the warning drum, so no day lays them, and the ask must not
      // sleep behind what a day laid.
      for (const name of names.filter(held)) {
        const kept = prose[name];
        delete prose[name];
        try {
          expect(planBudget().beatsAtS?.[cue], `${cue} without ${name}`).toBeUndefined();
        } finally {
          prose[name] = kept;
        }
      }
    }
  });

  it('holds every thing of the budget, each the number of the plan under its name, a time in seconds', () => {
    const budget = planBudget();
    // A thing the data owes or has yet to name stands in the budget from the day the data holds its name, and not before.
    const owed = Object.entries(YET).filter(([, name]) => held(name)).map(([field]) => field);
    // The times of the cues that beat are one thing of the budget, there from the day one cue has every name of its times.
    const beats = Object.values(beatNames).some((names) => names.every(held)) ? [BEATS] : [];
    expect(Object.keys(budget).sort()).toEqual([...fields, ...owed, ...beats, THE_GAP].sort());
    expect(budget[THE_GAP]).toBe(true);
    for (const field of fields) expect(budget[field], `${field}: ${BUDGET_NAMES[field]}`).toBe(planned(field));
    console.log(`sound budget of the plan: ${fields.map((field) => `${field} ${budget[field]} (${BUDGET_NAMES[field]})`).join('; ')}`);
  });

  it('a thing of the budget that is a time is read from a value the data writes in a unit of time, and no other is', () => {
    for (const field of fields) {
      const unit = prose[BUDGET_NAMES[field]]!.unit;
      // A number the plan writes in words has no unit in the data, and its name's end says seconds (the data's
      // builder's mail of Dec 12, 2026, 2:27 AM MT, of sound_music_drop_recover_s: "the plan writes the number in
      // words ... YOUR READING ON YOUR SIDE STANDS (the name's end)").
      const time = [UNIT_MS, UNIT_S].includes(unit) || (unit === NO_UNIT && NAME_OF_SECONDS.test(BUDGET_NAMES[field]));
      // The name of a thing that is a time ends with S, for seconds: the engine counts the audio context's seconds.
      expect(time, `${field}: the unit "${unit}" of ${BUDGET_NAMES[field]}`).toBe(field.endsWith('S') && !field.endsWith('PerS'));
    }
  });

  it('every value of the plan for the sound is read by the budget, named as one that waits or owed by the data, and none is two of them', () => {
    const read = Object.values(BUDGET_NAMES) as ProseValueName[];
    const ofTheSound = Object.keys(prose).filter((name) => SOUND_NAME.test(name));
    expect(ofTheSound.length).toBeGreaterThan(0);
    expect(new Set(read).size).toBe(read.length);
    const owed = Object.values(YET);
    for (const name of ofTheSound) expect([read.includes(name as ProseValueName), BUDGET_WAITS.includes(name as ProseValueName), owed.includes(name)].filter(Boolean).length, name).toBe(ONE_PLACE);
    for (const name of [...read, ...BUDGET_WAITS]) expect(ofTheSound, name).toContain(name);
    console.log(`sound budget of the plan: ${read.length} values read, ${BUDGET_WAITS.length} waiting (${BUDGET_WAITS.join(', ')})`);
  });

  it('src/sound/budget.ts types no number but the milliseconds of a second', () => {
    const code = readFileSync(new URL('../../src/sound/budget.ts', import.meta.url), 'utf8')
      .split('\n')
      .map((line) => line.replace(/\/\/.*$/, '').replace(/'[^']*'/g, ''))
      .filter((line) => !/^\s*(\/\*|\*)/.test(line))
      .join('\n');
    expect(code.match(/\d+(?:[._]\d+)*/g) ?? []).toEqual([String(MS_OF_A_SECOND)]);
  });
});

describe('an engine that is handed no budget holds the plan\'s', () => {
  it('of the same sound of a weapon at once, as many as the plan says', () => {
    const { later, sounding } = engine();
    const cue = once.find((c) => factsOf(c).same === 'weapon')!;
    const cap = planned('sameWeapon');
    for (let n = 0; n < cap; n++) expect(later(cue)).toBe(true);
    expect(sounding()).toBe(cap);
    expect(later(cue)).toBe(true);
    expect(sounding()).toBe(cap);
  });

  it('a cue fired again inside the plan\'s window of one play starts no second voice', () => {
    const { sound, later, context } = engine();
    const cue = once.find((c) => factsOf(c).same === 'hit')!;
    expect(later(cue)).toBe(true);
    context.currentTime += planned('onceWindowS') / 2;
    expect(sound.fire(cue)).toBe(false);
    expect(later(cue)).toBe(true);
  });

  it('a loop ends by a ramp of the plan\'s length', () => {
    const { sound, context } = engine();
    const cue = LOOP_CUES.find((c) => factsOf(c).effect)!;
    expect(sound.fire(cue)).toBe(true);
    const voice = context.sources.at(-1)!;
    sound.stop(cue);
    expect(voice.stops).toEqual([NOW_S + planned('rampS')]);
    expect(context.gains.at(-1)!.ramps).toEqual([[0, NOW_S + planned('rampS')]]);
  });
});
