// THE KNIGHT ON THE LOADOUT'S PLINTH, HIS LEFT SIDE: A WORKING PICTURE LAID BY A SCRIPT AND BY NO TAKE (the mapper's
// row O1570 (5); the recipe of `assets-src/rider/plinth/owed.json`, secondSide.byScript; the keeper's PICK 1586 of
// Dec 12, 2026, 6:41 PM MT: "what is left of it past plinth-owed.test.ts ...: build it, the failing test first where
// one can stand, by rule 24 inside your own folders").
// WRITTEN RED FIRST: on the tree before the picture every clause here fails, since neither the picture nor its facts
// stand. The script is `assets-src/rider/plinth/left.py`; the picture `knight-plinth-left.png`; its facts
// `plinth-left.json`; the sheet's words `left-sheet.json`.
// WHAT IS HELD: the picture is the file its facts name and as large as his right side; it is said to be what it is (a
// working picture, not approved, by no take, in no pack) and the pack of the menus holds none of its name; it is made
// from the pictures the recipe names, each the tree's file byte for byte; he stands where the first stands (the
// hooves' middle on the first's column, the lowest hoof on the first's row, the hooves' rows the first's mirror pixel
// for pixel); it is NOT the plain mirror of his right side, and the lance's tip stands where the mirror's tip stands
// while a part of the lance lies behind him; the sheet of the four windows is the file its facts name, under the
// proofs' most bytes, and its words say the picture is not approved and name what a fresh eye would fault.
// WHAT IS NOT HELD: how he reads to an eye (the sheet's matter, and Brandon's); the pack and the binder, which are not
// the painter's. When the pack takes this picture the first clause's last line turns with it, in the same hand-in.
// No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and two pictures are compared pixel by pixel; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/plinth';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');
interface Png { width: number; height: number; data: Uint8Array }
const png = (rel: string): Png => decodePng(read(rel), rel) as Png;

interface Owed {
  pack: { file: string };
  shade: { replaces: string };
  secondSide: {
    looks: string; file: string; facts: string; script: string; lacks: string;
    stands?: { file: string; by: string; approved: boolean; inAPack: boolean; sheetWords: string };
    byScript: { take: string; mirrored: string[]; knight: { file: string; sha256: string }; lance: { cutFrom: string; sha256: string } };
  };
}
interface First { file: string; width: number; height: number; sha256: string; hoovesRow: number; hoovesRows: number; hoovesMiddleX: number; keys: Record<string, string> }
interface Facts {
  file: string; width: number; height: number; sha256: string; looks: string; approved: boolean; inAPack: boolean; take: string; madeBy: string;
  hoovesRow: number; hoovesRows: number; hoovesMiddleX: number; pxThatDifferFromTheMirror: number;
  lance: { paintPx: number; showsPx: number; frontPx: number; frontOnThePaintedFrontPx: number };
  madeFrom: Record<string, string>;
  windows: Record<string, { scale: number }>;
  sheet?: { file: string; bytes: number; sha256: string; windows: Record<string, { pxThatDifferFromTheMirror: number }> };
}
const owed = json<Owed>(`${AT}/owed.json`);
const first = json<First>(`${AT}/plinth.json`);
const LEFT = `${AT}/${owed.secondSide.facts}`;
const facts = has(LEFT) ? json<Facts>(LEFT) : undefined;
/** The alpha from which a pixel counts as paint: half of the whole, a unit of the picture and not a number of the game. */
const PAINT = 128;
/** One pixel: the room a soft edge may stand off by, a unit of the picture. */
const ONE = 1;
/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'];

