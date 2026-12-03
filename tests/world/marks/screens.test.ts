// The list of the contrast screen's pairs (src/world/marks/dev/screens.json; R37 of kit/REQUESTS.md): every
// still it names is a file of the repo, and the two of a pair are of one size. The measure itself is the
// tools agent's (tools/mark-floor.mjs --check), not this test's.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import list from '../../../src/world/marks/dev/screens.json';

/** A PNG's width and height, from its header. */
function sizeOf(file: string): [number, number] {
  const b = readFileSync(file);
  expect(b.subarray(1, 4).toString('latin1')).toBe('PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

describe('the list of the contrast screen', () => {
  it('names a land once, and two stills of one size that are files of the repo', () => {
    const lands = list.screens.map((s) => s.land);
    expect(new Set(lands).size).toBe(lands.length);
    expect(lands.length).toBeGreaterThan(0);
    for (const s of list.screens) {
      for (const file of [s.marked, s.bare]) {
        expect(existsSync(file), file).toBe(true);
        // A still that ships would be a picture with no row of the ledger (tests/doorways/rights.test.ts).
        expect(/^(src|public)\//.test(file), file).toBe(false);
      }
      expect(sizeOf(s.marked)).toEqual(sizeOf(s.bare));
      expect(s.made.length).toBeGreaterThan(0);
    }
  });
});
