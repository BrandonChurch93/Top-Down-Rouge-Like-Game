// A DAMAGE NUMBER FOLLOWS ITS BODY (the mapper's row O1633; the lead's question of Dec 5, 2026, 12:14 PM MT:
// "a number stands ON an elites health pill ... neither is read"). A number starts over its body by the
// height of the health mark's top (model.ts, numberLift), which is measured from the body's own place; its
// item's place was the place of the blow, held still for the number's life, so a body that walked up the
// screen brought its health mark into its own number. The cure: while its body is on the field the number's
// place is the body's shown place at every picture (between its two ticks as the body's own item is), so
// the number rises from over the mark wherever the body goes; once the body is gone it stays where the body
// was last seen.
// No number of the game is typed: every length is the body's radius, every time the number's own life.
import { describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FORMS_WITH_HEALTH } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
/** The test's own walk: this share of the body's radius up the screen each tick. No number of the game. */
const STEP_OF_RADIUS = 1 / 4;
const HALF = 1 / 2;

/** A crit: a hit that is numbered in every word of damage_numbers but `off` (kinds.ts, hitNumbered). */
const hitOn = (state: State, e: Enemy): SimEvent => ({ type: 'enemyHit', tick: state.clock.tick, id: e.id, weapon: state.meta.start.loadout.starter, amount: e.maxHp / 4, crit: true, pos: { ...e.pos } });
const list = (model: SceneModel, state: State, alpha: number): DrawItem[] => copy(model.list(state, alpha));
const numberOf = (items: readonly DrawItem[]): DrawItem | undefined => items.find((o) => o.kind === 'number');

/** The demo state, one body with a health mark hit once where it stands in the view's middle. */
function bed(): { state: State; model: SceneModel; body: Enemy } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const body = state.enemies.find((e) => !e.gone && FORMS_WITH_HEALTH.includes(e.form))!;
  body.pos = { x: state.view.x, y: state.view.y };
  body.prev = { ...body.pos };
  const model = new SceneModel();
  model.tick(state, [hitOn(state, body)]);
  return { state, model, body };
}

/** One tick: the body walks up the screen by its step. */
function walk(state: State, model: SceneModel, body: Enemy): void {
  state.clock.tick++;
  body.prev = { ...body.pos };
  body.pos = { x: body.pos.x, y: body.pos.y - body.radius * STEP_OF_RADIUS };
  model.tick(state, []);
}

describe('a damage number follows the body it stands over (O1633)', () => {
  it('RED CONTROL: over a body that stands still the number is at the blow\'s place, as before', () => {
    const { state, model, body } = bed();
    const n = numberOf(list(model, state, 0))!;
    expect([n.x, n.y]).toEqual([body.pos.x, body.pos.y]);
  }, TEST_MS);

  it('THE BODY WALKS UP THE SCREEN: at every picture the number\'s place is the body\'s shown place, so it starts over the health mark\'s top wherever the body is', () => {
    const { state, model, body } = bed();
    const steps = Math.floor(ticksOf(LIFE_S.number) * HALF);
    expect(steps).toBeGreaterThan(1);
    for (let k = 0; k < steps; k++) {
      walk(state, model, body);
      for (const alpha of [0, HALF, 1]) {
        const items = list(model, state, alpha);
        const n = numberOf(items)!;
        const own = items.find((o) => o.kind === 'enemy' && o.id === body.id && o.windPart !== true)!;
        const mark = items.find((o) => o.kind === 'health' && o.id === body.id)!;
        expect([n.x, n.y], `tick ${k} alpha ${alpha}`).toEqual([own.x, own.y]);
        // The health mark's own place lies under the number's start: the lift is measured from the body's place.
        expect(n.y - n.size2).toBeLessThan(mark.y);
      }
    }
    // The body has left the place of the blow by more than its own height: the old place would be on or under its mark.
    expect(state.view.y - body.pos.y).toBeGreaterThan(body.radius);
  }, TEST_MS);

  it('THE BODY GONE: the number stays where the body was last seen, for the rest of its life', () => {
    const { state, model, body } = bed();
    walk(state, model, body);
    walk(state, model, body);
    const last = { x: body.pos.x, y: body.pos.y };
    state.clock.tick++;
    state.enemies = state.enemies.filter((e) => e !== body);
    model.tick(state, []);
    for (const alpha of [0, 1]) {
      const n = numberOf(list(model, state, alpha))!;
      expect([n.x, n.y]).toEqual([last.x, last.y]);
    }
  }, TEST_MS);
});
