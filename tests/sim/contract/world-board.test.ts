// THE BOXES OF ONE CAST AS ONE BOARD, on the picture's seam (row O2228 of work/OWED.md, the lead's thing 173
// of Dec 9, 2026, 3:31 AM MT: "the scene hands the boxes of one cast as one board, as the discs of a cast
// are handed"; his yes and the lend of src/contracts/world.ts in his ct38 of 7:35 PM MT; the scene
// builder's word of 6:30 PM MT, "The names and the shapes are yours"): `WorldItem.board`. The plan's case
// is the Dawn Archon's Marble Sentence (game-plan/ENEMIES-lords.md, "Lock four adjacent 2.25 L square
// slabs in a checkerboard"): four boxes that a painter is to lay under one outline.
// Held here: the word's form (by tsc too: a box of it is the rules' BoxShape less its kind), its place
// right behind `entryForm`, its sentence with the plan's line, and that the sentence of `cast`, which it
// is handed as, still says its own. WHO WRITES IT is the scene and is held by the scene's own tests; who
// reads it, by the marks painter's. WHICH HAZARDS ARE ONE CAST is the rules' own word, Hazard.group, as
// `cast` reads it; that a lord's card writes one on its slabs is not held here (none does today).
// No rule reads the word and no stored ride moves by it. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { BoxShape } from '../../../src/sim/contract/types';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
const PLAN = 'game-plan/ENEMIES-lords.md';
/** The word, and the word it stands behind. */
const WORD = 'board';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The lines of the two fields, as the file writes them. */
const WORD_LINE = '  readonly board?: readonly { readonly x: number; readonly y: number; readonly hx: number; readonly hy: number; readonly w: number }[] | undefined;';
const BEFORE_LINE = '  readonly entryForm?: string | undefined;';
const CAST_LINE = '  readonly cast?: readonly { readonly x: number; readonly y: number; readonly r: number }[] | undefined;';
/** A line of a comment of the interface's fields: its opening, a line of its words, its close. */
const COMMENT = /^ {2}\/\*\*$|^ {3}\*( .*)?$|^ {3}\*\/$/;

/** A box of the rules, as a maker lays it: a middle, a half vector, a half width (no measure of the game: the test's own counts). */
const box: BoxShape = { kind: 'box', x: NONE, y: NONE, hx: ONCE, hy: NONE, w: ONCE };
/** A mark that is alone: no board on it. */
const plain: WorldItem = {
  kind: 'hazard', id: NONE, x: NONE, y: NONE, x2: NONE, y2: NONE, size: NONE, size2: NONE, angle: NONE, arc: NONE, facing: ONCE,
  look: '', form: 'tell', t: ONCE, value: NONE, flags: NONE,
};

const lines = fs.readFileSync(path.join(ROOT, FILE), 'utf8').split('\n');

/** The comment over a line of the file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
function sentenceOver(line: string): string {
  const text = lines.join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in ${FILE}`).toBeGreaterThan(-ONCE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.board: the boxes of one cast, handed as the discs of a cast are', () => {
  it('it is optional: a mark that is alone has none', () => {
    expect(WORD in plain).toBe(false);
    expect(plain.board).toBeUndefined();
  });

  it('a box of it is the rules\' box less its kind, the list may be absent, and a reader writes neither the list nor a box (held by tsc)', () => {
    type Boxes = NonNullable<WorldItem['board']>;
    type Bare = Omit<BoxShape, 'kind'>;
    const optional: undefined extends WorldItem['board'] ? true : false = true;
    const sameKeys: keyof Boxes[number] extends keyof Bare ? (keyof Bare extends keyof Boxes[number] ? true : false) : false = true;
    const takesTheRules: Bare extends Boxes[number] ? true : false = true;
    expect([optional, sameKeys, takesTheRules]).toEqual([true, true, true]);
    const { kind, ...bare } = box;
    expect(kind).toBe('box');
    const kept = [bare, bare];
    const item: WorldItem = { ...plain, board: kept };
    // @ts-expect-error the list is the scene's: a reader reads it and never writes it
    item.board = kept;
    // @ts-expect-error nor a box of it
    item.board![NONE]!.w = bare.w;
    // @ts-expect-error nor a place in it
    item.board!.push(bare);
    expect(item.board).toBe(kept);
    expect(Object.keys(bare).sort()).toEqual(['hx', 'hy', 'w', 'x', 'y']);
  });

  it('its line stands once, right behind the line of entryForm: nothing between the two but its own sentence', () => {
    const at = lines.indexOf(WORD_LINE);
    const before = lines.indexOf(BEFORE_LINE);
    expect(lines.filter((l) => l === WORD_LINE)).toEqual([WORD_LINE]);
    expect(before).toBeGreaterThan(-ONCE);
    expect(at).toBeGreaterThan(before + ONCE);
    const between = lines.slice(before + ONCE, at);
    expect(between.filter((l) => !COMMENT.test(l))).toEqual([]);
    expect(between.filter((l) => l === '  /**')).toEqual([between[NONE]]);
    expect(between.filter((l) => l === '   */')).toEqual([between.at(-ONCE)]);
  });

  it('the sentence says on which items it stands, what a box of it is, in which order, why the same list, and the plan\'s line of the slabs', () => {
    const said = sentenceOver(WORD_LINE);
    const bounds = [
      'kinds hazard and warning',
      'on an item whose hazard\'s shape is a box (BoxShape of src/sim/contract/types.ts) and shares its Hazard.group with at least one other such hazard that the picture lists',
      'the boxes of every one of them, in its tell and live alike, in ascending hazard id',
      'each as the state holds it on the picture\'s tick: x, y its middle, (hx, hy) half its length along its way and w half its width, in L of the world, not grown',
      'the SAME array on each of them and on the line of each, so a painter that keeps the array it last laid lays one outline for the board',
      'The item\'s own box is among them; its own places, sizes, phase and t stay its own',
      'The array is the scene\'s own and may be used again by its next picture',
      'A painter reads the array and never keeps what is in it past its draw',
      'Unlike cast, in the tell too',
      'Written by the scene. No rule reads it',
      'Absent: on a box alone in its group or with no group, on a hazard whose shape is no box, and on every other item',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
    const words = 'Lock four adjacent 2.25 L square slabs in a checkerboard';
    const plan = fs.readFileSync(path.join(ROOT, PLAN), 'utf8').split('\n');
    const rows = plan.map((row, i) => (row.includes(words) ? i + ONCE : NONE)).filter((row) => row > NONE);
    expect(rows.length, words).toBe(ONCE);
    expect(said).toContain(words);
    expect(said).toContain(`ENEMIES-lords.md l.${rows[NONE]}`);
  });

  it('the sentence of cast, which it is handed as, still says its own, and does not name the new word', () => {
    const cast = sentenceOver(CAST_LINE);
    expect(cast).toContain('the printed discs {x, y, r} of every live patch of that group, in ascending hazard id; the SAME array on each of them and on the line of each');
    expect(cast).toContain('absent on a patch in its tell');
    expect(cast).not.toContain(WORD);
    for (const line of [CAST_LINE, BEFORE_LINE]) expect(lines.filter((l) => l === line), line).toEqual([line]);
  });
});
