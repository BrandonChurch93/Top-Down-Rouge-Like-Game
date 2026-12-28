// npm run picks: one file of every pick of the build, work/PICKS.md.
//   npm run picks              writes work/PICKS.md
//   npm run picks -- --check   exits 1 when work/PICKS.md is not what a fresh writing gives, and says what
//                              the file holds, what the tree gives and which files differ; writes nothing
//   npm run picks -- --land    the lead's, on the tree to land: writes work/PICKS.md, reads it back from the
//                              disk, checks it against the tree read a second time, and ends on one line,
//                              "picks: landing: N picks, M files, check exit X"; exits X; commits nothing.
//                              Before that line it writes work/PICKS-LEFT.md, every comment line that holds
//                              the word and is not gathered (the word inside a sentence, a pointer, a
//                              heading; every such comment of a python file), and names each line that
//                              entered since the list was last written; such a line turns no exit
//                              (row O4061, the lead's fr2bq (5) and tl41 of Dec 14, 2026)
//   any other argument         exits 2 and writes nothing (a slip of the hand is no order to write)
// The file is the lead's: made again on main after each landing, never by an agent (kit/PROGRESS.md). So the
// check is red on a branch that adds, moves or words a pick anew, and there it names the branch's own picks.
// A pick is a reading made where the plan or the kit gives no line, or gives two that do not agree.
// Each is marked in the code by the word PICK where it opens a sentence of a comment, beside the plan's
// line it rests on: at the comment's start, after a full stop, a semicolon or a colon, or after an
// opening bracket whose words hold a colon ("(PICK, the line: the reading"). PICKS or PICKs marks a
// comment that lists several. A line that only names the word is no mark: the word inside a sentence
// ("the module's PICK of l.280"), a pointer in brackets ("(PICK 2)", "(PICK, see below)"), a heading
// over the marks that follow (its words end in a colon), a name of the code (PICKUP), a test's name.
// This tool gathers the marked comments, with file and line, from src/, bots/, pipeline/, tests/ and
// tools/ (all but this file and its test, whose comments only explain the mark), so that the manager
// reads them in one place. It writes no date: the same tree gives the same file.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------------------------
// Pure parts (tests/tools/picks.test.ts).

/**
 * The word where it opens a sentence of a comment: at the comment's start, after a comment's opening
 * mark, after the end of a sentence, or after an opening bracket. Never a part of a longer word.
 */
const MARK = /(^\s*|\/\/\s*|\/\*\*?\s*|[.;:!?]\s+|\()(PICK[Ss]?)(?![A-Za-z_])/g;
/** The word anywhere in a comment, on its own: never a part of a longer word. */
const WORD = /(?<![A-Za-z_])PICK[Ss]?(?![A-Za-z_])/;
/** A line that is nothing but comment: "// ..." or the " * ..." of a block. */
const COMMENT_LINE = /^\s*(?:\/\/|\*(?!\/))\s?(.*)$/;

/** The words of a comment line without the block's closing mark and without spaces at its ends. */
function clean(s) {
  return s.replace(/\*\/\s*$/, '').trim();
}

/** The column at which a line's comment begins (after "//", a block's opening, or a block's "*"); -1 where it holds none. */
function commentStart(line) {
  const star = /^\s*\*(?!\/)/.exec(line);
  if (star) return star[0].length;
  const a = line.indexOf('//');
  const b = line.indexOf('/*');
  if (a < 0 && b < 0) return -1;
  if (b >= 0 && (a < 0 || b < a)) return b + (line.startsWith('/**', b) ? 3 : 2);
  return a + 2;
}

/** Every mark of a text in its order: the line (from 0) and the column of the word. */
function findMarks(lines, starts) {
  const marks = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (starts[i] < 0) continue;
    const c = lines[i].slice(starts[i]);
    MARK.lastIndex = 0;
    for (let m = MARK.exec(c); m !== null; m = MARK.exec(c)) {
      const after = c.slice(m.index + m[0].length);
      if (m[1] === '(') {
        // In brackets: a pick holds its reading after a colon; "(PICK 2)" and "(PICK, see below)" only point at one.
        const close = after.indexOf(')');
        if (!(close < 0 ? after : after.slice(0, close)).includes(':')) continue;
      }
      marks.push({ line: i, col: starts[i] + m.index + m[1].length });
    }
  }
  return marks;
}

