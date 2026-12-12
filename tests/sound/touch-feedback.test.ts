// "No touch feedback of the phone in this list (5.8)." (game-plan/SOUND.md l.2525, 11.1, "What has no sound, on
// purpose"); "Outside this list: the touch feedback of the phone (vibration). The plan has no setting and no list
// of events for it on a phone; `gamepad_vibration` is for a controller (5.7). It is not a sound and has no row
// here." (l.229, 5.8); "MEASURED by a search of the plan for the words haptic and vibrat: no setting and no list
// of events for touch feedback on a phone. It is not a sound and has no row here (5.8)." (l.2547, 11.2, point 7).
//
// WHAT STOOD BEFORE THIS FILE, read before it was written: no test of tests/sound names l.2525, l.229 or l.2547,
// nor either of the plan's two search words. Of the bullets of 11.1, l.2524 is named by
// tests/sound/hud-silent.test.ts, its tick of damage (l.166) by tests/sound/ticks.test.ts and its ad (l.218) by
// tests/sound/cover-fade.test.ts and tests/sound/gate-wait.test.ts; l.2526 by tests/sound/silent-strike.test.ts;
// the table's five rows by tests/sound/glamour-pop.test.ts, tests/sound/hud-silent.test.ts and
// tests/sound/evolved-rest.test.ts. This bullet had no test.
//
// WHAT IT HOLDS, by the text of the list, of the map and of the sound's own source; it rides no loop:
//   (A) THE PLAN'S WORDS stand; its two search words and the name of the controller's setting are read from them,
//       not typed; the list and the sound's scripts are found, the engine's and the session's among them.
//   (B) NO ROW OF THE LIST: no cue of the list the build carries (soundCues) names a touch feedback in any of its
//       columns or in its own name, and no line of the plan's list (game-plan/sound/cues.tsv) does.
//   (C) THE MAP: a row of the plan's map (game-plan/sound/coverage.tsv) that names one of the two words is a row
//       of the controller's setting, the thing it names beginning with that setting's name: a switch of the
//       Settings page, which sounds as a switch does. No row of the map is a touch feedback of the phone.
//   (D) THE SOUND GIVES NO BUZZ: no line of a script of src/sound names the browser's vibration, a pad's actuator,
//       the phone's doorway or its buzz, nor either of the plan's two words.
//   (E) THE JUDGE CAN SAY NO: fed a made line of each form it names the form, a made row that names a touch
//       feedback is found, and of each made clean line (the rule's words in prose, a rumble, which is a sound of
//       this list, a name that only begins like a form) nothing.
//
// THE PICKS, each listed in the report (work/reports/land-7.md); no line of src is turned by this file:
//   PICK (game-plan/SOUND.md l.2547, "a search of the plan for the words haptic and vibrat"): a touch feedback is
//       told by the plan's own two search words, in any case of letters, anywhere in a line. No other word is
//       added: "rumble" is a sound of this list (a low rumble) as well as the controller's (l.204), and "buzz" and
//       "shake" are sounds and pictures. The easier to undo: one list of words, read from the plan.
//   PICK (l.229, "It is not a sound and has no row here"): the source read is the scripts of src/sound alone, the
//       code that plays the list. The app's doorway of the phone rightly has its buzz (game-plan/STORES.md l.171:
//       "One doorway for the phone: Back, pause and resume, haptics, ..."), and whether the app buzzes at a moment
//       of the game is not of this list and not judged here. A COMMENT COUNTS, as in tests/sound/no-element.test.ts:
//       a script of src/sound that must name the rule in words says "touch feedback", which is none of the forms.
//   PICK (l.229, "`gamepad_vibration` is for a controller (5.7)"; game-plan/sound/coverage.tsv l.3765, l.3776):
//       the map's rows of that setting are its switch turned on and off on the Settings page, with the sound of
//       any switch. They are kept, and counted and printed; (C) asks only that the map names the two words
//       nowhere else. Whether a controller rumbles is the controller's and is not judged here.
//
// WHAT IT DOES NOT HOLD: what a phone does; a buzz given by a file that is not of src/sound (the app, a pack's
// page, a library of node_modules); the tables of src/sound (.json), which run in no page by themselves and
// whose cues are those of (B); "No spoken words (section 4.1)" (l.2523), which is of the descriptions' own text
// in game-plan/ and of the files to come, and has no test here.
//
// No number of the game is typed here.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../src/data/index';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's list and the plan's map, as the plan keeps them. */
const LIST = 'game-plan/sound/cues.tsv';
const MAP = 'game-plan/sound/coverage.tsv';
/** The plan's own words (game-plan/SOUND.md l.2525). */
const NOT_IN_THIS_LIST = '- No touch feedback of the phone in this list (5.8).';
/** The plan's own words (l.229), whole, and the name of the controller's setting inside them. */
const OUTSIDE_THIS_LIST = /Outside this list: the touch feedback of the phone \(vibration\)\. The plan has no setting and no list of events for it on a phone; `([a-z_]+)` is for a controller \(5\.7\)\. It is not a sound and has no row here\./;
/** The plan's own words (l.2547), whole, and the two words of its search inside them. */
const THE_PLANS_SEARCH = /MEASURED by a search of the plan for the words ([a-z]+) and ([a-z]+): no setting and no list of events for touch feedback on a phone\. It is not a sound and has no row here \(5\.8\)\./;
/** The folder of the sound's source, and two of its scripts by name: the engine's and the session's. */
const SOUND = 'src/sound';
const ENGINE = 'src/sound/engine.ts';
const SESSION = 'src/sound/session.ts';
/** What a page runs: a script. */
const RUNS = /\.(?:ts|tsx|mts|mjs|js)$/;
/** The first line of a file, as an editor counts, and the first group a pattern takes. A unit of the count. */
const FIRST = 1;
/** The second group a pattern takes, and the second line of a text. A unit of the count. */
const SECOND = 2;
/** The groups the plan's sentence of its search takes: its two words. */
const GROUPS: readonly number[] = [FIRST, SECOND];
/** One finding and no more. A unit of the count. */
const ALONE = 1;
/** The column that parts a line of the plan's tables, and the place of the thing a row of the map names. */
const TAB = '\t';
const THING = 0;

