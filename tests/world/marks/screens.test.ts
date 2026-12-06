// The list of the contrast screen's pairs (src/world/marks/dev/screens.json; R37 of kit/REQUESTS.md): every
// still it names is a file of the repo, and the two of a pair are of one size. The measure itself is the
// tools agent's (tools/mark-floor.mjs --check), not this test's.
// A pair that is no still of the game (a row with `floor`: the painter's parts laid on a floor picture) is
// only as true as that picture: the check reads the two stills and cannot know that the floor has changed
// (the lead's mail of Dec 3, 2026, 10:31 AM MT). So this test holds the row to its floor: the picture is
// the one the pair was made on, and the game paints no floor of that land yet.
// A ROW WITH A THING OVER ITS MARK (`over`; kit/REQUESTS.md R200, the lead's yes of Dec 6, 2026, 2:35 PM MT:
// "the first row with over in dev/screens.json and its still"): the judge's second count
// (src/world/marks/dev/read-through.mjs) reads the mark through the thing, so the three stills are of one
// tick, one ride, one window. Where they are copies of another seat's stills (a row with `lay`: the effects'
// painter's cuts of his dev page) the row names each copy's source and its blob: the copy is that blob byte
// for byte, and where this tree holds the source it is still that blob, so that a cut made again turns the
// row red by name instead of leaving the gate to judge a picture nobody draws any more.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import list from '../../../src/world/marks/dev/screens.json';
import { LANDS } from '../../../src/world/floors/index';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Copy { path: string; blob: string }
interface Row { land: string; marked: string; bare: string; made: string; floor?: { picture: string; blob: string; cut: string }; over?: string | string[]; lay?: { by: string; of: Record<string, Copy> } }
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

/** The blob git would name a file's bytes by. */
function blobOfBytes(file: string): string {
  const b = readFileSync(file);
  return createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
}

/** The stills a row names with a thing over its mark. */
function oversOf(s: Row): string[] {
  return s.over === undefined ? [] : Array.isArray(s.over) ? s.over : [s.over];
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
      // A copy of another seat's stills is neither: the clause below holds it.
      if (s.lay) { expect(s.floor, `${s.land}: a row is a lay or a floor picture, not both`).toBeUndefined(); continue; }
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

  it('names a thing over a mark at least once, each such still a file of the repo of its pair\'s size', () => {
    const withOver = rows.filter((s) => oversOf(s).length > 0);
    expect(withOver.length, 'no row of the list names `over`: the judge\'s second count reads no still').toBeGreaterThan(0);
    for (const s of withOver) {
      const overs = oversOf(s);
      expect(new Set(overs).size, `${s.land}: a still stands twice in \`over\``).toBe(overs.length);
      for (const file of overs) {
        expect(existsSync(file), file).toBe(true);
        expect(/^(src|public)\//.test(file), file).toBe(false);
        expect(sizeOf(file), `${s.land}: ${file} is not of the size of the pair`).toEqual(sizeOf(s.marked));
        expect(file === s.marked || file === s.bare, `${s.land}: \`over\` names a still of the pair itself`).toBe(false);
      }
    }
  });

  it('holds a row of copies to the stills it copies: every still of the row is named with its source and its blob, is that blob, and the source is still that blob where this tree holds it', () => {
    for (const s of rows) {
      if (!s.lay) continue;
      expect(s.lay.by.length, `${s.land}: who laid it`).toBeGreaterThan(0);
      const stills = [s.marked, s.bare, ...oversOf(s)];
      expect(Object.keys(s.lay.of).sort(), `${s.land}: \`lay.of\` names the row's stills, each once`).toEqual([...stills].sort());
      for (const file of stills) {
        const copy = s.lay.of[file]!;
        expect(copy.blob).toMatch(/^[0-9a-f]{40}$/);
        expect(blobOfBytes(file), `${s.land}: ${file} is not the blob the row names`).toBe(copy.blob);
        const now = blobOf(copy.path);
        // '' where this tree holds no such path (a tree from before the cuts landed); null where git cannot be asked.
        if (now !== null && now !== '') expect(now, `${s.land}: ${copy.path} is not the picture the row copied; copy it again and measure: ${s.made}`).toBe(copy.blob);
      }
    }
  });
});
