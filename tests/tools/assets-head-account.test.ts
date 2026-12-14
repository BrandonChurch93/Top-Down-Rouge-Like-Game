// The head of the root ASSETS.md says of the account's plan what stands since Dec 4, 2026 (row O3876; the
// lead's kp171 of Dec 14, 2026, 3:37 AM MT, points 4 and 6: the one clause on Partner's asking gives way "to the
// words of Decision 255 (a) and no word beyond them"; the keeper's line of 3:48 AM: the letters are the kit's).
// The fault it holds off: the head's bullet "The account"
// went on saying that Partner asks Brandon for the plan after Decision 255 (a) had ended that ask, so whoever
// read the head of the ledger waited for an answer nobody asks for any more.
// The rows of the tables are not looked at here: a row says what stood when it was written, and the cell's own
// words ("asked of Brandon on Dec 3") stay true.
// Neither clause is typed in this file: both are read from the kit's own Decisions (kit/PROGRESS.md). Of the
// ledger the opening words of the one bullet alone are typed, to tell where the sentence has to stand.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

/** This file reads two carried texts and rides nothing. */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const LEDGER = 'ASSETS.md';
const KIT = 'kit/PROGRESS.md';
/**
 * The two Decisions of the kit that speak of the ask: the first set it (Partner asks Brandon for the plan), the
 * second, in its point (a), ended it. Each is the kit's own name for a ruling, used here as an address and never
 * as a number of the game.
 */
const DECISION = { ended: 134, standing: 255 } as const;
/**
 * Where each Decision says it, told by the sentence it hands a status "word for word" (the kit's own mark):
 * the first says of the ask in the sentence right before the one that hands the line over; the second right
 * after the line it hands over, up to the next stop.
 */
const BEFORE_THE_LINE = /([^.()]+)\. [^.]*word for word: /;
const AFTER_THE_LINE = /word for word: (["`]).+?\1 ([^.;]+);/;

const linesOf = (path: string): string[] => readFileSync(join(ROOT, path), 'utf8').split('\n');

/**
 * What the Decision of that number says by that mark. The kit numbers more than one list, so more than one
 * paragraph may begin with one number: every such paragraph is asked, and the cases below take a Decision at
 * its word only where exactly one clause comes back.
 */
const saidBy = (kit: string[], n: number, mark: RegExp, group: number): string[] =>
  kit
    .filter((l) => l.startsWith(`${n}. `))
    .map((l) => mark.exec(l)?.[group]?.trim())
    .filter((s): s is string => typeof s === 'string' && s.length > 0);

/**
 * The ledger above its first table: the head ("How this file is kept") and what leads up to the terms table.
 * PICK (the lead's kp171, point 6, on the road of his kp168, point 4: "nowhere above the table"; kit/PROGRESS.md,
 * Decision 255 (a)): "the table" is read as the first table line of the file, as the test of row O3874 reads
 * it. It is the reading that looks at the fewest lines, and it is undone by moving this one bound.
 */
const aboveTheTable = (ledger: string[]): string[] => {
  const at = ledger.findIndex((l) => l.startsWith('|'));
  return at < 0 ? ledger : ledger.slice(0, at);
};

/**
 * The bullet of the head that speaks of the account: the line where the sentence has to stand ("in its place",
 * the lead's kp171, point 4; "in the bullet of the account", his tbl251 of Dec 14, 2026, 4:01 AM MT, point 3).
 * PICK (tbl251, point 3; kit/PROGRESS.md, Decision 255 (a)): the bullet is told by the words it opens with. It is
 * the reading that types the least of the ledger, and it is undone by turning this one line.
 */
const THE_BULLET = '- The account: ';

/** Where the head has that bullet, named by its line. */
const bulletsOf = (head: string[]): string[] =>
  head.flatMap((l, i) => (l.startsWith(THE_BULLET) ? [`l.${i + 1}`] : []));

/** Where the words stand in those lines, letter for letter: one entry a standing, named by its line. */
const placesOf = (lines: string[], words: string): string[] =>
  lines.flatMap((l, i) => Array.from({ length: l.split(words).length - 1 }, () => `l.${i + 1}`));

/** The one clause of a list, or a red that says how many came. */
const theOne = (list: string[]): string => {
  expect(list).toHaveLength(1);
  return list[0] as string;
};

describe("ASSETS.md: the head says of the account's plan what stands", () => {
  const kit = linesOf(KIT);
  const ledger = linesOf(LEDGER);
  const head = aboveTheTable(ledger);
  const ended = saidBy(kit, DECISION.ended, BEFORE_THE_LINE, 1);
  const standing = saidBy(kit, DECISION.standing, AFTER_THE_LINE, 2);
  const bullets = bulletsOf(head);

  it('the kit gives each of the two clauses once, and the head above the first table has the one bullet', () => {
    expect(theOne(ended)).not.toBe(theOne(standing));
    expect(head.length).toBeGreaterThan(0);
    expect(head.length).toBeLessThan(ledger.length);
    expect(bullets).toHaveLength(1);
  });

  it('the bullet of the account, and no other line, says once that the plan is no longer asked (255 (a))', () => {
    expect(placesOf(head, theOne(standing))).toEqual([theOne(bullets)]);
  });

  it('the ask that ended (Decision 134) stands nowhere above the table', () => {
    expect(placesOf(head, theOne(ended))).toEqual([]);
  });
});
