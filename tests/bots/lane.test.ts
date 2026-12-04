// The lane a strike was told by, kept in the rider's own memory while the strike flies it (the lead's ruling
// of Dec 4, 2026, 5:24 AM MT, on the measure of LA7.7's first boss: of 22 hits 18 were taken in a lane the
// rider had left in its tell and ridden back into, because a live strike holds in the state only the bit it
// sweeps). Places and sizes laid here are the test's own scene, in multiples of lengths the data holds; they
// are not numbers of the game.
import { describe, expect, it } from 'vitest';
import { addHazard, makeFixture } from '../../src/sim/contract/index';
import type { AnyShape, Hazard, State } from '../../src/sim/contract/index';
import { makeMind, see, shapeDistance, steerOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;

/** A rider who reacts to all he sees (the rows of the model's way), or one who draws. */
const mindOf = (seed = 1, modelWay = true): Mind => makeMind({ data, seed, score, recipes, modelWay, lord: false });
const fresh = (): State => makeFixture({}).state;
const reachOf = (state: State, mind: Mind) => state.build.derived.mountSpeed * mind.senses.lookS;
const widthOf = (mind: Mind) => mind.senses.hurtR + mind.senses.bodyR;

function mark(state: State, shape: AnyShape, more: Partial<Hazard> = {}): Hazard {
  return addHazard(state, { ownerId: 0, owner: 'boss', attack: 'test_swoop', class: 'Heavy', phase: 'tell', shape, liveAt: state.clock.tick + data.stepHz, endAt: state.clock.tick + 2 * data.stepHz, once: false, own: {}, ...more } as Omit<Hazard, 'id'>);
}

/**
 * A lane told beside the rider, as a swoop tells it: it runs along y, three look aheads to either side of him,
 * half a look ahead wide to each side of its line, and its near edge lies `gap` to his right.
 */
function laneBeside(state: State, mind: Mind, gap: number): Extract<AnyShape, { kind: 'capsule' }> {
  const reach = reachOf(state, mind);
  const p = state.rider.pos;
  const r = reach / 2;
  return { kind: 'capsule', x0: p.x + gap + r, y0: p.y - 3 * reach, x1: p.x + gap + r, y1: p.y + 3 * reach, r };
}

/** The strike goes live and flies: the state now holds only the bit it sweeps, at the lane's far start. */
function fly(hazard: Hazard, lane: Extract<AnyShape, { kind: 'capsule' }>): AnyShape {
  const bit: AnyShape = { kind: 'capsule', x0: lane.x0, y0: lane.y0, x1: lane.x0, y1: lane.y0, r: lane.r };
  hazard.phase = 'live';
  hazard.shape = bit;
  return bit;
}

describe('the lane he was shown (the lead, Dec 4, 2026, 5:24 AM MT)', () => {
  it('keeps the lane as it stood in its tell while the strike flies it, and lets it go when the strike is spent', () => {
    const state = fresh();
    const mind = mindOf();
    const lane = laneBeside(state, mind, widthOf(mind) / 2);
    const hazard = mark(state, lane);
    expect(see(state, mind).shapes).toEqual([lane]);
    expect(mind.tally.boss).toEqual({ met: 1, reacted: 1 });

    const bit = fly(hazard, lane);
    const p = state.rider.pos;
    // The bit the strike sweeps is far from him; the lane he was shown is within his own width.
    expect(shapeDistance(bit, p.x, p.y)).toBeGreaterThan(widthOf(mind));
    expect(shapeDistance(lane, p.x, p.y)).toBeLessThan(widthOf(mind));
    expect(see(state, mind).shapes).toEqual([bit, lane]);
    // He rides away from it, not across it.
    expect(steerOf(state, mind).x).toBeLessThan(0);
    // One attack met, once drawn for.
    expect(mind.tally.boss).toEqual({ met: 1, reacted: 1 });

    hazard.phase = 'spent';
    expect(see(state, mind).shapes).toEqual([]);
    expect(mind.shown.size).toBe(0);
    expect(steerOf(state, mind)).toEqual({ x: 0, y: 0 });
  }, LOOP_MS);

  it('keeps the last shape of a tell that moved, and counts a strike that lies where it was told once', () => {
    const state = fresh();
    const mind = mindOf();
    const first = laneBeside(state, mind, widthOf(mind) / 2);
    const hazard = mark(state, first);
    see(state, mind);
    // The tell turns to a lane a little nearer before it goes live: the lane kept is the last one shown.
    const last = laneBeside(state, mind, widthOf(mind) / 4);
    hazard.shape = last;
    expect(see(state, mind).shapes).toEqual([last]);
    const bit = fly(hazard, last);
    expect(see(state, mind).shapes).toEqual([bit, last]);

    // A mark that strikes where it lies is one shape, told or live.
    const still = fresh();
    const stillMind = mindOf();
    const reach = reachOf(still, stillMind);
    const circle: AnyShape = { kind: 'circle', x: still.rider.pos.x + reach / 2, y: still.rider.pos.y, r: reach * 0.75 };
    const lying = mark(still, circle);
    expect(see(still, stillMind).shapes).toEqual([circle]);
    lying.phase = 'live';
    expect(see(still, stillMind).shapes).toEqual([circle]);
  }, LOOP_MS);

  it('meets a flying strike at its lane: a lane told far from him is drawn for when he comes within his own width of it', () => {
    const state = fresh();
    const mind = mindOf();
    const lane = laneBeside(state, mind, 2 * widthOf(mind));
    const hazard = mark(state, lane);
    expect(see(state, mind).shapes).toEqual([]);
    expect(mind.tally.boss).toEqual({ met: 0, reacted: 0 });
    const bit = fly(hazard, lane);
    expect(see(state, mind).shapes).toEqual([]);
    expect(mind.tally.boss).toEqual({ met: 0, reacted: 0 });
    // He comes to within half his width of the lane while the strike is still at its far start.
    state.rider.pos.x += (3 * widthOf(mind)) / 2;
    state.rider.prev.x = state.rider.pos.x;
    expect(see(state, mind).shapes).toEqual([bit, lane]);
    expect(mind.tally.boss).toEqual({ met: 1, reacted: 1 });
    expect(steerOf(state, mind).x).toBeLessThan(0);
  }, LOOP_MS);

  it('does not steer by the lane of a strike he did not react to, told or flying', () => {
    let unseen: { state: State; mind: Mind; hazard: Hazard; lane: Extract<AnyShape, { kind: 'capsule' }> } | null = null;
    for (let seed = 0; seed < data.stepHz * data.stepHz && unseen === null; seed++) {
      const state = fresh();
      const mind = mindOf(seed, false);
      const lane = laneBeside(state, mind, widthOf(mind) / 2);
      const hazard = mark(state, lane);
      if (see(state, mind).shapes.length === 0) unseen = { state, mind, hazard, lane };
    }
    expect(unseen).not.toBeNull();
    const { state, mind, hazard, lane } = unseen!;
    fly(hazard, lane);
    expect(see(state, mind).shapes).toEqual([]);
    expect(steerOf(state, mind)).toEqual({ x: 0, y: 0 });
    expect(mind.tally.boss).toEqual({ met: 1, reacted: 0 });
  }, LOOP_MS);
});
