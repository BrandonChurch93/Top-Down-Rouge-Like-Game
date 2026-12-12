// The plan's own budget of the sounds (game-plan/SOUND.md section 5.4, l.164 to l.170), read from the data by name.
// HIS RULING (the lead's mail of Dec 5, 2026, 2:30 PM MT): "The voice budget of game-plan/SOUND.md 5.4 (l.164 to
// l.170): YES ... every number read from the data by name, none typed in code." And of the ramp: "the ramps length
// a setting read by name."
//
// No number of the plan is typed here: each is read by proseNumber(name), by the name src/sound/budget.ts holds for
// it. What the engine does with a budget is held on made numbers in tests/sound/budget.test.ts and ramp.test.ts.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import { BUDGET_NAMES, BUDGET_OWED, BUDGET_TO_COME, BUDGET_WAITS, CUE_IDS, CUT_CUES, LOOP_CUES, SoundEngine, factsOf, isLoop, planBudget } from '../../src/sound/index';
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
 * (src/sound/budget.ts, BUDGET_OWED), and those the data has yet to name (BUDGET_TO_COME).
 */
const YET: Readonly<Record<string, string>> = { ...BUDGET_OWED, ...BUDGET_TO_COME };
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

describe('the plan\'s budget of the sounds, read by name', () => {
  it('holds every thing of the budget, each the number of the plan under its name, a time in seconds', () => {
    const budget = planBudget();
    // A thing the data owes or has yet to name stands in the budget from the day the data holds its name, and not before.
    const owed = Object.entries(YET).filter(([, name]) => prose[name]?.value !== undefined).map(([field]) => field);
    expect(Object.keys(budget).sort()).toEqual([...fields, ...owed].sort());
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
