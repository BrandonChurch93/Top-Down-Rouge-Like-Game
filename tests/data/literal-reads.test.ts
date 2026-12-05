// Every read of the data that a file of src writes out in full resolves: the general form of the two guards
// before it (tests/data/quiet-names.test.ts for the quiet reader, tests/data/measure-places.test.ts for a
// measure read by its place).
//
// The type of a reader's name holds the name alone. What the compiler does not hold: the kind of the setting
// behind the name (a number reader on a word stops at run time, src/data/settings.ts `fail`), and every word
// a reader takes as plain text (the field and the name of a kit card's number, a role's name). Such a call
// stops by name when it runs, and it runs only when its body, its land or its fight is on the field, so a
// call no test rides to would stop a real ride with a still picture. This runs every such call once.
//
// A call is read where the file imports the reader from src/data (a helper of the same name that a file
// declares for itself is no reader of the data) and every word between its brackets is written out: a text
// between quotes, or a number. No name of the game is typed here: the readers are the functions src/data
// exports, and the words are read off the calls.
//
// The rules read the same data through their own object (src/sim/contract/data.ts `SimData`, built by
// `buildData`, reached as `data` or `ctx.data`): its readers are that object's functions, and a call of one
// with its words written out is run the same way.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as data from '../../src/data';
import settingsJson from '../../src/data/settings.json';
import { buildData } from '../../src/sim/contract/data';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This reads the files of src.
const READS_THE_FILES_OF_SRC_MS = 60_000;

const SRC = 'src';
/** The data's own folder holds no call to follow: it is made by the pipeline. */
const MADE = join(SRC, 'data');

type Reader = (...args: unknown[]) => unknown;
const readers = new Map<string, Reader>(
  Object.entries(data as unknown as Record<string, unknown>).filter((e): e is [string, Reader] => typeof e[1] === 'function'),
);

/** The rules' own object of the data, by the name every file of the rules reaches it. */
const RULES_DATA = 'data';
const rulesReaders = new Map<string, Reader>(
  Object.entries(buildData() as unknown as Record<string, unknown>).filter((e): e is [string, Reader] => typeof e[1] === 'function'),
);

interface Call { file: string; line: number; reader: string; said: string; args: (string | number)[]; rules?: true }

/** A line without its comment: the text before the first `//` that stands outside quotes. */
function codeOf(line: string): string {
  let quote = '';
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!;
    if (quote !== '') {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = '';
    } else if (ch === '\'' || ch === '"' || ch === '`') quote = ch;
    else if (ch === '/' && line[i + 1] === '/') return line.slice(0, i);
  }
  return line;
}

/** The readers a file imports from the data's folder, by the name the file calls each: `a` and `a as b`. */
function importedOf(file: string, text: string): Map<string, string> {
  const local = new Map<string, string>();
  for (const m of text.matchAll(/import\s+\{([^}]*)\}\s+from\s+'([^']+)'/g)) {
    const from = m[2]!;
    if (!from.startsWith('.')) continue;
    const target = normalize(join(dirname(file), from));
    if (target !== MADE && !target.startsWith(MADE + '/')) continue;
    for (const part of m[1]!.split(',')) {
      const word = /^\s*(?:type\s+)?(\w+)(?:\s+as\s+(\w+))?\s*$/.exec(part);
      if (word && readers.has(word[1]!)) local.set(word[2] ?? word[1]!, word[1]!);
    }
  }
  return local;
}

const WORD = String.raw`(?:'[^'\\]*'|"[^"\\]*"|-?\d+(?:\.\d+)?)`;

