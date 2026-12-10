// The optional word of the scene's contract that lets a fight's pictures go (src/contracts/level-scene.ts,
// LevelScene.held; the scene's builder's words of Dec 5, 2026, 2:53 PM MT, written as sent; the lead's yes of
// 2:55 PM MT: "held(look, form): boolean, answered by the scene from its own memory ...; the door lets a
// fights group of pictures go only when every look of it answers false, after the scenes tick and before
// its draw of that tick"). The form alone is held here: tsc holds the name and its shape and that a scene
// without it is a whole scene still, and the sentence beside the line is held by its bounds. The scene's
// memory is the scene's, and the caller that lets the sheets go is the sheets' door's; each holds its own.
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelScene } from '../../../src/contracts/level-scene';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from './limits';

readLimit();

type Words = Pick<LevelScene, 'held'>;
/** What an item of the kind `enemy` says of its picture: the two words the scene is asked by. */
type Worn = Pick<WorldItem, 'look' | 'form'>;

const A: Worn = { look: 'a', form: '' };
const B: Worn = { look: 'b', form: 'risen' };

/** The reader's rule, as the sentence says it: a fight's pictures go only where the scene holds none of its looks; a scene with no such word lets nothing go. */
function mayGo(scene: Words, fight: readonly Worn[]): boolean {
  const held = scene.held;
  if (held === undefined) return false;
  return fight.every((worn) => !held.call(scene, worn.look, worn.form));
}

/** The sentence beside the line, as one run of words: the comment's stars and line ends taken out. */
function sentence(): string {
  const text = fs.readFileSync(path.resolve(__dirname, '../../../src/contracts/level-scene.ts'), 'utf8');
  const at = text.indexOf('  held?(look: string, form: string): boolean;');
  expect(at, 'the line of held in src/contracts/level-scene.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

describe("the scene's contract: the optional word that says a look's picture is still held", () => {
  it('a scene that does not say it is whole, and its reader then lets nothing go', () => {
    const none: Words = {};
    expect(none.held?.(A.look, A.form)).toBeUndefined();
    expect(mayGo(none, [A, B])).toBe(false);
    expect(mayGo(none, [])).toBe(false);
  });

  it('a scene that says it is asked by a look and a form and answers a flag; a fight goes only where every look of it answers no', () => {
    const asked: Worn[] = [];
    const kept = new Set<string>([`${A.look}/${A.form}`]);
    const says: Required<Words> = { held: (look, form) => { asked.push({ look, form }); return kept.has(`${look}/${form}`); } };
    const scene: Words = says;
    const answer: boolean | undefined = scene.held?.(A.look, A.form);
    expect(answer).toBe(true);
    expect(scene.held?.(B.look, B.form)).toBe(false);
    // The same look in another form is another picture.
    expect(scene.held?.(A.look, B.form)).toBe(false);
    expect(asked).toEqual([A, B, { look: A.look, form: B.form }]);
    expect(mayGo(scene, [B])).toBe(true);
    expect(mayGo(scene, [A, B])).toBe(false);
    kept.clear();
    expect(mayGo(scene, [A, B])).toBe(true);
  });

  it('the sentence beside the line says who is held, from what it is said, when it is false, when it may be read and what its absence means', () => {
    const said = sentence();
    for (const bound of [
      // Who: the living and every unspent thing of the scene's memory.
      'a living body of the last `tick()`\'s state wears them',
      'a dead body, a body kept at its own blast, an elite going off, a body leaving through a gate or a burst of them, or a number over one of them, is not yet spent',
      'the cross-fade of a cut still shows the picture before it',
      // From what.
      'Said from the scene\'s memory as of its last `tick()`, not from its last picture: a body off the view counts.',
      // When false.
      'False before a first tick and after a `reset()`.',
      // When read.
      'only where this is false for every look of that fight',
      'only after the scene\'s `tick()` and before its `draw()` of that tick, never between a `draw()` and the render',
      // Absent.
      'Absent on a scene that keeps no such memory: the caller then lets nothing go before the level\'s end.',
    ]) expect(said, bound).toContain(bound);
  });
});
