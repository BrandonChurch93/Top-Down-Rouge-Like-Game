// THE OGRE'S SHUFFLE DUST IN THE SCENE'S LIST: UNDER THE SWEEP OF THE KNIGHT AND UNDER A BOLT ON THE GROUND (the lead's order of
// Dec 7, 2026, 12:39 PM MT: "BUILD IT, its test red first (... under the sweep of the knight and under a bolt on the ground, as
// ruled)"; his rulings of 5:57 AM MT: "ITS PLACE in the drawing order as you wrote it: under the marks and under the bodies").
//
// The order of a picture is the order of the scene's list (src/scenes/level/model.ts, l.2: "The list is in the order of
// drawing"), and what the list holds is the scene's: no painter can change either. So this file reads the scene's own list of
// its demo state (src/scenes/level/dev/demo-state.ts: the knight's Greatsword's sweep, a shot in the air over the ground, marks
// told and live, bodies, the knight) on the tick a shuffle step is said, as tests/scenes/level/shuffle-dust.test.ts says it, and
// on every tick of the puff's life. The scene's own test holds the puff under the first mark that hurts, the first body and the
// knight; this one holds it under EVERY item of the kinds named below, the knight's weapons' shapes and every shot with them.
// The rule is shown to bite on lists made by hand. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SHUFFLE_STEP_CUE } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { SHUFFLE_DUST_LOOK } from '../../../src/world/effects/ogre';
import { PHASE_1_WINDOWS, aspectOf } from '../../scenes/level/run';

const OWN_LIMIT_MS = 60_000;
type Listed = Pick<DrawItem, 'kind' | 'look'>;
const RING = 'ring';
/** The knight's weapons' shapes (his sweep among them) and every shot (a bolt among them). */
const SWEEP = 'shape', BOLT = 'shot';
/** What the puff must lie under: the sweep, a bolt, a foe's swing, the danger marks told and live, every body, the knight. */
const OVER_IT = [SWEEP, BOLT, 'swing', 'warning', 'hazard', 'enemy', 'rider'];
const FLOOR = 'ground';
const isPuff = (it0: Listed): boolean => it0.kind === RING && it0.look === SHUFFLE_DUST_LOOK;
/** UNDER ALL OF THEM, OVER THE FLOOR: every puff is listed before every item of the kinds named and after the floor. */
function underThem(list: readonly Listed[]): boolean {
  return list.every((puff, i) => !isPuff(puff) || list.every((other, j) => (!OVER_IT.includes(other.kind) || j > i) && (other.kind !== FLOOR || j < i)));
}
const LIFE = ticksOf(Number(soundCues[SHUFFLE_STEP_CUE].length_s));

/** The scene's lists from the tick a step of the demo state's first body is said, for the puff's whole life. */
function listsOfAStep(window: number): Listed[][] {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[window]!), undefined, ZOOM_NONE).state;
  const model = new SceneModel();
  model.tick(state, []);
  const body = state.enemies[0]!;
  const out: Listed[][] = [];
  for (let age = 0; age < LIFE; age++) {
    state.clock.tick++;
    state.run.gateTick++;
    const events: SimEvent[] = age === 0 ? [{ type: 'bossBeat', tick: state.clock.tick, id: body.id, body: body.body, moment: SHUFFLE_STEP_CUE }] : [];
    model.tick(state, events);
    out.push(model.list(state, 0).map((it0) => ({ kind: it0.kind, look: it0.look })));
  }
  return out;
}

describe('the Ogre\'s shuffle dust in the scene\'s list', () => {
  it('the bed is true: on every tick of the life the scene lists one puff, a shape of the knight\'s weapon, a shot, a mark told, a mark live, a body and the knight', () => {
    for (let w = 0; w < PHASE_1_WINDOWS.length; w++) for (const [age, list] of listsOfAStep(w).entries()) {
      expect(list.filter(isPuff), `window ${w}, age ${age}`).toHaveLength(1);
      for (const kind of [SWEEP, BOLT, 'warning', 'hazard', 'enemy', 'rider', FLOOR]) expect(list.some((it0) => it0.kind === kind), `window ${w}, age ${age}: a ${kind}`).toBe(true);
    }
  }, OWN_LIMIT_MS);

  it('UNDER THE SWEEP OF THE KNIGHT AND UNDER A BOLT: on every tick of its life the puff is listed before every shape of his weapons, every shot, every swing, every mark, every body and the knight, and after the floor', () => {
    for (let w = 0; w < PHASE_1_WINDOWS.length; w++) for (const [age, list] of listsOfAStep(w).entries()) expect(underThem(list), `window ${w}, age ${age}`).toBe(true);
  }, OWN_LIMIT_MS);

  it('the rule bites: lists made by hand', () => {
    const puff: Listed = { kind: RING, look: SHUFFLE_DUST_LOOK }, other: Listed = { kind: RING, look: 'another' };
    const floor: Listed = { kind: FLOOR, look: 'any' }, sweep: Listed = { kind: SWEEP, look: 'greatsword' }, bolt: Listed = { kind: BOLT, look: 'capsule.Hit' };
    const mark: Listed = { kind: 'warning', look: 'circle' }, live: Listed = { kind: 'hazard', look: 'circle.Heavy' }, body: Listed = { kind: 'enemy', look: 'any' }, rider: Listed = { kind: 'rider', look: 'any' };
    // right: over the floor and under all the rest
    expect(underThem([floor, puff, sweep, mark, live, body, rider, bolt, sweep])).toBe(true);
    // none listed: nothing to hold; another ring of the scene is not held
    expect(underThem([floor, sweep, mark, body, rider, bolt])).toBe(true);
    expect(underThem([floor, sweep, other, mark, body, rider, bolt, other])).toBe(true);
    // wrong: over the sweep; over a bolt; over a mark told; over a live mark; over a body; over the knight; under the floor
    expect(underThem([floor, sweep, puff, mark, live, body, rider, bolt])).toBe(false);
    expect(underThem([floor, mark, live, body, rider, bolt, puff])).toBe(false);
    expect(underThem([floor, mark, puff, live, body, rider])).toBe(false);
    expect(underThem([floor, live, puff, body, rider])).toBe(false);
    expect(underThem([floor, body, puff, rider])).toBe(false);
    expect(underThem([floor, rider, puff])).toBe(false);
    expect(underThem([puff, floor, sweep, mark, body, rider])).toBe(false);
    // one of two puffs wrong is wrong
    expect(underThem([floor, puff, sweep, puff, mark, body, rider])).toBe(false);
  });
});