/**
 * Every pick of one file's text: the line the mark stands on (counted from 1) and the comment's words
 * from the mark to the comment's end, to an empty comment line, or to the next mark, as one line.
 * Where the next mark stands in the middle of a line, the words before it on that line are taken only
 * if this pick's sentence is still running (else they open the next).
 * @param {string} text
 * @returns {{ line: number, words: string }[]}
 */
export function findPicks(text) {
  return picksOf(text.split('\n')).map(({ line, words }) => ({ line, words }));
}

/**
 * The picks of a text's lines, each with the lines (from 0) its words were taken from.
 * @param {string[]} lines
 * @returns {{ line: number, words: string, taken: number[] }[]}
 */
function picksOf(lines) {
  const starts = lines.map(commentStart);
  const marks = findMarks(lines, starts);
  const out = [];
  for (let k = 0; k < marks.length; k += 1) {
    const { line: i, col } = marks[k];
    const next = marks[k + 1];
    const upTo = (j) => clean(lines[j].slice(j === i ? col : starts[j], next.col).replace(/\(\s*$/, ''));
    const parts = [];
    const taken = [i];
    if (next && next.line === i) parts.push(upTo(i));
    else {
      parts.push(clean(lines[i].slice(col)));
      let closed = /\*\/\s*$/.test(lines[i]);
      for (let j = i + 1; !closed && j < lines.length; j += 1) {
        const c = COMMENT_LINE.exec(lines[j]);
        if (!c) break;
        if (next && next.line === j) {
          // The words before the next mark on its line are this pick's only where its sentence still runs.
          const before = /[.!?]["'`)\]]*$/.test(parts[parts.length - 1]) ? '' : upTo(j);
          if (before !== '') { parts.push(before); taken.push(j); }
          break;
        }
        const words = clean(c[1]);
        if (words === '' || words.startsWith('@')) break;
        parts.push(words);
        taken.push(j);
        closed = /\*\/\s*$/.test(lines[j]);
      }
    }
    const words = parts.join(' ').replace(/\s+/g, ' ').trim();
    if (words.endsWith(':')) continue; // a heading over the marks that follow
    out.push({ line: i + 1, words, taken });
  }
  return out;
}

/**
 * Every comment line of one file's text that holds the word and is not gathered: for a file of the kinds
 * gathered, a line none of whose words went into a pick this tool keeps (the word inside a sentence, a
 * pointer in brackets, a heading); for a python file, whose comments the tool does not gather, every line
 * whose comment holds the word. The line is counted from 1; the words are the comment's of that line.
 * RULED (row O4061; the lead's tl41 (3) of Dec 14, 2026: a python comment line that holds the word is named,
 * not gathered; floor reader 5's line of 7:43:47 PM that day under tl41 (4)): a python comment begins at the
 * line's first #, a # inside a string before it is not told apart, and a second naming of the word inside
 * a pick this tool keeps is not named, for the pick shows it already.
 * @param {string} text
 * @param {string} [path] the file's path: its ending tells a python file
 * @returns {{ line: number, words: string }[]}
 */
export function findLeft(text, path = '') {
  const lines = text.split('\n');
  const python = PYTHON.test(path);
  const starts = python ? lines.map((l) => (l.indexOf('#') < 0 ? -1 : l.indexOf('#') + 1)) : lines.map(commentStart);
  const taken = new Set(python ? [] : picksOf(lines).flatMap((p) => p.taken));
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (starts[i] < 0 || taken.has(i)) continue;
    const words = clean(lines[i].slice(starts[i]));
    if (WORD.test(words)) out.push({ line: i + 1, words });
  }
  return out;
}

/**
 * The heading a file's picks stand under: the module's folder for the rules and their tests, else the
 * first two folders, else the first.
 * @param {string} path a path from the repo's root, with forward slashes
 */
export function groupOf(path) {
  const p = path.split('/');
  if ((p[0] === 'src' || p[0] === 'tests') && p[1] === 'sim' && p.length > 3) return p.slice(0, 3).join('/');
  if (p.length > 2) return p.slice(0, 2).join('/');
  return p[0];
}

/** The folders read, and the files of them left out. */
export const FOLDERS = ['src', 'bots', 'pipeline', 'tests', 'tools'];
/**
 * The folders read for the lines not gathered: those of the gathering and the art sources.
 * RULED (row O4061; the lead's tl41 (3) of Dec 14, 2026, on the reading that named this folder): assets-src
 * is read beside the five, for its python files hold the word too (the keeper's m1111 of Dec 14, 2026).
 */
export const LEFT_FOLDERS = [...FOLDERS, 'assets-src'];
/** A python file by its name. */
const PYTHON = /\.py$/;
/**
 * This tool and its own test: their comments and strings explain the mark or are made up for the test,
 * and are no picks of the build.
 */
export const SAMPLES = new Set(['tools/picks.mjs', 'tests/tools/picks.test.ts']);

/** The folders as the file's first lines name them: `a/`, `b/` and `c/`. */
export function foldersInWords(folders = FOLDERS) {
  const names = folders.map((f) => `\`${f}/\``);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names.join('');
}

/**
 * The file's text from the picks of every file.
 * @param {{ path: string, picks: { line: number, words: string }[] }[]} files
 */
export function render(files) {
  const withPicks = files.filter((f) => f.picks.length > 0).sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const total = withPicks.reduce((n, f) => n + f.picks.length, 0);
  const groups = new Map();
  for (const f of withPicks) {
    const g = groupOf(f.path);
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(f);
  }
  const out = [];
  out.push('# Every pick of the build');
  out.push('');
  out.push(
    `Made by \`npm run picks\` from the comments of ${foldersInWords()} in which the word \`PICK\` opens a sentence (a line that only names the word is left out). ` +
      'A pick is a reading made where the plan or the kit gives no line, or gives two that do not agree; it stands in the code beside the line it rests on. ' +
      'Each line below is the comment as written, with its file and line. Do not edit this file by hand: mend the comment and run the command.',
  );
  out.push('');
  out.push(`${total} picks in ${withPicks.length} files.`);
  for (const [g, list] of [...groups.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const n = list.reduce((k, f) => k + f.picks.length, 0);
    out.push('');
    out.push(`## ${g} (${n})`);
    out.push('');
    for (const f of list) for (const p of f.picks) out.push(`- \`${f.path}\` l.${p.line}: ${p.words}`);
  }
  out.push('');
  return out.join('\n');
}

export const PICKS_FILE = 'work/PICKS.md';

/** A row of the file, as `render` writes it. */
const ROW = /^- `([^`]+)` l\.(\d+): (.*)$/;

/**
 * The rows of a picks file read back: file, line and words, in the file's order.
 * @param {string} text @returns {{ path: string, line: number, words: string }[]}
 */
export function rowsOf(text) {
  const rows = [];
  for (const l of String(text ?? '').split('\n')) {
    const m = ROW.exec(l);
    if (m) rows.push({ path: m[1], line: Number(m[2]), words: m[3] });
  }
  return rows;
}

/**
 * A held file beside a fresh writing, row by row. A row is the same pick where its file and its words are
 * the same: on the same line it is equal, on another line it has only moved (code was written above it).
 * The same words twice in one file are two rows.
 * @param {string} held @param {string} fresh
 */
export function compare(held, fresh) {
  const h = rowsOf(held);
  const f = rowsOf(fresh);
  const count = (rows) => ({ picks: rows.length, files: new Set(rows.map((r) => r.path)).size });
  const key = (r) => `${r.path}\n${r.words}`;
  const left = new Map();
  for (const r of h) { if (!left.has(key(r))) left.set(key(r), []); left.get(key(r)).push(r); }
  let same = 0;
  const open = [];
  // First the rows that stand where they stood; then, of what is left, a held row of the same words is the one that moved.
  for (const r of f) {
    const list = left.get(key(r)) ?? [];
    const i = list.findIndex((x) => x.line === r.line);
    if (i >= 0) { list.splice(i, 1); same += 1; } else open.push(r);
  }
  let moved = 0;
  const added = [];
  for (const r of open) {
    const list = left.get(key(r)) ?? [];
    if (list.length) { list.shift(); moved += 1; } else added.push(r);
  }
  const byPlace = (a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : a.line - b.line);
  const gone = [...left.values()].flat().sort(byPlace);
  return { equal: held === fresh, held: count(h), fresh: count(f), same, moved, added: added.sort(byPlace), gone };
}

/**
 * The list of the comment lines that hold the word and are not gathered, written at every landing beside
 * the picks. RULED (row O4061; the lead's tl41 (1) of Dec 14, 2026: such a line "shows at the landing where
 * it enters"; floor reader 5's line of 7:43:47 PM that day under tl41 (4)): a list of its own is kept, so
 * that a landing can tell the line that entered from those that stood; it is written by the landing alone
 * and read by no check, and work/PICKS.md and its check are not touched by it (tl41 (2)).
 */
export const LEFT_FILE = 'work/PICKS-LEFT.md';

/**
 * The list's text from the lines of every file, in the row form of the picks file. It writes no date.
 * @param {{ path: string, lines: { line: number, words: string }[] }[]} files
 */
export function renderLeft(files) {
  const sorted = [...files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const out = ['# The comment lines that hold the word and are not gathered', ''];
  out.push(`Made at every landing by \`npm run picks -- --land\` from ${foldersInWords(LEFT_FOLDERS)}: a comment line that holds the word \`PICK\` and went into no pick of ${PICKS_FILE} (the word inside a sentence, a pointer in brackets, a heading), and every such comment line of a python file. A line named here is no fault and turns no check.`);
  out.push('', `lines ${sorted.reduce((n, f) => n + f.lines.length, 0)}, files ${sorted.length}.`, '');
  for (const f of sorted) for (const l of f.lines) out.push(`- \`${f.path}\` l.${l.line}: ${l.words}`);
  return `${out.join('\n')}\n`;
}

