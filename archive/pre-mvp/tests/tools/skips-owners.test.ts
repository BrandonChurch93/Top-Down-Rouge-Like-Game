// Row O1932, what is left of it (the keeper's pick 2101, Dec 13, 2026): "THE OWNERS OF THE GUARDS' ROWS AND OF
// THE SKIPS ARE READ FROM THE FOLDERS AND THE REPORTS AND CONFIRMED BY NO OWNER; ONE GUARD'S OWNER IS UNKNOWN."
// Every owner answered on Dec 11, 2026, and the answers stand in the head of the kept list
// (tests/tools/skips.list.ts, the paragraph OWNERS ANSWERED), which says of how many rows the owner is still
// UNKNOWN and which. That paragraph is the record a reader takes the row's state from, and a row was lifted
// under it (the boss roles' builder, row O2379) while it went on saying "UNKNOWN, one row": so the line is held
// here against the rows themselves, and a lift or a new UNKNOWN that does not retype it is a red.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKIPS } from '../../tools/skips.mjs';
import { KEPT } from './skips.list';

const ROOT = join(import.meta.dirname, '..', '..');
/** The line of the head that says of how many rows the owner is UNKNOWN: "none", "one row" or "<n> rows". */
const SAID = /^\/\/ UNKNOWN, (none|one row|(\d+) rows): /;

/** What the head of a list's text says: how many rows, and on which line; every such line it holds. */
const saidIn = (text: string): { rows: number, line: number }[] => text.split('\n').flatMap((line, i) => {
  const m = SAID.exec(line);
  if (!m) return [];
  return [{ rows: m[1] === 'none' ? 0 : m[1] === 'one row' ? 1 : Number(m[2]), line: i + 1 }];
});

describe('the head of the kept list of skips says of how many rows the owner is UNKNOWN (row O1932)', () => {
  it('reads the line of the head in its three forms', () => {
    expect(saidIn('// UNKNOWN, none: every row has its owner.')).toEqual([{ rows: 0, line: 1 }]);
    expect(saidIn('//\n// UNKNOWN, one row: tests/a/b.test.ts (row O1).')).toEqual([{ rows: 1, line: 2 }]);
    expect(saidIn('// UNKNOWN, 3 rows: these.')).toEqual([{ rows: 3, line: 1 }]);
    expect(saidIn('// UNKNOWN is allowed in `owner` and in `lifts`, and the check counts both.')).toEqual([]);
  });

  it('says it once, and as many as the rows that are written UNKNOWN', () => {
    const said = saidIn(readFileSync(join(ROOT, SKIPS.list), 'utf8'));
    expect(said).toHaveLength(1);
    const unknown = KEPT.filter((row) => row.owner === SKIPS.unknown).map((row) => `${row.file} ${row.how}`);
    expect({ rows: said[0].rows, which: unknown }).toEqual({ rows: unknown.length, which: unknown });
  });
});
