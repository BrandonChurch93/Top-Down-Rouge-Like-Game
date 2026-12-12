// WHAT THE KNIGHT ON THE LOADOUT'S PLINTH STILL LACKS (the keeper's LOT RU of Dec 12, 2026, 1:08 AM MT, on the rows
// O1568 and O1570: "write the recipe of the second painted side as you would paint it, and a failing test by the
// register that names what is missing on the plinth (the hooves' picture stands in no pack and is bound nowhere, by
// your own line), red first, so the paint is one step the hour the sample is back"). The list and the recipe lie in
// `assets-src/rider/plinth/owed.json`, the words of the one take in `assets-src/rider/prompts/t13_left_side.txt`.
// NO TAKE AND NO PICTURE IS MADE HERE: under the guard nothing new is painted before Brandon has approved the look
// sample. The first group holds the list and the recipe as they are written. The second group is WANTED, NOT SO
// TODAY: each of its tests is marked to fail and has its row in tests/tools/skips.list.ts; the day a thing stands,
// its test passes, the runner calls that a fault, and the mark and the row go in the same hand-in.
// NOT MINE AND NOT TOUCHED: the pack and its recipe (the sheets' builder's), the binder (the app's builder's).
// WHEN THE PACK TAKES THE SHADE UNDER EACH HOOF, the first clause of tests/world/rider/plinth-hooves.test.ts (the
// pack holds the old picture and not the new) turns with it, in the same hand-in.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are
// read from the disk; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/plinth';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

interface Passed { file: string; sha256?: string; gitBlob?: string; made?: string }
interface Owed {
  rows: string[];
  pack: { file: string; recipe: string; name: string };
  shade: { row: string; file: string; facts: string; replaces: string; lacks: string };
  secondSide: {
    row: string; looks: string; file: string; facts: string; script: string; lacks: string;
    byScript: { take: string; mirrored: string[]; knight: { file: string; sha256: string; marks: string }; lance: { cutFrom: string; sha256: string } };
    byTake: { take: string; prompt: string; tool: string; model: string; background: string; passedIn: Passed[] };
  };
  stops: { row: string; source: { file: string; reads: string }; lacks: string; list: { stop: string; file: string }[] };
}
const owed = json<Owed>(`${AT}/owed.json`);
const first = json<{ file: string; width: number; height: number; sha256: string; looks: string; keys: Record<string, string> }>(`${AT}/plinth.json`);
const pack = json<{ pictures: Record<string, string>; sheets: { name: string }[] }>(owed.pack.file);
/** A whole turn, in degrees: a unit of angle, not a number of the game. */
const WHOLE_TURN_DEG = 360;
/** The model no take may name (the lead's rule of the pictures). */
const NEVER = 'seedream_5';
/** How many stops a whole turn has, by the step the screens' data names for one tap of an arrow. */
const stopsOfTheTurn = (): number => {
  const step = new RegExp(owed.stops.source.reads).exec(read(owed.stops.source.file).toString('utf8'));
  expect(step, owed.stops.source.file).not.toBeNull();
  return WHOLE_TURN_DEG / Number(step![1]);
};

