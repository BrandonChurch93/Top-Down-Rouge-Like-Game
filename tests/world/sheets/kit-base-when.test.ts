// THE KIT'S BASE AS A TABLE, HELD BY npm test (row O1385 of work/OWED.md, lent by the kit's builder with his yes
// of Dec 10, 2026, 9:01 AM MT: "I LEND YOU O1385 ... as a test that holds the table to what the built page asks
// for. It closes a gap I name in every report: no test of npm test holds assets-src/ui-kit/BASE-TABLE.md; only
// `node pipeline/art/ui_kit.base_table.mjs --check` in my own list does." "READ FREELY, TOUCH NONE"; "read every
// count from the table and the register, type none").
//
// The table says which pictures of the kit a ride holds from its first step and when a ride first needs each
// (assets-src/ui-kit/BASE-TABLE.md, made by pipeline/art/ui_kit.base_table.mjs, both the kit's builder's). This
// file changes neither. It holds the table to four things that stand beside it:
//   1. the files the page is served (public/assets/ui): each row is a picture there, of the size the row says;
//   2. the packs' own word of what stays loaded (a row of `sheets[]` with the hold of a ride, or with none);
//   3. the picture ledger (pipeline/PICTURE-MEMORY.tsv), which the played check holds to the built page
//      (tests/doorways/picture-memory-check.mjs): the ledger's base of the kit is the table's, to the byte, but
//      for the pictures the ledger leaves out as the browser's own;
//   4. itself: its heading and its lines of "when it is first needed" are the sums of its rows, and every
//      screen a row names is a screen the game carries a layout of (src/ui/layouts).
// And it runs the maker's own `--check`, so the table on disk is what the kit gives now.
// No count, size or name of a picture is typed here: each is read from the table, the packs, the ledger or the
// disk. THE RULE BITES at the end: the same judge on tables broken by hand.
import { describe, expect, it, vi } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE, CHANNELS, LEDGER, LEFT_OUT, PICTURE_ENDINGS, RUN, SHIPS, holdsOf, pictureSize } from '../../../src/app/doorways/picture-memory.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
/** The table and its maker (the kit's builder's; read, never written). */
const TABLE = 'assets-src/ui-kit/BASE-TABLE.md';
const MAKER = 'pipeline/art/ui_kit.base_table.mjs';
/** The folder of the kit's pack under the folder the page is served from, as the ledger writes a path. */
const PACK_DIR = 'assets/ui';
/** The carried layouts: a folder a screen (src/ui/layouts, read by the maker as `LAYOUTS` of pipeline/art/ui_kit.mjs). */
const LAYOUTS = 'src/ui/layouts';
/** The heading of the table's list of every file, and the word a row carries where a screen only waits for the picture. */
const EVERY = '## Every file';
const AWAITED = ' (awaited)';
/**
 * The time limit of this file's tests, a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: at
 * least 60,000 ms for a test that reads a pack, a carried file or decodes pictures). The maker's `--check`
 * composes every carried layout in every window of its family: MEASURED alone on this machine, Dec 10, 2026,
 * 50 s by the shell's clock; the limit is six times that. A limit of the machine's time, not an expect of the game.
 */
const FILE_LIMIT_MS = 300_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

interface Row { file: string; width: number; height: number; bytes: number; when: string[]; why: string }
interface Table { files: number; bytes: number; classes: { files: number; bytes: number }[]; rows: Row[]; faults: string[] }
interface LedgerRow { group: string; width: number; height: number; bytes: number }

const number = (text: string) => Number(text.replace(/,/g, ''));
const cells = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

