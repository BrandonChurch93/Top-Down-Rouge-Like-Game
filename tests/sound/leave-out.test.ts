// "there is no field for what to leave out, so each description ends with what to leave out" (game-plan/SOUND.md
// l.128, 5.1, "The source"); "A description in this file names the source and its material, the motion, the pitch
// and brightness, the space, how it ends, and what to leave out; it names no game and no brand." (l.58, 4.1, "The
// character").
//
// WHAT STOOD BEFORE THIS FILE, read before it was written: no test and no script of src, of tools or of pipeline
// holds the rule (a search of the four for "what to leave out" and "ends with what": one line, a comment of
// tests/sound/list-lengths.test.ts that says the rule is not held there). The generator has no field for what a
// sound must not hold, so the words themselves must say it, last; a row whose words do not end so is sent to
// the generator with nothing to keep a voice or a tune out of it. It is found here, before a credit is spent.
//
// WHAT IT HOLDS, by the text of the list the build carries (soundCues, musicList) and of the words of the sets
// (game-plan/sound/SETS.tsv); it rides no loop and reads no clock:
//   (A) THE PLAN'S WORDS stand, and the list, its effects, its rows of music and the takes of the sets are found.
//   (B) EVERY ROW OF THE LIST ENDS WITH WHAT TO LEAVE OUT: the last sentence of its words is a leave-out, for the
//       effects and for the rows of music alike.
//   (C) EVERY TAKE OF A SET DOES (l.138: "a set is sent once a take, each take with its own words").
//   (D) THE JUDGE CAN SAY NO: made words that end with a leave-out pass; made words with none, with a leave-out
//       that is not last, with one that is no sentence of its own, or with a last sentence that only begins
//       like one, are each found.
//
// THE PICKS, each listed in the report (work/reports/land-7.md); no line of src is turned by this file:
//   PICK (game-plan/SOUND.md l.128, "ends with what to leave out"; the plan gives the rule and not its form): a
//       leave-out is the LAST SENTENCE of the words, a sentence of its own, that begins with the word "No", in
//       any case of letters. The last sentence is what follows the last full stop that a space follows, and the
//       whole of the words where there is none. MEASURED when this was written: every effect, every row of music
//       and every take of a set ends so ("No voice, no music." the most often). What stands after the "No" is
//       not judged: the plan does not say what each sound must leave out. The easier to undo: one pattern,
//       `LEAVES_OUT`, and one function, `lastSentence`.
//   PICK (l.58, "A description in this file"): the rule holds every row of the list, the rows of music among
//       them, though music is supplied and not generated (l.2561): l.58 speaks of every description of the
//       file, and l.128 gives the generator as the reason, not as the bound. The easier to undo: one filter.
//
// WHAT IT DOES NOT HOLD: that a description names "the source and its material, the motion, the pitch and
// brightness, the space, how it ends", and that "it names no game and no brand" (l.58), which are of the words'
// sense and of names no list holds; what a leave-out must name ("no spoken words anywhere", l.62); the file a
// call returns, for no call is made and no file stands; the columns of the music list (mood, instruments), which
// are not sent to the generator.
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
/** The plan's own words (game-plan/SOUND.md l.128). */
const ENDS_WITH_IT = 'there is no field for what to leave out, so each description ends with what to leave out';
/** The plan's own words (l.58). */
const NAMES_IT = 'A description in this file names the source and its material, the motion, the pitch and brightness, the space, how it ends, and what to leave out; it names no game and no brand.';

/** The first line of a table after its heading. A unit of the count. */
const FIRST = 1;
/** One more of a kind. A unit of the count. */
const ONE = 1;
/** None: an empty count, the heading's own line, and a place that is not found. */
const NOTHING = 0;
/** The column of the words in the list and in the sets, and the two that name a take. */
const WORDS = 'sounds_like';
const ID = 'id';
const TAKE = 'take';
/** The sign that parts the columns of a table of the plan. */
const TAB = '\t';
/** What parts two sentences: a full stop and the space after it. */
const BETWEEN = '. ';
/** How a leave-out begins: with the word "No", in any case of letters. */
const LEAVES_OUT = /^no\b/i;

/** A thing that is described: a row of the list, or one take of a set. */
interface Worded { id: string; words: string }

/** The rows of the list the build carries, each with its words. */
function listOfTheBuild(): Worded[] {
  const cues = soundCues as Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  return Object.entries(cues).map(([id, row]) => ({ id, words: String(row[WORDS] ?? '') }));
}

/** The takes of the sets, each with its own words, from the plan's table. */
function takesOfTheSets(): Worded[] {
  const rows = readFileSync(join(ROOT, SETS), 'utf8').split('\n').filter((line) => line !== '').map((line) => line.split(TAB));
  const heading = rows[NOTHING] ?? [];
  const column = (name: string): number => heading.indexOf(name);
  return rows.slice(FIRST).map((row) => ({ id: `${row[column(ID)] ?? ''} take ${row[column(TAKE)] ?? ''}`, words: row[column(WORDS)] ?? '' }));
}

