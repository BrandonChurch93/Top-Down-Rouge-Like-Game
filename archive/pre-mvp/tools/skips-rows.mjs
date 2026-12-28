#!/usr/bin/env node
// The kept list of skips held to the list of rows (the keeper's pick 1375 of Dec 12, 2026, 11:46 AM MT: "a
// test of tests/tools that holds that every row named in `lifts` is open in work/OWED.md of the tree it rides
// on"). An entry of tests/tools/skips.list.ts says in `lifts` what takes its mark off; where that is a row of
// the mappers' list it names the row by its id (O and a number). A row that is closed lifts nothing: the mark
// stays on with nobody owing it.
//
//   node tools/skips-rows.mjs                 reads work/OWED.md of this tree; exit code 1 on a red
//   node tools/skips-rows.mjs --owed <file>   reads another state of the list of rows (a newer rev, by its path)
//
// WHAT IS READ of the list of rows: its section 3 alone, as text. A line of a table that begins with an id is
// a row; it is OPEN above the heading "3.1 Closed" and CLOSED from there to the next section. The file's own
// count ("N open rows (M ids in all") is read beside it and must be what was found: a list this tool reads
// wrong is a red, not a pass.
// WHAT IS A FAULT: an entry whose `lifts` names a row the file holds CLOSED; and one that names a row the file
// does not hold though it holds a later one (no such row: a slip of the hand).
// WHAT IS NOT JUDGED, and said: a row whose number is above the file's last. The list of rows in a tree is the
// state of its last landing and may be older than an entry beside it.
// It judges no row and no mark: whether a closed row opens again is the keeper's, whether a mark comes off is
// its owner's. It writes no file.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { listOf, SKIPS } from './skips.mjs';

