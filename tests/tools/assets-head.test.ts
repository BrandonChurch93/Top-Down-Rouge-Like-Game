// The head of the root ASSETS.md gives the rule of generated pictures that stands (row O3874; the lead's kp168
// of Dec 14, 2026, 2:14 AM MT, point 4: "the head carries the sentence of 255 (a) once and the sentence of
// Dec 3 nowhere above the table"). The fault it holds off: the head's bullet "Where pictures are generated"
// went on giving the rule of Dec 3, 2026 (inside the look sample only, with the status line of that day) after
// Decision 253 (b) had ended the hold and Decision 255 (a) had withdrawn the line, so whoever read the head of
// the ledger was told a rule the build no longer keeps.
// The rows of the tables are not looked at here: a row says what stood when it was written.
// Neither sentence is typed in this file: both are read from the kit's own Decisions (kit/PROGRESS.md).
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
 * The two Decisions of the kit that hand a status its line "word for word": the first gave the line of
 * Dec 3, 2026, the second, in its point (a), withdrew it and gave the one that stands. Each is the kit's own
 * name for a ruling, used here as an address and never as a number of the game.
 */
const DECISION = { withdrawn: 134, standing: 255 } as const;
/** How the kit hands such a sentence over: after these words, between two marks of one kind. */
const SAID = /word for word: (["`])(.+?)\1/;

const linesOf = (path: string): string[] => readFileSync(join(ROOT, path), 'utf8').split('\n');

/**
 * The sentences the Decision of that number gives word for word. The kit numbers more than one list, so more
 * than one paragraph may begin with one number: every such paragraph is asked, and the cases below take a
 * Decision at its word only where exactly one sentence comes back.
 */
const saidBy = (kit: string[], n: number): string[] =>
  kit
    .filter((l) => l.startsWith(`${n}. `))
    .map((l) => SAID.exec(l)?.[2])
    .filter((s): s is string => typeof s === 'string');

/**
 * The ledger above its first table: the head ("How this file is kept") and what leads up to the terms table.
 * PICK (the lead's kp168, point 4: "nowhere above the table", "its form is his"; kit/PROGRESS.md, Decision
 * 255 (a)): "the table" is read as the first table line of the file. It is the reading that looks at the
 * fewest lines, and it is undone by moving this one bound.
 */
const aboveTheTable = (ledger: string[]): string[] => {
  const at = ledger.findIndex((l) => l.startsWith('|'));
  return at < 0 ? ledger : ledger.slice(0, at);
};

/** Where the words stand in those lines: one entry a standing, named by its line. */
const placesOf = (lines: string[], words: string): string[] =>
  lines.flatMap((l, i) => Array.from({ length: l.split(words).length - 1 }, () => `l.${i + 1}`));

/** The one sentence of a list, or a red that says how many came. */
const theOne = (list: string[]): string => {
  expect(list).toHaveLength(1);
  return list[0] as string;
};

describe('ASSETS.md: the head gives the rule of generated pictures that stands', () => {
  const kit = linesOf(KIT);
  const ledger = linesOf(LEDGER);
  const head = aboveTheTable(ledger);
  const withdrawn = saidBy(kit, DECISION.withdrawn);
  const standing = saidBy(kit, DECISION.standing);

  it('the kit gives each of the two sentences once, and the ledger has a head above its first table', () => {
    expect(theOne(withdrawn)).not.toBe(theOne(standing));
    expect(head.length).toBeGreaterThan(0);
    expect(head.length).toBeLessThan(ledger.length);
  });

  it('the head carries the sentence that stands (Decision 255 (a)) once', () => {
    expect(placesOf(head, theOne(standing))).toHaveLength(1);
  });

  it('the withdrawn sentence of Dec 3 stands nowhere above the table', () => {
    expect(placesOf(head, theOne(withdrawn))).toEqual([]);
  });
});
