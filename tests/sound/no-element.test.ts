// "All game sound, music included, goes through the audio engine; no audio element is used, because an element
// keeps playing when the switch is on silent" (game-plan/SOUND.md l.213, 5.8 rule 1, "The silent switch of an
// iPhone is obeyed."); "The player's own music keeps playing beside the game on iPhone, since the game's sound
// stays of the `ambient` kind" (l.219, rule 7).
//
// WHAT STOOD BEFORE THIS FILE, read before it was written: tests/sound/engine.test.ts holds that the engine makes
// no audio context before the tap, one at the first tap and no second one after. No test read the SOURCE for a
// sound that goes round the engine: an audio element typed into a page or made by a script, a context made beside
// the engine's, a voice of the browser's own. A sound of that kind is heard by no test of the engine, since it
// never passes through it, and it is the one that plays on with the phone's switch on silent.
//
// WHAT IT HOLDS, by the text of the source (every script and every page of src/, and the page index.html):
//   (A) THE PLAN'S WORDS stand, and the files are found: the engine's own file and the page are among them.
//   (B) NO AUDIO ELEMENT AND NO VOICE BESIDE THE ENGINE: no line of them names an audio element in any of its
//       forms (made by `new`, typed as a tag, made by its tag's name, named by its type, or led into Web Audio),
//       nor the browser's speaking voice.
//   (C) ONE DOOR: a line that makes an audio context is a line that hands it to the engine's maker, and there is
//       such a line; the engine's own file makes none and calls the maker it is handed.
//   (D) THE KIND: a line that sets the kind of the page's audio session sets the plan's word (l.219) and no other.
//   (E) THE JUDGE CAN SAY NO: fed a made line of each form it names the form, and of each made clean line (the
//       words of the rule in prose, a name that only begins like the tag, the app's own line of the door) nothing.
//
// THE PICKS, each listed in the report (work/reports/land-7.md); no line of src is turned by this file:
//   THE SOURCE READ is the scripts and the pages (.ts, .tsx, .mts, .mjs, .js, .html) of src/ and index.html: what
//       the page runs. The data's tables (.json) and the makers' tools (.py) run in no page and are not read.
//   A COMMENT COUNTS: the forms are searched in the whole line, a comment included, since a tag in a page's
//       comment and a tag are told apart by no simple rule; a file of src that must name a form in words says
//       "audio element", which is none of them. The easier to undo: one filter here.
//   A VIDEO ELEMENT is not searched: the rule's word is "audio element", and the game has no film.
//   WHERE NO LINE SETS THE KIND (D) asks nothing: what an iPhone does then is the phone's own test (l.223).
//
// WHAT IT DOES NOT HOLD: what a phone does (the tests on real phones, l.221 to l.227); a sound made by a file that
// is not of src/ (a library of node_modules, a pack's file loaded at run time).
//
// No number of the game is typed here.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.213). */
const THROUGH_THE_ENGINE = 'All game sound, music included, goes through the audio engine; no audio element is used, because an element keeps playing when the switch is on silent';
/** The plan's own words (l.219), with the kind they name. */
const STAYS_OF_THE_KIND = /since the game's sound stays of the `([a-z]+)` kind/;
/** The folder of the game's source, the page beside it, and the engine's own file. */
const SRC = 'src';
const PAGE = 'index.html';
const ENGINE = 'src/sound/engine.ts';
/** What the page runs: a script or a page. */
const RUNS = /\.(?:ts|tsx|mts|mjs|js|html)$/;
/** The first line of a file, as an editor counts. A unit of the count, not a number of the game. */
const FIRST_LINE = 1;

