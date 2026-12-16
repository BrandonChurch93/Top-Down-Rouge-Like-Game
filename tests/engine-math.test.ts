// The ban on engine-dependent mathematics in the rules (src/sim/) and the riders (bots/), as a ratchet.
//
// The rules must give the same state, bit for bit, in Node and in every browser. The language leaves
// Math.sin, cos, tan, atan, atan2, asin, acos, pow, exp, log (and the rest of Math's approximations) and
// the `**` operator on non-whole numbers to the engine ("an implementation-approximated Number value",
// ECMA-262, sections 21.3.2 and 6.1.6.1.3 Number::exponentiate), and the locale functions to the host
// (ECMA-402). src/core/math.ts holds the engine-free forms.
//
// A fault is, in a .ts file under src/sim/ or bots/ (comments and strings never count):
//   (a) Math used in any way but `Math.<name>` with a name of ALLOWED;
//   (b) the operators ** and **=;
//   (c) localeCompare, toLocaleString, toLocaleUpperCase, toLocaleLowerCase, Intl.
// tests/engine-math-owed.json lists, per file, the count of faults the file held when the list was made.
// The test fails when a file that is not listed has a fault, when a listed file has MORE than listed, and
// when a listed file has FEWER (then its line is lowered, or removed at 0, in the same commit: the list
// only shrinks). To make the list anew at a merge of main, and never to hide a new fault:
//   ENGINE_MATH_OWED_WRITE=1 npx vitest run tests/engine-math.test.ts
//
// The walker is the TypeScript compiler's own scanner (typescript/unstable/ast/scanner). TypeScript 7.0.2
// has no parser that runs in this process (its parser is the native program), so the walk is over tokens:
// the scanner tells a comment, a string, a template's text and a regular expression from code.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { SyntaxKind } from 'typescript/unstable/ast';
import { createScanner } from 'typescript/unstable/ast/scanner';

const ROOT = join(import.meta.dirname, '..');
/**
 * The limit of one test of this file on the machine's own clock, in ms, named and its own (the lead's rule of
 * Dec 4, 2026, 1:22 AM MT; the keeper's row O2761, Dec 10, 2026: the file stood on the runner's own limit). The
 * tests read the files of src/sim/ and bots/ and ride no loop: MEASURED by the tools' builder alone on main
 * 57b00891, 10 ms the 14 together; the figure is his pick. Of the tests alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });
const OWED_FILE = join(import.meta.dirname, 'engine-math-owed.json');
const FOLDERS = ['src/sim', 'bots'];

const ALLOWED = new Set(['abs', 'ceil', 'floor', 'round', 'trunc', 'sign', 'min', 'max', 'sqrt', 'fround', 'imul', 'clz32', 'PI', 'E', 'LN2', 'LN10', 'LOG2E', 'LOG10E', 'SQRT2', 'SQRT1_2']);
const IN_CORE = new Set(['sin', 'cos', 'tan', 'atan', 'atan2', 'asin', 'acos', 'exp', 'log', 'pow', 'hypot', 'cbrt']);
const LOCALE = new Map<string, string>(Object.entries({
  localeCompare: 'compare with < and > (the order of code units, the same everywhere)',
  toLocaleString: 'String(n), or a formatter of your own',
  toLocaleUpperCase: 'toUpperCase()',
  toLocaleLowerCase: 'toLowerCase()',
  Intl: "nothing of Intl: its answers are the host's",
}));

export type Fault = { line: number; word: string; use: string };

/** The tokens after which a `/` divides; after any other it opens a regular expression. */
const ENDS_A_VALUE = new Set<SyntaxKind>([
  SyntaxKind.Identifier, SyntaxKind.NumericLiteral, SyntaxKind.BigIntLiteral, SyntaxKind.StringLiteral,
  SyntaxKind.NoSubstitutionTemplateLiteral, SyntaxKind.TemplateTail, SyntaxKind.RegularExpressionLiteral,
  SyntaxKind.CloseParenToken, SyntaxKind.CloseBracketToken, SyntaxKind.CloseBraceToken,
  SyntaxKind.PlusPlusToken, SyntaxKind.MinusMinusToken, SyntaxKind.ThisKeyword, SyntaxKind.SuperKeyword,
  SyntaxKind.TrueKeyword, SyntaxKind.FalseKeyword, SyntaxKind.NullKeyword,
]);

