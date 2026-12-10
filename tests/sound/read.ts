// What a test file of the sound rides where it is read (the map's row O1556: "The deaf list's test rides where
// its file is read, outside any test, so no test's time limit covers its rides").
// HIS RULING (the lead's mails of Dec 6, 2026, 6:54 PM and 7:30 PM MT): "each ride of the deaf list a test of
// its own under SOUND_TEST_LIMIT_MS, nothing ridden at the read"; "the same cure red first for owed.test.ts,
// arms.test.ts and hunt.test.ts".
// Every maker of a ride of tests/sound says that a ride begins (rideBegun); a test file that imports a maker
// calls nothingRiddenAtTheRead() once, as its first line after its imports, and so holds a test that fails
// while a ride of that file is ridden before its first test begins. tests/sound/deaf.test.ts counts its own
// rides the same way, in the file. No number of the game is typed here.
import { beforeAll, expect, it } from 'vitest';

/** The rides begun so far by the makers this file's reader has loaded. */
let rode = 0;

/** A ride begins: said by a maker of a ride, before it makes its bed. */
export function rideBegun(): void {
  rode += 1;
}

/** How many rides have begun since the file was read. */
export const ridesBegun = (): number => rode;

/**
 * Declares the test of the row, for the test file that calls it where it is read: the rides begun between
 * this call and the file's first test are counted, and the test holds that there are none. What is ridden at
 * the read is ridden before any test, whether it stands at the file's top or in the body of a `describe`.
 */
export function nothingRiddenAtTheRead(): void {
  const before = rode;
  let atRead = -1;
  beforeAll(() => { atRead = rode - before; });
  it('nothing is ridden where the file is read: no ride stands outside a test and its named limit', () => {
    expect(atRead, `${atRead} rides were ridden before the first test of the file began, under no test's limit of time`).toBe(0);
  });
}

/** What is made once, when a test first asks for it, and handed again to each that asks after. */
export function once<T>(make: () => T): () => T {
  let made: { it: T } | null = null;
  return () => (made ??= { it: make() }).it;
}
