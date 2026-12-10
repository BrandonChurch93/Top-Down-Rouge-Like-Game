// ON WHICH ITEMS THE BIT `reduceMotion` STANDS, on the picture's seam (the lead's ruling ct40 of Dec 9, 2026,
// 9:24 PM MT on my point 6 of 9:21 PM MT, and his lend of this ONE sentence of src/contracts/world.ts): the
// sentence said "on the rider's item" alone. The lead's rows R211 and R212 of kit/REQUESTS.md order the bit on
// the thaw's item and on a held living body's item; his row R75 on every spark and ring, "ONLY if the scene
// sets the bit there today: read the scene, do not guess".
// READ in the scene under this head (src/scenes/level/model.ts, the ten places that write FLAG.reduceMotion;
// the same ten on main c0a13e39 and on the scene builder's 5b370430): the rider's item; every item of the
// kinds spark, ring and burst (the list STILLED, the two cues of an elite going and coming, the kegs) but
// the shuffle dust and the Badger's hoof dust; and every item of the kinds hazard and warning. That reading
// is no test of the scene: the scene's own tests hold it (tests/scenes/level/reduce-motion.test.ts).
// Held here: the sentence, clause by clause in its order; that the old words are gone; the words and kinds
// it names (by tsc); the plan's lines and the kit's rows it leans on. No rule reads the bit and no stored
// ride moves by it. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldFlags, WorldItem, WorldKind } from '../../../src/contracts/world';
import { THAWED_ITEM } from '../../../src/world/bodies/ice';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
const KIT = 'kit/REQUESTS.md';
const SETTINGS = 'game-plan/GAME-PLAN-settings.md';
const THAW_RULES = 'kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md';
/** The line of the bit: found by its name, so that its value is typed nowhere here. */
const BIT_LINE = /^ {2}readonly reduceMotion\?: \d+;$/;
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The kinds the sentence names: each a kind of the seam (held by tsc). */
const KINDS: readonly WorldKind[] = ['rider', 'spark', 'ring', 'burst', 'hazard', 'warning', 'status', 'enemy'];
/** The two words of a held body the sentence names: each a key of an item (held by tsc). */
const HELD: readonly (keyof WorldItem)[] = ['heldSince', 'heldUntil'];

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
const lines = read(FILE).split('\n');

/** The comment over the line of the bit, as one run of words: its stars, its ticks and its line ends taken out. */
function sentence(): string {
  const at = lines.findIndex((l) => BIT_LINE.test(l));
  expect(at, `the line of the bit in ${FILE}`).toBeGreaterThan(NONE);
  let from = at;
  while (from > NONE && lines[from] !== '  /**') from -= ONCE;
  return lines.slice(from, at).join('\n').replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The number of the one line of a file that holds some words, counted from one. */
function lineOf(file: string, words: string): number {
  const found = read(file).split('\n').map((row, i) => (row.includes(words) ? i + ONCE : NONE)).filter((n) => n > NONE);
  expect(found.length, `${words} in ${file}`).toBe(ONCE);
  return found[NONE]!;
}

describe('WorldFlags.reduceMotion: the items that say the player\'s word on motion', () => {
  it('the bit stands once, and it is optional still (held by tsc)', () => {
    expect(lines.filter((l) => BIT_LINE.test(l)).length).toBe(ONCE);
    const optional: undefined extends WorldFlags['reduceMotion'] ? true : false = true;
    const bit: NonNullable<WorldFlags['reduceMotion']> extends number ? true : false = true;
    expect([optional, bit]).toEqual([true, true]);
  });

  it('the sentence names each item that says the bit, in its order, and that no other does', () => {
    const said = sentence();
    const bounds = [
      'Reduce Motion is on',
      'in every picture drawn while the player\'s option is on, and in none drawn while it is off',
      'on the rider\'s item, hit or not (kit/REQUESTS.md R63)',
      'on every item of the kinds spark, ring and burst but the shuffle dust and the Badger\'s hoof dust, two rings that say no such bit (kit/REQUESTS.md R75, "every spark and ring")',
      `on every item of the kinds hazard and warning (game-plan/GAME-PLAN-settings.md l.${lineOf(SETTINGS, '| Danger mark interior motion |')}, "Danger mark interior motion")`,
      `on the thaw's item, the status ${THAWED_ITEM.look} (kit/REQUESTS.md R211)`,
      `and on a held living body's item, the one that says ${HELD[NONE]} and ${HELD[ONCE]} (kit/REQUESTS.md R212; kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.${lineOf(THAW_RULES, 'Under Reduce Motion the telling is a still change and no shake.')}, "Under Reduce Motion the telling is a still change and no shake.")`,
      'On no other item',
      'A painter reads it and stills what it moves; no rule reads it',
      'Optional only until FLAG of src/world/index.ts carries the value too',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
  });

  it('the words that named the rider\'s item alone are gone', () => {
    expect(sentence()).not.toContain('on the rider\'s item, in every picture drawn while the player\'s option is on, hit or not.');
  });

  it('the kinds and the words the sentence names are the seam\'s own (held by tsc), and the thaw\'s item is a status', () => {
    const said = sentence();
    for (const kind of KINDS.filter((k) => k !== 'enemy')) expect(said, kind).toContain(kind);
    expect(THAWED_ITEM.kind).toBe(KINDS.find((k) => k === 'status'));
    expect(HELD.length).toBeGreaterThan(ONCE);
  });

  it('the kit\'s rows the sentence leans on stand: R63 the rider\'s word, R75 every spark and ring', () => {
    const rows = read(KIT).split('\n');
    const r63 = rows.filter((row) => row.startsWith('| R63 |'));
    const r75 = rows.filter((row) => row.startsWith('| R75 |'));
    expect(r63.length).toBe(ONCE);
    expect(r75.length).toBe(ONCE);
    expect(r63[NONE]).toContain('a word while Reduce Motion is on');
    expect(r75[NONE]).toContain('The scene sets FLAG.reduceMotion on the item of every spark and ring while the option is on, as it does on the rider\'s.');
  });
});
