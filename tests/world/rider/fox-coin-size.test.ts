// THE SHEET OF O2648 AND ITS RECORD STAND TO THE PART (the Fox Plunder-Rider's one laid coin judged at the size of the
// game beside the coins his keys had painted: assets-src/body-la1-fox-plunder-rider/coin-size-sheet.py).
// The sheet is a look and no test judges it. What this file holds is that the record beside it is the record of THAT
// sheet and of THIS part: the sheet lies in proof/ with the bytes and the sum the record names, under the proof's
// limit; the coin the record measured is the coin the index names; every painted piece it measured is of a key
// whose index hangs coins; and its counts are one count. It types no size, no count and no place: each is read from
// the record, the index or the script's own picks.
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join('assets-src', 'body-la1-fox-plunder-rider');

interface Piece { key: string; px: [number, number]; solid: number; coinsOfIt: number }
interface Record_ {
  before: string;
  coin: { frame: string };
  painted: { keys: number; pieces: number; ofOneCoin: number; longerSideOfThePackToTheWholePx: Record<string, number>; withinOnePxOfIt: number; every: Piece[] };
  sheet: { file: string; bytes: number; sha256: string };
}
interface Index { keys: Record<string, { coins?: unknown[] }>; coins: { frame: string } }
interface Pick { before: string; most: number }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const record = json<Record_>(join(DIR, 'proof', 'coin-size-sheet.json'));
const index = json<Index>(join(DIR, 'keys', 'index.json'));
const pick = json<Pick>(join(DIR, 'coin-size-sheet.json'));

describe("the Fox Plunder-Rider's one laid coin at the size of the game: the sheet and its record", () => {
  it('holds in proof/ the sheet its record names, byte for byte, under the limit of a proof', () => {
    const file = join(ROOT, DIR, 'proof', record.sheet.file);
    const bytes = readFileSync(file);
    expect(statSync(file).size).toBe(record.sheet.bytes);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(record.sheet.sha256);
    expect(record.sheet.bytes).toBeLessThanOrEqual(pick.most);
  });

  it("measured the index's own coin against the keys the index hangs coins on, from the sha its picks name, and its counts are one count", () => {
    expect(record.coin.frame).toBe(index.coins.frame);
    expect(record.before).toBe(pick.before);
    const hang = Object.keys(index.keys).filter((k) => (index.keys[k]!.coins ?? []).length > 0);
    expect(record.painted.keys).toBe(hang.length);
    expect(record.painted.every.length).toBe(record.painted.pieces);
    for (const p of record.painted.every) expect(hang, `${p.key} hangs no coin by the index`).toContain(p.key);
    const single = record.painted.every.filter((p) => p.coinsOfIt === 1).length;
    expect(single).toBe(record.painted.ofOneCoin);
    const counted = Object.values(record.painted.longerSideOfThePackToTheWholePx).reduce((a, b) => a + b, 0);
    expect(counted).toBe(record.painted.ofOneCoin);
    expect(record.painted.withinOnePxOfIt).toBeLessThanOrEqual(record.painted.ofOneCoin);
    // every place the index names is of a piece the record measured: a piece of two coins that touch counts both
    const places = hang.reduce((n, k) => n + index.keys[k]!.coins!.length, 0);
    expect(record.painted.every.reduce((n, p) => n + p.coinsOfIt, 0)).toBe(places);
  });
});