/** The table read: its heading's sums, its lines of when a picture is first needed (in their order), and every file's row. */
function readTable(text: string): Table {
  const lines = text.split('\n');
  const faults: string[] = [];
  const head = lines.map((l) => /^THE BASE OF THE KIT: ([\d,]+) files, ([\d,]+) B /.exec(l)).find((m) => m !== null);
  if (!head) faults.push('the table has no heading of its files and bytes');
  // The first table of the file: a line a class, `| name | files | bytes | MB |`.
  const classes: { files: number; bytes: number }[] = [];
  const first = lines.findIndex((l) => l.startsWith('|---'));
  for (let i = first + 1; first >= 0 && i < lines.length && lines[i].startsWith('|'); i++) {
    const c = cells(lines[i]);
    classes.push({ files: number(c[1]), bytes: number(c[2]) });
  }
  const at = lines.indexOf(EVERY);
  if (at < 0) faults.push(`the table has no list under "${EVERY}"`);
  const rows: Row[] = [];
  const heading = at < 0 ? [] : cells(lines.slice(at).find((l) => l.startsWith('| File')) ?? '');
  const live = heading.indexOf('Live');
  if (at >= 0 && live < 0) faults.push('the list of every file has no column `Live`');
  for (let i = at + 1; at >= 0 && live >= 0 && i < lines.length; i++) {
    if (lines[i].startsWith('## ')) break;
    if (!lines[i].startsWith('| `')) continue;
    const c = cells(lines[i]);
    const size = /^(\d+) x (\d+)$/.exec(c[1]);
    if (!size) { faults.push(`the row of ${c[0]} names no size`); continue; }
    rows.push({ file: c[0].replace(/`/g, ''), width: Number(size[1]), height: Number(size[2]), bytes: number(c[2]), when: c.slice(live, heading.length - 1), why: c[heading.length - 1] ?? '' });
  }
  return { files: head ? number(head[1]) : NaN, bytes: head ? number(head[2]) : NaN, classes, rows, faults };
}

/** The ledger's rows of the kit's pack by the file's path inside the pack, and the files it leaves out as the browser's own. */
function readLedger(text: string): { rows: Map<string, LedgerRow>; leftOut: Map<string, LedgerRow> } {
  const rows = new Map<string, LedgerRow>();
  const leftOut = new Map<string, LedgerRow>();
  for (const line of text.split('\n')) {
    const c = line.split('\t');
    if (c.length < 5 || !c[1].startsWith(`${PACK_DIR}/`)) continue;
    const row = { group: c[0], width: Number(c[2]), height: Number(c[3]), bytes: Number(c[4]) };
    const file = c[1].slice(PACK_DIR.length + 1);
    if (c[0] === `# ${LEFT_OUT}`) leftOut.set(file, { ...row, bytes: row.width * row.height * CHANNELS.length });
    else if (!c[0].startsWith('#')) rows.set(file, row);
  }
  return { rows, leftOut };
}

/** What the page is served and what the packs say of it: the size of each picture of the kit's pack and its hold (none: undefined). */
interface Served { size: (file: string) => { width: number; height: number } | null; holds: Map<string, string>; pictures: string[]; screens: (name: string) => boolean }

function served(): Served {
  const dir = join(ROOT, SHIPS);
  const holds = new Map<string, string>();
  for (const [path, hold] of holdsOf(dir)) if (path.startsWith(`${PACK_DIR}/`)) holds.set(path.slice(PACK_DIR.length + 1), hold);
  // The pictures the pack ships: the rows of its `sheets[]` that are pictures, by the file's path inside the pack.
  const pack = JSON.parse(readFileSync(join(dir, PACK_DIR, 'pack.json'), 'utf8')) as { sheets: { file: string }[] };
  const pictures = pack.sheets.map((s) => s.file).filter((f) => PICTURE_ENDINGS.includes((f.split('.').pop() ?? '').toLowerCase())).sort();
  return {
    size: (file) => (existsSync(join(dir, PACK_DIR, file)) ? pictureSize(readFileSync(join(dir, PACK_DIR, file))) : null),
    holds,
    pictures,
    screens: (name) => existsSync(join(ROOT, LAYOUTS, name)) && statSync(join(ROOT, LAYOUTS, name)).isDirectory(),
  };
}

/** Every way the table speaks against the page's files, the packs, the ledger or itself; none where it holds. */
function faultsOf(tableText: string, ledgerText: string, page: Served): string[] {
  const table = readTable(tableText);
  const ledger = readLedger(ledgerText);
  const faults = [...table.faults];
  const seen = new Set<string>();
  for (const row of table.rows) {
    if (seen.has(row.file)) faults.push(`${row.file}: two rows`);
    seen.add(row.file);
    // 1. The file as served.
    const size = page.size(row.file);
    if (size === null) faults.push(`${row.file}: no picture of that name is served`);
    else if (size.width !== row.width || size.height !== row.height) faults.push(`${row.file}: the row says ${row.width} x ${row.height}, the file is ${size.width} x ${size.height}`);
    if (row.bytes !== row.width * row.height * CHANNELS.length) faults.push(`${row.file}: ${row.bytes} B is not its width times its height times ${CHANNELS.length}`);
    // 2. The pack's own word.
    const hold = page.holds.get(row.file);
    if (hold !== undefined && hold !== RUN) faults.push(`${row.file}: the pack lets it go (hold \`${hold}\`), so a ride does not hold it from its first step`);
    // 3. The ledger.
    const counted = ledger.rows.get(row.file) ?? ledger.leftOut.get(row.file);
    if (counted === undefined) faults.push(`${row.file}: the ledger has no line of it`);
    else {
      if (ledger.rows.has(row.file) && counted.group !== BASE) faults.push(`${row.file}: the ledger counts it with \`${counted.group}\`, not with the base`);
      if (counted.width !== row.width || counted.height !== row.height || counted.bytes !== row.bytes) faults.push(`${row.file}: the ledger says ${counted.width} x ${counted.height}, ${counted.bytes} B; the row ${row.width} x ${row.height}, ${row.bytes} B`);
    }
    // 4. Its own columns: a row names a ride's screen or says why it is held with none.
    const named = row.when.flatMap((cell) => cell.split(',').map((n) => n.trim()).filter((n) => n !== ''));
    if (named.length === 0 && row.why === '') faults.push(`${row.file}: no moment of a ride names it and the row does not say why it is held`);
    if (named.length > 0 && row.why !== '') faults.push(`${row.file}: a moment of a ride names it and the row still says why it is held with none`);
    for (const name of named) {
      const screen = name.endsWith(AWAITED) ? name.slice(0, -AWAITED.length) : name;
      if (!page.screens(screen)) faults.push(`${row.file}: \`${name}\` is no screen the game carries a layout of`);
    }
  }
  // 2, the other way: every picture the pack ships that a ride holds from its first step has its row.
  for (const file of page.pictures) {
    const hold = page.holds.get(file);
    if ((hold === undefined || hold === RUN) && !seen.has(file)) faults.push(`${file}: the pack holds it through a ride and the table has no row of it`);
  }
  // 3, the other way: every line of the ledger's base that is the kit's has its row.
  for (const [file, row] of ledger.rows) if (row.group === BASE && !seen.has(file)) faults.push(`${file}: the ledger counts it with the base and the table has no row of it`);
  // 4. The sums.
  const sum = (rows: Row[]) => rows.reduce((n, r) => n + r.bytes, 0);
  if (table.files !== table.rows.length || table.bytes !== sum(table.rows)) faults.push(`the heading says ${table.files} files, ${table.bytes} B; the rows are ${table.rows.length} files, ${sum(table.rows)} B`);
  // A picture is counted at the first of the columns its row fills, in the columns' order; with none, at the last line.
  const columns = table.rows.length > 0 ? table.rows[0].when.length : 0;
  if (table.classes.length !== columns + 1) faults.push(`the lines of when a picture is first needed are ${table.classes.length}; the list of every file has ${columns} columns of a ride and one of none`);
  else {
    for (let k = 0; k <= columns; k++) {
      const of = table.rows.filter((r) => { const firstFilled = r.when.findIndex((cell) => cell !== ''); return (firstFilled < 0 ? columns : firstFilled) === k; });
      if (table.classes[k].files !== of.length || table.classes[k].bytes !== sum(of)) faults.push(`line ${k + 1} of when a picture is first needed says ${table.classes[k].files} files, ${table.classes[k].bytes} B; the rows give ${of.length} files, ${sum(of)} B`);
    }
  }
  return faults;
}

const tableText = () => readFileSync(join(ROOT, TABLE), 'utf8');
const ledgerText = () => readFileSync(join(ROOT, LEDGER), 'utf8');

describe('the kit\'s base as a table (assets-src/ui-kit/BASE-TABLE.md), held to what the page is served, the packs, the ledger and itself', () => {
  it('is read whole: a heading of files and bytes, a line for each time a picture is first needed, and a row a file', () => {
    const table = readTable(tableText());
    expect(table.faults).toEqual([]);
    expect(table.rows.length).toBeGreaterThan(0);
    expect(table.classes.length).toBeGreaterThan(1);
    expect(Number.isFinite(table.files) && Number.isFinite(table.bytes)).toBe(true);
  });

  it('every row is a picture the page is served, of the size the row says, held through a ride by its pack, and counted so by the ledger to the byte; no picture of the base is without its row; the sums are the rows\'', () => {
    expect(faultsOf(tableText(), ledgerText(), served())).toEqual([]);
  });

  it('counts with the base nothing the ledger leaves out but the browser\'s own files, each of which the table holds with no moment of a ride', () => {
    const table = readTable(tableText());
    const ledger = readLedger(ledgerText());
    const byFile = new Map(table.rows.map((r) => [r.file, r]));
    for (const file of ledger.leftOut.keys()) {
      const row = byFile.get(file);
      expect(row, `${file}: left out of the ledger as the browser's own, and no row of the table`).toBeDefined();
      expect(row?.when.every((cell) => cell === ''), `${file}: the browser's own, and a moment of a ride names it`).toBe(true);
    }
  });

  it('is what its maker gives now (node pipeline/art/ui_kit.base_table.mjs --check)', () => {
    const run = spawnSync(process.execPath, [join(ROOT, MAKER), '--check'], { cwd: ROOT, encoding: 'utf8', timeout: FILE_LIMIT_MS, maxBuffer: 16_000_000 });
    expect(run.error, String(run.error)).toBeUndefined();
    expect(run.status, `${run.stdout.slice(-600)}\n${run.stderr.slice(-600)}`).toBe(0);
  });
});

describe('THE RULE BITES: the same judge on tables broken by hand', () => {
  const page = served();
  const whole = tableText();
  const ledger = ledgerText();
  const rowsOf = (text: string) => { const lines = text.split('\n'); const at = lines.indexOf(EVERY); return lines.map((line, i) => ({ line, i })).filter(({ line, i }) => i > at && line.startsWith('| `')); };
  const change = (text: string, i: number, line: string | null) => { const lines = text.split('\n'); if (line === null) lines.splice(i, 1); else lines[i] = line; return lines.join('\n'); };

  it('the table as it stands has no fault (the bed of the clauses below)', () => {
    expect(faultsOf(whole, ledger, page)).toEqual([]);
    expect(rowsOf(whole).length).toBeGreaterThan(2);
  });

  it('a row dropped: the pack and the ledger each miss it, and the sums no longer agree', () => {
    const { line, i } = rowsOf(whole)[0];
    const file = cells(line)[0].replace(/`/g, '');
    const faults = faultsOf(change(whole, i, null), ledger, page);
    expect(faults).toContain(`${file}: the pack holds it through a ride and the table has no row of it`);
    expect(faults).toContain(`${file}: the ledger counts it with the base and the table has no row of it`);
    expect(faults.some((f) => f.startsWith('the heading says'))).toBe(true);
  });

  it('a row one byte heavier: its own size, the ledger and the sums each say so', () => {
    const { line, i } = rowsOf(whole)[1];
    const c = cells(line);
    const file = c[0].replace(/`/g, '');
    c[2] = String(number(c[2]) + 1);
    const faults = faultsOf(change(whole, i, `| ${c.join(' | ')} |`), ledger, page);
    expect(faults.some((f) => f.startsWith(`${file}: `) && f.includes('is not its width times its height'))).toBe(true);
    expect(faults.some((f) => f.startsWith(`${file}: the ledger says`))).toBe(true);
    expect(faults.some((f) => f.startsWith('the heading says'))).toBe(true);
  });

  it('a row a pixel wider than its file: the file as served says so', () => {
    const { line, i } = rowsOf(whole)[1];
    const c = cells(line);
    const file = c[0].replace(/`/g, '');
    const size = /^(\d+) x (\d+)$/.exec(c[1]);
    c[1] = `${Number(size?.[1]) + 1} x ${size?.[2]}`;
    const faults = faultsOf(change(whole, i, `| ${c.join(' | ')} |`), ledger, page);
    expect(faults.some((f) => f.startsWith(`${file}: the row says`))).toBe(true);
  });

  it('a picture the pack lets go laid among the rows: the pack\'s word and the ledger\'s group each say so', () => {
    const counted = readLedger(ledger).rows;
    const letGo = page.pictures.find((f) => { const hold = page.holds.get(f); return hold !== undefined && hold !== RUN && counted.has(f); });
    expect(letGo, 'the pack lets no picture go that the ledger counts: this clause has no bed').toBeDefined();
    const { line, i } = rowsOf(whole)[0];
    const c = cells(line);
    c[0] = `\`${letGo}\``;
    const faults = faultsOf(change(whole, i, `| ${c.join(' | ')} |`), ledger, page);
    expect(faults.some((f) => f.startsWith(`${letGo}: the pack lets it go`))).toBe(true);
    expect(faults.some((f) => f.startsWith(`${letGo}: the ledger counts it with`))).toBe(true);
  });

  it('a row moved to another time: the lines of when a picture is first needed no longer agree; a screen the game has no layout of is named', () => {
    const table = readTable(whole);
    const at = table.rows.findIndex((r) => r.when[0] !== '');
    expect(at).toBeGreaterThanOrEqual(0);
    const { line, i } = rowsOf(whole)[at];
    const heading = cells(whole.split('\n').slice(whole.split('\n').indexOf(EVERY)).find((l) => l.startsWith('| File')) ?? '');
    const live = heading.indexOf('Live');
    const c = cells(line);
    const moved = [...c];
    moved[live + 1] = moved[live + 1] === '' ? moved[live] : moved[live + 1];
    moved[live] = '';
    expect(faultsOf(change(whole, i, `| ${moved.join(' | ')} |`), ledger, page).some((f) => f.startsWith('line 1 of when a picture is first needed'))).toBe(true);
    const named = [...c];
    named[live] = 'no_screen_of_the_game';
    expect(faultsOf(change(whole, i, `| ${named.join(' | ')} |`), ledger, page)).toContain(`${c[0].replace(/`/g, '')}: \`no_screen_of_the_game\` is no screen the game carries a layout of`);
  });
});
