// THE PAGE'S FIRST LOAD CARRIES OF THE FLOOR'S FRAMES ONLY WHAT THE GAME READS (row O3454 of the keeper's list,
// rev 316). FOUND by the sheets' builder (his mail of Dec 12, 2026, 7:28 PM MT, wsb218): on the sheets' head
// 05e2a9c5 the page's first load grew 46,078 B, none of it the pack's, 45,085 B of it the data's part, READ by him
// as src/world/floors/frames.json (175,406 to 264,076 B of source by my head 2e0fd761, the paving's joints).
// RULED BY THE LEAD (fb90, Dec 12, 2026, 7:37 PM MT): "YES to your pick. First make frames.json smaller in your own
// folder: a row of yours behind O3451, a failing test of its bytes first, ONE head. ... THE MOVE to the levels
// start is NOT ordered now".
// WHY IT IS SO LARGE: frames.json is the RECORD make.py writes (assets-src/floor-la1/make.py): beside what the
// lay reads it holds each file's sha256, each frame's original and its px, the base's joins, the sharpening's
// reads, the lots' pick and groups. The tests and the scripts of the floor read those; the game reads none of
// them, yet src/world/floors/layout.ts imports the whole record, so the page's build carries it all.
// THE RULE ASKED: the record stays as it is, for the tests and the scripts. The game imports a second made file,
// src/world/floors/frames.game.json, which holds only what the lay reads, said once: the part, the pack, the
// tile's side, the colour under it, each frame's two sides in L, and the lots' row with each picture's frame and
// place (a picture's sides are its frame's, so they are not said again).
// RED on the commit that laid this file (deea11537a6bd8f02957a1aaadc514861d17402e) in its first three clauses:
// layout.ts imported the record, and the game's file was not there. CURED by the commit after it: make.py writes
// the game's file (game_of, game_bytes), layout.ts imports it and builds its lots' pictures from it. MEASURED here
// (`FRAMES_LOAD=say` prints it): written with no space the record is 129,773 B and the game's file 45,333 B.
// The fourth is the bed, green before and after: what the layout knows of the lots and the frames is the record's.
// It is not about the view and lays no bed in the field. It types no number of the game: its two bounds are its
// own, named below.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import record from '../../../src/world/floors/frames.json';
import { LOTS, PACK, PAINTED_L, PART, UNDER } from '../../../src/world/floors/layout';
import { READ_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SRC = join(ROOT, 'src');
const RECORD = join(SRC, 'world', 'floors', 'frames.json');
const GAME = join(SRC, 'world', 'floors', 'frames.game.json');

/**
 * The most the game's file may weigh as the page's build carries it (JSON with no space), in bytes. The test's
 * own budget and no number of the game: the file the cure makes was reckoned at about 45,000 B before it was
 * built, and this leaves it a tenth to grow by before somebody must look.
 */
const GAME_MOST_B = 50_000;
/** And the most it may weigh as a share of the record written the same way: the test's own. */
const GAME_MOST_SHARE = 0.5;
/** The keys of the game's file, and of one lot in it: nothing else rides along. */
const GAME_KEYS = ['frames', 'lots', 'made_by', 'pack', 'part', 'tileL', 'under'];
const LOT_KEYS = ['group', 'hL', 'paintL2', 'parts', 'pieces', 'slabs', 'wL'];

interface GameFile {
  made_by: string; part: string; pack: string; tileL: number; under: string;
  frames: Record<string, [number, number]>;
  lots: { step: number[]; row: { group: string; pieces: number[]; slabs: number; paintL2: number; wL: number; hL: number; parts: [string, number, number][] }[] };
}
/** The bytes of a JSON as the page's build carries it: written with no space. */
const carried = (value: unknown): number => Buffer.byteLength(JSON.stringify(value), 'utf8');
/** Every .ts file under a folder. */
function tsFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tsFiles(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));
}
/** The JSON files a source file imports, as whole paths. */
function jsonImports(file: string): string[] {
  const text = readFileSync(file, 'utf8');
  return [...text.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+\.json)['"]/g)].map((m) => resolve(dirname(file), m[1]!));
}

describe('the page\'s first load carries of the floor\'s frames only what the game reads (row O3454; the lead\'s fb90)', () => {
  it('no code of the game imports the record frames.json', { timeout: READ_MS }, () => {
    const files = tsFiles(SRC);
    expect(files.length, 'the game\'s code is read').toBeGreaterThan(0);
    const who = files.filter((f) => jsonImports(f).includes(RECORD)).map((f) => f.slice(ROOT.length + 1));
    expect(who).toEqual([]);
  });

  it('the layout imports the game\'s file, and it is small: under the test\'s bound and under half the record', { timeout: READ_MS }, () => {
    expect(jsonImports(join(SRC, 'world', 'floors', 'layout.ts')), 'what layout.ts imports').toContain(GAME);
    expect(existsSync(GAME), 'src/world/floors/frames.game.json is there').toBe(true);
    const game = JSON.parse(readFileSync(GAME, 'utf8')) as GameFile;
    const bytes = { game: carried(game), record: carried(record) };
    if (process.env['FRAMES_LOAD'] === 'say') console.log(JSON.stringify({ ...bytes, game_as_it_lies: readFileSync(GAME).length, record_as_it_lies: readFileSync(RECORD).length }));
    expect(bytes.game, `the game's file as the build carries it, of a record of ${bytes.record} B`).toBeLessThanOrEqual(GAME_MOST_B);
    expect(bytes.game / bytes.record).toBeLessThanOrEqual(GAME_MOST_SHARE);
  });

  it('the game\'s file says what the record says of the frames and the lots, and nothing more', { timeout: READ_MS }, () => {
    expect(existsSync(GAME), 'src/world/floors/frames.game.json is there').toBe(true);
    const game = JSON.parse(readFileSync(GAME, 'utf8')) as GameFile;
    expect(Object.keys(game).sort()).toEqual(GAME_KEYS);
    expect({ made_by: game.made_by, part: game.part, pack: game.pack, tileL: game.tileL, under: game.under })
      .toEqual({ made_by: record.made_by, part: record.part, pack: record.pack, tileL: record.tileL, under: record.under });
    const frames = record.frames as unknown as Record<string, { wL: number; hL: number }>;
    expect(game.frames).toEqual(Object.fromEntries(Object.entries(frames).map(([name, f]) => [name, [f.wL, f.hL]])));
    expect(Object.keys(game.lots).sort()).toEqual(['row', 'step']);
    expect(game.lots.step).toEqual(record.lots.step);
    expect(game.lots.row.length).toBe(record.lots.row.length);
    for (const [i, lot] of record.lots.row.entries()) {
      const mine = game.lots.row[i]!;
      expect(Object.keys(mine).sort(), `lot ${i}`).toEqual(LOT_KEYS);
      expect({ ...mine, parts: undefined }, `lot ${i}`).toEqual({ group: lot.group, pieces: lot.pieces, slabs: lot.slabs, paintL2: lot.paintL2, wL: lot.wL, hL: lot.hL, parts: undefined });
      expect(mine.parts, `lot ${i}`).toEqual(lot.parts.map((p) => [p.frame, p.xL, p.yL]));
      // What is left out of a picture is said by its frame: nothing is lost.
      for (const p of lot.parts) expect([p.wL, p.hL], `lot ${i}, ${p.frame}`).toEqual([frames[p.frame]!.wL, frames[p.frame]!.hL]);
    }
  });

  it('the bed, green before and after: what the layout knows of the lots and the frames is the record\'s', { timeout: READ_MS }, () => {
    expect({ PART, PACK, PAINTED_L, UNDER }).toEqual({ PART: record.part, PACK: record.pack, PAINTED_L: record.tileL, UNDER: parseInt(record.under.slice(1), 16) });
    expect(LOTS.length).toBe(record.lots.row.length);
    for (const [i, lot] of record.lots.row.entries()) {
      const mine = LOTS[i]!;
      expect({ group: mine.group, pieces: [...mine.pieces], slabs: mine.slabs, paintL2: mine.paintL2, wL: mine.wL, hL: mine.hL }, `lot ${i}`)
        .toEqual({ group: lot.group, pieces: lot.pieces, slabs: lot.slabs, paintL2: lot.paintL2, wL: lot.wL, hL: lot.hL });
      expect(mine.parts.map((p) => ({ frame: p.frame, wL: p.wL, hL: p.hL, xL: p.xL, yL: p.yL })), `lot ${i}`).toEqual(lot.parts.map((p) => ({ frame: p.frame, wL: p.wL, hL: p.hL, xL: p.xL, yL: p.yL })));
    }
  });
});