/** The last sentence of some words: what follows the last full stop that a space follows; the whole where there is none. */
function lastSentence(words: string): string {
  const text = words.trim();
  const at = text.lastIndexOf(BETWEEN);
  return at < NOTHING ? text : text.slice(at + BETWEEN.length);
}

/** THE JUDGE: the things whose words do not end with a leave-out, each with its last sentence. */
function faultsOf(things: readonly Worded[]): string[] {
  return things.filter((thing) => !LEAVES_OUT.test(lastSentence(thing.words))).map((thing) => `${thing.id}: ${lastSentence(thing.words)}`);
}

/** The forms the leave-outs of some things take, the most used first. */
function formsOf(things: readonly Worded[]): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const thing of things) counts.set(lastSentence(thing.words), (counts.get(lastSentence(thing.words)) ?? NOTHING) + ONE);
  return [...counts].sort(([, a], [, b]) => b - a);
}

/** MADE WORDS that end with a leave-out. */
const CLEAN: readonly string[] = [
  'One dull thud on wet earth, close, dies at once. No voice, no music.',
  'A long note on a small horn. Close and dry. No words, no other music.',
  'No music.',
  'One dull thud on wet earth. NO VOICE.',
  'One dull thud on wet earth. No voice, no music. ',
];

/** MADE WORDS that do not: none at all, no leave-out, one that is not last, one that is no sentence of its own, and three that only begin like one. */
const FAULTY: readonly string[] = [
  '',
  'One dull thud on wet earth, close, dies at once.',
  'No voice, no music. One dull thud on wet earth, close, dies at once.',
  'One dull thud on wet earth, close, no voice, no music.',
  'One dull thud on wet earth. Notes of a small bell far off.',
  'One dull thud on wet earth. Nothing rings after it.',
  'One dull thud on wet earth. North wind over open ground.',
];

describe('each description ends with what to leave out (game-plan/SOUND.md l.128, l.58)', () => {
  const list = listOfTheBuild();
  const takes = takesOfTheSets();
  const music = list.filter((row) => row.id in musicList);
  const effects = list.filter((row) => !(row.id in musicList));

  it('(A) the plan\'s words stand, and the list, its effects, its rows of music and the takes of the sets are found', () => {
    expect(PLAN).toContain(ENDS_WITH_IT);
    expect(PLAN).toContain(NAMES_IT);
    expect(list.length, 'the list the build carries').toBeGreaterThan(NOTHING);
    expect(new Set(list.map((row) => row.id)).size).toBe(list.length);
    expect(effects.length, 'the effects of the list').toBeGreaterThan(NOTHING);
    expect(music.length, 'the rows of music in the list').toBe(Object.keys(musicList).length);
    expect(music.length, 'the rows of music in the list').toBeGreaterThan(NOTHING);
    expect(takes.length, 'the takes of the sets').toBeGreaterThan(NOTHING);
    expect(new Set(takes.map((take) => take.id)).size).toBe(takes.length);
  });

  it('(B) the words of every row of the list end with what to leave out, the effects and the rows of music alike', () => {
    expect(list.length, 'no row: nothing would be judged').toBeGreaterThan(NOTHING);
    expect(faultsOf(effects)).toEqual([]);
    expect(faultsOf(music)).toEqual([]);
    const forms = formsOf(list);
    const none: [string, number] = ['', NOTHING];
    const [most, times] = forms[NOTHING] ?? none;
    console.log(`the leave-out: ${effects.length} effects and ${music.length} rows of music, each ends with what to leave out; ${forms.length} forms, the most used "${most}" ${times} times`);
  });

  it('(C) the words of every take of a set end with what to leave out', () => {
    expect(takes.length, 'no take: nothing would be judged').toBeGreaterThan(NOTHING);
    expect(faultsOf(takes)).toEqual([]);
    console.log(`the sets: ${takes.length} takes of ${SETS}, each ends with what to leave out; ${formsOf(takes).length} forms`);
  });

  it('(D) the judge can say no: made words that end with a leave-out pass, and made words with none, with one that is not last or not a sentence of its own, or that only begin like one, are found', () => {
    const clean = CLEAN.map((words, at) => ({ id: `made clean ${at}`, words }));
    const faulty = FAULTY.map((words, at) => ({ id: `made faulty ${at}`, words }));
    expect(faultsOf(clean)).toEqual([]);
    expect(faultsOf(faulty).map((fault) => fault.split(':')[NOTHING])).toEqual(faulty.map((thing) => thing.id));
    expect(faultsOf([...clean, ...faulty])).toHaveLength(faulty.length);
    for (const thing of faulty) expect(faultsOf([thing]), thing.words).toEqual([`${thing.id}: ${lastSentence(thing.words)}`]);
  });
});
