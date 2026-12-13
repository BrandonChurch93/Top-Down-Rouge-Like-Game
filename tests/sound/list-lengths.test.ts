// "a generated sound is at most 30 seconds long and, by the API page, at least 0.5 seconds; a description is at
// most 450 characters in the web app ... MEASURED: the longest description in the list is 318 characters and the
// longest sound effect is 30 seconds." (game-plan/SOUND.md l.128, 5.1, "The source"); "every loop is generated at
// 4 s or longer, so that it is not heard as a rhythm ... MEASURED: 66 loops among the effects, the shortest 4 s."
// (l.139, 5.2, "Takes and variation"); "No length in the list is under 0.1 s. A sound shorter than the generator's
// shortest length (0.5 s, section 5.1) is generated at that length and trimmed." (l.140).
//
// WHAT STOOD BEFORE THIS FILE, read before it was written: no test and no script of src, of tools or of pipeline
// holds one of these rules by its words (a search of the four for "under 0.1", "4 s or longer", "shortest 4 s",
// "30 seconds", "66 loops", "at least 0.5" and "longest sound effect": no line of a rule of the sound). The list
// is bought row by row from a generator that gives no longer sound and takes no longer description; a row that
// breaks one of the bounds is found here, before a credit is spent on it.
//
// WHAT IT HOLDS, by the list the build carries (soundCues, musicList) and the words of the sets
// (game-plan/sound/SETS.tsv); it rides no loop and reads no clock:
//   (A) THE PLAN'S WORDS stand; every number is read from them, not typed, and the plan's numbers agree with one
//       another; the list, its effects, its loops and the takes of the sets are found.
//   (B) NO GENERATED SOUND IS LONGER THAN THE GENERATOR GIVES (l.128): every length of the list is a number, and
//       no effect is longer than the plan's bound.
//   (C) NO DESCRIPTION IS LONGER THAN THE GENERATOR TAKES (l.128): no effect's words, and no take's own words of
//       a set (l.138: "a set is sent once a take, each take with its own words"), hold more characters.
//   (D) EVERY LOOP AMONG THE EFFECTS IS AS LONG AS THE PLAN ASKS (l.139).
//   (E) NO LENGTH IN THE LIST IS UNDER THE LIST'S FLOOR (l.140), music and effects alike.
//   (F) THE PLAN'S MEASURES ARE THE LIST'S: the longest effect, the longest description, the count of the loops
//       among the effects and the shortest of them are the numbers the plan wrote down.
//   (G) THE JUDGE CAN SAY NO: a made list that stands on every bound gives nothing; a made row over a bound, or
//       with no length, is named under its own rule and under no other.
//
// THE PICKS, each listed in the report (work/reports/land-7.md); no line of src is turned by this file:
//   PICK (game-plan/SOUND.md l.128, "a generated sound"; l.2561, "supplied, 0 credits, no music is generated";
//       l.139, "among the effects"): the generator's bounds and the loops' least hold the EFFECTS, the cues that
//       are not of the music list. A row of music is supplied, runs longer than the generator gives, and is
//       judged by (E) alone. The easier to undo: one filter, `effectsOf`.
//   PICK (l.128, "at most 450 characters"): a character is counted as a reader counts it, one for each letter
//       or sign of the text (a code point). MEASURED when this was written: no description of an effect holds a
//       letter outside the plain ones, so every way of counting gives the same. The easier to undo: `lettersOf`.
//   PICK (l.140, "No length in the list"): the list is the whole list, the rows of music among it.
//   PICK (l.128 and l.139, the two sentences that begin MEASURED): they are held as they are written, as
//       equalities, in a test of their own, (F). A list that moves inside the bounds turns (F) red and leaves (B)
//       to (E) green: the plan's sentence is then the thing to mend. The easier to undo: (F) alone is taken out.
//
// WHAT IT DOES NOT HOLD: the file a call returns, for no call is made and no file stands; that a sound under the
// generator's shortest length is "generated at that length and trimmed" (l.129, l.140), a step of the script that
// buys, which is not written (the effects under that length are counted and printed, no more); that a loop
// "holds no single event that comes round" (l.139) and that a description "ends with what to leave out" (l.128),
// which are of the words' sense; the lengths of the supplied music (section 7).
//
// No number of the game is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, soundCues } from '../../src/data/index';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The words of every take of a set, as the plan keeps them. */
const SETS = 'game-plan/sound/SETS.tsv';

