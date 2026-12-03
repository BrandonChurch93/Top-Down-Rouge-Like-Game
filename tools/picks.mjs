// npm run picks: one file of every pick of the build, work/PICKS.md.
//   npm run picks              writes work/PICKS.md
//   npm run picks -- --check   exits 1 when work/PICKS.md is not what a fresh writing gives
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
  const lines = text.split('\n');
  const starts = lines.map(commentStart);
  const marks = findMarks(lines, starts);
  const out = [];
  for (let k = 0; k < marks.length; k += 1) {
    const { line: i, col } = marks[k];
    const next = marks[k + 1];
    const upTo = (j) => clean(lines[j].slice(j === i ? col : starts[j], next.col).replace(/\(\s*$/, ''));
    const parts = [];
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
          if (before !== '') parts.push(before);
          break;
        }
        const words = clean(c[1]);
        if (words === '' || words.startsWith('@')) break;
        parts.push(words);
        closed = /\*\/\s*$/.test(lines[j]);
      }
    }
    const words = parts.join(' ').replace(/\s+/g, ' ').trim();
    if (words.endsWith(':')) continue; // a heading over the marks that follow
    out.push({ line: i + 1, words });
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

// ---------------------------------------------------------------------------------------------

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KINDS = /\.(ts|tsx|mts|mjs|js)$/;
const SKIP = new Set(['node_modules', 'out', 'dist', 'layouts']);
export const PICKS_FILE = 'work/PICKS.md';

function walk(dir, found) {
  for (const name of readdirSync(dir).sort()) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, found);
    else if (KINDS.test(name)) found.push(full);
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

function main() {
  const check = process.argv.includes('--check');
  const fresh = render(gather());
  const file = join(ROOT, PICKS_FILE);
  const count = /^(\d+ picks in \d+ files)\.$/m.exec(fresh)?.[1] ?? '';
  if (check) {
    const held = existsSync(file) ? readFileSync(file, 'utf8') : '';
    if (held !== fresh) {
      console.log(`picks: ${PICKS_FILE} is not what a fresh writing gives (${count}). Run npm run picks.`);
      process.exit(1);
    }
    console.log(`picks: ${PICKS_FILE} equals a fresh writing, ${count}`);
    return;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, fresh);
  console.log(`picks: ${PICKS_FILE} written, ${count}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