/** The list of rows, from the repo's top, and how its text is read. No number here is the game's. */
export const ROWS = {
  file: 'work/OWED.md',
  /** A row's id as an entry writes it and as a table's line begins with it. */
  id: /\bO\d+\b/g,
  rowLine: /^\| (O\d+)\b/,
  /** The heading the rows begin at, the one the closed rows begin at, and any heading of that depth. */
  rows: /^## 3\. /,
  closed: /^### 3\.1 Closed\b/,
  section: /^## /,
  /** The file's own count of its rows. */
  count: /^(\d+) open rows \((\d+) ids in all\b/,
  rev: /\bOWED rev (\d+)\b/,
};

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const numberOf = (id) => Number(id.slice(1));

/**
 * The rows of a list of rows.
 * @param {string} text the file's text
 * @returns {{ open: Set<string>, closed: Set<string>, last: number, rev: string | null, fault: string | null }}
 *   `last`: the highest number among the ids; `fault`: why the text is not read as a list of rows, else null.
 */
export function rowsOf(text) {
  const lines = text.split('\n');
  const open = new Set();
  const closed = new Set();
  const none = (fault) => ({ open, closed, last: 0, rev: null, fault });
  const from = lines.findIndex((l) => ROWS.rows.test(l));
  const mid = lines.findIndex((l, i) => i > from && ROWS.closed.test(l));
  if (from < 0 || mid < 0) return none('it holds no section 3 with a heading "3.1 Closed"');
  const next = lines.findIndex((l, i) => i > mid && ROWS.section.test(l));
  const to = next < 0 ? lines.length : next;
  const twice = [];
  for (let i = from; i < to; i++) {
    const m = ROWS.rowLine.exec(lines[i]);
    if (!m) continue;
    if (open.has(m[1]) || closed.has(m[1])) twice.push(m[1]);
    (i < mid ? open : closed).add(m[1]);
  }
  const rev = ROWS.rev.exec(lines.slice(0, from).join('\n'))?.[1] ?? null;
  const said = lines.slice(0, from).map((l) => ROWS.count.exec(l)).find(Boolean);
  const last = Math.max(0, ...[...open, ...closed].map(numberOf));
  const out = { open, closed, last, rev, fault: null };
  if (twice.length > 0) return { ...out, fault: `${plural(twice.length, 'id')} stand twice in section 3 (${twice.slice(0, 3).join(', ')})` };
  if (!said) return { ...out, fault: 'it says no count of its rows ("N open rows (M ids in all")' };
  if (Number(said[1]) !== open.size || Number(said[2]) !== open.size + closed.size) {
    return { ...out, fault: `it says ${said[1]} open rows of ${said[2]} ids, and ${open.size} open of ${open.size + closed.size} were read` };
  }
  return out;
}

/** The rows a text names, each once, in the order of their first naming. @param {unknown} words */
export function namedIn(words) {
  return [...new Set(String(words ?? '').match(ROWS.id) ?? [])];
}

/**
 * The kept list held to the rows.
 * @param {{ file: string, how: string, name: string, owner?: string, lifts?: string }[]} list the kept list
 * @param {ReturnType<typeof rowsOf>} rows
 * @returns {{ named: number, entries: number, faults: { file: string, how: string, name: string, owner: string, row: string, why: 'closed' | 'no such row' }[], newer: string[] }}
 *   `named`: how many namings were read, `entries`: in how many entries; `newer`: the rows not judged.
 */
export function heldTo(list, rows) {
  const faults = [];
  const newer = new Set();
  let named = 0;
  let entries = 0;
  for (const e of list) {
    const ids = namedIn(e.lifts);
    if (ids.length > 0) entries++;
    for (const row of ids) {
      named++;
      if (rows.open.has(row)) continue;
      if (numberOf(row) > rows.last) { newer.add(row); continue; }
      faults.push({ file: e.file, how: e.how, name: e.name, owner: e.owner ?? SKIPS.unknown, row, why: rows.closed.has(row) ? 'closed' : 'no such row' });
    }
  }
  return { named, entries, faults, newer: [...newer] };
}

/** One line for a fault. @param {ReturnType<typeof heldTo>['faults'][number]} f */
export function faultLine(f) {
  const what = f.why === 'closed' ? `${f.row}, which is CLOSED` : `${f.row}, and the list of rows holds no such row`;
  return `${f.file} ${f.how} "${f.name}" (owner ${f.owner}): its \`lifts\` names ${what}`;
}

/**
 * The list of rows of a tree, read.
 * @param {string} root the repo's top @param {string} [file] another state of the list, by its path
 * @returns {ReturnType<typeof rowsOf>}
 */
export function rowsAt(root, file = join(root, ROWS.file)) {
  if (!existsSync(file)) return { open: new Set(), closed: new Set(), last: 0, rev: null, fault: 'it does not stand' };
  return rowsOf(readFileSync(file, 'utf8'));
}

/** @param {string[]} argv the words after the script's name @returns {Promise<number>} the exit code */
export async function main(argv) {
  const say = (words) => process.stdout.write(`skips-rows: ${words}\n`);
  const root = resolve(import.meta.dirname, '..');
  if (argv.length !== 0 && !(argv.length === 2 && argv[0] === '--owed')) {
    say('the script takes no word, or --owed <file> (another state of the list of rows)');
    return 1;
  }
  const file = argv.length === 2 ? resolve(argv[1]) : join(root, ROWS.file);
  const rows = rowsAt(root, file);
  if (rows.fault) {
    say(`RED: ${argv.length === 2 ? file : ROWS.file}: ${rows.fault}`);
    return 1;
  }
  const list = await listOf(root);
  if (list.fault) {
    say(`RED: ${list.fault}`);
    return 1;
  }
  const held = heldTo(list.rows, rows);
  say(`the list of rows, rev ${rows.rev ?? SKIPS.unknown}: ${rows.open.size} open, ${rows.closed.size} closed, the last O${rows.last}`);
  say(`${plural(held.named, 'naming')} of a row in ${plural(held.entries, 'entry', 'entries')} of ${list.rows.length} of ${SKIPS.list}`);
  if (held.newer.length > 0) say(`NOT JUDGED, later than the file's last row: ${held.newer.join(', ')}`);
  for (const f of held.faults) say(`RED: ${faultLine(f)}`);
  say(held.faults.length === 0 ? 'PASS' : `RED: ${plural(held.faults.length, 'naming')} of a row that lifts nothing`);
  return held.faults.length === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = await main(process.argv.slice(2));