const at = (p: Png, x: number, y: number): number => (y * p.width + x) * 4;
/** How many pixels of `a` differ from the mirror of `b` in the rows from `from` on, by any channel. */
function differFromTheMirror(a: Png, b: Png, from = 0): number {
  let n = 0;
  for (let y = from; y < a.height; y += 1) {
    for (let x = 0; x < a.width; x += 1) {
      const i = at(a, x, y), j = at(b, b.width - 1 - x, y);
      if (a.data[i] !== b.data[j] || a.data[i + 1] !== b.data[j + 1] || a.data[i + 2] !== b.data[j + 2] || a.data[i + 3] !== b.data[j + 3]) n += 1;
    }
  }
  return n;
}
/** The leftmost painted column of a picture's upper half and the mean row of its paint there: the lance's tip of a knight who looks left. */
function tipOf(p: Png, mirrored: boolean): { x: number; y: number } | undefined {
  const half = Math.floor(p.height / 2);
  for (let x = 0; x < p.width; x += 1) {
    let rows = 0, sum = 0;
    for (let y = 0; y < half; y += 1) {
      if (p.data[at(p, mirrored ? p.width - 1 - x : x, y) + 3]! >= PAINT) { rows += 1; sum += y; }
    }
    if (rows > 0) return { x, y: sum / rows };
  }
  return undefined;
}

