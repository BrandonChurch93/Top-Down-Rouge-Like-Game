// WHICH TAKE OF A SET IS WHICH LAND'S (game-plan/SOUND.md section 5.2 and 5.3, PROPOSALS of the plan).
//
// THE PLAN:
//   l.138: "A row with more than 5 takes in the list is a set of different surfaces under one name, not a sound
//     heard more often; its name says so. ... a set is sent once a take, each take with its own words, which name
//     its surface; the words of every take stand in `SETS.tsv` (MEASURED: 13 lines)."
//   l.133: "Each take is the only take of its surface, so it is a first take and not a further take."
//   l.150: "Through the wall: one shared sound of 7 takes (B001), one for each wall outside land 4, each take
//     with its wall named (`SETS.tsv`); the land 4 cards have a family sound of their own."
//   game-plan/sound/SETS.tsv: a line a take, with the row's id, the take's number and `where`: the land or the
//     lands whose surface it is ("land 1", "lands 2 and 7").
//   game-plan/sound/cues.tsv, the set's own row: "The seven takes in order: lands 1, 2, 3, 5, 6, 7, 8"; "The six
//     takes in order: 1 land 1; 2 lands 2 and 7; ...".
//
// HIS RULING (the lead's mail cm209 of Dec 12, 2026): "you pick your next piece inside your own folders, with its
// reason in your record, and build on ... a failing test first."
//
// READ BEFORE THE TEST (the tree of d087eb61): the engine keeps every take and does not send a set round: a row
// whose takes are one a thing plays the take handed first (src/sound/engine.ts, `nextTake`; tests/sound/
// takes.test.ts, pick 58: "whoever holds the files hands the take of the place first, or alone"). Nothing in
// src/sound says WHICH take is the take of a place: SETS.tsv is read by no file of src. So the wall of the
// seventh land is the sixth take of B001, and only the plan knows it. This file holds that knowledge to the plan.
//
// No file of sound exists today: the takes this file rides with are made ones of its own, each a thing that names
// its cue and its number. No number of the game is typed here: each is read from the plan's own line or asked of
// the data.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand; SETS.tsv has the lines the plan counts; its rows are the rows of the list with
//       more takes than the plan's bound, each one a thing by its own words; a set's takes are numbered one after
//       the other from the first, as many as the list counts; each take names lands of the data, no land twice in
//       one set; the set's own row in the list names the same lands for the same takes.
//   (B) src/sound/sets.json IS WHAT THE MAKER MAKES from SETS.tsv and the data's lands (tests/sound/gen/
//       sets-gen.ts), to the letter; src/sound reads it whole. To write it: SOUND_SETS_WRITE=1 npx vitest run
//       tests/sound/sets.test.ts (src/sound/sets.ts reads the file as this test is loaded: after a write, run the
//       test once more).
//   (C) A SET IN A LAND: in every land of the data a set gives the one take whose line names that land, and none
//       where no line does; every take of a set is some land's; the one land without a take is the land the plan
//       names for the walls (l.150), of the set the plan names, and that land has an entry row of its own in the
//       list; no other set lacks a land. A land the data does not have gives none.
//   (D) EVERY OTHER ROW gives all its takes, numbered from the first, the same in every land: the rows of one
//       take, the rows that go round, the tracks, and the row that is one a thing by no land (the bell of two
//       banks). A cue the list does not have gives none.
//   (E) WITH THE ENGINE: the takes this names for a land, laid in by `holdTakes`, are what sounds: of a set every
//       voice plays the take of that land and no other; in the land without a take nothing is laid in and no
//       voice starts.
//
// PICKS of the cure (src/sound/sets.ts), each the reading easiest to undo, for the first listening stop; they go
// on from the sixty of tests/sound/takes.test.ts:
//  61. THE TAKES OF EVERY ROW ARE NUMBERED AS A SET'S ARE, the first take one: SETS.tsv numbers a set's takes
//      from one; the list numbers no other row's takes, it counts them. To undo: `FIRST_TAKE` in src/sound/sets.ts.
//  62. A SET WITH NO TAKE FOR A LAND GIVES NONE THERE, and is silent: l.150 gives that land's cards "a family
//      sound of their own", and the pairing, not this table, says which row a body's entry starts. To undo: the
//      line of the set in `takesAt`.
//  63. A ROW THAT IS ONE A THING BY ANOTHER THING THAN A LAND GIVES ALL ITS TAKES, in every land: the bell of two
//      banks (B145) has a take a bank and no signal of the rules tells the bank. To undo: a table beside this one
//      when a signal tells it.
//  64. THE TABLE IS A MADE FILE OF THE SOUND'S SIDE (src/sound/sets.json), as the cuts and the ends are: SETS.tsv
//      is read by no file of the data today. To undo: the file and its maker, when the data carries the sets.
//
// NOT HELD, each said: that anything lays a take in (no file exists and no loader: the app's or a later piece's);
// which bank's bell tolls (pick 63); that a set's take sounds like its surface (nothing is heard, ElevenLabs is 0).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levels, musicList, soundCues } from '../../src/data/index';
import * as soundSide from '../../src/sound/index';
import { CUE_IDS, SoundEngine, isLoop, oneAThing, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SETS_FILE, SETS_PLAN, landsOf, makeSets, setLines, setsText } from './gen/sets-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.138, l.133, l.150), the numbers in them read and not typed. */
const A_SET = /A row with more than (\d+) takes in the list is a set of different surfaces under one name/;
const THE_LINES = /the words of every take stand in `SETS\.tsv` \(MEASURED: (\d+) lines\)/;
const ONLY_TAKE = 'Each take is the only take of its surface, so it is a first take and not a further take.';
const THE_WALLS = /one shared sound of (\d+) takes \((\w+)\), one for each wall outside land (\d+), each take with its wall named \(`SETS\.tsv`\); the land \d+ cards have a family sound of their own/;
/** The words of a set's own row in the list that name its takes' lands, and the two ways the list writes them. */
const IN_ORDER = /takes in order: (.+)$/;
const LANDS_IN_A_ROW = /^lands (\d+(?:, \d+)*)$/;
const A_TAKE_ITS_LANDS = /^(\d+) lands? (\d+(?: and \d+)*)$/;
const A_NUMBER = /\d+/g;
/** The words of a row of the list that is the entry of a land's own: "family entry_LA4". */
const ENTRY_OF = 'family entry_';

