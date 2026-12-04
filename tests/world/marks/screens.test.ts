// The list of the contrast screen's pairs (src/world/marks/dev/screens.json; R37 of kit/REQUESTS.md): every
// still it names is a file of the repo, and the two of a pair are of one size. The measure itself is the
// tools agent's (tools/mark-floor.mjs --check), not this test's.
// A pair that is no still of the game (a row with `floor`: the painter's parts laid on a floor picture) is
// only as true as that picture: the check reads the two stills and cannot know that the floor has changed
// (the lead's mail of Dec 3, 2026, 10:31 AM MT). So this test holds the row to its floor: the picture is
// the one the pair was made on, and the game paints no floor of that land yet.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import list from '../../../src/world/marks/dev/screens.json';
import { LANDS } from '../../../src/world/floors/index';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Row { land: string; marked: string; bare: string; made: string; floor?: { picture: string; blob: string; cut: string } }
const rows = list.screens as Row[];

/** A PNG's width and height, from its header. */
function sizeOf(file: string): [number, number] {
  const b = readFileSync(file);
  expect(b.subarray(1, 4).toString('latin1')).toBe('PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

/** The blob of a path in the commit this tree stands on; '' where the commit holds no such path; null where git cannot be asked. */
function blobOf(path: string): string | null {
  try {
    const line = execFileSync('git', ['ls-tree', 'HEAD', '--', path], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return line === '' ? '' : (line.split(/\s+/)[2] ?? '');
  } catch {
    return null;
  }
}

describe('the list of the contrast screen', () => {
  it('names a land once, and two stills of one size that are files of the repo', () => {
    const lands = rows.map((s) => s.land);
    expect(new Set(lands).size).toBe(lands.length);
    expect(lands.length).toBeGreaterThan(0);
    for (const s of rows) {
      for (const file of [s.marked, s.bare]) {
        expect(existsSync(file), file).toBe(true);
        // A still that ships would be a picture with no row of the ledger (tests/doorways/rights.test.ts).
        expect(/^(src|public)\//.test(file), file).toBe(false);
      }
      expect(sizeOf(s.marked)).toEqual(sizeOf(s.bare));
      expect(s.made.length).toBeGreaterThan(0);
    }
  });

  it('holds a pair that is no still of the game to its floor picture, and only for a land the game paints no floor of', () => {
    expect(rows.some((s) => s.floor)).toBe(true);
    for (const s of rows) {
      const painted = LANDS.includes(s.land);
      if (!s.floor) {
        // A still of the game: the floors' painter answers for the land.
        expect(painted, `${s.land}: a pair with no floor picture is a still of the game, and the game paints no floor of this land`).toBe(true);
        continue;
      }
      // The game paints this land's floor now: the pair is made again from a still of the game (as LA1's).
      expect(painted, `${s.land}: the game paints this land's floor now; make the pair again from a still of the game`).toBe(false);
      expect(s.floor.blob).toMatch(/^[0-9a-f]{40}$/);
      expect(s.floor.cut.length).toBeGreaterThan(0);
      const now = blobOf(s.floor.picture);
      // Another picture under the same name, or none: the pair was measured on a floor that is not this one.
      if (now !== null) expect(now, `${s.land}: ${s.floor.picture} is not the picture the pair was made on; make the pair again: ${s.made}`).toBe(s.floor.blob);
    }
  });
});