/** The calls of one file whose every word is written out. A line of a comment holds none. */
function callsIn(file: string, text: string): Call[] {
  const local = importedOf(file, text);
  if (local.size === 0) return [];
  const call = new RegExp(String.raw`(?<![\w.$])(${[...local.keys()].join('|')})\(\s*(${WORD}(?:\s*,\s*${WORD})*)?\s*\)`, 'g');
  const calls: Call[] = [];
  text.split('\n').forEach((raw, i) => {
    if (/^\s*(\*|\/\*)/.test(raw)) return;
    for (const m of codeOf(raw).matchAll(call)) {
      const said = m[2] ?? '';
      const args = [...said.matchAll(new RegExp(WORD, 'g'))].map((w) => (/^['"]/.test(w[0]) ? w[0].slice(1, -1) : Number(w[0])));
      calls.push({ file, line: i + 1, reader: local.get(m[1]!)!, said, args });
    }
  });
  return calls;
}

/** The calls of one file on the rules' object whose every word is written out: `data.<reader>(...)`, with or without an owner before it. */
function rulesCallsIn(file: string, text: string): Call[] {
  const call = new RegExp(String.raw`(?<![\w$])${RULES_DATA}\.(${[...rulesReaders.keys()].join('|')})\(\s*(${WORD}(?:\s*,\s*${WORD})*)?\s*\)`, 'g');
  const calls: Call[] = [];
  text.split('\n').forEach((raw, i) => {
    if (/^\s*(\*|\/\*)/.test(raw)) return;
    for (const m of codeOf(raw).matchAll(call)) {
      const said = m[2] ?? '';
      const args = [...said.matchAll(new RegExp(WORD, 'g'))].map((w) => (/^['"]/.test(w[0]) ? w[0].slice(1, -1) : Number(w[0])));
      calls.push({ file, line: i + 1, reader: m[1]!, said, args, rules: true });
    }
  });
  return calls;
}

/** What is wrong with a call when it runs, or null: it stops, or it gives nothing, or a number that is none. */
function faultOf(c: Call): string | null {
  const at = `${c.file} l.${c.line}: ${c.rules ? `${RULES_DATA}.` : ''}${c.reader}(${c.said})`;
  let got: unknown;
  try { got = (c.rules ? rulesReaders : readers).get(c.reader)!(...c.args); } catch (e) { return `${at} stops: ${(e as Error).message}`; }
  if (got === undefined || got === null) return `${at} gives nothing`;
  if (typeof got === 'number' && !Number.isFinite(got)) return `${at} gives no number`;
  return null;
}

function filesOf(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path !== MADE) out.push(...filesOf(path));
    } else if (/\.(ts|tsx|mjs)$/.test(entry.name)) out.push(path);
  }
  return out.sort();
}

const calls = filesOf(SRC).flatMap((file) => callsIn(file, readFileSync(file, 'utf8')));
const rulesCalls = filesOf(SRC).flatMap((file) => rulesCallsIn(file, readFileSync(file, 'utf8')));

describe('the reads of the data that src writes out in full', () => {
  it('are read off the files: there are calls, of more than one reader, in more than one file', () => {
    const perReader = new Map<string, number>();
    for (const c of calls) perReader.set(c.reader, (perReader.get(c.reader) ?? 0) + 1);
    expect(calls.length).toBeGreaterThan(1);
    expect(perReader.size).toBeGreaterThan(1);
    expect(new Set(calls.map((c) => c.file)).size).toBeGreaterThan(1);
    const tally = [...perReader].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, n]) => `${name} ${n}`).join(', ');
    console.log(`LITERAL READS: ${calls.length} calls of ${perReader.size} readers (of the ${readers.size} src/data exports) in ${new Set(calls.map((c) => c.file)).size} files: ${tally}`);
  }, READS_THE_FILES_OF_SRC_MS);

  it('every one resolves: none stops by name, none gives nothing', () => {
    expect(calls.map(faultOf).filter((f) => f !== null)).toEqual([]);
  }, READS_THE_FILES_OF_SRC_MS);

  it('a call with a letter changed, and a reader of the wrong kind, are each named by file and line', () => {
    // A real call that takes a text: the same call passes, and with a letter added to its last text it is named.
    const real = calls.find((c) => typeof c.args[c.args.length - 1] === 'string')!;
    const from = `import { ${real.reader} } from '../data/index';`;
    const wrong = real.said.replace(/(['"])\s*$/, 'x$1');
    expect(wrong).not.toBe(real.said);
    const made = callsIn(join(SRC, 'made', 'made.ts'), `${from}\nconst a = ${real.reader}(${real.said});\nconst b = ${real.reader}(${wrong});`);
    expect(made.map((c) => c.line)).toEqual([2, 3]);
    expect(faultOf(made[0]!)).toBeNull();
    expect(faultOf(made[1]!)).toContain(`${join(SRC, 'made', 'made.ts')} l.3: ${real.reader}(${wrong})`);

    // A reader of one kind on a setting of another: the compiler takes the name, the run stops.
    const settings = settingsJson as unknown as Record<string, { kind?: string }>;
    const aWord = Object.keys(settings).find((name) => settings[name]!.kind === 'word')!;
    const aNumber = Object.keys(settings).find((name) => settings[name]!.kind === 'number')!;
    const numberReader = calls.find((c) => c.args.length === 1 && settings[String(c.args[0])]?.kind === 'number')!.reader;
    const wordReader = calls.find((c) => c.args.length === 1 && settings[String(c.args[0])]?.kind === 'word')!.reader;
    expect(numberReader).not.toBe(wordReader);
    const kinds = callsIn(join(SRC, 'made', 'made.ts'), [
      `import { ${numberReader}, ${wordReader} as words } from '../data/settings';`,
      `const a = ${numberReader}('${aNumber}');`,
      `const b = ${numberReader}('${aWord}');`,
      `const c = words('${aWord}');`,
      `const d = words('${aNumber}');`,
    ].join('\n'));
    expect(kinds.map((c) => [c.line, c.reader])).toEqual([[2, numberReader], [3, numberReader], [4, wordReader], [5, wordReader]]);
    expect(kinds.map((c) => faultOf(c) === null)).toEqual([true, false, true, false]);
    expect(faultOf(kinds[1]!)).toContain('l.3: ');
    expect(faultOf(kinds[3]!)).toContain('l.5: ');
  }, READS_THE_FILES_OF_SRC_MS);

  it('what is no call of the data is not read: a comment, a helper of the same name, a call with a word built at run time', () => {
    const real = calls.find((c) => typeof c.args[c.args.length - 1] === 'string')!;
    const wrong = real.said.replace(/(['"])\s*$/, 'x$1');
    const from = `import { ${real.reader} } from '../data/index';`;
    const at = join(SRC, 'made', 'made.ts');
    // A comment: after the code of a line, on a line of its own, in a block.
    expect(callsIn(at, `${from}\nconst a = 1; // ${real.reader}(${wrong})\n// ${real.reader}(${wrong})\n/** ${real.reader}(${wrong}) */\n * ${real.reader}(${wrong})`)).toEqual([]);
    // Two strokes inside a text are no comment: the call after them is read.
    expect(callsIn(at, `${from}\nconst a = ['//', ${real.reader}(${real.said})];`).map((c) => c.line)).toEqual([2]);
    // A helper a file declares for itself under a reader's name, and a reader of another folder.
    expect(callsIn(at, `const ${real.reader} = (): number => 1;\nconst a = ${real.reader}(${wrong});`)).toEqual([]);
    expect(callsIn(at, `import { ${real.reader} } from '../other/index';\nconst a = ${real.reader}(${wrong});`)).toEqual([]);
    // A method of the same name, and a word built at run time.
    expect(callsIn(at, `${from}\nconst a = other.${real.reader}(${wrong});\nconst b = ${real.reader}(name);\nconst c = ${real.reader}(\`\${name}\`);`)).toEqual([]);
  }, READS_THE_FILES_OF_SRC_MS);
});

describe('the reads the rules make through their own object of the data, written out in full', () => {
  it('are read off the files: there are calls, of more than one reader, in more than one file', () => {
    const perReader = new Map<string, number>();
    for (const c of rulesCalls) perReader.set(c.reader, (perReader.get(c.reader) ?? 0) + 1);
    expect(rulesCalls.length).toBeGreaterThan(1);
    expect(perReader.size).toBeGreaterThan(1);
    expect(new Set(rulesCalls.map((c) => c.file)).size).toBeGreaterThan(1);
    const tally = [...perReader].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, n]) => `${name} ${n}`).join(', ');
    console.log(`LITERAL READS OF THE RULES: ${rulesCalls.length} calls of ${perReader.size} readers (of the ${rulesReaders.size} of ${RULES_DATA}) in ${new Set(rulesCalls.map((c) => c.file)).size} files: ${tally}`);
  }, READS_THE_FILES_OF_SRC_MS);

  it('every one resolves: none stops by name, none gives nothing', () => {
    expect(rulesCalls.map(faultOf).filter((f) => f !== null)).toEqual([]);
  }, READS_THE_FILES_OF_SRC_MS);

  it('a reader of the wrong kind and a name with a letter changed are named by file and line; a comment and another object are not read', () => {
    const settings = settingsJson as unknown as Record<string, { kind?: string }>;
    const ofNumber = rulesCalls.find((c) => c.args.length === 1 && settings[String(c.args[0])]?.kind === 'number')!;
    const ofWord = rulesCalls.find((c) => c.args.length === 1 && settings[String(c.args[0])]?.kind === 'word' && c.reader !== ofNumber.reader)!;
    const at = join(SRC, 'made', 'made.ts');
    const made = rulesCallsIn(at, [
      `const a = ctx.${RULES_DATA}.${ofNumber.reader}(${ofNumber.said});`,
      `const b = ${RULES_DATA}.${ofNumber.reader}(${ofWord.said});`,
      `const c = ${RULES_DATA}.${ofWord.reader}(${ofWord.said}) + ${RULES_DATA}.${ofWord.reader}(${ofNumber.said});`,
      `const d = ${RULES_DATA}.${ofNumber.reader}(${ofNumber.said.replace(/(['"])\s*$/, 'x$1')});`,
      `const e = 1; // ${RULES_DATA}.${ofNumber.reader}(${ofWord.said})`,
      `const f = meta${RULES_DATA}.${ofNumber.reader}(${ofWord.said}) + other.${ofNumber.reader}(${ofWord.said}) + ${RULES_DATA}.${ofNumber.reader}(name);`,
    ].join('\n'));
    expect(made.map((c) => c.line)).toEqual([1, 2, 3, 3, 4]);
    expect(made.map((c) => faultOf(c) === null)).toEqual([true, false, true, false, false]);
    expect(faultOf(made[1]!)).toContain(`${at} l.2: ${RULES_DATA}.${ofNumber.reader}(${ofWord.said}) stops: `);
    expect(faultOf(made[3]!)).toContain(`${at} l.3: ${RULES_DATA}.${ofWord.reader}(${ofNumber.said}) stops: `);
    expect(faultOf(made[4]!)).toContain(`${at} l.4: `);
  }, READS_THE_FILES_OF_SRC_MS);
});