/** A form a touch feedback takes in a script: its name, how it is told, and a made line that holds it. */
interface Form { name: string; told: RegExp; made: string }

/** The plan's two search words, read from its sentence; none when the sentence does not stand. */
function wordsOfThePlan(): string[] {
  const found = THE_PLANS_SEARCH.exec(PLAN);
  return found === null ? [] : GROUPS.map((group) => found[group]!);
}

/** How a line that names one of the words is told: in any case of letters, anywhere in the line. */
const namesAWord = (words: readonly string[]): RegExp => new RegExp(words.join('|'), 'i');

/** THE FORMS of (D): the four a browser and the app give a buzz by, and the plan's two words in any other. */
function formsOf(words: readonly string[]): Form[] {
  return [
    { name: 'the browser\'s vibration', told: /\bvibrate\s*\(/, made: 'navigator.vibrate(pattern);' },
    { name: 'a pad\'s actuator', told: /\bvibrationActuator\b|\bhapticActuators\b|\bplayEffect\s*\(/, made: 'void pad.vibrationActuator?.playEffect(kind, effect);' },
    { name: 'the phone\'s doorway', told: /doorways\/phone\b/, made: 'import type { PhoneDoorway } from \'../app/doorways/phone\';' },
    { name: 'the doorway\'s buzz', told: /\.\s*haptic\s*\(/, made: 'void phone.haptic(kind);' },
    { name: 'one of the plan\'s two words', told: namesAWord(words), made: `const ${words.join('Or')} = true;` },
  ];
}

/** Lines that hold none of the forms: the rule's words in prose, a rumble of the list, names that only begin like one. */
const CLEAN: readonly string[] = [
  '// The touch feedback of the phone is not a sound and has no row here.',
  '// A low rumble under the crack, so that a phone speaker keeps the upper layer.',
  'const crumbles = ridge.rumbles;',
  'const phones = doorwaysOf(page);',
  'const effect = playEffects.get(cue);',
];

/** Every file under a folder. */
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

/** A file's name from the root, with the slashes of the plan. */
const named = (path: string): string => relative(ROOT, path).split(sep).join('/');

/** The lines of a text, each with its number. */
const lines = (text: string): Array<{ at: number; line: string }> => text.split('\n').map((line, index) => ({ at: index + FIRST, line }));

/** THE JUDGE OF (B) AND (C): the lines of a text that name one of the words, each with its place. */
function namings(name: string, text: string, words: readonly string[]): Array<{ place: string; line: string }> {
  const told = namesAWord(words);
  return lines(text).filter(({ line }) => told.test(line)).map(({ at, line }) => ({ place: `${name}:${at}`, line }));
}

/** THE JUDGE OF (B), over the build's own list: the cues that name one of the words in their name or in a column. */
function cuesNaming(cues: Readonly<Record<string, Readonly<Record<string, unknown>>>>, words: readonly string[]): string[] {
  const told = namesAWord(words);
  return Object.entries(cues).flatMap(([cue, row]) => [
    ...(told.test(cue) ? [`${cue}: its name`] : []),
    ...Object.entries(row).filter(([column, value]) => told.test(column) || told.test(String(value ?? ''))).map(([column, value]) => `${cue}: ${column}: ${String(value)}`),
  ]);
}

/** THE JUDGE OF (D): the forms a text holds, each with its place. */
function formsIn(name: string, text: string, forms: readonly Form[]): string[] {
  return lines(text).flatMap(({ at, line }) => forms.filter((form) => form.told.test(line)).map((form) => `${name}:${at}: ${form.name}: ${line.trim()}`));
}

describe('the touch feedback of the phone is not a sound and has no row in the list (game-plan/SOUND.md l.2525, l.229, l.2547)', () => {
  const words = wordsOfThePlan();
  const setting = OUTSIDE_THIS_LIST.exec(PLAN)?.[FIRST] ?? '';
  const forms = formsOf(words);
  const cues = soundCues as Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  const list = readFileSync(join(ROOT, LIST), 'utf8');
  const map = readFileSync(join(ROOT, MAP), 'utf8');
  const scripts = files(join(ROOT, SOUND)).filter((path) => RUNS.test(path)).map((path) => ({ name: named(path), text: readFileSync(path, 'utf8') }));

  it('(A) the plan\'s words stand, its two search words and the controller\'s setting are read from them, and the list and the scripts are found', () => {
    expect(PLAN).toContain(NOT_IN_THIS_LIST);
    expect(OUTSIDE_THIS_LIST.test(PLAN), 'the plan\'s sentence of 5.8').toBe(true);
    expect(THE_PLANS_SEARCH.test(PLAN), 'the plan\'s sentence of 11.2').toBe(true);
    expect(setting, 'the plan names the controller\'s setting').not.toBe('');
    expect(words).toHaveLength(GROUPS.length);
    expect(new Set(words).size, 'the two words are two').toBe(words.length);
    for (const word of words) expect(word, 'a word of the search').not.toBe('');
    expect(Object.keys(cues), 'the list the build carries is empty').not.toEqual([]);
    expect(lines(list).filter(({ line }) => line !== ''), 'the plan\'s list is empty').not.toEqual([]);
    expect(lines(map).filter(({ line }) => line !== ''), 'the plan\'s map is empty').not.toEqual([]);
    const names = scripts.map((file) => file.name);
    expect(names).toContain(ENGINE);
    expect(names).toContain(SESSION);
    expect(new Set(names).size).toBe(names.length);
  });

  it('(B) no cue of the list names a touch feedback, in the build\'s list or in the plan\'s', () => {
    expect(words, 'the plan\'s two words are not read: nothing would be searched').toHaveLength(GROUPS.length);
    expect(cuesNaming(cues, words)).toEqual([]);
    expect(namings(LIST, list, words).map(({ place, line }) => `${place}: ${line}`)).toEqual([]);
    console.log(`the list: ${Object.keys(cues).length} cues of the build and ${lines(list).filter(({ line }) => line !== '').length} lines of ${LIST} searched for ${words.join(' and ')}: none names a touch feedback`);
  });

  it('(C) a row of the map that names one of the words is a row of the controller\'s setting: no row is a touch feedback of the phone', () => {
    expect(words, 'the plan\'s two words are not read: nothing would be searched').toHaveLength(GROUPS.length);
    expect(setting, 'the controller\'s setting is not read').not.toBe('');
    const found = namings(MAP, map, words);
    const others = found.filter(({ line }) => !line.split(TAB)[THING]!.startsWith(setting));
    expect(others.map(({ place, line }) => `${place}: ${line}`)).toEqual([]);
    console.log(`the map: ${found.length} rows of ${MAP} name ${words.join(' or ')}, each of the controller's setting ${setting} (${found.map(({ place }) => place).join(', ')}); 0 of the phone`);
  });

  it('(D) no line of a script of the sound names the browser\'s vibration, a pad\'s actuator, the phone\'s doorway or its buzz, nor one of the plan\'s two words', () => {
    expect(words, 'the plan\'s two words are not read: nothing would be searched').toHaveLength(GROUPS.length);
    expect(scripts.flatMap((file) => formsIn(file.name, file.text, forms))).toEqual([]);
    console.log(`the source: ${scripts.length} scripts of ${SOUND} searched for ${forms.length} forms: none gives a buzz`);
  });

  it('(E) the judge can say no: a made line of each form is named, a made row that names a touch feedback is found, a made clean line is not', () => {
    for (const form of forms) {
      const found = formsIn('made', form.made, forms);
      expect(found, form.name).toHaveLength(forms.filter((other) => other.told.test(form.made)).length);
      expect(found.some((fault) => fault.includes(form.name)), form.name).toBe(true);
    }
    expect(formsIn('made', forms.map((form) => form.made).join('\n'), forms).length).toBeGreaterThanOrEqual(forms.length);
    for (const line of CLEAN) expect(formsIn('made', line, forms), line).toEqual([]);
    for (const word of words) {
      const loud = word.toUpperCase();
      expect(cuesNaming({ made: { plays_when: `The ${loud} of the phone at each hit` } }, words), word).toHaveLength(ALONE);
      expect(cuesNaming({ [`${word}_made`]: {} }, words), word).toHaveLength(ALONE);
      expect(cuesNaming({ made: { [word]: null } }, words), word).toHaveLength(ALONE);
      expect(namings('made', `A hit on the knight\nThe ${loud} of the phone`, words).map(({ place }) => place), word).toEqual([`made:${SECOND}`]);
    }
    expect(cuesNaming({ made: { plays_when: 'A hit on the knight', sounds_like: 'A low rumble under buckling plate', takes: null } }, words)).toEqual([]);
    expect(namings('made', CLEAN.join('\n'), words)).toEqual([]);
  });
});
