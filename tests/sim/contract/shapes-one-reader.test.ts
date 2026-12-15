// O580, O1419 (game-plan/ENEMIES-behaviours.md l.597: "a swept rider weapon hitbox touching that circle ... pops
// it immediately, even if the hit would not damage the real carrier"; the lead's yes of Dec 5, 2026, 3:19 AM MT:
// "The list is fit to be read by a rule; reword the two sentences to name the one reader and hold it by the scan
// test of src/sim/"): state.shapes is written by the weapons and read by ONE rule, the one the contract's
// sentence names. This test binds the sentence to the tree: a second rule that names the list is red until the
// sentence names it, and the sentence names no file that is not in the tree.
//
// TURNED BY A WORKING PICK (Dec 13, 2026; the lead's pr246 (5) of 12:30 AM MT, by his rule pr238). Until then
// this file knew ONE file that writes the list, the weapons' frame. Row O158, clause 6, gave the weapons a
// door `resumed` that lays the list empty at a take-up from the store, and this file read red on the joined
// door (2 failed of 6, Dec 13, 2026, 12:21 AM MT). THE GROUND: game-plan/GAME-PLAN-exact-rules.md l.119 (H1),
// "Do not attempt to save moving attack shots or tell progress for resuming combat"; l.125 (H4), what Resume
// restores, no shape among it; l.225 (J19), "no old projectile". Those bear the shots in flight. That a pool
// lying on the ground goes too is THE LEAD'S PICK of Dec 7, 2026 on row O158 (his record, the block of
// 3:24 AM MT): a working pick and no line of the plan. If it falls at a play review, the two clauses of the
// door below are turned back with the door. The PICK mark stands at the door's line
// (src/sim/weapons/resumed.ts, resumeWeapons).
//
// What the scan holds, and what it does not: a file of src/sim/ outside src/sim/contract/ whose code (its
// comments taken out) names `state.shapes`, takes `shapes` out of `state` by its braces, or asks it by
// ['shapes']. A rule that hands the whole state to a helper under another name and reads the list there is
// not seen; the rules name the state `state` in every module (src/sim/contract/modules.ts).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = join(import.meta.dirname, '..', '..', '..');
const RULES = 'src/sim';
const CONTRACT = 'src/sim/contract/';
/** The writer on a tick: the weapons' frame, at the end of step 7 (types.ts, WeaponShape). */
const WRITER = 'src/sim/weapons/frame.ts';
/**
 * The writer at a take-up from the store (row O158, clause 6, the weapons' door `resumed`): it lays the
 * list empty, in the weapons' own key, outside every step. Named here on Dec 13, 2026, after the door: this
 * file read red on the joined door, since it knew one file of the weapons and the door is a second.
 */
const DOOR = 'src/sim/weapons/resumed.ts';
/** The two files of the weapons that write the list, in the order of the scan. */
const WRITERS = [WRITER, DOOR];
const TYPES = 'src/sim/contract/types.ts';
const README = 'src/sim/contract/README.md';

/**
 * A file's code: its text with the block comments and the line comments taken out. A string is kept as it
 * stands, so a `//` or a `/*` inside one (a glob, an address) opens no comment; a string of one line ends at
 * the line's end at the latest.
 */
function codeOf(text: string): string {
  let out = '';
  let quote = '';
  let i = 0;
  while (i < text.length) {
    const c = text[i]!;
    const next = text[i + 1] ?? '';
    if (quote !== '') {
      out += c;
      i += 1;
      if (c === '\\') {
        out += next;
        i += 1;
      } else if (c === quote || (c === '\n' && quote !== '`')) {
        quote = '';
      }
    } else if (c === '/' && next === '/') {
      const end = text.indexOf('\n', i);
      i = end < 0 ? text.length : end;
    } else if (c === '/' && next === '*') {
      const end = text.indexOf('*/', i + '/*'.length);
      i = end < 0 ? text.length : end + '*/'.length;
      out += ' ';
    } else {
      if (c === '\'' || c === '"' || c === '`') quote = c;
      out += c;
      i += 1;
    }
  }
  return out;
}

