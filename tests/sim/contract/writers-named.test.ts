// WHO WRITES A WORD OF THE CONTRACT, SAID IN ONE MEASURED FORM (T53; the lead's "agreed" of Dec 6, 2026,
// 8:40 AM MT on the comment lines the weapons' builder named at 8:40 AM MT: "Nobody writes it in this cut"
// stood in the contract after its writer had written the word). The contract cuts a word in one round and
// its maker writes it in a later one, so a sentence "nobody writes it in this cut" is stale on the day the
// maker's rev joins, and no test saw it. From T53 the contract's .ts files say who writes a word in ONE form,
// on one line, and this file reads each such line against the tree:
//   WRITER of <the word>: `<a text of the writer's code>` in <a file>[, <a file>].
//   WRITER of <the word>: none yet (`<a text of a writer's code>`).
// A named file holds the text in its code (comments aside); a word with none yet has no file of the rules
// that holds it. A line names a writer, not every writer: a second maker of a word moves no line.
// No number of the game is typed: the words are the contract's own lists, the files the tree's.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { HAZARD_MARK_KINDS } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The contract's folder: it cuts the words and writes none on a hazard of its own choosing. */
const CONTRACT = 'src/sim/contract';
/** The folders a writer of the rules lives in: the rules and the riders (the lead's core-math ban names the same two). */
const RULES = ['src/sim', 'bots'] as const;
/** The words a line of the form opens with, and the sentence the form takes the place of. */
const OPENS = 'WRITER of ';
const OLD = /nobody writes/i;
/** A line that names a writer: the word, the text of the code, the files. */
const NAMED = /WRITER of (.+?): `([^`]+)` in ((?:src|bots)\/[\w./-]+\.ts(?:, (?:src|bots)\/[\w./-]+\.ts)*)\./;
/** A line that says no writer stands yet: the word, the text a writer's code would hold. */
const NONE = /WRITER of (.+?): none yet \(`([^`]+)`\)\./;

/** Every .ts file under a folder of the tree, by its path from the root; the folders read are counted, so the walk has an end. */
function filesUnder(folder: string): string[] {
  const out: string[] = [];
  const open = [folder];
  for (let read = 0; read < open.length; read += 1) {
    for (const entry of fs.readdirSync(path.join(ROOT, open[read]!), { withFileTypes: true })) {
      const at = `${open[read]}/${entry.name}`;
      if (entry.isDirectory()) open.push(at);
      else if (entry.name.endsWith('.ts')) out.push(at);
    }
  }
  return out.sort();
}

/** A file's text with its comments taken out: what the machine runs, and nothing a comment only says. */
function codeOf(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
/** The contract's own .ts files, and the files of the rules outside it, each with its code. */
const contractFiles = filesUnder(CONTRACT);
const outside = RULES.flatMap((folder) => filesUnder(folder)).filter((file) => !file.startsWith(`${CONTRACT}/`)).map((file) => ({ file, code: codeOf(read(file)) }));
/** The files of the rules outside the contract whose code holds a text. */
const holders = (text: string): string[] => outside.filter((f) => f.code.includes(text)).map((f) => f.file);

type Line = { at: string; line: string; word: string; text: string; files: string[] | null };
/** Every line of the contract's .ts files that opens the form, read by the form: `files` null where it says none yet, and no word where it is of neither form. */
const lines: Line[] = contractFiles.flatMap((file) => read(file).split('\n').flatMap((line, i): Line[] => {
  if (!line.includes(OPENS)) return [];
  const at = `${file} l.${i + 1}`;
  const named = NAMED.exec(line);
  if (named) return [{ at, line, word: named[1]!, text: named[2]!, files: named[3]!.split(', ') }];
  const none = NONE.exec(line);
  if (none) return [{ at, line, word: none[1]!, text: none[2]!, files: null }];
  return [{ at, line, word: '', text: '', files: null }];
}));

describe('who writes a word of the contract is said in one measured form', () => {
  it('the reader of a file\'s code drops what a comment says and keeps what the machine runs', () => {
    const mark = HAZARD_MARK_KINDS[0];
    const text = [`// a line that names '${mark}' in a comment`, `/* a block that names '${mark}'`, ` * on two lines */`, `const kept = "${mark}"; // and '${mark}' behind code`].join('\n');
    const code = codeOf(text);
    expect(code).toContain(`"${mark}"`);
    expect(code).not.toContain(`'${mark}'`);
  });

  it('no .ts file of the contract says that nobody writes a word: the sentence no test reads is gone', () => {
    const said = contractFiles.flatMap((file) => read(file).split('\n').flatMap((line, i) => (OLD.test(line) ? [`${file} l.${i + 1}`] : [])));
    expect(said).toEqual([]);
  });

  it('every line that opens the form is of the form, and the form stands in the contract', () => {
    expect(lines.filter((l) => l.word === '').map((l) => `${l.at}: ${l.line.trim()}`)).toEqual([]);
    expect(lines.length).toBeGreaterThan(0);
  });

  it('a file named as a writer is a file of the rules outside the contract and holds the text in its code', () => {
    const faults = lines.flatMap((l) => (l.files ?? []).flatMap((file) => {
      if (file.startsWith(`${CONTRACT}/`)) return [`${l.at}: ${file} is the contract's own`];
      return holders(l.text).includes(file) ? [] : [`${l.at}: ${file} holds no \`${l.text}\` in its code`];
    }));
    expect(faults).toEqual([]);
  });

  it('a word with no writer yet has none: no file of the rules outside the contract holds the text in its code', () => {
    const faults = lines.filter((l) => l.word !== '' && l.files === null).flatMap((l) => holders(l.text).map((file) => `${l.at}: ${file} holds \`${l.text}\``));
    expect(faults).toEqual([]);
  });

  it('every word of a hazard\'s mark is written between quotes by a file of the rules, or a line of the form names it', () => {
    const unsaid = HAZARD_MARK_KINDS.filter((kind) => holders(`'${kind}'`).length === 0 && !lines.some((l) => l.word.includes(`'${kind}'`)));
    expect(unsaid).toEqual([]);
  });
});