describe('what the knight on the plinth lacks: the list and the recipe, held as they are written', () => {
  it('answers the two rows of the plinth and says of each thing what it lacks', () => {
    expect(owed.rows).toEqual(['O1568', 'O1570']);
    expect(owed.stops.row).toBe('O1568');
    for (const row of [owed.shade.row, owed.secondSide.row]) expect(row.startsWith('O1570')).toBe(true);
    for (const lacks of [owed.shade.lacks, owed.secondSide.lacks, owed.stops.lacks]) expect(lacks.length).toBeGreaterThan(0);
  });

  it('names the pack by the file and the name under which the picture that stands today is held', () => {
    expect(pack.pictures[`${AT}/${first.file}`]).toBe(first.sha256);
    expect(pack.sheets.some((s) => s.name === owed.pack.name)).toBe(true);
    expect(has(owed.pack.recipe)).toBe(true);
    expect(owed.shade.replaces).toBe(first.file);
  });

  it('lists as many stops as a whole turn has by the step the data of the screens names, no stop and no file twice, his right side first and the picture that stands', () => {
    const list = owed.stops.list;
    expect(list).toHaveLength(stopsOfTheTurn());
    expect(new Set(list.map((s) => s.stop)).size).toBe(list.length);
    expect(new Set(list.map((s) => s.file)).size).toBe(list.length);
    expect(first.looks).toBe('right');
    expect(list[0]!.file).toBe(first.file);
    expect(list.map((s) => s.file)).toContain(owed.secondSide.file);
  });

  it('lays his second side by a script from pictures that stand in the tree byte for byte: the keys of his first side mirrored, the knight without his lance, the lance cut from his key', () => {
    const by = owed.secondSide.byScript;
    expect(owed.secondSide.looks).toBe('left');
    expect(owed.secondSide.file).not.toBe(first.file);
    expect(by.take).toBe('none');
    const keys = Object.keys(first.keys);
    for (const name of by.mirrored) expect(keys.some((k) => k.endsWith(`/${name}.png`)), name).toBe(true);
    expect(sha(by.knight.file)).toBe(by.knight.sha256);
    expect(has(by.knight.marks)).toBe(true);
    expect(sha(by.lance.cutFrom)).toBe(by.lance.sha256);
    expect(keys).toContain(by.lance.cutFrom);
  });

  it('holds the words of the one take it may ask, with the tool and the model named and never the forbidden one, on a clear ground', () => {
    const take = owed.secondSide.byTake;
    expect(has(take.prompt)).toBe(true);
    expect(take.tool.length).toBeGreaterThan(0);
    expect(take.model.length).toBeGreaterThan(0);
    expect(take.model).not.toBe(NEVER);
    expect(take.background).toBe('transparent');
    const words = read(take.prompt).toString('utf8');
    for (const said of ['HIS LEFT SIDE', 'FAR SIDE', 'HOLDING THE REINS', 'transparent background']) expect(words, said).toContain(said);
  });

  it('passes into that take the pictures its words count, and each one that stands today is its file byte for byte', () => {
    const take = owed.secondSide.byTake;
    const words = read(take.prompt).toString('utf8');
    for (let n = 1; n <= take.passedIn.length; n += 1) expect(words, `Image ${n}`).toContain(`Image ${n} `);
    expect(words).not.toContain(`Image ${take.passedIn.length + 1} `);
    for (const p of take.passedIn) {
      if (p.sha256 !== undefined) expect(sha(p.file), p.file).toBe(p.sha256);
      else expect((p.gitBlob ?? p.made ?? '').length, p.file).toBeGreaterThan(0);
    }
  });
});

describe('what the knight on the plinth lacks: WANTED, NOT SO TODAY', () => {
  it.fails('WANTED, NOT SO TODAY (O1570 (4); waits on the look sample): the pack of the menus holds the knight with the shade under each hoof', () => {
    const shade = json<{ file: string; sha256: string }>(`${AT}/${owed.shade.facts}`);
    expect(shade.file).toBe(owed.shade.file);
    expect(pack.pictures[`${AT}/${owed.shade.file}`]).toBe(shade.sha256);
  });

  it.fails('WANTED, NOT SO TODAY (O1570 (5); waits on the look sample): his left side is a painted picture of its own, as large as his right side', () => {
    const file = `${AT}/${owed.secondSide.file}`;
    expect(has(file), file).toBe(true);
    const p = decodePng(read(file), file) as { width: number; height: number };
    expect([p.width, p.height]).toEqual([first.width, first.height]);
  });

  it.fails('WANTED, NOT SO TODAY (O1570 (5); waits on the look sample): the pack of the menus holds his left side', () => {
    expect(pack.pictures[`${AT}/${owed.secondSide.file}`]).toBeDefined();
  });

  it.fails('WANTED, NOT SO TODAY (O1568; waits on the look sample): every stop of the turn has a picture of its own', () => {
    const none = owed.stops.list.filter((s) => !has(`${AT}/${s.file}`)).map((s) => s.stop);
    expect(none).toEqual([]);
  });
});
