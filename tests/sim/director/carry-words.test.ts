// THE WORDS OF A WITHDRAWN ELITE ARE CARRIED BY THE CONTRACT'S WORD (work/OWED.md O44; the lead's word of
// Dec 6, 2026, 10:05 PM MT: "the contract names the shared words and holds the one reader of each ...; the
// data stays where it lies; NO HASH MOVES"). src/sim/contract/director-words.ts, CARRY_WORDS: "The words of
// a withdrawn elite's own bag (Enemy.ai) that the director carries to the body that returns; the enemies
// write each." The director read and wrote both by typed strings in its index. Held here, by the text of the
// director's files: none names a carried word in a body's bag, so the carrying is carryOf and carryBack
// alone. That what is carried out is handed back, with and without a land rule's note, is
// kept-note.test.ts's; that the two words read as the contract says is the contract's own test.
// The word of a file's body (FILE_KEY, ./file.ts) is the director's own in a body's bag and no carried
// word: it is not asked here.
// No number of the game is typed: there is none here.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CARRY_WORDS } from '../../../src/sim/contract/index';
import { RIDE_LIMIT_MS, ROOT, text } from './driver';

/** A count's step: no number of the game. */
const ONE = 1;

const FOLDER = ['src', 'sim', 'director'];

/** The lines of a text that name `word` in a body's bag (`ai`), by a typed string or as a field; each with its number from one. */
function namesInBag(said: string, word: string): string[] {
  const typed = new RegExp(`\\bai\\s*(\\?\\.)?\\[\\s*['"\`]${word}['"\`]\\s*\\]|\\bai\\s*\\??\\.\\s*${word}\\b`);
  return said.split('\n').map((line, i) => ({ line, n: i + ONE })).filter((row) => typed.test(row.line)).map((row) => `l.${row.n}: ${row.line.trim()}`);
}

describe('the director carries a withdrawn elite\'s words by the contract\'s carryOf and carryBack, and names none in a body\'s bag', () => {
  const files = readdirSync(join(ROOT, ...FOLDER)).filter((name) => name.endsWith('.ts')).sort().map((name) => ({ name, text: text(...FOLDER, name) }));

  it.each([...CARRY_WORDS])('no file of the director\'s names the carried word "%s" in a body\'s bag', (word) => {
    expect(files.map((f) => f.name)).toContain('index.ts');
    const faults = files.flatMap((f) => namesInBag(f.text, word).map((line) => `${f.name} ${line}`));
    expect(faults).toEqual([]);
  }, RIDE_LIMIT_MS);

  it('the director\'s index asks both words of the contract: carryOf as the elite leaves, carryBack as it returns', () => {
    const index = files.find((f) => f.name === 'index.ts')!.text;
    expect(index).toMatch(/\bcarryOf\(/);
    expect(index).toMatch(/\bcarryBack\(/);
  }, RIDE_LIMIT_MS);

  it.each([...CARRY_WORDS])('the reader of this test finds "%s" named in a bag by a typed string and as a field, and not in a row of the director\'s own', (word) => {
    expect(namesInBag(`e.ai['${word}'] = kept;\nconst a = aiOf(e).${word};\nconst b = x.ai.${word};\nconst c = kept['${word}'];`, word)).toEqual([`l.1: e.ai['${word}'] = kept;`, `l.3: const b = x.ai.${word};`]);
  }, RIDE_LIMIT_MS);
});