const rows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
/** The takes of a row, as the list counts them (the column `takes`). */
const takesOf = (cue: string): number => Number(rows[cue]?.['takes']);
const wordsOf = (cue: string, column: string): string => String(rows[cue]?.[column] ?? '');

/** Counts of a test, not numbers of the game. */
const NONE = 0;
const ONE = 1;
const FULL = 1;
/** The voices a test starts of a row in a land: a count of the test, any number over one. */
const VOICES = 3;
/** The start of the audio context's own time, in its seconds, and the step of a test from one firing to the next. */
const START_S = 0;
const STEP_S = 1;
/** A land that is none of the data. */
const NO_LAND = 'no land of the data';
/** A cue that is none of the list. */
const NO_CUE = 'no cue of the list';

/** The lands of the data, by their codes ("LA1"), in the data's order; and the code of a land by its number. */
const LAND_CODES: string[] = levels.flatMap((land) => (land.code === undefined ? [] : [land.code]));
const codeOf = (n: number): string | undefined => levels.find((land) => land.number === n)?.code;

const lines = setLines();
const made = makeSets();
const file = join(ROOT, SETS_FILE);
/** The sets of SETS.tsv, in the file's order. */
const listed: string[] = [...new Set(lines.map((line) => line.id))];

/** What the cure exports from src/sound/index.ts; on a tree without the cure none of it is there. */
interface Cure {
  setTakes: Readonly<Record<string, Readonly<Record<string, number>>>>;
  SET_CUES: readonly string[];
  isSetByLand: (cue: string) => boolean;
  takesAt: (cue: string, land: string) => number[];
}
const cure = soundSide as unknown as Partial<Cure>;
/** The takes of a row that sound in a land, as src/sound tells them. */
const takesAt = (cue: string, land: string): number[] => {
  if (cure.takesAt === undefined) throw new Error('src/sound tells no take of a land: `takesAt` is not there');
  return cure.takesAt(cue, land);
};
/** All the takes of a row by their numbers, the first take the number SETS.tsv gives a set's first. */
const firstNumber = Math.min(...lines.map((line) => line.take));
const allOf = (cue: string): number[] => Array.from({ length: takesOf(cue) }, (_, take) => take + firstNumber);

/** A made buffer of a test: it names its cue and the number of its take. */
interface Made { cue: string; take: number }

interface FakeSource extends SourceLike { started: number }

/** A stand-in for the browser's audio context, with a time of its own that a test sets; it keeps every voice made. */
class FakeContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = START_S;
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
      buffer: null, loop: false, started: NONE,
      connect: (to) => to,
      start() { this.started++; },
      stop() { /* a voice of a test is never heard */ },
    };
    this.sources.push(source);
    return source;
  }
}

/** An engine that holds nothing yet, tapped, under no budget: every firing of a cue that holds a take is a voice. */
function engine() {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, planLevels(), {});
  sound.tap();
  /** Fires a cue at a time of the context; a loop is ended after it, so that it begins anew at the next. */
  const at = (cue: string, s: number): boolean => {
    context.currentTime = s;
    const started = sound.fire(cue);
    if (isLoop(cue)) sound.hear({ end: [cue], fire: [] });
    return started;
  };
  /** The made buffers the voices started played, in their order. */
  const heard = (): Made[] => context.sources.filter((source) => source.started > NONE).map((source) => source.buffer as Made);
  return { sound, at, heard };
}