/**
 * What a landing says of the list: each line that entered since the list held was written (a line that
 * only moved is none), then the count. Where no list was held, the count alone, and that all of it is new,
 * no line named (RULED, row O4061: floor reader 5's line of 7:43:47 PM, Dec 14, 2026, under tl41 (4)).
 * @param {string | null} held @param {string} fresh @returns {string[]}
 */
export function leftWords(held, fresh) {
  const c = compare(held ?? '', fresh);
  const count = `picks: not gathered: lines ${c.fresh.picks}, files ${c.fresh.files}`;
  if (held === null) return [`${count}; no ${LEFT_FILE} was held: every line of it is new here`];
  return [...c.added.map((r) => `picks: not gathered, new at this landing: \`${r.path}\` l.${r.line}: ${r.words}`), `${count}; new ${c.added.length}, gone ${c.gone.length}`];
}

/** How many files a red line names before it counts the rest: the red stays a few lines long. */
export const FILES_NAMED = 12;

/** Rows by file, as words: `a.ts 2 (l.5, l.9), b.ts 1 (l.4) and 3 more files`. */
function byFile(rows) {
  const files = new Map();
  for (const r of rows) { if (!files.has(r.path)) files.set(r.path, []); files.get(r.path).push(r.line); }
  const all = [...files.entries()];
  const named = all.slice(0, FILES_NAMED).map(([path, lines]) => `${path} ${lines.length} (${lines.map((n) => `l.${n}`).join(', ')})`).join(', ');
  const rest = all.length - FILES_NAMED;
  return rest > 0 ? `${named} and ${rest} more ${rest === 1 ? 'file' : 'files'}` : named;
}