/** The plan's own words (game-plan/SOUND.md l.128): what the generator gives and takes. */
const THE_GENERATOR = /a generated sound is at most (\d+) seconds long and, by the API page, at least (\d+(?:\.\d+)?) seconds; a description is at most (\d+) characters in the web app/;
/** The plan's own words (l.128): its measure of the list. */
const THE_MEASURE_OF_THE_LIST = /MEASURED: the longest description in the list is (\d+) characters and the longest sound effect is (\d+) seconds\./;
/** The plan's own words (l.139): the least of a loop. */
const THE_LOOPS = /every loop is generated at (\d+) s or longer, so that it is not heard as a rhythm/;
/** The plan's own words (l.139): its measure of the loops. */
const THE_MEASURE_OF_THE_LOOPS = /MEASURED: (\d+) loops among the effects, the shortest (\d+) s\./;
/** The plan's own words (l.140): the floor of the list, and the generator's shortest length once more. */
const THE_FLOOR = /No length in the list is under (\d+(?:\.\d+)?) s\. A sound shorter than the generator's shortest length \((\d+(?:\.\d+)?) s, section 5\.1\) is generated at that length and trimmed\./;

/** The five sentences in the order of their numbers, and the name of each number. */
const SENTENCES: readonly RegExp[] = [THE_GENERATOR, THE_MEASURE_OF_THE_LIST, THE_LOOPS, THE_MEASURE_OF_THE_LOOPS, THE_FLOOR];
const NAMES = ['longestS', 'shortestS', 'lettersMost', 'measuredLetters', 'measuredLongestS', 'loopLeastS', 'measuredLoops', 'measuredShortestLoopS', 'floorS', 'trimmedUnderS'] as const;
/** The numbers of the plan, each by its name. */
type Bounds = Readonly<Record<(typeof NAMES)[number], number>>;

/** The first group a pattern takes, and the first line of a table after its heading. A unit of the count. */
const FIRST = 1;
/** One more than a bound. A unit of the count. */
const ONE = 1;
/** None: an empty count, the heading's own line, and a length of no time at all. */
const NOTHING = 0;
/** The columns of the list and of the sets that this file reads, and the word that marks a loop. */
const LENGTH = 'length_s';
const WORDS = 'sounds_like';
const LOOPS = 'loop';
const LOOP = 'loop';
const ID = 'id';
const TAKE = 'take';
/** The sign that parts the columns of a table of the plan. */
const TAB = '\t';
/** A letter to make words of. */
const LETTER = 'a';

/** A row of the list as this file reads it. */
interface Sound { id: string; lengthS: unknown; loop: boolean; music: boolean; words: string }
/** A thing that is sent with words of its own: an effect, or one take of a set. */
interface Worded { id: string; words: string }

/** The numbers a sentence of the plan gives, in its order; none when the sentence does not stand. */
function numbersOf(sentence: RegExp): number[] {
  const found = sentence.exec(PLAN);
  return found === null ? [] : found.slice(FIRST).map(Number);
}

/** The plan's numbers by name; none when a sentence does not stand or a number of it is not one. */
function boundsOfThePlan(): Bounds | null {
  const numbers = SENTENCES.flatMap(numbersOf);
  if (numbers.length !== NAMES.length || !numbers.every((value) => Number.isFinite(value))) return null;
  return Object.fromEntries(NAMES.map((name, at) => [name, numbers[at]!])) as Bounds;
}