describe('which take of a set is which land\'s (game-plan/SOUND.md l.138, l.150; game-plan/sound/SETS.tsv)', () => {
  it('(A) the plan writes the sets; SETS.tsv has the lines the plan counts, its rows are the rows of more takes than the plan\'s bound and each is one a thing; a set\'s takes are numbered one after the other, as many as the list counts; each names lands of the data, none twice; the set\'s own row names the same lands for the same takes', () => {
    expect(PLAN).toContain(ONLY_TAKE);
    const bound = Number(A_SET.exec(PLAN)?.[ONE]);
    const counted = Number(THE_LINES.exec(PLAN)?.[ONE]);
    expect(Number.isInteger(bound), 'the plan\'s bound of a set\'s takes').toBe(true);
    expect(lines.length, `${SETS_PLAN}: its lines, and the plan's count of them`).toBe(counted);
    expect(listed.length).toBeGreaterThan(NONE);
    expect(listed, 'the rows of the list with more takes than the bound').toEqual(CUE_IDS.filter((cue) => !(cue in musicList) && takesOf(cue) > bound).sort((a, b) => listed.indexOf(a) - listed.indexOf(b)));
    const faults: string[] = [];
    for (const cue of listed) {
      if (!oneAThing(cue)) faults.push(`${cue}: a set of SETS.tsv that is not one a thing by its own words`);
      const own = lines.filter((line) => line.id === cue);
      if (own.length !== takesOf(cue)) faults.push(`${cue}: ${own.length} lines in SETS.tsv and ${takesOf(cue)} takes in the list`);
      own.forEach((line, i) => {
        if (line.take !== firstNumber + i) faults.push(`${cue}: its line ${i + ONE} is take ${line.take}, not the one after the take before it`);
      });
      const lands = own.flatMap((line) => landsOf(line));
      if (lands.some((land) => !LAND_CODES.includes(land))) faults.push(`${cue}: a land that is none of the data`);
      if (new Set(lands).size !== lands.length) faults.push(`${cue}: a land with two takes`);
      // The set's own row in the list: the same lands for the same takes, in one of the two ways the list writes them.
      const words = IN_ORDER.exec(wordsOf(cue, 'plays_when'))?.[ONE]?.trim() ?? '';
      const row = LANDS_IN_A_ROW.exec(words);
      const said: (string | undefined)[][] = row
        ? (row[ONE]!.match(A_NUMBER) ?? []).map((digits) => [codeOf(Number(digits))])
        : words.split('; ').map((part, i) => {
            const take = A_TAKE_ITS_LANDS.exec(part.trim());
            if (!take || Number(take[ONE]) !== firstNumber + i) return [undefined];
            return (take[ONE + ONE]!.match(A_NUMBER) ?? []).map((digits) => codeOf(Number(digits)));
          });
      expect(said, `${cue}: the lands its own row names, take by take ("${words}")`).toEqual(own.map((line) => landsOf(line)));
    }
    expect(faults).toEqual([]);
    console.log(`sets: ${lines.length} lines of SETS.tsv, ${listed.length} sets (${listed.map((cue) => `${cue} ${takesOf(cue)} takes`).join(', ')}); ${LAND_CODES.length} lands of the data`);
  });

  it('(B) src/sound/sets.json is what the maker makes from SETS.tsv and the data\'s lands, to the letter, and src/sound reads it whole', () => {
    const text = setsText(made);
    if (process.env['SOUND_SETS_WRITE']) writeFileSync(file, text);
    expect(existsSync(file), `${SETS_FILE} is not there (SOUND_SETS_WRITE=1 npx vitest run tests/sound/sets.test.ts writes it)`).toBe(true);
    expect(readFileSync(file, 'utf8'), `${SETS_FILE} is behind the plan (SOUND_SETS_WRITE=1 npx vitest run tests/sound/sets.test.ts writes it)`).toBe(text);
    expect(JSON.parse(text)).toEqual(made);
    expect(cure.setTakes, 'what src/sound reads of the file').toEqual(made);
    expect(cure.SET_CUES).toEqual(listed);
    expect(CUE_IDS.filter((cue) => cure.isSetByLand?.(cue) === true)).toEqual(CUE_IDS.filter((cue) => listed.includes(cue)));
    expect(cure.isSetByLand?.(NO_CUE)).toBe(false);
  });

  it('(C) in every land a set gives the one take whose line names that land, and none where no line does; every take of a set is some land\'s; the one land without a take is the land the plan names, of the set the plan names, and it has an entry row of its own; a land the data does not have gives none', () => {
    const faults: string[] = [];
    const without: string[] = [];
    for (const cue of listed) {
      const own = lines.filter((line) => line.id === cue);
      const given = new Set<number>();
      for (const land of LAND_CODES) {
        const want = own.filter((line) => landsOf(line).includes(land)).map((line) => line.take);
        const got = takesAt(cue, land);
        if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${cue} in ${land}: takes ${JSON.stringify(got)}, and the plan's lines say ${JSON.stringify(want)}`);
        if (got.length > ONE) faults.push(`${cue} in ${land}: more than one take of a set in one land`);
        if (got.length === NONE) without.push(`${cue} ${land}`);
        for (const take of got) given.add(take);
      }
      const never = own.filter((line) => !given.has(line.take)).length;
      if (never > NONE) faults.push(`${cue}: ${never} of its takes sound in no land`);
      if (takesAt(cue, NO_LAND).length !== NONE) faults.push(`${cue}: a take in a land the data does not have`);
    }
    expect(faults).toEqual([]);
    // "one shared sound of 7 takes (B001), one for each wall outside land 4 ...; the land 4 cards have a family
    // sound of their own" (l.150): the set, its takes and the land are the plan's.
    const walls = THE_WALLS.exec(PLAN);
    expect(walls, 'the plan\'s line of the walls (l.150)').not.toBeNull();
    const [, count, cue, outside] = walls!;
    expect(listed).toContain(cue);
    expect(takesOf(cue!)).toBe(Number(count));
    const land = codeOf(Number(outside));
    expect(land).toBeDefined();
    expect(without, 'the sets and lands with no take').toEqual([`${cue} ${land}`]);
    const entries = CUE_IDS.filter((id) => wordsOf(id, 'name').includes(ENTRY_OF + land));
    expect(entries.length, `a row of the list that is the entry of ${land}'s own`).toBeGreaterThan(NONE);
    console.log(`sets: ${cue} has no take in ${land} (its own entry row there: ${entries.join(', ')}); every other set has one take in each of the ${LAND_CODES.length} lands`);
  });

  it('(D) every other row gives all its takes, numbered from the first, the same in every land: the rows of one take, the rows that go round, the tracks and the row that is one a thing by no land; a cue the list does not have gives none', () => {
    const others = CUE_IDS.filter((cue) => !listed.includes(cue));
    expect(others.length).toBeGreaterThan(NONE);
    const faults: string[] = [];
    for (const cue of others) {
      const want = JSON.stringify(allOf(cue));
      if (allOf(cue).length < ONE) faults.push(`${cue}: the list counts no take of it`);
      for (const land of [...LAND_CODES, NO_LAND]) {
        if (JSON.stringify(takesAt(cue, land)) !== want) faults.push(`${cue} in ${land}: takes ${JSON.stringify(takesAt(cue, land))}, not all ${want}`);
      }
    }
    expect(faults).toEqual([]);
    const byNoLand = others.filter((cue) => oneAThing(cue));
    expect(byNoLand.length, 'the rows that are one a thing by another thing than a land').toBeGreaterThan(NONE);
    expect(takesAt(NO_CUE, LAND_CODES[NONE]!)).toEqual([]);
    console.log(`sets: ${others.length} rows that are no set by land give all their takes in every land; of them one a thing by no land: ${byNoLand.join(', ')}`);
  });

  it('(E) with the engine: the takes named for a land, laid in by `holdTakes`, are what sounds: of a set every voice plays the take of that land and no other; in the land without a take nothing is laid in and no voice starts', () => {
    const faults: string[] = [];
    let silent = NONE;
    for (const cue of listed) {
      for (const land of LAND_CODES) {
        const { sound, at, heard } = engine();
        const takes: Made[] = takesAt(cue, land).map((take) => ({ cue, take }));
        if (takes.length > NONE) sound.holdTakes(cue, takes.map((buffer) => ({ buffer })));
        const started = Array.from({ length: VOICES }, (_, n) => at(cue, START_S + n * STEP_S)).filter(Boolean).length;
        if (takes.length === NONE) {
          silent += ONE;
          if (started > NONE || heard().length > NONE) faults.push(`${cue} in ${land}: a voice where the set has no take`);
          continue;
        }
        const want = lines.find((line) => line.id === cue && landsOf(line).includes(land))!.take;
        const other = heard().filter((buffer) => buffer.cue !== cue || buffer.take !== want).length;
        if (started !== VOICES || heard().length !== VOICES || other > NONE) faults.push(`${cue} in ${land}: of ${VOICES} firings ${heard().length} voices, ${other} of them not take ${want}`);
      }
    }
    expect(faults).toEqual([]);
    expect(silent, 'the sets and lands with no take').toBe(ONE);
  });
});
