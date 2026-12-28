#!/usr/bin/env node
// The kept list of what the tests do not ride (the lead's order by mail, Dec 6, 2026, 5:12 PM MT: "THE
// LANDING OF 4:33 PM carried two test files skipped whole and four rows of a third marked as expected to
// fail, named by hand in its message ... tools/skips.mjs (reads tests/, lists each describe.skip, it.skip,
// test.skip, skipIf, todo and fails with its file and line) and ... a kept file tests/tools/skips.list.ts
// where each stands with its owner and the row that lifts it; a new one without a row is red, a listed one
// that is gone is red; ... --check prints the counts for a landing's message").
//
//   node tools/skips.mjs            lists each place with its file and line
//   node tools/skips.mjs --check    prints the counts and compares with the kept list; exit code 1 on a red
//   node tools/skips.mjs --rows     prints each place as a row for the kept list (owner and lifts UNKNOWN)
//
// WHAT IS READ: every file of code under tests/ (the test files and what they import from there), as text.
// Comments, strings and regular expressions are blanked first, so a word in a title or a note is no place.
// WHAT IS A PLACE: a call of the runner's own `describe`, `it`, `test` or `suite` by `.skip`, `.skipIf`,
// `.runIf`, `.todo` or `.fails` (a `.runIf` is a `.skipIf` by its other name); the same five called on any
// other name (a test's own context, `ctx.skip()`, a name a file gave the runner's, or a name reached through
// another, `now.ctx.skip()`: the whole chain is how the place is called); and a test whose
// settings name `skip`, `todo` or `fails`. A place is counted once where it is written: a test that a loop
// makes many times, or a name that many tests are made by, is one place, so these counts are not the
// runner's counts of tests.
// HOW A PLACE IS KNOWN in the list: by its file, how it is called and its name (the title of the test or
// group where the call has one, else the line of code itself). The line's number is said and not kept: a
// file that grows above a place does not turn the list red.
// It judges no place: whether a skip is right is its owner's and the lead's. It writes no file.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * What the tool reads and how it names things.
 * PICK (the lead's order by mail of Dec 6, 2026, 5:12 PM MT names "describe.skip, it.skip, test.skip, skipIf,
 * todo and fails" and "its file and line"; it names neither `.runIf`, nor a test that skips itself by its
 * context, nor a test skipped by its settings, nor how a row knows its place): all three are places here,
 * because each leaves a test unridden as the named ones do; and a row knows its place by file, how and name,
 * with the line said and not kept, so that a file that grows above a place does not turn the list red.
 * Easy to undo: the words of `kinds`, the second and third search of skipsIn, and keyOf.
 */
export const SKIPS = {
  folder: 'tests',
  endings: ['.ts', '.tsx', '.mts', '.cts', '.mjs', '.cjs', '.js'],
  list: 'tests/tools/skips.list.ts',
  kinds: ['skip', 'skipIf', 'runIf', 'todo', 'fails'],
  runners: ['describe', 'it', 'test', 'suite'],
  /** What a row says where its owner or the row that lifts it is not known: allowed, and counted. */
  unknown: 'UNKNOWN',
};

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const NAME = '[A-Za-z_$][\\w$]*';
const KINDS = SKIPS.kinds.join('|');
const RUNNERS = SKIPS.runners.join('|');
/** The words after which a slash opens a regular expression and does not divide. */
const BEFORE_REGEX = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'instanceof', 'yield', 'await']);

/**
 * A file's text with all that is no code blanked (comments, strings, templates whole, regular expressions),
 * every character in its place and every line where it stood; and its strings by where each opens.
 * @param {string} text @returns {{ code: string, strings: Map<number, string> }}
 */
