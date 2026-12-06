// "Loaded per land and released" (game-plan/STORES.md section 4, the eighth line) is judged by the played check
// (tests/doorways/picture-memory-check.mjs) on the LAND'S OWN FILES: the textures the page holds in the sizes
// that are the land's sheets' and no other picture's. Until Dec 4, 2026 the check compared the page's whole
// held bytes before and after; the third screens' agent's loader lets the words' textures go at a ride's
// beginning (its mail of Dec 4, 2026, 1:31 PM MT: "the land IS given back (21 textures, 3 files asked)", and
// 0.9 MB of lettering made anew by the screen shown after the ride made the whole bytes read short), so the
// whole bytes no longer tell the land. This file holds the judging itself, on made counts.
import { describe, expect, it } from 'vitest';
import { heldOfFiles } from './land-held.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on
// the runner's default).
const OWN_MS = 60_000;

// Made rows of a ledger: a land of three sheets, two of one size; the base holds a picture of a size of its
// own and one in the very size of the land's third sheet. A pixel is four bytes.
const land = [
  { file: 'la/a.webp', size: '40x40', bytes: 6400 },
  { file: 'la/b.webp', size: '40x40', bytes: 6400 },
  { file: 'la/c.webp', size: '8x8', bytes: 256 },
];
const base = [{ file: 'ui/x.webp', size: '10x10', bytes: 400 }, { file: 'ui/y.webp', size: '8x8', bytes: 256 }];
const rows = [...base, ...land];

describe('the textures the page holds of a group\'s own files', () => {
  it('counts the textures held in the sizes that are the files\' and no other picture\'s, each at its file\'s bytes', () => {
    const own = [land[0]!, land[1]!];
    const all = [...base, ...own];
    // Both sheets held, among the page's own textures and the base's.
    expect(heldOfFiles({ held: { '40x40': 2, '10x10': 1, '32x32': 7 } }, own, all)).toEqual({ files: 2, told: 2, textures: 2, bytes: 12800 });
    // None held: the land is given back, whatever else the page holds or has made since.
    expect(heldOfFiles({ held: { '10x10': 1, '32x32': 9 } }, own, all)).toEqual({ files: 2, told: 2, textures: 0, bytes: 0 });
    // A second copy is counted, not capped at the files: three textures of a size two files have.
    expect(heldOfFiles({ held: { '40x40': 3 } }, own, all)).toEqual({ files: 2, told: 2, textures: 3, bytes: 19200 });
  }, OWN_MS);

  it('says how many of the files it can tell: a file in the very size of another group\'s picture is not told, and its textures are not counted', () => {
    const got = heldOfFiles({ held: { '40x40': 2, '8x8': 2 } }, land, rows);
    expect(got).toEqual({ files: 3, told: 2, textures: 2, bytes: 12800 });
  }, OWN_MS);

  // THE LIST OF THE FILES THE PAGE ASKED FOR (Dec 6, 2026; the trial of T50, b3531f06: since the packs were
  // made anew a sheet of LA1.10's list, la1-15.webp, and a sheet of its land that is not of the list,
  // la1-7.webp, are both 512x508, so the level's count told 24 of its 25 files and the line was red by the
  // count alone). A picture the page never asked for is no texture of that page: its size hides nothing.
  it('with the files the page asked for: a file in the very size of a picture the page did not ask for is told, and its textures are counted', () => {
    const level = [land[0]!, land[2]!];
    const got = heldOfFiles({ held: { '40x40': 1, '8x8': 1 } }, level, rows, ['la/a.webp', 'la/c.webp', 'ui/x.webp']);
    expect(got).toEqual({ files: 2, told: 2, textures: 2, bytes: 6656 });
  }, OWN_MS);

  it('with the files the page asked for: a file in the very size of another picture the page DID ask for is not told', () => {
    const level = [land[0]!, land[2]!];
    const got = heldOfFiles({ held: { '40x40': 2, '8x8': 1 } }, level, rows, ['la/a.webp', 'la/b.webp', 'la/c.webp']);
    expect(got).toEqual({ files: 2, told: 1, textures: 1, bytes: 256 });
  }, OWN_MS);

  it('throws on a count without its sizes, on a row without its bytes and on a file that is no row of the ledger', () => {
    expect(() => heldOfFiles({} as never, land, rows)).toThrow(/held/);
    expect(() => heldOfFiles({ held: {} }, [{ file: 'la/a.webp', size: '40x40', bytes: Number.NaN }], rows)).toThrow(/bytes/);
    expect(() => heldOfFiles({ held: {} }, [{ file: 'la/z.webp', size: '40x40', bytes: 6400 }], rows)).toThrow(/no row/);
  }, OWN_MS);
});
