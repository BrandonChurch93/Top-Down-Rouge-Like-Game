// NO AUDIO ELEMENT IN THE GAME, AND NO KIND OF AUDIO SESSION SET BY IT (the map's row O3376; the keeper's PICK
// 1647 (3) (a) of Dec 12, 2026, 8:35 PM MT: "the holding test you name: that src uses no audio element, no
// createMediaElementSource and names no session kind, with the plan's two lines in its head; tests alone").
//
// THE PLAN, game-plan/SOUND.md section 5.8, Phones. Rule 1: "All game sound, music included, goes through the
// audio engine; no audio element is used, because an element keeps playing when the switch is on silent". Rule
// 7: "The player's own music keeps playing beside the game on iPhone, since the game's sound stays of the
// `ambient` kind (STATED, the same Apple page). On Android this is UNKNOWN and is tried on a phone." Both
// sentences are read from the plan's file here, so a turn of the plan fails this test and not a line number.
//
// WHY THE TWO HANG TOGETHER. STATED (MDN, Audio Session API, read Dec 12, 2026,
// https://developer.mozilla.org/en-US/docs/Web/API/Audio_Session_API): a page's session is of the type `auto`
// unless the page sets another; under `auto` an AudioContext defaults to `ambient` and a media element (audio
// or video) to `playback`, and of what sounds at once the highest in the page's order is taken (my rendering,
// not the page's words). So the game's sound STAYS ambient by what the source does NOT do: it plays through
// the engine's one context, it makes no audio element, it routes none into the context, and it names no kind
// of session.
//
// PICK (game-plan/SOUND.md 5.8, rule 7, names no line of the build that keeps the kind; my word to the keeper
// of Dec 12, 2026, 8:34 PM MT): NO LINE OF src SETS THE KIND before the phone tests; this test holds the
// source to that. It is the reading easiest to undo: the day a phone shows otherwise, one line that sets the
// kind is added and the word `audioSession` is taken from the list below, with the reason.
// PICK (the words held out of src): an audio element in its writings (`new Audio(`, `<audio`, createElement
// of 'audio', HTMLAudioElement, HTMLMediaElement), createMediaElementSource, audioSession.
// PICK (the files read): every .ts, .mts, .mjs and .html under src, and the page (index.html at the root).
//
// WHAT IT DOES NOT HOLD: a video element (the plan's letter names the audio element alone); an element made
// through a name the source builds at run time; a file outside src and the page (a store's shell, a package);
// the tools no browser runs (.py) and the data (.json, .txt, .md); and what a phone does with the kind: rule
// 7 itself is the phone's to show ("tried on a phone").
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = join(ROOT, 'game-plan', 'SOUND.md');
const RULE_ENGINE = 'All game sound, music included, goes through the audio engine; no audio element is used';
const RULE_KIND = 'the game\'s sound stays of the `ambient` kind';

const SRC = join(ROOT, 'src');
const PAGE = join(ROOT, 'index.html');
const KINDS: readonly string[] = ['.ts', '.mts', '.mjs', '.html'];

interface Word {
  /** The word as the lists below and a failure name it. */
  readonly name: string;
  readonly found: RegExp;
  /** A line of source that writes it, for the red control. */
  readonly made: string;
}

/** What the game's source may not name. */
const WORDS: readonly Word[] = [
  { name: 'new Audio(', found: /\bnew\s+Audio\s*\(/, made: 'const voice = new Audio(\'voice.mp3\');' },
  { name: '<audio', found: /<audio\b/i, made: '<audio src="voice.mp3" loop></audio>' },
  { name: 'createElement of audio', found: /createElement\s*\(\s*['"`]audio['"`]/i, made: 'const voice = document.createElement("audio");' },
  { name: 'HTMLAudioElement', found: /\bHTMLAudioElement\b/, made: 'let voice: HTMLAudioElement | null = null;' },
  { name: 'HTMLMediaElement', found: /\bHTMLMediaElement\b/, made: 'function play(voice: HTMLMediaElement): void { void voice.play(); }' },
  { name: 'createMediaElementSource', found: /\bcreateMediaElementSource\b/, made: 'const node = context.createMediaElementSource(voice);' },
  { name: 'audioSession', found: /\baudioSession\b/i, made: 'navigator.audioSession.type = \'playback\';' },
];

/** The engine's context is made by this word; the list above must not take it for an element. */
const CONTEXT = /\bnew\s+AudioContext\s*\(/;

/** The words of the list a text names. */
function wordsIn(text: string): string[] {
  return WORDS.filter((word) => word.found.test(text)).map((word) => word.name);
}

/** Every file under a folder whose name ends as one of the kinds, by its whole path. */
function filesUnder(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return filesUnder(path);
    return KINDS.some((kind) => entry.name.endsWith(kind)) ? [path] : [];
  });
}

const name = (path: string): string => relative(ROOT, path).split('\\').join('/');

describe('no audio element, and no kind of audio session set (game-plan/SOUND.md 5.8, rules 1 and 7)', () => {
  const files = [...filesUnder(SRC), PAGE];
  const texts = new Map(files.map((path) => [name(path), existsSync(path) ? readFileSync(path, 'utf8') : '']));

  it('the plan says both rules in these words', () => {
    const plan = readFileSync(PLAN, 'utf8');
    expect(plan).toContain(RULE_ENGINE);
    expect(plan).toContain(RULE_KIND);
  });

  it('red control: a line that writes a word of the list is found, by that word and no other', () => {
    for (const word of WORDS) expect(wordsIn(word.made), word.made).toEqual([word.name]);
    expect(wordsIn(WORDS.map((word) => word.made).join('\n'))).toEqual(WORDS.map((word) => word.name));
  });

  it('red control: the line that makes the engine\'s context is no word of the list', () => {
    const line = 'makeContext: () => new AudioContext()';
    expect(CONTEXT.test(line)).toBe(true);
    expect(wordsIn(line)).toEqual([]);
  });

  it('not idle: the read takes the page and the file of src that makes the engine\'s context', () => {
    expect(existsSync(PAGE)).toBe(true);
    expect(texts.get(name(PAGE))!.length).toBeGreaterThan(0);
    const makers = [...texts].filter(([, text]) => CONTEXT.test(text)).map(([path]) => path);
    expect(makers).toContain('src/app/game.ts');
    const kinds = KINDS.map((kind) => `${kind} ${[...texts.keys()].filter((path) => path.endsWith(kind)).length}`);
    console.log(`sound no-element: ${texts.size} files read (${kinds.join(', ')}, the page among the .html); a context is made in ${makers.join(', ')}`);
  });

  it('no file of src and not the page names an audio element, routes one into the context or names a kind of session', () => {
    const named = [...texts].flatMap(([path, text]) => wordsIn(text).map((word) => `${path}: ${word}`));
    expect(named).toEqual([]);
  });
});