export function codeOf(text) {
  const n = text.length;
  const out = text.split('');
  const strings = new Map();
  const blank = (a, b) => { for (let k = a; k < b && k < n; k++) if (out[k] !== '\n') out[k] = ' '; };
  const endOfString = (i) => {
    const quote = text[i];
    let j = i + 1;
    while (j < n && text[j] !== quote && text[j] !== '\n') j += text[j] === '\\' ? 2 : 1;
    return Math.min(n, j + 1);
  };
  const endOfComment = (i) => {
    if (text[i + 1] === '/') { const e = text.indexOf('\n', i); return e === -1 ? n : e; }
    const e = text.indexOf('*/', i + 2);
    return e === -1 ? n : e + 2;
  };
  const endOfTemplate = (i) => {
    let j = i + 1;
    while (j < n) {
      if (text[j] === '\\') j += 2;
      else if (text[j] === '`') return j + 1;
      else if (text[j] === '$' && text[j + 1] === '{') j = endOfPart(j + 2);
      else j += 1;
    }
    return n;
  };
  // The code between `${` and its `}`: strings, templates and comments in it are passed over whole.
  const endOfPart = (i) => {
    let j = i;
    let depth = 1;
    while (j < n) {
      const c = text[j];
      if (c === '\'' || c === '"') j = endOfString(j);
      else if (c === '`') j = endOfTemplate(j);
      else if (c === '/' && (text[j + 1] === '/' || text[j + 1] === '*')) j = endOfComment(j);
      else if (c === '{') { depth += 1; j += 1; }
      else if (c === '}') { depth -= 1; j += 1; if (depth === 0) return j; }
      else j += 1;
    }
    return n;
  };
  let i = 0;
  let last = ''; // the last character of code that is no space
  while (i < n) {
    const c = text[i];
    if (c === '/' && (text[i + 1] === '/' || text[i + 1] === '*')) {
      const e = endOfComment(i);
      blank(i, e);
      i = e;
    } else if (c === '\'' || c === '"' || c === '`') {
      const e = c === '`' ? endOfTemplate(i) : endOfString(i);
      strings.set(i, text.slice(i + 1, Math.max(i + 1, e - 1)));
      blank(i, e);
      last = '"';
      i = e;
    } else if (c === '/') {
      const word = /([A-Za-z_$][\w$]*)\s*$/.exec(text.slice(Math.max(0, i - 24), i))?.[1] ?? '';
      const opens = last === '' || '(,=:[!&|?{};+-*%<>~^'.includes(last) || (/[\w$]/.test(last) && BEFORE_REGEX.has(word));
      let j = i + 1;
      let inClass = false;
      let closed = false;
      while (opens && j < n && text[j] !== '\n') {
        if (text[j] === '\\') { j += 2; continue; }
        if (text[j] === '[') inClass = true;
        else if (text[j] === ']') inClass = false;
        else if (text[j] === '/' && !inClass) { closed = true; break; }
        j += 1;
      }
      if (closed) {
        j += 1;
        while (j < n && /[a-z]/.test(text[j])) j += 1;
        blank(i, j);
        last = '"';
        i = j;
      } else {
        last = c;
        i += 1;
      }
    } else {
      if (!/\s/.test(c)) last = c;
      i += 1;
    }
  }
  return { code: out.join(''), strings };
}

/**
 * The places of one file. @param {string} text @param {string} file its name from the repo's root
 * @returns {{ file: string, line: number, kind: string, how: string, name: string }[]} in the file's order
 */
export function skipsIn(text, file) {
  const { code, strings } = codeOf(text);
  const n = code.length;
  const lines = text.split('\n');
  const starts = [0];
  for (let k = 0; k < n; k++) if (text[k] === '\n') starts.push(k + 1);
  const lineOf = (at) => { let lo = 0; let hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= at) lo = mid; else hi = mid - 1; } return lo + 1; };
  const space = (k) => { while (k < n && /\s/.test(code[k])) k += 1; return k; };
  /** From an opening bracket, the place after the one that closes it; n where none does. */
  const afterGroup = (k) => {
    let depth = 0;
    for (; k < n; k++) {
      if (code[k] === '(') depth += 1;
      else if (code[k] === ')') { depth -= 1; if (depth === 0) return k + 1; }
    }
    return n;
  };
  /** The string that is the first word of a call's brackets, where it is one. */
  const firstString = (open) => {
    for (let k = open + 1; k < n; k++) {
      if (strings.has(k)) return strings.get(k);
      if (!/\s/.test(code[k])) return null;
    }
    return null;
  };
  /** The title of the test or group that a call at `at` makes, read forward from the call's own name. */
  const titleAfter = (at, passFirst) => {
    let k = at;
    let pass = passFirst;
    for (let step = 0; step < 12; step++) {
      k = space(k);
      const c = code[k];
      if (c === '(') {
        const title = pass ? null : firstString(k);
        if (title !== null) return title;
        pass = false;
        k = afterGroup(k);
      } else if (c === '.') {
        k += 1;
        while (k < n && /[\w$]/.test(code[k])) k += 1;
      } else if (c === ')') {
        k += 1;
      } else if (c === ':' || c === '?') {
        // A skip that is chosen, `(asked ? it.skip : it)(...)`: on to the bracket that closes the choice.
        let depth = 0;
        let end = -1;
        for (let j = k; j < n && j < k + 400 && code[j] !== ';'; j++) {
          if (code[j] === '(') depth += 1;
          else if (code[j] === ')') { if (depth === 0) { end = j; break; } depth -= 1; }
        }
        if (end === -1) return null;
        k = end + 1;
      } else return null;
    }
    return null;
  };
  const out = [];
  const add = (at, kind, how, title) => {
    const line = lineOf(at);
    out.push({ at, file, line, kind, how, name: title ?? lines[line - 1].trim() });
  };
  // The runner's own names, by the five words.
  for (const m of code.matchAll(new RegExp(`(?<![\\w$.])(${RUNNERS})((?:\\.${NAME})*?)\\.(${KINDS})\\b`, 'g'))) {
    add(m.index, m[3], `${m[1]}${m[2]}.${m[3]}`, titleAfter(m.index + m[0].length, m[3] === 'skipIf' || m[3] === 'runIf'));
  }
  // Any other name, called by one of the five words: a test's own context, or a name given to the runner's.
  // The name may be reached through another (`now.ctx.skip()`, `held?.ctx.skip()`): the whole chain is the name.
  // A chain that begins with one of the runner's own names is the first search's, and is not counted twice.
  for (const m of code.matchAll(new RegExp(`(?<![\\w$.])(${NAME}(?:\\??\\.${NAME})*)\\??\\.(${KINDS})\\s*\\(`, 'g'))) {
    if (SKIPS.runners.includes(m[1].split(/\??\./)[0])) continue;
    add(m.index, m[2], m[0].slice(0, m[0].search(/\s*\($/)), titleAfter(m.index + m[0].length - 1, m[2] === 'skipIf' || m[2] === 'runIf'));
  }
  // A test or group whose settings name skip, todo or fails: `it('title', { skip: ... }, ...)`.
  for (const m of code.matchAll(new RegExp(`(?<![\\w$.])(${RUNNERS})((?:\\.${NAME})*)\\s*\\(\\s*[^,(){}]*,\\s*\\{[^{}]*?\\b(skip|todo|fails)\\s*:`, 'g'))) {
    add(m.index, m[3], `${m[1]}${m[2]} { ${m[3]} }`, firstString(m.index + m[0].indexOf('(')));
  }
  return out.sort((a, b) => a.at - b.at).map(({ at: _at, ...rest }) => rest);
}