/** The list the build carries, row by row. */
function listOfTheBuild(): Sound[] {
  const cues = soundCues as Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  return Object.entries(cues).map(([id, row]) => ({ id, lengthS: row[LENGTH], loop: row[LOOPS] === LOOP, music: id in musicList, words: String(row[WORDS] ?? '') }));
}

/** The takes of the sets, each with its own words, from the plan's table. */
function takesOfTheSets(): Worded[] {
  const rows = readFileSync(join(ROOT, SETS), 'utf8').split('\n').filter((line) => line !== '').map((line) => line.split(TAB));
  const heading = rows[NOTHING] ?? [];
  const column = (name: string): number => heading.indexOf(name);
  return rows.slice(FIRST).map((row) => ({ id: `${row[column(ID)] ?? ''} take ${row[column(TAKE)] ?? ''}`, words: row[column(WORDS)] ?? '' }));
}

/** The generated sounds of a list: its effects, the rows that are not of the music. */
const effectsOf = (list: readonly Sound[]): Sound[] => list.filter((sound) => !sound.music);

/** How many characters a text holds, as a reader counts them. */
const lettersOf = (text: string): number => [...text].length;

/** True for a length that is a number of seconds. */
const isLength = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

/** The lengths of a list that are numbers. */
const lengthsOf = (list: readonly Sound[]): number[] => list.map((sound) => sound.lengthS).filter(isLength);

/** THE RULES, in the order of (B) to (E). */
const RULES = ['a length that is no number', 'longer than the generator gives', 'more words than the generator takes', 'a loop under the loops\' least', 'under the floor of the list'] as const;
type Rule = (typeof RULES)[number];
const [NO_LENGTH, TOO_LONG, TOO_WORDY, SHORT_LOOP, UNDER_FLOOR] = RULES;

/** THE JUDGE: under each rule, the rows of a list and the takes of the sets that break it. */
function faultsOf(list: readonly Sound[], takes: readonly Worded[], plan: Bounds): Record<Rule, string[]> {
  const effects = effectsOf(list);
  const worded: Worded[] = [...effects, ...takes];
  return {
    [NO_LENGTH]: list.filter((sound) => !isLength(sound.lengthS)).map((sound) => `${sound.id}: ${String(sound.lengthS)}`),
    [TOO_LONG]: effects.filter((sound) => isLength(sound.lengthS) && sound.lengthS > plan.longestS).map((sound) => `${sound.id}: ${String(sound.lengthS)} s`),
    [TOO_WORDY]: worded.filter((thing) => lettersOf(thing.words) > plan.lettersMost).map((thing) => `${thing.id}: ${lettersOf(thing.words)} characters`),
    [SHORT_LOOP]: effects.filter((sound) => sound.loop && isLength(sound.lengthS) && sound.lengthS < plan.loopLeastS).map((sound) => `${sound.id}: ${String(sound.lengthS)} s`),
    [UNDER_FLOOR]: list.filter((sound) => isLength(sound.lengthS) && sound.lengthS < plan.floorS).map((sound) => `${sound.id}: ${String(sound.lengthS)} s`),
  } as Record<Rule, string[]>;
}

/** A MADE LIST that stands on every bound: each row at the edge of its rule, and two rows of music beyond them. */
function madeClean(plan: Bounds): Sound[] {
  return [
    { id: 'made_edge', lengthS: plan.longestS, loop: false, music: false, words: LETTER.repeat(plan.lettersMost) },
    { id: 'made_loop', lengthS: plan.loopLeastS, loop: true, music: false, words: LETTER },
    { id: 'made_tick', lengthS: plan.floorS, loop: false, music: false, words: LETTER },
    { id: 'made_track', lengthS: plan.longestS + plan.longestS, loop: true, music: true, words: LETTER.repeat(plan.lettersMost + ONE) },
    { id: 'made_sting', lengthS: plan.floorS, loop: true, music: true, words: '' },
  ];
}