/**
 * What the check says: one line where the file equals a fresh writing; else what the file holds, what the
 * tree gives, the files whose picks are not in the file or no more in the code, and whose the file is.
 * The red is no order to write: the file is the lead's (kit/PROGRESS.md: "`work/PICKS.md` is the lead's and
 * is made again after each landing, never by an agent").
 * @param {string | null} held the file's text, null where there is none @param {string} fresh
 * @returns {string[]}
 */
export function checkWords(held, fresh, file = PICKS_FILE) {
  const d = compare(held ?? '', fresh);
  const n = (c) => `${c.picks} picks in ${c.files} files`;
  if (held === null) return [`picks: there is no ${file}; a fresh writing gives ${n(d.fresh)}`];
  if (d.equal) return [`picks: ${file} equals a fresh writing, ${n(d.fresh)}`];
  const out = [
    `picks: ${file} is not what a fresh writing gives: it holds ${n(d.held)}, this tree ${n(d.fresh)}; ` +
      `${d.same} ${d.same === 1 ? 'row' : 'rows'} equal, ${d.moved} with the same words on another line, ` +
      `${d.added.length} in the code and not in the file (new, or worded anew), ${d.gone.length} in the file and no more in the code`,
  ];
  if (d.added.length) out.push(`picks: in the code and not in the file, by file: ${byFile(d.added)}`);
  if (d.gone.length) out.push(`picks: in the file and no more in the code, by file: ${byFile(d.gone)}`);
  if (d.moved + d.added.length + d.gone.length === 0) out.push('picks: every row is equal: the lines beside the rows differ (the first lines, a heading or a count)');
  out.push(
    `picks: ${file} is the lead's and is made again on main after each landing (npm run picks -- --land), never by an agent (kit/PROGRESS.md). ` +
      'On a branch this red names the branch\'s own picks and is not the branch\'s fault; on main it says the file was not made again since a landing',
  );
  return out;
}