/**
 * The places of a tree: every file of code under tests/, in the order of their names.
 * @param {string} root the repo's folder
 * @returns {{ files: number, found: ReturnType<typeof skipsIn> }} `files` is the count of files read
 */
export function skipsOf(root) {
  const names = [];
  const walk = (dir, name) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(dir, e.name), `${name}/${e.name}`);
      else if (SKIPS.endings.some((end) => e.name.endsWith(end))) names.push(`${name}/${e.name}`);
    }
  };
  const top = join(root, SKIPS.folder);
  if (existsSync(top) && statSync(top).isDirectory()) walk(top, SKIPS.folder);
  names.sort();
  const hint = new RegExp(`\\b(${KINDS})\\b`);
  const found = [];
  for (const name of names) {
    const text = readFileSync(join(root, name), 'utf8');
    if (hint.test(text)) found.push(...skipsIn(text, name));
  }
  return { files: names.length, found };
}

const keyOf = (r) => `${r.file}\n${r.how}\n${r.name}`;

/**
 * The places against the kept list. A place and a row are the same by file, how and name; where the same
 * stands twice in the code it needs two rows.
 * @template {{ file: string, how: string, name: string }} F
 * @template {{ file: string, how: string, name: string, owner: string, lifts: string }} R
 * @param {F[]} found @param {R[]} list
 * @returns {{ fresh: F[], gone: R[], faults: string[] }} the places with no row, the rows with no place, the rows at fault
 */
export function compareOf(found, list) {
  const rows = new Map();
  const faults = [];
  for (const r of list) {
    const says = `the row of ${r?.file} ${r?.how} "${r?.name}"`;
    if (![r?.file, r?.how, r?.name].every((v) => typeof v === 'string' && v !== '')) { faults.push(`a row names no file, no way or no name: ${JSON.stringify(r)}`); continue; }
    if (typeof r.owner !== 'string' || r.owner.trim() === '') faults.push(`${says} names no owner`);
    if (typeof r.lifts !== 'string' || r.lifts.trim() === '') faults.push(`${says} names no row that lifts it`);
    const key = keyOf(r);
    if (!rows.has(key)) rows.set(key, []);
    rows.get(key).push(r);
  }
  const fresh = [];
  for (const f of found) {
    const left = rows.get(keyOf(f));
    if (left && left.length > 0) left.shift();
    else fresh.push(f);
  }
  const gone = list.filter((r) => rows.get(keyOf(r))?.includes(r));
  return { fresh, gone, faults };
}

/**
 * The counts for a landing's message. @param {{ file: string, kind: string, how: string, name: string }[]} found
 * @param {{ file: string, how: string, name: string, owner: string, lifts: string }[]} list
 * @param {number} files the count of files read
 */
