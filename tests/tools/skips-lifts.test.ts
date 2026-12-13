// The keeper's idle12 (3) of Dec 13, 2026, my own pick by rule 24 (6). The kept list of skips is the one place a
// reader takes from whether a row may close beside a living mark: a row of the list names in `lifts` the row
// whose landing takes the mark out. Where `lifts` says UNKNOWN the list is SILENT for that mark, not clean: a
// close of the row the mark is of does not show in it. A condition (skipIf, runIf) is a bound of the host or a
// measure ridden when asked; an expected fail and a todo are a fault OWED, and those are held here.
// A row that nothing lifts says so in words (`none: ...` with the reason), as the head of the list rules.
import { describe, expect, it } from 'vitest';
import { SKIPS } from '../../tools/skips.mjs';
import { KEPT } from './skips.list';

/** The marks that say a thing is owed: a test expected to fail, and a test not written yet. */
const OWED = ['it.fails', 'it.todo'];

describe('the kept list of skips names what lifts every mark of a thing owed (the keeper\'s idle12 (3))', () => {
  it('no expected fail and no todo says UNKNOWN for the row that lifts it', () => {
    const silent = KEPT.filter((row) => OWED.includes(row.how) && row.lifts === SKIPS.unknown).map((row) => `${row.file} ${row.how}`);
    expect(silent).toEqual([]);
  });
});
