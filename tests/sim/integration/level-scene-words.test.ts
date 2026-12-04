// The two optional words of the scene's contract that the screens' app reads (src/contracts/level-scene.ts,
// LevelScene.cuedBodies and LevelScene.setGuideArrows; the scene's ask, the lead's yes of Dec 4, 2026,
// 12:30 AM MT; the manager's BUILD-37, point 3). Types only: tsc holds the two names and their shapes, and
// that a scene with neither is a whole scene still.
import { describe, expect, it } from 'vitest';
import type { LevelScene } from '../../../src/contracts/level-scene';
import { readLimit } from './limits';

readLimit();

type Words = Pick<LevelScene, 'cuedBodies' | 'setGuideArrows'>;

describe("the scene's contract: the two optional words of the edge cues", () => {
  it('a scene that says neither is whole: its reader asks through the optional call and gets nothing', () => {
    const none: Words = {};
    expect(none.cuedBodies?.()).toBeUndefined();
    expect(none.setGuideArrows?.(true)).toBeUndefined();
  });

  it("a scene that says both: the bodies it cues are ids in a list its reader does not write, and the Guide arrows' word is a flag", () => {
    const calls: boolean[] = [];
    const cued: readonly number[] = Object.freeze([calls.length]);
    const both: Required<Words> = { cuedBodies: () => cued, setGuideArrows: (on) => { calls.push(on); } };
    const scene: Words = both;
    const list: readonly number[] = scene.cuedBodies?.() ?? [];
    expect(list).toBe(cued);
    scene.setGuideArrows?.(false);
    scene.setGuideArrows?.(true);
    expect(calls).toEqual([false, true]);
  });
});