/** The faults of one file's text. `core` is the path to write in the advice, for example '../../core/math'. */
export function faultsOf(text: string, core: string): Fault[] {
  const out: Fault[] = [];
  const s = createScanner(true, undefined, text);
  const lineOf = (pos: number) => text.slice(0, pos).split('\n').length;
  const braces: boolean[] = []; // true: the brace of a template's ${ }
  let prev: SyntaxKind = SyntaxKind.Unknown;
  let mathAt = -1; // the place of a `Math` that waits for its `.name`
  let afterMathDot = false;
  let t = s.scan();
  while (t !== SyntaxKind.EndOfFile) {
    if ((t === SyntaxKind.SlashToken || t === SyntaxKind.SlashEqualsToken) && !ENDS_A_VALUE.has(prev)) t = s.reScanSlashToken();
    if (t === SyntaxKind.TemplateHead) braces.push(true);
    else if (t === SyntaxKind.OpenBraceToken) braces.push(false);
    else if (t === SyntaxKind.CloseBraceToken && braces.pop() === true) {
      t = s.reScanTemplateToken(false);
      if (t === SyntaxKind.TemplateMiddle) braces.push(true);
    }
    const word = s.getTokenText();
    const start = s.getTokenStart();
    const isName = t === SyntaxKind.Identifier || (t >= SyntaxKind.FirstKeyword && t <= SyntaxKind.LastKeyword);
    const isMember = prev === SyntaxKind.DotToken || prev === SyntaxKind.QuestionDotToken;

    if (mathAt >= 0) {
      // The token after `Math`.
      if (t === SyntaxKind.DotToken || t === SyntaxKind.QuestionDotToken) afterMathDot = true;
      else out.push({ line: lineOf(mathAt), word: t === SyntaxKind.OpenBracketToken ? 'Math[...]' : 'Math (as a value)', use: `name the function: Math.sqrt and the like are free, the others come from '${core}'` });
      mathAt = -1;
    } else if (afterMathDot) {
      afterMathDot = false;
      if (!isName || !ALLOWED.has(word)) {
        const use = IN_CORE.has(word) ? `import { ${word} } from '${core}'`
          : word === 'random' ? 'a named stream of core/rng'
          : `no Math.${word} in the rules: build it from the functions of '${core}' (sin, cos, tan, atan, atan2, asin, acos, exp, log, pow, powInt, hypot, cbrt), or ask the lead for one there`;
        out.push({ line: lineOf(start), word: `Math.${word}`, use });
      }
    } else if (t === SyntaxKind.Identifier && word === 'Math' && !isMember) {
      mathAt = start;
    } else if (t === SyntaxKind.AsteriskAsteriskToken || t === SyntaxKind.AsteriskAsteriskEqualsToken) {
      out.push({ line: lineOf(start), word, use: `x * x for a square; import { powInt, pow } from '${core}': powInt(x, n) for a whole n, pow(x, y) otherwise` });
    } else if (t === SyntaxKind.Identifier && LOCALE.has(word) && (word === 'Intl' ? !isMember : true)) {
      out.push({ line: lineOf(start), word, use: LOCALE.get(word) ?? '' });
    }
    prev = t;
    t = s.scan();
  }
  if (mathAt >= 0) out.push({ line: lineOf(mathAt), word: 'Math (as a value)', use: `name the function: the others come from '${core}'` });
  return out;
}

function tsFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return tsFiles(p);
    return /\.(ts|tsx|mts|cts)$/.test(name) && !name.endsWith('.d.ts') ? [p] : [];
  });
}
const slash = (p: string) => p.split(sep).join('/');
/** The path of src/core/math as a file writes it in an import. */
function coreFrom(file: string): string {
  const rel = slash(relative(dirname(file), join(ROOT, 'src', 'core', 'math')));
  return rel.startsWith('.') ? rel : `./${rel}`;
}

function walk(): Map<string, Fault[]> {
  const found = new Map<string, Fault[]>();
  for (const folder of FOLDERS) for (const file of tsFiles(join(ROOT, folder))) {
    const f = faultsOf(readFileSync(file, 'utf8'), coreFrom(file));
    if (f.length) found.set(slash(relative(ROOT, file)), f);
  }
  return found;
}

