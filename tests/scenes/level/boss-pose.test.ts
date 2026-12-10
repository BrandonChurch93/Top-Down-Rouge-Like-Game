// A BOSS'S ITEM SAYS WHERE ITS BODY IS, AND THE STEP THAT WORD BEGAN (the lead's row of Dec 5, 2026, 6:57 PM
// MT, on the bodies' builder's ask: "a boss's item says where its body is (the body's own word: air, out, or
// nothing for the ground) and the step that word began"). The word is the rules' own (src/sim/contract/
// types.ts, Enemy.pose, written by the body's owner each tick); the step is the scene's memory of the first
// tick it saw the body with that word (bodies.ts, BodyMoments), as the ice's first tick is. Nothing here is
// a number of the game.
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyPose, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;

interface Bed { state: State; model: SceneModel; boss: Enemy; regular: Enemy }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
  const regular = state.enemies.find((e) => e.form === 'regular' && !e.gone)!;
  return { state, model: new SceneModel(), boss, regular };
}
/** One tick of the rules with the body's owner's word on it (undefined: none written), then the body's item at a picture. */
function step(b: Bed, of: Enemy, pose: EnemyPose | undefined, alpha = 0): DrawItem {
  b.state.clock.tick++;
  if (pose === undefined) delete of.pose;
  else of.pose = pose;
  b.model.tick(b.state, []);
  const it = copy(b.model.list(b.state, alpha)).find((d) => d.kind === 'enemy' && d.id === of.id && d.deadAt === undefined);
  expect(it, 'the body is listed').toBeDefined();
  return it!;
}

describe('where a boss\'s body is, on its item', () => {
  it('says nothing on the ground, `air` aloft and `out` out of the view, each with the first tick the scene saw that word, at every picture of the tick', () => {
    const b = bed();
    // On the ground, no word written: nothing, since the first tick the scene saw him.
    let it = step(b, b.boss, undefined);
    const first = b.state.clock.tick;
    expect([it.pose, it.poseSince]).toEqual([undefined, first]);
    // The word `ground` written is the same word as none: the step does not move.
    it = step(b, b.boss, 'ground');
    expect([it.pose, it.poseSince]).toEqual([undefined, first]);
    // Aloft.
    it = step(b, b.boss, 'air');
    const rose = b.state.clock.tick;
    expect(rose).toBeGreaterThan(first);
    expect([it.pose, it.poseSince]).toEqual(['air', rose]);
    for (const alpha of [0.5, 1]) {
      it = step(b, b.boss, 'air', alpha);
      expect([it.pose, it.poseSince], `alpha ${alpha}`).toEqual(['air', rose]);
    }
    // Out of the view.
    it = step(b, b.boss, 'out');
    const left = b.state.clock.tick;
    expect([it.pose, it.poseSince]).toEqual(['out', left]);
    it = step(b, b.boss, 'out');
    expect([it.pose, it.poseSince]).toEqual(['out', left]);
    // Aloft again, then down: each word has its own first tick.
    it = step(b, b.boss, 'air');
    const back = b.state.clock.tick;
    expect([it.pose, it.poseSince]).toEqual(['air', back]);
    it = step(b, b.boss, undefined);
    const landed = b.state.clock.tick;
    expect([it.pose, it.poseSince]).toEqual([undefined, landed]);
    it = step(b, b.boss, undefined);
    expect([it.pose, it.poseSince]).toEqual([undefined, landed]);
  }, TEST_MS);

  it('is a word of a boss\'s item alone: a regular aloft says neither', () => {
    const b = bed();
    step(b, b.regular, undefined);
    const it = step(b, b.regular, 'air');
    expect([it.pose, it.poseSince]).toEqual([undefined, undefined]);
  }, TEST_MS);

  it('a state the scene was not ticked with says the word as it stands and no step', () => {
    const b = bed();
    step(b, b.boss, undefined);
    // The owner's word changed and the scene was not told the tick.
    b.boss.pose = 'air';
    const it = copy(b.model.list(b.state, 0)).find((d) => d.kind === 'enemy' && d.id === b.boss.id)!;
    expect([it.pose, it.poseSince]).toEqual(['air', undefined]);
  }, TEST_MS);
});
