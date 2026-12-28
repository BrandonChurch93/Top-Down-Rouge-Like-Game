// The kept list of skips held to the list of rows (tools/skips-rows.mjs; the keeper's pick 1375 of Dec 12,
// 2026, 11:46 AM MT: "a test of tests/tools that holds that every row named in `lifts` is open in
// work/OWED.md of the tree it rides on"). The reading of a list of rows is tested on small texts written
// here; the kept list is tested against the list of rows of the tree itself.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { faultLine, heldTo, namedIn, ROWS, rowsAt, rowsOf } from '../../tools/skips-rows.mjs';
import { KEPT } from './skips.list';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads carried files; these read
 * the whole list of rows). No test of this file rides the real loop.
 */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');

/** A list of rows written by hand: `open` and `closed` are ids, `says` the count its head gives. */
function listOfRows(open: string[], closed: string[], says = `${open.length} open rows (${open.length + closed.length} ids in all; none new).`): string {
  return [
    '# OWED: a list made by hand',
    '',
    'State: OWED rev 7, written by a test.',
    '',
    '## 1. Counts',
    '',
    says,
    '',
    '| O900 | a line of a table before section 3 is no row | | | |',
    '',
    '## 3. The rows',
    '',
    '### A an owner',
    '',
    '| Id | What | File and line | Waits on | Gate line |',
    '|---|---|---|---|---|',
    ...open.map((id) => `| ${id} | owed, and it names O901 in its words | \`R\` l.1 | nothing | none |`),
    '',
    '### 3.1 Closed',
    '',
    '| Id | Closed in | Owner | What was owed | Why it is closed |',
    '|---|---|---|---|---|',
    ...closed.map((id) => `| ${id} | rev 6 | A an owner | owed once | met |`),
    '',
    '## 4. The sources',
    '',
    '| O902 | a line of a table after section 3 is no row | | | |',
    '',
  ].join('\n');
}

const entry = (lifts: string, file = 'tests/x/a.test.ts') => ({ file, how: 'it.fails', name: 'a test', owner: 'an_owner', lifts });

describe('the list of rows: what is a row, and whether it is open', () => {
  it('reads the open rows above "3.1 Closed" and the closed ones under it, and no line outside section 3', () => {
    const rows = rowsOf(listOfRows(['O1', 'O2', 'O12'], ['O3', 'O5']));
    expect(rows.fault).toBeNull();
    expect([...rows.open]).toEqual(['O1', 'O2', 'O12']);
    expect([...rows.closed]).toEqual(['O3', 'O5']);
    expect(rows.last).toBe(12);
    expect(rows.rev).toBe('7');
  });

  it('is a fault, never a pass, where the text is not read as the file itself counts it', () => {
    expect(rowsOf('# another file\n\nno rows here\n').fault).toContain('section 3');
    expect(rowsOf(listOfRows(['O1'], ['O2'], 'It says no count.')).fault).toContain('no count');
    expect(rowsOf(listOfRows(['O1'], ['O2'], '2 open rows (2 ids in all).')).fault).toContain('1 open of 2 were read');
    expect(rowsOf(listOfRows(['O1'], ['O2'], '1 open rows (3 ids in all).')).fault).toContain('1 open of 2 were read');
    expect(rowsOf(listOfRows(['O1', 'O2'], ['O2'])).fault).toContain('twice');
    expect(rowsAt(ROOT, join(ROOT, 'work', 'no-such-list.md')).fault).toContain('does not stand');
  });

  it('takes from a text the rows it names, each once, and none from a word that is no id', () => {
    expect(namedIn('O12 of work/OWED.md, and O7 (O12 again); not GO12, not O, not 12, not O12a')).toEqual(['O12', 'O7']);
    expect(namedIn('UNKNOWN')).toEqual([]);
    expect(namedIn(undefined)).toEqual([]);
  });
});

describe('the kept list held to the rows: lists made by hand', () => {
  const rows = rowsOf(listOfRows(['O1', 'O2', 'O12'], ['O3', 'O5']));

  it('passes an entry that names open rows, one that names none, and says a row later than the file\'s last without judging it', () => {
    const held = heldTo([entry('O1 of work/OWED.md'), entry('O2 and O12'), entry('UNKNOWN'), entry('O13: a row laid after this list was written')], rows);
    expect(held.faults).toEqual([]);
    expect(held.newer).toEqual(['O13']);
    expect(held.named).toBe(4);
    expect(held.entries).toBe(3);
  });

  it('names the entry whose `lifts` names a closed row, by its file, its owner and the row', () => {
    const held = heldTo([entry('O1'), entry('O2 and O3: the second is closed', 'tests/x/b.test.ts')], rows);
    expect(held.faults).toEqual([{ file: 'tests/x/b.test.ts', how: 'it.fails', name: 'a test', owner: 'an_owner', row: 'O3', why: 'closed' }]);
    expect(faultLine(held.faults[0]!)).toBe('tests/x/b.test.ts it.fails "a test" (owner an_owner): its `lifts` names O3, which is CLOSED');
  });

  it('names the entry whose `lifts` names a row the list never held, though it holds a later one', () => {
    const held = heldTo([entry('O4: a slip of the hand')], rows);
    expect(held.faults.map((f) => [f.row, f.why])).toEqual([['O4', 'no such row']]);
    expect(faultLine(held.faults[0]!)).toContain('holds no such row');
  });
});

describe('the kept list and the list of rows of this tree', () => {
  const rows = rowsAt(ROOT);
  const held = heldTo(KEPT, rows);

  it(`${ROWS.file} is read as the file itself counts it`, () => {
    expect(rows.fault, `${ROWS.file}: ${rows.fault}`).toBeNull();
    expect(rows.open.size).toBeGreaterThan(0);
    expect(rows.closed.size).toBeGreaterThan(0);
  });

  it(`every row a \`lifts\` of the kept list names is open in ${ROWS.file}`, () => {
    expect(rows.fault, `${ROWS.file}: ${rows.fault}`).toBeNull();
    expect(held.named).toBeGreaterThan(0);
    expect(held.faults.map(faultLine)).toEqual([]);
  });
});