describe('engine-math: the file\'s own limit', () => {
  it('a test of this file runs under the limit the file names, not the runner\'s', ({ task }) => {
    expect(task.timeout).toBe(FILE_LIMIT_MS);
  });
});

describe('engine-math: the walker', () => {
  const words = (text: string) => faultsOf(text, '../core/math').map((f) => `${f.line}:${f.word}`);
  it('finds a function of Math that is left to the engine, and names its line', () => {
    expect(words('const a = 1;\nconst b = Math.sin(a) + Math . atan2(a, 1);\n')).toEqual(['2:Math.sin', '2:Math.atan2']);
    expect(words('Math?.cos(1)')).toEqual(['1:Math.cos']);
    expect(words('Math.log2(8); Math.random(); Math.expm1(1)')).toEqual(['1:Math.log2', '1:Math.random', '1:Math.expm1']);
  });
  it('lets the exact members of Math be', () => {
    expect(words('Math.sqrt(2) + Math.abs(-1) + Math.floor(1.5) + Math.min(1, 2) + Math.max(1, 2) + Math.PI + Math.imul(2, 3) + Math.round(1) + Math.trunc(1) + Math.sign(1) + Math.ceil(1) + Math.fround(1) + Math.clz32(1) + Math.E + Math.LN2 + Math.LN10 + Math.LOG2E + Math.LOG10E + Math.SQRT2 + Math.SQRT1_2')).toEqual([]);
  });
  it('finds Math taken as a value or by a computed name', () => {
    expect(words('const { sin } = Math;')).toEqual(['1:Math (as a value)']);
    expect(words("const f = Math['sin'];")).toEqual(['1:Math[...]']);
    expect(words('call(Math)')).toEqual(['1:Math (as a value)']);
  });
  it('finds ** and **=', () => {
    expect(words('let x = 2 ** 0.5;\nx **= 2;')).toEqual(['1:**', '2:**=']);
    expect(words('const y = 2 * 3; let z = 1; z *= 2;')).toEqual([]);
  });
  it('lets the members every object has be (toString, constructor, valueOf)', () => {
    expect(words('a.toString(16); a.constructor; a.valueOf(); a.hasOwnProperty(b);')).toEqual([]);
  });
  it('finds the locale functions and Intl', () => {
    expect(words("a.localeCompare(b); n.toLocaleString(); s.toLocaleUpperCase(); s.toLocaleLowerCase(); new Intl.NumberFormat('en');")).toEqual(['1:localeCompare', '1:toLocaleString', '1:toLocaleUpperCase', '1:toLocaleLowerCase', '1:Intl']);
  });
  it('never counts a comment, a string, the text of a template or a regular expression', () => {
    expect(words("// Math.sin(x) ** 2\n/* Math.cos, a ** b, Intl */\nconst s = 'Math.sin(1) ** 2';\nconst t = \"x.localeCompare(y)\";\nconst u = `Math.pow(2, 3) ** Intl`;\nconst r = /Math\\.sin\\(`'\"/.test(s);\n")).toEqual([]);
  });
  it('counts the code inside a template', () => {
    expect(words('const u = `a ${Math.sin(1)} b ${ { k: 2 ** 3 }.k } c ${`${Math.exp(1)}`} d`;\nconst v = Math.cos(0);')).toEqual(['1:Math.sin', '1:**', '1:Math.exp', '2:Math.cos']);
  });
  it('lets a member named Math be, and counts a key named Math', () => {
    expect(words('const o = { Math: 1 }; lib.Math.sin(1);')).toEqual(['1:Math (as a value)']);
    expect(words('lib.Math.sin(1);')).toEqual([]);
  });
  it('writes the advice with the path of core/math from the file', () => {
    expect(faultsOf('Math.sin(1)', '../../core/math')[0].use).toBe("import { sin } from '../../core/math'");
    expect(coreFrom(join(ROOT, 'src', 'sim', 'field', 'index.ts'))).toBe('../../core/math');
    expect(coreFrom(join(ROOT, 'bots', 'rider.ts'))).toBe('../src/core/math');
  });
  // Parts of the walk at which a fault would let a banned name pass unseen and which no line above holds (the keeper's row O4108): a case a part.
  it('reads the text of a template anew at the end of a hole: the code behind the template is counted', () => {
    expect(words("const u = `${a}'`; const v = Math.sin(1); // it's")).toEqual(['1:Math.sin']);
  });
  it('keeps the brace of an object inside a hole apart from the end of the hole: the code behind the object is counted', () => {
    expect(words('const u = `${ { k: 1 }.k + Math.sin(1) }`;')).toEqual(['1:Math.sin']);
  });
  it('lets a slash divide behind a name, a number, a closing parenthesis and a closing bracket: the code behind it is counted', () => {
    const lines = ['a / 2 + Math.sin(1) / 3;', '4 / 2 + Math.sin(1) / 3;', '(a) / 2 + Math.sin(1) / 3;', 'a[0] / 2 + Math.sin(1) / 3;'];
    expect(words(lines.join('\n'))).toEqual(lines.map((_, i) => `${i + 1}:Math.sin`));
  });
  it('finds a Math that ends the text', () => {
    expect(words('const a = 1;\nexport default Math')).toEqual(['2:Math (as a value)']);
  });
});