describe('the knight on the plinth, his left side: a working picture laid by a script and by no take', () => {
  it('stands as the file its facts name, byte for byte, as large as his right side; it is said to be a working picture, not approved, by the list\'s script and by no take; and the pack of the menus holds none of its name', () => {
    expect(facts, LEFT).toBeDefined();
    expect(facts!.file).toBe(owed.secondSide.file);
    expect(facts!.file).not.toBe(first.file);
    expect(sha(`${AT}/${facts!.file}`)).toBe(facts!.sha256);
    const p = png(`${AT}/${facts!.file}`);
    expect([p.width, p.height]).toEqual([first.width, first.height]);
    expect([facts!.width, facts!.height]).toEqual([first.width, first.height]);
    expect(facts!.looks).toBe(owed.secondSide.looks);
    expect(facts!.approved).toBe(false);
    expect(facts!.take).toBe(owed.secondSide.byScript.take);
    expect(facts!.madeBy).toBe(owed.secondSide.script);
    expect(has(`${AT}/${owed.secondSide.script}`), owed.secondSide.script).toBe(true);
    expect(facts!.inAPack).toBe(false);
    const pack = json<{ pictures: Record<string, string> }>(owed.pack.file).pictures;
    expect(Object.keys(pack).some((k) => k.endsWith(facts!.file))).toBe(false);
  });

  it('is made from the pictures the recipe names and from his right side as it stands, each the tree\'s file byte for byte', () => {
    expect(facts, LEFT).toBeDefined();
    const by = owed.secondSide.byScript;
    const from = Object.keys(facts!.madeFrom);
    expect(from).toContain(by.knight.file);
    expect(facts!.madeFrom[by.knight.file]).toBe(by.knight.sha256);
    expect(from).toContain(by.lance.cutFrom);
    expect(facts!.madeFrom[by.lance.cutFrom]).toBe(by.lance.sha256);
    expect(facts!.madeFrom[`${AT}/${first.file}`]).toBe(first.sha256);
    for (const name of by.mirrored) expect(from.some((k) => k.endsWith(`/${name}.png`)), name).toBe(true);
    // the knight's own key is among them once, as the picture the lance is cut from: the left side lays the knight without it
    expect(from).toHaveLength(by.mirrored.length + 3);
    for (const [file, was] of Object.entries(facts!.madeFrom)) expect(sha(file), file).toBe(was);
    // and every key of the horse and the cape is the one the first side was laid from
    for (const file of from.filter((k) => by.mirrored.some((name) => k.endsWith(`/${name}.png`)))) expect(first.keys[file], file).toBe(facts!.madeFrom[file]);
  });

  it('stands where his right side stands: the hooves\' middle on the first\'s column, the lowest hoof on the first\'s row, and the hooves\' rows the first\'s mirror pixel for pixel', () => {
    expect(facts, LEFT).toBeDefined();
    expect(facts!.hoovesMiddleX).toBe(first.hoovesMiddleX);
    expect(facts!.hoovesRow).toBe(first.hoovesRow);
    expect(facts!.hoovesRows).toBe(first.hoovesRows);
    const a = png(`${AT}/${facts!.file}`), b = png(`${AT}/${first.file}`);
    expect(differFromTheMirror(a, b, first.hoovesRow - first.hoovesRows + 1)).toBe(0);
  });

  it('is not the plain mirror of his right side, by the count its facts name', () => {
    expect(facts, LEFT).toBeDefined();
    const a = png(`${AT}/${facts!.file}`), b = png(`${AT}/${first.file}`);
    const differ = differFromTheMirror(a, b);
    expect(differ).toBeGreaterThan(0);
    expect(differ).toBe(facts!.pxThatDifferFromTheMirror);
  });

  it('carries the lance on his far side: its tip stands where the mirror\'s tip stands, a part of it shows and a part lies behind him, and laid back it lies on its own painted front', () => {
    expect(facts, LEFT).toBeDefined();
    const mine = tipOf(png(`${AT}/${facts!.file}`), false), theirs = tipOf(png(`${AT}/${first.file}`), true);
    expect(mine).toBeDefined();
    expect(theirs).toBeDefined();
    expect(Math.abs(mine!.x - theirs!.x)).toBeLessThanOrEqual(ONE);
    expect(Math.abs(mine!.y - theirs!.y)).toBeLessThanOrEqual(ONE);
    expect(facts!.lance.showsPx).toBeGreaterThan(0);
    expect(facts!.lance.showsPx).toBeLessThan(facts!.lance.paintPx);
    expect(facts!.lance.frontOnThePaintedFrontPx).toBeGreaterThan(0);
    expect(facts!.lance.frontOnThePaintedFrontPx).toBeLessThanOrEqual(facts!.lance.frontPx);
    // more of its front lies on the painted front than off it
    expect(facts!.lance.frontOnThePaintedFrontPx).toBeGreaterThan(facts!.lance.frontPx - facts!.lance.frontOnThePaintedFrontPx);
  });

  it('has its sheet in the four windows: the file its facts name, under the proofs\' most bytes, the left side differing from the plain mirror in every window; its words say the picture is not approved and name what a fresh eye would fault', () => {
    expect(facts, LEFT).toBeDefined();
    expect(Object.keys(facts!.windows).sort()).toEqual([...FAMILIES].sort());
    expect(facts!.sheet, 'the sheet').toBeDefined();
    const sheet = facts!.sheet!;
    const file = join(AT, sheet.file);
    expect(has(file), file).toBe(true);
    expect(sha(file)).toBe(sheet.sha256);
    expect(read(file).length).toBe(sheet.bytes);
    expect(sheet.bytes).toBeLessThan(MOST_BYTES);
    expect(/^Dusk Knight - .+ - \d+x\d+\.jpg$/.test(sheet.file.split('/').pop()!), sheet.file).toBe(true);
    expect(Object.keys(sheet.windows).sort()).toEqual([...FAMILIES].sort());
    for (const family of FAMILIES) expect(sheet.windows[family]!.pxThatDifferFromTheMirror, family).toBeGreaterThan(0);
    expect(owed.secondSide.stands, 'owed.json, secondSide.stands').toBeDefined();
    const words = json<{ title: string; file: string; says: string; faults: string }>(`${AT}/${owed.secondSide.stands!.sheetWords}`);
    expect(sheet.file).toContain(words.file);
    expect(`${words.title} ${words.says}`).toContain('NOT APPROVED');
    expect(words.faults.length).toBeGreaterThan(0);
  });

  it('is told by the list of what the plinth lacks as it stands: a working picture by the script, not approved, in no pack; and the list no longer says no picture of his left side stands', () => {
    expect(facts, LEFT).toBeDefined();
    const stands = owed.secondSide.stands;
    expect(stands, 'owed.json, secondSide.stands').toBeDefined();
    expect(stands!.file).toBe(facts!.file);
    expect(stands!.by).toBe(owed.secondSide.script);
    expect(stands!.approved).toBe(facts!.approved);
    expect(stands!.inAPack).toBe(facts!.inAPack);
    expect(owed.secondSide.lacks.length).toBeGreaterThan(0);
    expect(owed.secondSide.lacks).not.toContain('no picture of his left side is painted');
  });
});