/** MADE ROWS that each break one rule, and that rule alone. */
function madeFaults(plan: Bounds): Array<{ rule: Rule; sound: Sound }> {
  const effect = { loop: false, music: false, words: LETTER };
  return [
    { rule: NO_LENGTH, sound: { ...effect, id: 'made_null', lengthS: null } },
    { rule: NO_LENGTH, sound: { ...effect, id: 'made_text', lengthS: String(plan.loopLeastS) } },
    { rule: NO_LENGTH, sound: { ...effect, id: 'made_nan', lengthS: Number.NaN } },
    { rule: NO_LENGTH, sound: { ...effect, id: 'made_endless', lengthS: Number.POSITIVE_INFINITY, music: true } },
    { rule: TOO_LONG, sound: { ...effect, id: 'made_long', lengthS: plan.longestS + plan.floorS } },
    { rule: TOO_WORDY, sound: { ...effect, id: 'made_wordy', lengthS: plan.floorS, words: LETTER.repeat(plan.lettersMost + ONE) } },
    { rule: SHORT_LOOP, sound: { ...effect, id: 'made_short_loop', lengthS: plan.loopLeastS - plan.floorS, loop: true } },
    { rule: UNDER_FLOOR, sound: { ...effect, id: 'made_none', lengthS: NOTHING } },
    { rule: UNDER_FLOOR, sound: { ...effect, id: 'made_less', lengthS: -plan.floorS } },
    { rule: UNDER_FLOOR, sound: { ...effect, id: 'made_music_none', lengthS: NOTHING, music: true } },
  ];
}

