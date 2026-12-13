// WHAT THE KNIGHT ON THE LOADOUT'S PLINTH STILL LACKS (the keeper's LOT RU of Dec 12, 2026, 1:08 AM MT, on the rows
// O1568 and O1570: "write the recipe of the second painted side as you would paint it, and a failing test by the
// register that names what is missing on the plinth (the hooves' picture stands in no pack and is bound nowhere, by
// your own line), red first, so the paint is one step the hour the sample is back"). The list and the recipe lie in
// `assets-src/rider/plinth/owed.json`, the words of the one take in `assets-src/rider/prompts/t13_left_side.txt`.
// ADDED Dec 12, 2026, on the keeper's line of 1:33 AM MT (floor reader 2's measure: the arrows of the Loadout turn
// nothing): what each stop needs (painted, a script, a take), the words of the one take of a first look in
// `assets-src/rider/prompts/t14_turn_first_look.txt`, and what the binder says of the turn today.
// ADDED Dec 12, 2026, row O1569 (he holds the lance whatever starter is chosen), by the painter's own pick of the
// next row: the starters are read from the data and never typed; the words of the one take of a first look lie in
// `assets-src/rider/prompts/t15_weapons_first_look.txt`; the fifth WANTED, NOT SO TODAY has its row in the kept list.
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
import { catalogue, unlockOf } from '../../../src/data/index';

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
  stops: {
    row: string; source: { file: string; reads: string }; lacks: string; list: { stop: string; file: string; by: string; script?: string }[];
    today: { file: string; says: string; measured: string }; order: string; fit: string; waits: string;
    firstLook: { take: string; prompt: string; tool: string; model: string; background: string; passedIn: Passed[]; kept: string };
    takes: { after: string; each: string; words: string; count: string };
  };
}
interface FirstLook { take: string; prompt: string; tool: string; model: string; background: string; passedIn: Passed[]; kept: string }
interface Weapons {
  row: string; source: { file: string; says: string }; group: string; held: string; lacks: string; each: string;
  base: { file: string; sha256: string }; list: { starter: string; file: string; hold: string }[]; holdIsAPick: string;
  firstLook: FirstLook; takes: { after: string; each: string; words: string; count: string }; waits: string;
}
const owed = json<Owed & { weapons: Weapons }>(`${AT}/owed.json`);
/** The starters of the Loadout as the data tells them (as `STARTERS` of src/ui/binders/loadout.ts reads them): the weapons of the Store's list, in its order, that the data marks a starter. */
const startersOfTheData = (): string[] => (catalogue[owed.weapons.group]?.order ?? []).filter((id) => unlockOf(id).starter);
const first = json<{ file: string; width: number; height: number; sha256: string; looks: string; keys: Record<string, string> }>(`${AT}/plinth.json`);
const pack = json<{ pictures: Record<string, string>; sheets: { name: string }[] }>(owed.pack.file);
/** A whole turn, in degrees: a unit of angle, not a number of the game. */
const WHOLE_TURN_DEG = 360;
/** The model no take may name (the lead's rule of the pictures). */
const NEVER = 'seedream_5';
/** The ways a stop's picture is made: it stands painted, a script lays it with no take, or a take of its own paints it. */
const BY = { painted: 'painted', script: 'script', take: 'take' } as const;
/** The words of a take name the pictures passed in by their place, `Image 1 ` on: each place is named and none beyond. */
const countsItsPictures = (words: string, passedIn: Passed[]): void => {
  for (let n = 1; n <= passedIn.length; n += 1) expect(words, `Image ${n}`).toContain(`Image ${n} `);
  expect(words).not.toContain(`Image ${passedIn.length + 1} `);
  for (const p of passedIn) {
    if (p.sha256 !== undefined) expect(sha(p.file), p.file).toBe(p.sha256);
    else expect((p.gitBlob ?? p.made ?? '').length, p.file).toBeGreaterThan(0);
  }
};
/** How many stops a whole turn has, by the step the screens' data names for one tap of an arrow. */
const stopsOfTheTurn = (): number => {
  const step = new RegExp(owed.stops.source.reads).exec(read(owed.stops.source.file).toString('utf8'));
  expect(step, owed.stops.source.file).not.toBeNull();
  return WHOLE_TURN_DEG / Number(step![1]);
};