/** A form a sound takes that goes round the engine: its name, how it is told, and a made line that holds it. */
interface Form { name: string; told: RegExp; made: string }
const FORMS: readonly Form[] = [
  { name: 'an audio element made by new', told: /\bnew\s+(?:window\s*\.\s*)?Audio\s*\(/, made: 'const horn = new Audio(file);' },
  { name: 'an audio element typed as a tag', told: /<\s*audio\b/i, made: '<audio src="horn.mp3" autoplay></audio>' },
  { name: 'an audio element made by its tag\'s name', told: /createElement(?:NS)?\s*\([^)]*['"`]audio['"`]/i, made: 'const horn = document.createElement(\'audio\');' },
  { name: 'an audio element named by its type', told: /\bHTML(?:Audio|Media)Element\b/, made: 'let horn: HTMLAudioElement | null = null;' },
  { name: 'an element led into Web Audio', told: /\bcreateMediaElementSource\b|\bMediaElementAudioSourceNode\b/, made: 'const node = context.createMediaElementSource(horn);' },
  { name: 'the browser\'s speaking voice', told: /\bspeechSynthesis\b|\bSpeechSynthesisUtterance\b/, made: 'speechSynthesis.speak(new SpeechSynthesisUtterance(word));' },
];
/** Lines that hold none of the forms: the rule's words in prose, names that only begin like one, a setting's key. */
const CLEAN: readonly string[] = [
  '// All game sound goes through the audio engine; no audio element is used.',
  'const audio = door.tap();',
  '<audiobook-shelf></audiobook-shelf>',
  'options.setting(\'audio_mute_background\')',
  'const Audio = soundDoor;',
];

/** A line that makes an audio context, of the page's kind or of another. */
const MAKES_A_CONTEXT = /\bnew\s+(?:window\s*\.\s*)?(?:webkit)?(?:Offline)?AudioContext\b/;
/** The name the engine takes its maker by (src/sound/engine.ts), and the engine's call of it. */
const MAKER = 'makeContext';
const ENGINE_CALLS_ITS_MAKER = `this.${MAKER}()`;
/** The app's own line of the door, as it stands today, and a line that makes a context beside the engine. */
const THE_DOOR_MADE = `const soundDoor = createSoundDoor({ ${MAKER}: typeof AudioContext === 'undefined' ? null : () => new AudioContext() });`;
const BESIDE_THE_DOOR_MADE = 'const second = new AudioContext();';

/** A line that sets the kind of the page's audio session, with the word it sets. */
const SETS_THE_KIND = /audioSession\s*\.\s*type\s*=\s*['"`]([^'"`]*)['"`]/;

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
const lines = (text: string): Array<{ at: number; line: string }> => text.split('\n').map((line, index) => ({ at: index + FIRST_LINE, line }));

/** THE JUDGE OF (B): the forms a text holds, each with its place. */
function formsIn(name: string, text: string): string[] {
  return lines(text).flatMap(({ at, line }) => FORMS.filter((form) => form.told.test(line)).map((form) => `${name}:${at}: ${form.name}: ${line.trim()}`));
}

/** THE JUDGE OF (C): the lines of a text that make an audio context and do not hand it to the engine's maker. */
function besideTheDoor(name: string, text: string): string[] {
  return lines(text).filter(({ line }) => MAKES_A_CONTEXT.test(line) && !line.includes(MAKER)).map(({ at, line }) => `${name}:${at}: ${line.trim()}`);
}

/** The lines of a text that make an audio context at all. */
function doors(name: string, text: string): string[] {
  return lines(text).filter(({ line }) => MAKES_A_CONTEXT.test(line)).map(({ at }) => `${name}:${at}`);
}

/** THE JUDGE OF (D): the lines of a text that set the kind of the audio session to another word than the plan's. */
function otherKinds(name: string, text: string, kind: string): string[] {
  return lines(text).filter(({ line }) => { const set = SETS_THE_KIND.exec(line); return set !== null && set[FIRST_LINE] !== kind; }).map(({ at, line }) => `${name}:${at}: ${line.trim()}`);
}

describe('no game sound goes round the audio engine (game-plan/SOUND.md 5.8, rules 1 and 7)', () => {
  const read = [...files(join(ROOT, SRC)).filter((path) => RUNS.test(path)), join(ROOT, PAGE)].map((path) => ({ name: named(path), text: readFileSync(path, 'utf8') }));
  const kind = STAYS_OF_THE_KIND.exec(PLAN)?.[FIRST_LINE] ?? '';

  it('(A) the plan\'s words stand, and the files are found: the engine\'s own file and the page among them', () => {
    expect(PLAN).toContain(THROUGH_THE_ENGINE);
    expect(kind, 'the plan names the kind of the game\'s sound').not.toBe('');
    const names = read.map((file) => file.name);
    expect(names).toContain(ENGINE);
    expect(names).toContain(PAGE);
    expect(new Set(names).size).toBe(names.length);
  });

  it('(B) no line of the source names an audio element in any form, nor the browser\'s speaking voice', () => {
    expect(read.flatMap((file) => formsIn(file.name, file.text))).toEqual([]);
  });

  it('(C) one door: a line that makes an audio context hands it to the engine\'s maker, and there is such a line', () => {
    expect(read.flatMap((file) => besideTheDoor(file.name, file.text))).toEqual([]);
    expect(read.flatMap((file) => doors(file.name, file.text)), 'no line of the source makes an audio context: the game is silent').not.toEqual([]);
    const engine = read.find((file) => file.name === ENGINE)!;
    expect(doors(engine.name, engine.text), 'the engine makes a context of its own').toEqual([]);
    expect(engine.text).toContain(ENGINE_CALLS_ITS_MAKER);
  });

  it('(D) a line that sets the kind of the page\'s audio session sets the plan\'s word and no other', () => {
    expect(read.flatMap((file) => otherKinds(file.name, file.text, kind))).toEqual([]);
  });

  it('(E) the judge can say no: a made line of each form is named, a made clean line is not', () => {
    for (const form of FORMS) {
      const found = formsIn('made', form.made);
      expect(found, form.name).toHaveLength(FORMS.filter((other) => other.told.test(form.made)).length);
      expect(found.some((fault) => fault.includes(form.name)), form.name).toBe(true);
    }
    expect(formsIn('made', FORMS.map((form) => form.made).join('\n')).length).toBeGreaterThanOrEqual(FORMS.length);
    for (const line of CLEAN) expect(formsIn('made', line), line).toEqual([]);
    expect(besideTheDoor('made', BESIDE_THE_DOOR_MADE)).not.toEqual([]);
    expect(besideTheDoor('made', THE_DOOR_MADE)).toEqual([]);
    expect(doors('made', THE_DOOR_MADE)).not.toEqual([]);
    expect(otherKinds('made', `navigator.audioSession.type = 'play${kind}';`, kind)).not.toEqual([]);
    expect(otherKinds('made', `navigator.audioSession.type = '${kind}';`, kind)).toEqual([]);
    expect(otherKinds('made', 'const session = navigator.audioSession;', kind)).toEqual([]);
  });
});
