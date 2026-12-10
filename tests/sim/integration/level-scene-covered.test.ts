// ONE OPTIONAL DOOR OF THE SCENE FOR THE PAGE: WHAT THE PAGE COVERS THIS FRAME (src/contracts/level-scene.ts,
// LevelScene.setCovered). Asked by the screens' app builder on Dec 10, 2026, 5:06 AM MT (settled between him
// and the scene's builder at 5:02 AM MT under the lead's ruling sa48 on the keeper's row O893 (iii): the
// damage figures under the boss warning's banner, on the draw side, no number of the rules moving) and by the
// scene's builder at 5:34 AM MT with a second list (the keeper's row O2577: the standing pictures drawn thin
// under the run's clock, settled between him and the kit's builder at 5:31 AM MT). The px by the app's
// builder at 5:11 AM MT: the canvas's device pixels as `resize` has them, from the window's top left, x and
// y a box's top left. LENT BY THE LEAD, ct53 of 5:43 AM MT: "ONE optional line setCovered in
// src/contracts/level-scene.ts with the two lists the scene builder asks (figures, then standing), the box
// typed inline, the second optional so the one-list call of the app stands; canvas device pixels from the
// top left of the window; null or an empty list takes a list back; it stands through reset(). OPTIONAL and
// of the draw side alone: nothing of src/sim reads it, no stored ride and no number of the rules moves; a
// scene never told draws as before."
// Held here: the form by tsc (the name, the two lists, the box, null, the second left out, that a scene
// without the door is a whole scene still), the sentence piece by piece in its order, ending its comment,
// the line's place, and that no file of src/sim names the door. What the scene holds from under the boxes
// is the scene's to hold, and when the page tells is the page's; each holds its own.
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelScene } from '../../../src/contracts/level-scene';
import { readLimit } from './limits';

readLimit();

const FILE = 'src/contracts/level-scene.ts';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

type Door = Pick<LevelScene, 'setCovered'>;
/** What the page tells: two lists of boxes, each a list or null, the second also left out (held by tsc). */
type Told = Parameters<NonNullable<Door['setCovered']>>;
type Box = NonNullable<Told[typeof NONE]>[number];
/** A box says its corner and its size by four words (held by tsc). */
const AS_BOX = (box: { x: number; y: number; w: number; h: number }): Box => box;

const BOX = 'readonly Readonly<{ x: number; y: number; w: number; h: number }>[] | null';
const FORM = ['  setCovered?(', `    figures: ${BOX},`, `    standing?: ${BOX},`, '  ): void;'];
const COVERED_LINE = FORM[NONE]!;
const ARROWS_LINE = '  setGuideArrows?(on: boolean): void;';
const CUED_LINE = '  cuedBodies?(): readonly number[];';
const DOOR = 'setCovered';

const root = path.resolve(__dirname, '../../..');
const lines = fs.readFileSync(path.join(root, FILE), 'utf8').split('\n');

