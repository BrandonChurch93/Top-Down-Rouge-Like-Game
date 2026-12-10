// TWO OPTIONAL DOORS OF THE SCENE FOR THE APP, SAID AT THE PICTURE (src/contracts/level-scene.ts,
// LevelScene.listedBars and LevelScene.pictureCamera; the lead's ct50 of Dec 10, 2026, 4:10 AM MT: "The scene
// builders head 99df4fe7 ... has two new doors for the app, asked by floor reader 6 under O1829 ... listedBars()
// (id, x, y and size of every small bar of a living body in the last picture) and ... pictureCamera() (the
// camera of that picture). They are NOT in src/contracts/level-scene.ts. Add the two as OPTIONAL lines there,
// the test of the contract red first"; the two types as the scene's builder mailed them at 4:11 AM MT).
// MY READING, told to the lead before the build (4:14 AM MT): both are of the last PICTURE, not of the tick,
// and two clauses of the file say the scene's memory moves in `tick` alone and that `draw()` changes nothing a
// later picture depends on. So the sentences say it: the two are the one memory `draw()` moves, no picture of
// the scene reads them, and their reader holds that a picture with none is whole; the sentence of `draw()`
// names them. Held here: the form by tsc (the names, the shapes, that a scene without them is a whole scene
// still), the two sentences piece by piece in their order, each ending its comment, and the sentence of
// `draw()`. What the scene hands is the scene's, and what the app lays by it the app's; each holds its own.
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelScene } from '../../../src/contracts/level-scene';
import type { State } from '../../../src/sim/contract/index';
import { readLimit } from './limits';

readLimit();

const FILE = 'src/contracts/level-scene.ts';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

type Doors = Pick<LevelScene, 'listedBars' | 'pictureCamera'>;
/** One bar and the camera, as the contract's two lines say them (held by tsc). */
type Bar = NonNullable<ReturnType<NonNullable<Doors['listedBars']>>>[number];
type Cam = NonNullable<ReturnType<NonNullable<Doors['pictureCamera']>>>;
/** The camera says its middle and its size by the words State.view says its own (held by tsc). */
const AS_VIEW = (view: Pick<State['view'], 'x' | 'y' | 'w' | 'h'>): Cam => view;

const LIST_LINE = '  listedBars?(): readonly { id: number; x: number; y: number; size: number }[];';
const CAM_LINE = '  pictureCamera?(): Readonly<{ x: number; y: number; w: number; h: number }> | null;';
const DRAW_LINE = '  draw(state: State, alpha: number): void;';
const CUED_LINE = '  cuedBodies?(): readonly number[];';

const lines = fs.readFileSync(path.resolve(__dirname, '../../..', FILE), 'utf8').split('\n');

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

/** What the reader lays by: the bars it copied and the camera, or nothing where the scene hands none. */
function read(scene: Doors): { bars: Bar[]; cam: Cam | null } {
  const cam = scene.pictureCamera?.() ?? null;
  return { bars: (scene.listedBars?.() ?? []).map((b) => ({ ...b })), cam: cam ? { ...cam } : null };
}

describe("the scene's contract: the two optional doors of the last picture", () => {
  it('a scene that says neither is whole, and its reader then holds no bar and no camera', () => {
    const none: Doors = {};
    expect(none.listedBars?.()).toBeUndefined();
    expect(none.pictureCamera?.()).toBeUndefined();
    expect(read(none)).toEqual({ bars: [], cam: null });
  });

  it('a scene that says them hands a list of bars, each an id, a place and a size, and a camera or null; the reader copies what it keeps', () => {
    const view = { x: Math.PI, y: Math.E, w: Math.SQRT2, h: Math.LN2 };
    const own: Bar[] = [{ id: ONCE, x: view.x, y: view.y, size: Math.SQRT1_2 }];
    let seen = false;
    const says: Required<Doors> = { listedBars: () => (seen ? own : []), pictureCamera: () => (seen ? AS_VIEW(view) : null) };
    const scene: Doors = says;
    // before a first picture: none and null
    expect(read(scene)).toEqual({ bars: [], cam: null });
    seen = true;
    const kept = read(scene);
    expect(kept.bars).toEqual(own);
    expect(kept.cam).toEqual(view);
    // the list is the scene's own and is used again: what the reader copied does not move with it
    own[NONE]!.x = view.w;
    own.length = NONE;
    expect(kept.bars.length).toBe(ONCE);
    expect(kept.bars[NONE]!.x).toBe(view.x);
    const ids: number[] = kept.bars.map((b) => b.id);
    const sizes: number[] = kept.bars.map((b) => b.size);
    expect(ids.length).toBe(sizes.length);
  });

  it('the sentence of the bars says what they are, when there are none, that they are said at the picture, who reads them and what absence means', () => {
    inOrder(over(LIST_LINE), [
      'The small health bars of the living bodies the scene\'s last picture listed, in the order listed:',
      'for each the body\'s id (Enemy.id of the rules\' state), the bar\'s middle on the ground (x, y) and the body\'s radius (size), in L, as that picture laid them.',
      'None before a first picture, after a reset() and while the Revive prompt hides the bars.',
      'SAID AT THE PICTURE, not at the tick: with pictureCamera it is the one memory of the scene that draw() moves, and no picture of the scene reads it.',
      'Its reader is the screens\' app (src/app/), whose edge marker gives way to its own body\'s small bar (the keeper\'s row O1829; the lead\'s order of Dec 10, 2026, 4:10 AM MT)',
      'it lays its markers before the scene\'s picture of the same frame, so it reads the picture before, and a picture with none (the first, the one after a reset()) is whole.',
      'The list and its entries are the scene\'s own and are used again by its next picture: the reader writes nothing in them and copies what it keeps.',
      'Absent on a scene that hands none: the app\'s markers stand as before.',
    ]);
  });

  it('the sentence of the camera says what it is, when it is null, that it is said as the bars are and what absence means', () => {
    inOrder(over(CAM_LINE), [
      'The camera of the scene\'s last picture: its middle (x, y) and its size (w, h) in L, as State.view says its own, with no shake in it;',
      'null before a first picture and after a reset().',
      'Said at the picture, as listedBars is, and for the same reader, which places a bar of listedBars in the window by it.',
      'The scene\'s own: the reader copies what it keeps.',
      'Absent on a scene that hands none.',
    ]);
  });

  it('the two lines stand once each, the bars before the camera, behind the line of the cued bodies; and the sentence of draw() names the two as the memory it moves', () => {
    const cued = lines.indexOf(CUED_LINE), list = lines.indexOf(LIST_LINE), cam = lines.indexOf(CAM_LINE);
    expect(cued).toBeGreaterThan(NONE);
    expect(list).toBeGreaterThan(cued);
    expect(cam).toBeGreaterThan(list);
    const draw = 'It changes nothing a later picture of the scene depends on: what listedBars and pictureCamera hand is the one memory it moves, and the scene reads it in no picture.';
    expect(over(DRAW_LINE), draw).toContain(draw);
  });
});