describe('what the knight on the plinth lacks: the list and the recipe, held as they are written', () => {
  it('answers the rows of the plinth and says of each thing what it lacks', () => {
    expect(owed.rows).toEqual(['O1568', 'O1569', 'O1570']);
    expect(owed.weapons.row).toBe('O1569');
    expect(owed.weapons.lacks.length).toBeGreaterThan(0);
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
    countsItsPictures(read(take.prompt).toString('utf8'), take.passedIn);
  });

  it('says of today what the binder of the Loadout says of itself: the turn is not shown (the keeper\'s line of Dec 12, 2026, 1:33 AM MT, on floor reader 2\'s measure)', () => {
    expect(read(owed.stops.today.file).toString('utf8')).toContain(owed.stops.today.says);
    expect(owed.stops.today.measured.length).toBeGreaterThan(0);
    for (const said of [owed.secondSide.lacks, owed.stops.lacks]) expect(said).not.toContain('by the mirror');
  });

  it('says of every stop how its picture is made: the first stands painted, his left side is laid by the script of his second side, every other waits on a take of its own after the first look', () => {
    const list = owed.stops.list;
    for (const s of list) expect(Object.values(BY) as string[], s.stop).toContain(s.by);
    expect(list.filter((s) => s.by === BY.painted).map((s) => s.file)).toEqual([first.file]);
    const scripted = list.filter((s) => s.by === BY.script);
    expect(scripted.map((s) => s.file)).toEqual([owed.secondSide.file]);
    expect(scripted[0]!.script).toBe(owed.secondSide.script);
    expect(list.filter((s) => s.by === BY.take)).toHaveLength(list.length - 1 - scripted.length);
    for (const said of [owed.stops.order, owed.stops.fit, owed.stops.waits, owed.stops.takes.after, owed.stops.takes.each, owed.stops.takes.words, owed.stops.takes.count]) expect(said.length).toBeGreaterThan(0);
  });

  it('holds the words of the one take of a first look at the stops no picture holds, a figure a stop that waits on a take, the tool and the model named and never the forbidden one, on a clear ground, kept out of the game', () => {
    const look = owed.stops.firstLook;
    expect(look.take).not.toBe(owed.secondSide.byTake.take);
    expect(has(look.prompt)).toBe(true);
    expect(look.tool.length).toBeGreaterThan(0);
    expect(look.model.length).toBeGreaterThan(0);
    expect(look.model).not.toBe(NEVER);
    expect(look.background).toBe('transparent');
    expect(look.kept.length).toBeGreaterThan(0);
    const words = read(look.prompt).toString('utf8');
    const figures = words.split('\n').filter((l) => l.startsWith('- '));
    expect(figures).toHaveLength(owed.stops.list.filter((s) => s.by === BY.take).length);
    for (const said of ['STANDING STILL', 'RIGHT hand', 'holds the reins', 'transparent background']) expect(words, said).toContain(said);
    countsItsPictures(words, look.passedIn);
  });

  it('lists a picture for every starter of the data that is not the one he holds, in the data\'s order, no starter and no file twice, on the knight that holds no lance', () => {
    const w = owed.weapons;
    const starters = startersOfTheData();
    expect(starters).toContain(w.held);
    expect(w.list.map((x) => x.starter)).toEqual(starters.filter((id) => id !== w.held));
    expect(new Set(w.list.map((x) => x.file)).size).toBe(w.list.length);
    for (const x of w.list) { expect(x.hold.length, x.starter).toBeGreaterThan(0); expect(owed.stops.list.map((s) => s.file)).not.toContain(x.file); }
    expect(read(w.source.file).toString('utf8')).toContain(w.source.says);
    expect(sha(w.base.file)).toBe(w.base.sha256);
    for (const said of [w.each, w.holdIsAPick, w.waits, w.takes.after, w.takes.each, w.takes.words, w.takes.count]) expect(said.length).toBeGreaterThan(0);
  });

  it('holds the words of the one take of a first look at him with each such starter, a figure a starter and no lance, the tool and the model named and never the forbidden one, on a clear ground, kept out of the game', () => {
    const look = owed.weapons.firstLook;
    expect([owed.secondSide.byTake.take, owed.stops.firstLook.take]).not.toContain(look.take);
    expect(has(look.prompt)).toBe(true);
    expect(look.tool.length).toBeGreaterThan(0);
    expect(look.model.length).toBeGreaterThan(0);
    expect(look.model).not.toBe(NEVER);
    expect(look.background).toBe('transparent');
    expect(look.kept.length).toBeGreaterThan(0);
    const words = read(look.prompt).toString('utf8');
    expect(words.split('\n').filter((l) => l.startsWith('- '))).toHaveLength(owed.weapons.list.length);
    for (const said of ['STANDING STILL', 'THERE IS NO LANCE', 'holds the reins', 'transparent background']) expect(words, said).toContain(said);
    countsItsPictures(words, look.passedIn);
  });
});

describe('what the knight on the plinth lacks: WANTED, NOT SO TODAY', () => {
  it.fails('WANTED, NOT SO TODAY (O1570 (4); waits on the look sample): the pack of the menus holds the knight with the shade under each hoof', () => {
    const shade = json<{ file: string; sha256: string }>(`${AT}/${owed.shade.facts}`);
    expect(shade.file).toBe(owed.shade.file);
    expect(pack.pictures[`${AT}/${owed.shade.file}`]).toBe(shade.sha256);
  });

  // TURNED Dec 12, 2026 (the keeper's PICK 1586, row O1570 (5)): his left side stands, a working picture laid by the
  // script of the recipe and by no take (tests/world/rider/plinth-left.test.ts holds what it is). The mark to fail and
  // its row of tests/tools/skips.list.ts went out in the same hand-in. It is NOT approved and in no pack: the next
  // clause stays wanted.
  it('STANDS SINCE Dec 12, 2026 (O1570 (5)): his left side is a picture of its own, as large as his right side', () => {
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

  it.fails('WANTED, NOT SO TODAY (O1569; waits on the look sample): he has a picture with every starter that is not the lance', () => {
    const none = owed.weapons.list.filter((x) => !has(`${AT}/${x.file}`)).map((x) => x.starter);
    expect(none).toEqual([]);
  });
});