/** True when the code names the list of the state. */
function namesTheList(code: string): boolean {
  return /\bstate\s*(\?\.|\.)\s*shapes\b/.test(code) || /\bshapes\b[^;=]*\}\s*=\s*state\b/.test(code) || /\[\s*['"]shapes['"]\s*\]/.test(code);
}

/** True when the code writes the list of the state. */
function writesTheList(code: string): boolean {
  return /\bstate\s*\.\s*shapes\s*=(?!=)/.test(code) || /\bstate\s*\.\s*shapes\s*\.\s*(push|pop|shift|unshift|splice|sort|reverse|fill|length\s*=)/.test(code);
}

/** Every .ts file under a folder, as a path from the repo's root with forward slashes, in the order of the code units. */
function filesUnder(folder: string): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir).sort()) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.ts')) out.push(relative(ROOT, full).split(sep).join('/'));
    }
  };
  walk(join(ROOT, folder));
  return out;
}

/** The rules' files outside the contract, each with its code. */
const rules = filesUnder(RULES).filter((path) => !path.startsWith(CONTRACT)).map((path) => ({ path, code: codeOf(readFileSync(join(ROOT, path), 'utf8')) }));

/** The paths of the rules that a text names. */
function pathsNamed(text: string): string[] {
  return [...new Set(text.match(/src\/sim\/[\w/.-]+\.ts/g) ?? [])].sort();
}

/**
 * The sentence of WeaponShape that says who reads the list: from "No rule reads the list" to the first line
 * of the fields (" *  - `id`"), the comment's stars taken out.
 */
function sentenceOfTypes(): string {
  const text = readFileSync(join(ROOT, TYPES), 'utf8');
  const head = text.slice(0, text.indexOf('export interface WeaponShape'));
  const from = head.lastIndexOf('No rule reads the list');
  expect(from, 'WeaponShape\'s comment says who reads the list').toBeGreaterThan(-1);
  const rest = head.slice(from);
  return rest.slice(0, rest.indexOf('- `id`')).replace(/\n \*/g, ' ');
}

/** The row W1 of the contract's README. */
function rowOfReadme(): string {
  const row = readFileSync(join(ROOT, README), 'utf8').split('\n').filter((line) => line.startsWith('| W1 |'));
  expect(row.length, 'the README has one row W1').toBe([WRITER].length);
  return row[0]!;
}

describe('state.shapes: one writer, and the one reader the contract names', () => {
  it('the scan tells a read and a write in code from a word in a comment (its own control)', () => {
    expect(namesTheList(codeOf('for (const sh of state.shapes ?? NONE) hit(sh);'))).toBe(true);
    expect(namesTheList(codeOf('const { tick, shapes } = state;'))).toBe(true);
    expect(namesTheList(codeOf('const list = state?.shapes;'))).toBe(true);
    expect(namesTheList(codeOf('// the scene draws state.shapes\n/* state.shapes */ const shapes: Shape[] = [];'))).toBe(false);
    expect(namesTheList(codeOf('const all = \'src/**/*.ts\'; const list = state.shapes; /* a comment */'))).toBe(true);
    expect(writesTheList(codeOf('state.shapes = shapes;'))).toBe(true);
    expect(writesTheList(codeOf('if (state.shapes === none) return;'))).toBe(false);
  });

  it('two files of the weapons write the list and no other file of the rules: the frame on a tick, the door at a take-up', () => {
    expect(rules.filter((file) => writesTheList(file.code)).map((file) => file.path)).toEqual(WRITERS);
  });

  it('the door at a take-up lays the list empty and writes it no other way', () => {
    const door = rules.find((file) => file.path === DOOR);
    expect(door, DOOR).toBeDefined();
    const writes = door!.code.match(/\bstate\s*\.\s*shapes\s*(=(?!=)|\.\s*(push|pop|shift|unshift|splice|sort|reverse|fill|length\s*=))[^;]*;/g) ?? [];
    expect(writes.map((line) => line.replace(/\s+/g, ''))).toEqual(['state.shapes=[];']);
  });

  it('the sentence of WeaponShape names one reader, Fae Glamour\'s pop', () => {
    expect(pathsNamed(sentenceOfTypes())).toEqual(['src/sim/enemies/glamour.ts']);
  });

  it('the reader the sentence names is a file of the rules', () => {
    for (const path of pathsNamed(sentenceOfTypes())) expect(existsSync(join(ROOT, path)), path).toBe(true);
  });

  it('no file of the rules names the list but the two writers and the reader the sentence names', () => {
    const named = pathsNamed(sentenceOfTypes());
    const strays = rules.filter((file) => namesTheList(file.code) && !WRITERS.includes(file.path) && !named.includes(file.path)).map((file) => file.path);
    expect(strays).toEqual([]);
  });

  it('the README\'s row W1 names the same reader', () => {
    expect(pathsNamed(rowOfReadme())).toEqual(pathsNamed(sentenceOfTypes()));
    expect(rowOfReadme()).not.toContain('no rule reads it');
  });
});