describe('the lengths of the list stand inside what the generator gives and the plan asks (game-plan/SOUND.md l.128, l.139, l.140)', () => {
  const read = boundsOfThePlan();
  const list = listOfTheBuild();
  const takes = takesOfTheSets();
  const effects = effectsOf(list);
  const loops = effects.filter((sound) => sound.loop);

  /** The plan's numbers, or a red where a sentence of the plan does not stand. */
  function planned(): Bounds {
    expect(read, 'a sentence of the plan is not read: nothing would be judged').not.toBeNull();
    return read!;
  }

  it('(A) the plan\'s words stand, its numbers are read from them and agree with one another, and the list, its effects, its loops and the takes of the sets are found', () => {
    for (const sentence of SENTENCES) expect(sentence.test(PLAN), String(sentence)).toBe(true);
    const plan = planned();
    for (const name of NAMES) expect(plan[name], name).toBeGreaterThan(NOTHING);
    expect(plan.trimmedUnderS, 'the generator\'s shortest length, said twice').toBe(plan.shortestS);
    expect(plan.shortestS, 'the generator\'s shortest under its longest').toBeLessThan(plan.longestS);
    expect(plan.floorS, 'the floor of the list at or under the generator\'s shortest').toBeLessThanOrEqual(plan.shortestS);
    expect(plan.loopLeastS, 'the loops\' least at or under the generator\'s longest').toBeLessThanOrEqual(plan.longestS);
    expect(plan.measuredLongestS, 'the plan\'s longest effect inside the generator\'s longest').toBeLessThanOrEqual(plan.longestS);
    expect(plan.measuredLetters, 'the plan\'s longest description inside the generator\'s most').toBeLessThanOrEqual(plan.lettersMost);
    expect(plan.measuredShortestLoopS, 'the plan\'s shortest loop at or over the loops\' least').toBeGreaterThanOrEqual(plan.loopLeastS);
    expect(list.length, 'the list the build carries').toBeGreaterThan(NOTHING);
    expect(new Set(list.map((sound) => sound.id)).size).toBe(list.length);
    expect(effects.length, 'the effects of the list').toBeGreaterThan(NOTHING);
    expect(list.length - effects.length, 'the rows of music in the list').toBe(Object.keys(musicList).length);
    expect(list.length - effects.length, 'the rows of music in the list').toBeGreaterThan(NOTHING);
    expect(loops.length, 'the loops among the effects').toBeGreaterThan(NOTHING);
    expect(takes.length, 'the takes of the sets').toBeGreaterThan(NOTHING);
    for (const take of takes) expect(take.words, take.id).not.toBe('');
    for (const sound of effects) expect(sound.words, sound.id).not.toBe('');
  });

  it('(B) every length of the list is a number, and no effect is longer than the generator gives', () => {
    const plan = planned();
    const found = faultsOf(list, takes, plan);
    expect(found[NO_LENGTH]).toEqual([]);
    expect(found[TOO_LONG]).toEqual([]);
    console.log(`the lengths: ${list.length} rows of the list, ${effects.length} effects and ${list.length - effects.length} of music; no effect over ${plan.longestS} s, the longest ${Math.max(...lengthsOf(effects))} s`);
  });

  it('(C) no effect\'s words and no take\'s words of a set hold more characters than the generator takes', () => {
    const plan = planned();
    expect(faultsOf(list, takes, plan)[TOO_WORDY]).toEqual([]);
    console.log(`the words: ${effects.length} effects and ${takes.length} takes of ${SETS}; none over ${plan.lettersMost} characters, the longest ${Math.max(...[...effects, ...takes].map((thing) => lettersOf(thing.words)))}`);
  });

  it('(D) every loop among the effects is as long as the plan asks', () => {
    const plan = planned();
    expect(loops.length, 'no loop among the effects: nothing would be judged').toBeGreaterThan(NOTHING);
    expect(faultsOf(list, takes, plan)[SHORT_LOOP]).toEqual([]);
    console.log(`the loops: ${loops.length} among the effects; none under ${plan.loopLeastS} s, the shortest ${Math.min(...lengthsOf(loops))} s`);
  });

  it('(E) no length in the list is under the floor of the list, music and effects alike', () => {
    const plan = planned();
    expect(faultsOf(list, takes, plan)[UNDER_FLOOR]).toEqual([]);
    const trimmed = effects.filter((sound) => isLength(sound.lengthS) && sound.lengthS < plan.shortestS);
    console.log(`the floor: none of ${list.length} rows under ${plan.floorS} s, the shortest ${Math.min(...lengthsOf(list))} s; ${trimmed.length} effects under the generator's ${plan.shortestS} s, to be generated at that length and trimmed (l.140), which no test holds`);
  });

  it('(F) the plan\'s measures are the list\'s: the longest effect, the longest description, the loops among the effects and the shortest of them', () => {
    const plan = planned();
    expect(Math.max(...lengthsOf(effects)), 'the longest sound effect, in seconds').toBe(plan.measuredLongestS);
    expect(Math.max(...[...effects, ...takes].map((thing) => lettersOf(thing.words))), 'the longest description, in characters').toBe(plan.measuredLetters);
    expect(loops.length, 'the loops among the effects').toBe(plan.measuredLoops);
    expect(Math.min(...lengthsOf(loops)), 'the shortest loop among the effects, in seconds').toBe(plan.measuredShortestLoopS);
  });

  it('(G) the judge can say no: a made list on every bound gives nothing, and a made row over a bound or with no length is named under its own rule alone', () => {
    const plan = planned();
    const clean = madeClean(plan);
    const none = faultsOf(clean, [{ id: 'made take', words: LETTER.repeat(plan.lettersMost) }], plan);
    for (const rule of RULES) expect(none[rule], rule).toEqual([]);
    const made = madeFaults(plan);
    expect(new Set(made.map(({ rule }) => rule)).size, 'a made row for every rule').toBe(RULES.length);
    for (const { rule, sound } of made) {
      const found = faultsOf([...clean, sound], [], plan);
      for (const other of RULES) {
        const named = found[other].filter((fault) => fault.startsWith(`${sound.id}:`));
        expect(found[other], `${sound.id} under ${other}`).toEqual(named);
        expect(named.length, `${sound.id} under ${other}`).toBe(other === rule ? ONE : NOTHING);
      }
    }
    const take = faultsOf(clean, [{ id: 'made take', words: LETTER.repeat(plan.lettersMost + ONE) }], plan);
    for (const rule of RULES) expect(take[rule].length, `a made take under ${rule}`).toBe(rule === TOO_WORDY ? ONE : NOTHING);
  });
});