export function countsOf(found, list, files) {
  const kinds = Object.fromEntries(SKIPS.kinds.map((k) => [k, found.filter((f) => f.kind === k).length]));
  const owners = {};
  for (const r of list) owners[r.owner] = (owners[r.owner] ?? 0) + 1;
  const liftsUnknown = list.filter((r) => r.lifts === SKIPS.unknown).length;
  const inFiles = new Set(found.map((f) => f.file)).size;
  const byOwner = Object.entries(owners).sort((a, b) => (a[0] === SKIPS.unknown ? 1 : b[0] === SKIPS.unknown ? -1 : b[1] - a[1] || a[0].localeCompare(b[0])));
  const words = [
    `${SKIPS.folder}/ holds ${plural(found.length, 'place')} where a test is not ridden or is expected to fail, in ${plural(inFiles, 'file')} of ${files} read: ${SKIPS.kinds.map((k) => `${kinds[k]} ${k}`).join(', ')}`,
    `the kept list ${SKIPS.list} holds ${plural(list.length, 'row')}; by owner: ${byOwner.map(([o, c]) => `${o} ${c}`).join(', ') || 'none'}; the row that lifts it is ${SKIPS.unknown} for ${liftsUnknown}`,
  ];
  return { kinds, owners, liftsUnknown, words };
}

/**
 * What a check says: the counts, each difference by name, and PASS or RED as its last line.
 * @param {Parameters<typeof countsOf>[0] & { line: number }[]} found @param {Parameters<typeof countsOf>[1]} list @param {number} files
 * @returns {{ ok: boolean, lines: string[] }}
 */
export function verdictOf(found, list, files) {
  const c = compareOf(found, list);
  const lines = [...countsOf(found, list, files).words];
  for (const f of c.fresh) lines.push(`NEW WITHOUT A ROW: ${f.file} l.${f.line} ${f.how} "${f.name}"`);
  for (const r of c.gone) lines.push(`LISTED AND GONE: ${r.file} ${r.how} "${r.name}" (owner ${r.owner}; lifted by ${r.lifts})`);
  for (const f of c.faults) lines.push(`A ROW AT FAULT: ${f}`);
  const ok = c.fresh.length + c.gone.length + c.faults.length === 0;
  lines.push(ok
    ? 'PASS: the kept list holds every one, and every row of it stands in the code'
    : `RED: ${c.fresh.length} new without a row, ${c.gone.length} listed and gone, ${plural(c.faults.length, 'row')} at fault (${SKIPS.list})`);
  return { ok, lines };
}

/**
 * The kept list as its file holds it. The file is written so that it is the runner's TypeScript and plain
 * JavaScript at once (one `export const KEPT = [...]`, no import, no type), and is read here as the second.
 * @param {string} root @returns {Promise<{ rows: any[], fault: string | null }>}
 */
export async function listOf(root) {
  const path = join(root, SKIPS.list);
  if (!existsSync(path)) return { rows: [], fault: `${SKIPS.list} does not stand` };
  try {
    const held = await import(`data:text/javascript;base64,${Buffer.from(readFileSync(path, 'utf8')).toString('base64')}`);
    if (!Array.isArray(held.KEPT)) return { rows: [], fault: `${SKIPS.list} exports no list named KEPT` };
    return { rows: held.KEPT, fault: null };
  } catch (e) {
    return { rows: [], fault: `${SKIPS.list} could not be read as plain JavaScript (${e instanceof Error ? e.message.split('\n')[0] : String(e)}): it holds one export const KEPT = [...], no import and no type` };
  }
}

const quoted = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, '\\\'')}'`;

/** @param {string[]} argv the words after the script's name @returns {Promise<number>} the exit code */
export async function main(argv) {
  const say = (words) => process.stdout.write(`skips: ${words}\n`);
  const root = resolve(import.meta.dirname, '..');
  const asked = argv[0] ?? '';
  if (argv.length > 1 || !['', '--check', '--rows'].includes(asked)) {
    say('the script takes one word at most: --check (the counts and the kept list) or --rows (rows for the kept list)');
    return 1;
  }
  const tree = skipsOf(root);
  if (asked === '--rows') {
    for (const f of tree.found) process.stdout.write(`  { file: ${quoted(f.file)}, how: ${quoted(f.how)}, name: ${quoted(f.name)}, owner: ${quoted(SKIPS.unknown)}, lifts: ${quoted(SKIPS.unknown)} },\n`);
    return 0;
  }
  if (asked === '') {
    for (const f of tree.found) say(`${f.file} l.${f.line} ${f.how} "${f.name}"`);
    say(`${plural(tree.found.length, 'place')} in ${tree.files} files read under ${SKIPS.folder}/`);
    return 0;
  }
  const list = await listOf(root);
  if (list.fault) {
    say(`RED: ${list.fault}`);
    return 1;
  }
  const v = verdictOf(tree.found, list.rows, tree.files);
  for (const l of v.lines) say(l);
  return v.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = await main(process.argv.slice(2));