/** The comment over a line of the file, as one run of words: its stars, its ticks and its line ends taken out. */
function over(line: string): string {
  const at = lines.indexOf(line);
  expect(at, `${line} in ${FILE}`).toBeGreaterThan(NONE);
  expect(lines.filter((l) => l === line).length, line).toBe(ONCE);
  let from = at;
  while (from > NONE && lines[from] !== '  /**') from -= ONCE;
  return lines.slice(from, at).join('\n').replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The bounds stand in the words in their order, and nothing stands behind the last. */
function inOrder(said: string, bounds: readonly string[]): void {
  let from = NONE;
  for (const bound of bounds) {
    const at = said.indexOf(bound, from);
    expect(at, bound).toBeGreaterThanOrEqual(from);
    from = at + bound.length;
  }
  expect(said.slice(from).trim(), 'the sentence ends the comment').toBe('');
}

/** Every file under a folder of the tree, by its path from the root; the folders are read once each. */
function filesUnder(folder: string): string[] {
  return fs.readdirSync(path.join(root, folder), { withFileTypes: true })
    .flatMap((entry) => (entry.isDirectory() ? filesUnder(`${folder}/${entry.name}`) : [`${folder}/${entry.name}`]));
}

/** A scene's side, as the sentence has it: it copies what it is told, and null or a list left out takes a list back. */
function holder(): { door: Required<Door>; figures: () => Box[]; standing: () => Box[] } {
  let figures: Box[] = [];
  let standing: Box[] = [];
  return {
    door: {
      setCovered: (f, s) => {
        figures = (f ?? []).map((b) => ({ ...b }));
        standing = (s ?? []).map((b) => ({ ...b }));
      },
    },
    figures: () => figures,
    standing: () => standing,
  };
}

describe("the scene's contract: the optional door of what the page covers", () => {
  it('a scene that has no such door is whole, and the page that tells it tells nobody', () => {
    const none: Door = {};
    expect(none.setCovered?.(null)).toBeUndefined();
    expect(none.setCovered?.([], [])).toBeUndefined();
  });

  it('a scene that has it is told two lists of boxes, each a corner and a size, or null; the second may be left out; it copies what it keeps, and null or an empty list takes a list back', () => {
    const box = AS_BOX({ x: Math.PI, y: Math.E, w: Math.SQRT2, h: Math.LN2 });
    const other = AS_BOX({ x: Math.LN2, y: Math.SQRT2, w: Math.E, h: Math.PI });
    const told: { x: number; y: number; w: number; h: number }[] = [{ ...box }];
    const { door, figures, standing } = holder();
    const scene: Door = door;
    // never told: none of either
    expect([figures(), standing()]).toEqual([[], []]);
    // the one-list call of the page: the figures alone
    scene.setCovered?.(told);
    expect([figures(), standing()]).toEqual([[box], []]);
    // the list is the page's own and is used again: what the scene copied does not move with it
    told[NONE]!.x = box.w;
    told.length = NONE;
    expect(figures().length).toBe(ONCE);
    expect(figures()[NONE]!.x).toBe(box.x);
    // both lists, and each taken back by null or by an empty list while the other stands
    scene.setCovered?.([box], [other]);
    expect([figures(), standing()]).toEqual([[box], [other]]);
    scene.setCovered?.(null, [other]);
    expect([figures(), standing()]).toEqual([[], [other]]);
    scene.setCovered?.([box], []);
    expect([figures(), standing()]).toEqual([[box], []]);
    scene.setCovered?.(null, null);
    expect([figures(), standing()]).toEqual([[], []]);
  });

  it('the sentence says the two lists and what each is for, the px of a box, how a list is taken back, who tells it and when, that no rule reads it, who reads it, what a scene never told does, that it stands through reset(), whose the lists are and what absence means', () => {
    inOrder(over(COVERED_LINE), [
      'What the page covers the field with this frame, in two lists of boxes:',
      'figures, the boxes the scene holds its damage figures from under (the boss warning\'s banner; the keeper\'s row O893 (iii)),',
      'and standing, the boxes under which it draws its standing pictures thin (the run\'s clock; the keeper\'s row O2577).',
      'A box is in the canvas\'s device pixels, as resize has them, from the window\'s top left: x and y its top left corner, w and h its size.',
      'null or an empty list takes a list back; standing left out is as null.',
      'Told by the page (src/app/) at a frame and by no tick:',
      'it is of the window and not of the rules, nothing of src/sim reads it, and no number of the rules and no stored ride moves by it.',
      'The scene\'s draw side alone reads it; a scene that is never told draws as before.',
      'It is the page\'s word and stands through reset().',
      'The lists are the page\'s own: the scene copies what it keeps.',
      'Absent on a scene that holds nothing from under a box.',
      '(The app\'s ask of Dec 10, 2026, 5:06 AM MT and the scene\'s of 5:34 AM MT; the lead\'s yes of 5:43 AM MT.)',
    ]);
  });

  it('the line stands once in its four rows, behind the line of the Guide arrows and before the line of the cued bodies', () => {
    const arrows = lines.indexOf(ARROWS_LINE), covered = lines.indexOf(COVERED_LINE), cued = lines.indexOf(CUED_LINE);
    expect(arrows).toBeGreaterThan(NONE);
    expect(covered).toBeGreaterThan(arrows);
    expect(cued).toBeGreaterThan(covered);
    expect(lines.slice(covered, covered + FORM.length)).toEqual(FORM);
    expect(lines.filter((l) => l.includes(DOOR)).length).toBe(ONCE);
  });

  it('no file of the rules (src/sim) names the door', () => {
    const files = filesUnder('src/sim');
    expect(files.length).toBeGreaterThan(NONE);
    expect(files.filter((f) => fs.readFileSync(path.join(root, f), 'utf8').includes(DOOR))).toEqual([]);
  });
});