/**
 * The way of running the arguments ask for: none writes, `--check` alone compares, `--land` alone writes
 * and then compares. Any other argument, and two ways asked at once, is a fault and writes nothing: before
 * Dec 6, 2026 every argument but `--check` wrote the file.
 * @param {string[]} argv the arguments after the script's name
 * @returns {{ mode: 'write' | 'check' | 'land', fault?: undefined } | { mode?: undefined, fault: string }}
 */
export function modeOf(argv) {
  const ways = `A bare run writes ${PICKS_FILE}; --check compares it with a fresh writing and writes nothing; --land writes it, checks what it wrote and says the three figures of a landing`;
  const other = argv.filter((a) => a !== '--check' && a !== '--land');
  if (other.length) return { fault: `picks: ${other.length === 1 ? 'an argument' : 'arguments'} this tool does not know: ${other.join(' ')}; nothing was written. ${ways}` };
  if (argv.length > 1 && new Set(argv).size > 1) return { fault: `picks: two ways of running asked at once: ${argv.join(' ')}; nothing was written. ${ways}` };
  if (argv.length > 1) return { fault: `picks: the same argument twice: ${argv.join(' ')}; nothing was written. ${ways}` };
  return { mode: argv.length === 0 ? 'write' : argv[0] === '--land' ? 'land' : 'check' };
}

/**
 * The three figures of a landing read back out of its last line: the picks and the files of the file on
 * the disk and the exit of the check. Null for any other line.
 * @param {string} line @returns {{ picks: number, files: number, exit: number } | null}
 */
export function landingOf(line) {
  const m = /^picks: landing: (\d+) picks, (\d+) files, check exit (\d+);/.exec(String(line ?? ''));
  return m ? { picks: Number(m[1]), files: Number(m[2]), exit: Number(m[3]) } : null;
}

// ---------------------------------------------------------------------------------------------

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KINDS = /\.(ts|tsx|mts|mjs|js)$/;
/** The kinds read for the lines not gathered: those of the gathering and python. */
const LEFT_KINDS = /\.(ts|tsx|mts|mjs|js|py)$/;
const SKIP = new Set(['node_modules', 'out', 'dist', 'layouts']);

function walk(dir, found, kinds = KINDS) {
  for (const name of readdirSync(dir).sort()) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, found, kinds);
    else if (kinds.test(name)) found.push(full);
  }
}

/**
 * The picks of every file of the folders read, under a root (the repo's, or a folder a test made).
 * @param {string} [root]
 * @returns {{ path: string, picks: { line: number, words: string }[] }[]}
 */
export function gather(root = ROOT) {
  const files = [];
  for (const folder of FOLDERS) {
    const dir = join(root, folder);
    if (!existsSync(dir)) continue;
    const found = [];
    walk(dir, found);
    for (const full of found) {
      const path = full.slice(root.length + 1).split('\\').join('/');
      if (SAMPLES.has(path)) continue;
      files.push({ path, picks: findPicks(readFileSync(full, 'utf8')) });
    }
  }
  return files;
}

/**
 * The comment lines that hold the word and are not gathered, of every file of the folders read for them
 * that holds one, under a root (the repo's, or a folder a test made).
 * @param {string} [root]
 * @returns {{ path: string, lines: { line: number, words: string }[] }[]}
 */
