// The rider's draw for a drawn thing laid as several hazards (the contract's word Hazard.pieceOf,
// src/sim/contract/types.ts; its one reading thingOf, src/sim/contract/pieces.ts): ruling O10 gives him one
// draw for each attack met, and a bolt bent into pieces is one attack (game-plan/boss-cards/
// LA7-gloaming-glade.md l.76: "Three curved Bolt lines"; three bolts, however many hazards lay them).
// Places and sizes laid here are the test's own scene, in multiples of lengths the data holds; they are not
// numbers of the game.
import { describe, expect, it } from 'vitest';
import { addHazard, makeFixture, pieceStrays, thingOf } from '../../src/sim/contract/index';
import type { Hazard, Shape, State } from '../../src/sim/contract/index';
import { makeMind, see, shapeDistance } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const mindOf = (seed: number, modelWay: boolean): Mind => makeMind({ data, seed, score, recipes, modelWay, lord: false });
const fresh = (): State => makeFixture({}).state;

/** The rider's own width about a mark: nearer than this he meets it (bots/policy.ts, see). */
const margin = data.number('rider_hurt_radius_L') + data.number('rider_body_radius_L');
/** How many seeds a search for a rider who draws one way may try: the test's own bound. */
const SEEDS = 400;

function lay(state: State, shape: Shape, pieceOf?: number): Hazard {
  return addHazard(state, { ownerId: 0, owner: 'enemies', attack: 'test_bent_bolt', class: 'Hit', phase: 'tell', shape, liveAt: state.clock.tick + data.stepHz, endAt: state.clock.tick + 2 * data.stepHz, once: true, own: {}, ...(pieceOf === undefined ? {} : { pieceOf }) } as Omit<Hazard, 'id'>);
}

/**
 * One bent thing through the rider's place, laid first piece first: two pieces that meet where he stands and
 * a third that goes on from the second, the whole of it farther off than his width. Gives the pieces.
 */
function bentThing(state: State): Hazard[] {
  const p = state.rider.pos;
  const r = data.number('rider_hurt_radius_L') / 2;
  const first = lay(state, { kind: 'capsule', x0: p.x - 2 * margin, y0: p.y, x1: p.x, y1: p.y, r });
  const second = lay(state, { kind: 'capsule', x0: p.x, y0: p.y, x1: p.x + 2 * margin, y1: p.y, r }, first.id);
  const third = lay(state, { kind: 'capsule', x0: p.x + 2 * margin, y0: p.y, x1: p.x + 2 * margin, y1: p.y + 4 * margin, r }, first.id);
  return [first, second, third];
}

describe('the draw for a drawn thing of several pieces (ruling O10; Hazard.pieceOf)', () => {
  it('lays a scene the contract takes: three pieces of one thing, two within his width and one beyond it', () => {
    const state = fresh();
    const pieces = bentThing(state);
    expect(pieceStrays(state.hazards)).toEqual([]);
    expect(new Set(pieces.map(thingOf)).size).toBe(1);
    const p = state.rider.pos;
    expect(pieces.map((h) => shapeDistance(h.shape, p.x, p.y) < margin)).toEqual([true, true, false]);
  }, LOOP_MS);

  it('draws once for the thing, not once for each piece he comes near', () => {
    for (const modelWay of [true, false]) {
      const state = fresh();
      const mind = mindOf(1, modelWay);
      bentThing(state);
      see(state, mind);
      see(state, mind);
      expect(mind.tally.tell.met).toBe(1);
    }
  }, LOOP_MS);

  it('steers by every piece of a thing he reacted to, the piece beyond his width too', () => {
    const state = fresh();
    const mind = mindOf(1, true);
    const pieces = bentThing(state);
    expect(see(state, mind).shapes).toEqual(pieces.map((h) => h.shape));
    expect(mind.tally.tell).toEqual({ met: 1, reacted: 1 });
  }, LOOP_MS);

  it('reads the whole thing in the tick he draws, when the piece he nears is not the first in the list', () => {
    const state = fresh();
    const mind = mindOf(1, true);
    const p = state.rider.pos;
    const r = data.number('rider_hurt_radius_L') / 2;
    // The first piece lies beyond his width and leads to the second, which runs through his place.
    const first = lay(state, { kind: 'capsule', x0: p.x - 2 * margin, y0: p.y + 4 * margin, x1: p.x - 2 * margin, y1: p.y, r });
    const second = lay(state, { kind: 'capsule', x0: p.x - 2 * margin, y0: p.y, x1: p.x + 2 * margin, y1: p.y, r }, first.id);
    expect(pieceStrays(state.hazards)).toEqual([]);
    expect([first, second].map((h) => shapeDistance(h.shape, p.x, p.y) < margin)).toEqual([false, true]);
    expect(see(state, mind).shapes).toEqual([first.shape, second.shape]);
    expect(mind.tally.tell).toEqual({ met: 1, reacted: 1 });
  }, LOOP_MS);

  it('steers by no piece of a thing he did not react to: no bolt is half read', () => {
    let seen = 0;
    let unseen = 0;
    for (let seed = 0; seed < SEEDS && (seen === 0 || unseen === 0); seed++) {
      const state = fresh();
      const mind = mindOf(seed, false);
      const pieces = bentThing(state);
      const shapes = see(state, mind).shapes;
      expect([0, pieces.length]).toContain(shapes.length);
      expect(mind.tally.tell.met).toBe(1);
      expect(mind.tally.tell.reacted).toBe(shapes.length === 0 ? 0 : 1);
      if (shapes.length === 0) unseen++;
      else seen++;
    }
    expect(seen).toBeGreaterThan(0);
    expect(unseen).toBeGreaterThan(0);
  }, LOOP_MS);

  it('keeps the draw of a thing whose first piece is over and out of the list, and forgets it when the last piece is gone', () => {
    const state = fresh();
    const mind = mindOf(1, true);
    const pieces = bentThing(state);
    see(state, mind);
    // The first piece is spent and taken out; the rest name its id still (types.ts, Hazard.pieceOf).
    state.hazards.splice(state.hazards.indexOf(pieces[0]!), 1);
    expect(see(state, mind).shapes).toEqual([pieces[1]!.shape, pieces[2]!.shape]);
    expect(mind.tally.tell.met).toBe(1);
    state.hazards.length = 0;
    see(state, mind);
    expect(mind.marks.size).toBe(0);
  }, LOOP_MS);

  it('draws as before for hazards that say no thing: one draw each', () => {
    const state = fresh();
    const mind = mindOf(1, true);
    const p = state.rider.pos;
    const r = data.number('rider_hurt_radius_L') / 2;
    lay(state, { kind: 'capsule', x0: p.x - 2 * margin, y0: p.y, x1: p.x, y1: p.y, r });
    lay(state, { kind: 'capsule', x0: p.x, y0: p.y, x1: p.x + 2 * margin, y1: p.y, r });
    see(state, mind);
    expect(mind.tally.tell.met).toBe(state.hazards.length);
  }, LOOP_MS);
});
