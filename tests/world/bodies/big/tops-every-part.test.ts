// tops.json stands on EVERY part of the big bodies as its files are now (src/world/bodies/big/tops.mjs, `mark`):
// the part's anchor and size and every frame's name and bytes. tests/world/bodies/big/top.test.ts holds the bodies
// of its own list to it; a body that is not on that list (a boss in layers, a boss with a further picture, the
// Warchief's standard) was held by no test, and the file stood on older frames of two of them from Dec 7 and
// Dec 8, 2026 (the Brigand Quarrelmaster's aim-down layer, three keys more; the Powder-Badger's death, a keg laid
// in its first key) to Dec 9, 2026: each one's highest reach was the same, a key's reach to a side was not.
// No picture is decoded here: the mark is made of the files' bytes. The whole reading again is
// `node src/world/bodies/big/tops.mjs --check`.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PARTS } from '../../../../src/world/bodies/big/keys.mjs';
import { mark } from '../../../../src/world/bodies/big/tops.mjs';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';

/**
 * The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT: such a test names
 * a time of its own, at least a minute, and none stands on the runner's own). A time of the test runner, no number of
 * the game.
 */
const FILES_MS = 120_000;

interface Kept { readonly frames: number; readonly framesSha256: string }
const TOPS = JSON.parse(readFileSync('src/world/bodies/big/tops.json', 'utf8')) as { parts: Record<string, Kept> };

describe('tops.json stands on every part of the big bodies as its files are now', () => {
  it('holds a line for every part of the list and for no other', () => {
    expect(Object.keys(TOPS.parts)).toEqual([...(PARTS as readonly string[])]);
    expect(new Set(PARTS as readonly string[]).size).toBe((PARTS as readonly string[]).length);
  });

  // THE MARK EXPECTED FAIL O2764 STOOD HERE on the Fox Plunder-Rider's clause from round T64 (the lead's ruling of
  // Dec 10, 2026, 12:15 PM MT; the line of tops.json stood on older frames in two values no player saw). LIFTED Dec 10,
  // 2026, by the giants' painter on the lead's order of 6:00 PM MT, in the head that holds the line as its tool
  // writes it (`node src/world/bodies/big/tops.mjs --check` exit 0): the Fox's clause is a clause like the others,
  // and its row of tests/tools/skips.list.ts is out in the same head.
  const clause = (name: string) => () => {
    const kept = TOPS.parts[name]!;
    const part = wholePart(name) as { frames: { name: string }[] };
    expect(kept.frames).toBe(part.frames.length);
    expect(mark(name)).toBe(kept.framesSha256);
    // red control: the mark of another part is not this line's
    const other = (PARTS as readonly string[]).find((p) => p !== name)!;
    expect(mark(other)).not.toBe(kept.framesSha256);
  };
  for (const name of PARTS as readonly string[]) {
    it(`${name}: the mark of its files is the line's, and the line holds the count of its frames`, clause(name), FILES_MS);
  }
});