describe('engine-math: the ban in src/sim/ and bots/, as a ratchet', () => {
  const found = walk();
  if (process.env.ENGINE_MATH_OWED_WRITE) {
    it('writes tests/engine-math-owed.json anew', () => {
      const files: Record<string, number> = {};
      for (const [file, f] of [...found].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) files[file] = f.length;
      const note = 'The faults of the engine-math ban (tests/engine-math.test.ts) that each file held when this list was made. The list only shrinks: a line is lowered or removed in the commit that mends the file. Made with ENGINE_MATH_OWED_WRITE=1.';
      writeFileSync(OWED_FILE, `${JSON.stringify({ note, files }, null, 2)}\n`);
      expect(existsSync(OWED_FILE)).toBe(true);
    });
    return;
  }
  const owed: Record<string, number> = existsSync(OWED_FILE) ? (JSON.parse(readFileSync(OWED_FILE, 'utf8')) as { files: Record<string, number> }).files : {};
  const say = (file: string, f: Fault) => `${file}:${f.line}: ${f.word} — use ${f.use}`;

  it('no file outside the owed list has a fault', () => {
    const lines: string[] = [];
    for (const [file, f] of found) if (!(file in owed)) for (const one of f) lines.push(say(file, one));
    expect(lines, `engine-dependent mathematics in the rules:\n${lines.join('\n')}\n`).toEqual([]);
  });
  it('no listed file has more faults than listed', () => {
    const lines: string[] = [];
    for (const [file, f] of found) {
      if (file in owed && f.length > owed[file]) {
        lines.push(`${file}: ${f.length} faults, the owed list allows ${owed[file]}. A new one is among these:`);
        for (const one of f) lines.push(`  ${say(file, one)}`);
      }
    }
    expect(lines, `more engine-dependent mathematics than owed:\n${lines.join('\n')}\n`).toEqual([]);
  });
  it('no listed file has fewer faults than listed: the list is lowered in the commit that mends', () => {
    const lines: string[] = [];
    for (const [file, n] of Object.entries(owed)) {
      const now = found.get(file)?.length ?? 0;
      if (now < n) lines.push(now === 0 ? `${file}: mended (0 faults, ${n} listed). Remove its line from tests/engine-math-owed.json.` : `${file}: ${now} faults, ${n} listed. Lower its line in tests/engine-math-owed.json to ${now}.`);
    }
    expect(lines, `the owed list is behind:\n${lines.join('\n')}\n`).toEqual([]);
  });
  it('says what is owed', () => {
    const files = Object.keys(owed).length;
    const total = Object.values(owed).reduce((a, b) => a + b, 0);
    console.log(files === 0
      ? 'engine-math: the owed list is empty. Nothing in src/sim/ or bots/ is left to the engine; tests/engine-math-owed.json may go.'
      : `engine-math: ${total} faults owed in ${files} files (tests/engine-math-owed.json).`);
    expect(total >= 0).toBe(true);
  });
});