export function gatherLeft(root = ROOT) {
  const files = [];
  for (const folder of LEFT_FOLDERS) {
    const dir = join(root, folder);
    if (!existsSync(dir)) continue;
    const found = [];
    walk(dir, found, LEFT_KINDS);
    for (const full of found) {
      const path = full.slice(root.length + 1).split('\\').join('/');
      if (SAMPLES.has(path)) continue;
      const lines = findLeft(readFileSync(full, 'utf8'), path);
      if (lines.length) files.push({ path, lines });
    }
  }
  return files;
}

/** The file's text as the disk holds it; null where there is no file, or none that can be read. */
function heldAt(file) {
  try {
    return statSync(file).isFile() ? readFileSync(file, 'utf8') : null;
  } catch {
    return null;
  }
}

/**
 * The landing (the lead's ruling of Dec 6, 2026, 1:03 AM MT: on the tree to land, a bare run, the commit of
 * the file, then the check at exit 0; the file went unwritten from Dec 3 because a step was forgotten).
 * The two steps of the tool in one: the file is written, read back from the disk, and checked against the
 * tree read a SECOND time, so the check is the one `--check` would make and not the writing asked about
 * itself. The last line holds the three figures, and they are the file's on the disk: a writing that did
 * not reach the disk whole is red here. It runs no git: the commit is the lead's.
 * @returns {number} the exit of the check
 */
function land({ root, file, say, write }) {
  const before = heldAt(file);
  const fresh = render(gather(root));
  try {
    mkdirSync(dirname(file), { recursive: true });
    write(file, fresh);
    say(`picks: ${PICKS_FILE} written, ${/^(\d+ picks in \d+ files)\.$/m.exec(fresh)?.[1] ?? ''}`);
  } catch (e) {
    say(`picks: ${PICKS_FILE} could not be written: ${e instanceof Error ? e.message : String(e)}`);
  }
  const held = heldAt(file);
  const again = render(gather(root));
  for (const line of checkWords(held, again)) say(line);
  const exit = held === again ? 0 : 1;
  // The lines not gathered: the list is written and the lines that entered are named; they turn no exit.
  const leftFile = join(root, LEFT_FILE);
  const leftBefore = heldAt(leftFile);
  const leftFresh = renderLeft(gatherLeft(root));
  try {
    write(leftFile, leftFresh);
    for (const line of leftWords(leftBefore, leftFresh)) say(line);
  } catch (e) {
    say(`picks: ${LEFT_FILE} could not be written: ${e instanceof Error ? e.message : String(e)}`);
  }
  const on = compare(held ?? '', again).held;
  const end = exit !== 0
    ? `${PICKS_FILE} is not what this tree gives: do not commit it; run the command again alone`
    : before === held
      ? `${PICKS_FILE} was equal already: nothing to commit`
      : `${PICKS_FILE} was made anew and is not committed: the commit is the lead's`;
  say(`picks: landing: ${on.picks} picks, ${on.files} files, check exit ${exit}; ${end}`);
  return exit;
}

/**
 * One run of the tool under a root (the repo's, or a folder a test made).
 * @param {{ argv: string[], root?: string, say?: (line: string) => void, write?: (file: string, text: string) => void }} o
 *   `write` puts the text on the disk (a test hands one that cuts it short)
 * @returns {number} the exit code: 0; 1 where the check is red; 2 for an argument the tool does not know
 */
export function run({ argv, root = ROOT, say = console.log, write = writeFileSync }) {
  const asked = modeOf(argv);
  if (asked.fault) { say(asked.fault); return 2; }
  const file = join(root, PICKS_FILE);
  if (asked.mode === 'land') return land({ root, file, say, write });
  const fresh = render(gather(root));
  if (asked.mode === 'check') {
    const held = existsSync(file) ? readFileSync(file, 'utf8') : null;
    for (const line of checkWords(held, fresh)) say(line);
    return held === fresh ? 0 : 1;
  }
  mkdirSync(dirname(file), { recursive: true });
  write(file, fresh);
  say(`picks: ${PICKS_FILE} written, ${/^(\d+ picks in \d+ files)\.$/m.exec(fresh)?.[1] ?? ''}`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(run({ argv: process.argv.slice(2) }));
