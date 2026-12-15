// THE ROOTS UNDER THE HORSE AT THE SEAM, LISTED BY THE SCENE (the keeper's row O3450; the contract's word
// `WorldItem.roots`, src/contracts/world.ts, held in its form by tests/sim/contract/world-seam-roots.test.ts;
// the card, game-plan/boss-cards/LA2-blackwood-weald.md l.33: "thin pale roots follow under the horse ... the
// second root follows the new hoofbeats and loops across the first"). The rules hold no track of the rider:
// the seam's own state keeps its crossings alone (src/sim/boss/breaker-la2.ts, SEAM_STATES). So the scene
// keeps his places itself. Before this the scene listed no root.
//
// WHAT IS HELD, each clause the contract's own sentence:
//  - absent before the first crossing, on every other look and on every other item;
//  - from the first tick the state says the first of SEAM_STATES: one list, its first place the rider's on
//    that tick, its last the rider's place on this picture; a place is kept only at a step of the rider's
//    body radius from the one kept before it, so the list is bounded by the scene's step;
//  - from the second of SEAM_STATES: two lists; the first stands and grows no more, its last place the
//    rider's at the return, which is the first of the second; the second grows as the first did;
//  - they end with the item: a seam shown again begins anew; and a scene that takes a run up begins anew.
//
// PLAINLY: THE TEST'S HAND on a real state of the Breaker's fight (the recipe of fight-grounds.test.ts): a
// seam laid by the rules' own hand (src/sim/boss/grounds.ts, showGround), its state written by the test,
// the knight moved by the test and the world's tick counted on by the test, with no step of the rules
// between. The painter of the look is this test's own and lays nothing: no painter of the game reads a root
// yet. No number of the game is typed: the step is the data's, every place is read from the state.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { SEAM_KIND, SEAM_STATES, crossedGraft } from '../../../src/sim/boss/breaker-la2';
import { hideGround, showGround } from '../../../src/sim/boss/grounds';
import { ticksOf } from '../../../src/sim/contract/index';
import type { FightGround, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, groundsOf } from '../../../src/sim/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';

/** This file's own time limit for one ride of the real loop, in milliseconds. No number of the game. */
const RIDE_MS = 240_000;
/** Where between two ticks a picture is asked. No measure of the game. */
const ALPHAS = [0, 0.5, 1];
/** The role's name in the data's list of a level's fights. */
const BREAKER = 'Breaker';
/** The scene's step: a place is kept at this far from the one kept before it (the contract's sentence). */
const BODY = settingNumber('rider_body_radius_L');
/** The test's own walk: how many moves make one step of the scene, and how many moves a leg of it is. */
const MOVES_A_STEP = 4;
const MOVES_A_LEG = 6 * MOVES_A_STEP + 1;
/** The test's own room for the last bit of a sum of moves. No measure of the game. */
const NEAR = 1e-9;
const [CROSSED, RETURNED] = SEAM_STATES;
type Place = { readonly x: number; readonly y: number };

const painter: WorldPainter = (_item: WorldItem) => {};
let named: string[] = [];
let marks = false;
/** Names the marks' painters, and this test's painter for each look given by a line of its own. */
function name(looks: readonly string[]): void {
  installMarks();
  marks = true;
  for (const look of looks) register('warning', look, ANY, painter);
  named = [...looks];
}
afterEach(() => {
  for (const look of named) unregister('warning', look, ANY);
  named = [];
  if (marks) for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
  marks = false;
});

/** The roots an item is handed to its painter with (the contract's word; the item is handed as it is listed). */
const rootsOf = (it: DrawItem): WorldItem['roots'] => (it as unknown as WorldItem).roots;
/** A copy of an item's roots, place for place: the lists are the scene's own and may be written again. */
const kept = (it: DrawItem): Place[][] | undefined => rootsOf(it)?.map((root) => root.map((p) => ({ x: p.x, y: p.y })));
const far = (a: Place, b: Place): number => Math.hypot(a.x - b.x, a.y - b.y);

/** A real state of the Breaker's fight of the seam's land, on every real module, and a scene that saw every step. */
function atTheFight(): { state: State; model: SceneModel; what: string; cap: number } {
  const seed = BED_SEEDS[0];
  const where = fightOf(BREAKER, false, crossedGraft().land);
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false, keptAlive: true }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const model = new SceneModel();
  const cap = 2 * ticksOf(row.lengthS);
  for (let steps = 0; steps < cap && state.run.end === null && state.boss?.stage !== 'fight'; steps++) model.tick(state, sim.step(rider.inputs(state)).events);
  const what = `${where.level} ${BREAKER}, seed ${seed}`;
  expect(state.boss?.stage, `${what}: the ride came to the fight`).toBe('fight');
  expect(groundsOf(state.boss!).length, `${what}: the fight says no ground of its own yet`).toBe(0);
  return { state, model, what, cap };
}

/** THE TEST'S HAND: the world's tick counted on by one and the knight moved by (dx, dy); the scene is told. */
function move(state: State, model: SceneModel, dx: number, dy: number): void {
  state.clock.tick += 1;
  state.rider.prev.x = state.rider.pos.x;
  state.rider.prev.y = state.rider.pos.y;
  state.rider.pos.x += dx;
  state.rider.pos.y += dy;
  model.tick(state, []);
}

/** The seam's item of a picture and the knight's place on it. */
function seen(state: State, model: SceneModel, alpha: number, look = SEAM_KIND): { seam: DrawItem | undefined; rider: Place; others: DrawItem[] } {
  const list = model.list(state, alpha);
  const rider = list.find((o) => o.kind === 'rider')!;
  expect(rider, 'the knight is listed').toBeDefined();
  return { seam: list.find((o) => o.kind === 'warning' && o.look === look), rider: { x: rider.x, y: rider.y }, others: list.filter((o) => !(o.kind === 'warning' && o.look === look)) };
}

/** One growing root: its first place, its last the knight's on this picture, and the scene's step between the kept ones. */
function expectGrowing(root: readonly Place[], first: Place, rider: Place, what: string): void {
  expect(root.length, `${what}: a place at least`).toBeGreaterThan(0);
  expect(root[0], `${what}: the oldest place is first`).toEqual(first);
  expect(root[root.length - 1], `${what}: the last place is the knight's on this picture`).toEqual(rider);
  // Every place but the last is a kept one: a step of the body's radius from the one kept before it, and
  // never two steps (the test's moves are shorter than one).
  for (let k = 1; k < root.length - 1; k++) {
    const step = far(root[k - 1]!, root[k]!);
    expect(step, `${what}: place ${k} is a step from the one kept before it`).toBeGreaterThanOrEqual(BODY - NEAR);
    expect(step, `${what}: place ${k} is no two steps from the one kept before it`).toBeLessThan(2 * BODY);
  }
  if (root.length > 1) expect(far(root[root.length - 2]!, rider), `${what}: the knight is less than two steps from the last kept place`).toBeLessThan(2 * BODY);
}

/** A seam about the knight, a line of the boss's own radius to each side, with no state. */
function seamAt(state: State, cap: number, id: number, kind = SEAM_KIND): FightGround {
  const p = state.rider.pos;
  const len = state.enemies.find((e) => e.id === state.boss!.enemyId)!.radius;
  return { id, kind, shape: { kind: 'capsule', x0: p.x - len, y0: p.y, x1: p.x + len, y1: p.y, r: 0 }, since: state.clock.tick, until: state.clock.tick + cap };
}

describe('the roots under the horse at the seam: the scene keeps the knight\'s places and lists them on the seam\'s item (the keeper\'s row O3450)', () => {
  it('no root before the first crossing; one root from the crossing, a place a step of the body\'s radius; two from the return, the first standing; none on any other item', () => {
    name([SEAM_KIND]);
    const { state, model, what, cap } = atTheFight();
    const fight = state.boss!;
    const seam = seamAt(state, cap, 0);
    showGround(fight, seam);
    const stride = BODY / MOVES_A_STEP;

    // Before the first crossing: the seam is listed and carries no root, however the knight rides.
    for (let k = 0; k < MOVES_A_LEG; k++) {
      move(state, model, stride, 0);
      for (const alpha of ALPHAS) {
        const got = seen(state, model, alpha);
        expect(got.seam, `${what}: the seam is listed`).toBeDefined();
        expect(rootsOf(got.seam!), `${what}: no root before the first crossing`).toBeUndefined();
      }
    }

    // The first crossing, on this tick: one root, begun at the knight's place of the tick.
    move(state, model, stride, 0);
    seam.state = CROSSED;
    seam.stateSince = state.clock.tick;
    model.tick(state, []);
    const crossedAt: Place = { x: state.rider.pos.x, y: state.rider.pos.y };
    let most = 0;
    for (let k = 0; k < MOVES_A_LEG; k++) {
      if (k > 0) move(state, model, stride, 0);
      for (const alpha of ALPHAS) {
        const got = seen(state, model, alpha);
        const roots = kept(got.seam!);
        expect(roots?.length, `${what}, crossed, move ${k}: one root`).toBe(1);
        expectGrowing(roots![0]!, crossedAt, got.rider, `${what}, crossed, move ${k}, alpha ${alpha}`);
        // On this straight ride no place lies behind the one before it: a place kept at this very tick is
        // not listed before the horse is drawn on it (the first place, the crossing's, stands from its tick).
        if (k > 0) for (let i = 1; i < roots![0]!.length; i++) expect(roots![0]![i]!.x, `${what}, crossed, move ${k}, alpha ${alpha}: place ${i} is not behind place ${i - 1}`).toBeGreaterThanOrEqual(roots![0]![i - 1]!.x - NEAR);
        most = Math.max(most, roots![0]!.length);
        // No other item of the picture carries the word.
        for (const o of got.others) expect(rootsOf(o), `${what}: ${o.kind} ${o.look} carries no root`).toBeUndefined();
      }
    }
    // The root grew with the ride and is bounded by the scene's step: the leg is that many steps long.
    const steps = Math.floor((MOVES_A_LEG - 1) / MOVES_A_STEP);
    expect(most, `${what}: the first root grew with the ride`).toBeGreaterThanOrEqual(steps);
    expect(most, `${what}: the first root is bounded by the scene's step`).toBeLessThanOrEqual(steps + 2);

    // The return, on this tick: the first root stands, its last place the knight's at the return; the
    // second begins there and grows as the first did, the other way and across.
    move(state, model, 0, stride);
    seam.state = RETURNED;
    seam.stateSince = state.clock.tick;
    model.tick(state, []);
    const returnedAt: Place = { x: state.rider.pos.x, y: state.rider.pos.y };
    let stood: Place[] | null = null;
    let second = 0;
    for (let k = 0; k < MOVES_A_LEG; k++) {
      if (k > 0) move(state, model, -stride, k % 2 === 0 ? stride : -stride);
      for (const alpha of ALPHAS) {
        const got = seen(state, model, alpha);
        const roots = kept(got.seam!);
        expect(roots?.length, `${what}, returned, move ${k}: two roots`).toBe(2);
        const [one, two] = roots as [Place[], Place[]];
        expect(one[0], `${what}, returned: the first root begins where it began`).toEqual(crossedAt);
        expect(one[one.length - 1], `${what}, returned: the first root's last place is the knight's at the return`).toEqual(returnedAt);
        if (stood === null) stood = one;
        expect(one, `${what}, returned, move ${k}: the first root stands and grows no more`).toEqual(stood);
        expectGrowing(two, returnedAt, got.rider, `${what}, returned, move ${k}, alpha ${alpha}`);
        second = Math.max(second, two.length);
      }
    }
    expect(second, `${what}: the second root grew with the ride`).toBeGreaterThanOrEqual(steps);
    expect(second, `${what}: the second root is bounded by the scene's step`).toBeLessThanOrEqual(2 * steps + 2);
  }, RIDE_MS);

  it('the roots end with the item: a seam taken out and shown again begins anew; a scene that takes the run up begins anew; no root on another look', () => {
    const other = `${SEAM_KIND}.other`;
    name([SEAM_KIND, other]);
    const { state, model, what, cap } = atTheFight();
    const fight = state.boss!;
    const stride = BODY / MOVES_A_STEP;
    const seam = seamAt(state, cap, 0);
    showGround(fight, seam);
    move(state, model, stride, 0);
    seam.state = CROSSED;
    seam.stateSince = state.clock.tick;
    model.tick(state, []);
    for (let k = 0; k < MOVES_A_LEG; k++) move(state, model, stride, 0);
    expect(kept(seen(state, model, 1).seam!)![0]!.length, `${what}: a root of some places stands`).toBeGreaterThan(2);

    // Taken out: no item. Shown again, crossed on a later tick: one root, begun at the knight's place of that tick.
    hideGround(fight, seam.id);
    move(state, model, stride, 0);
    expect(seen(state, model, 1).seam, `${what}: the seam is gone with its ground`).toBeUndefined();
    const again = seamAt(state, cap, 0);
    showGround(fight, again);
    move(state, model, stride, 0);
    again.state = CROSSED;
    again.stateSince = state.clock.tick;
    model.tick(state, []);
    const anew: Place = { x: state.rider.pos.x, y: state.rider.pos.y };
    for (let k = 0; k < MOVES_A_LEG; k++) {
      if (k > 0) move(state, model, 0, stride);
      const got = seen(state, model, 1);
      const roots = kept(got.seam!);
      expect(roots?.length, `${what}, shown again: one root`).toBe(1);
      expectGrowing(roots![0]!, anew, got.rider, `${what}, shown again, move ${k}`);
    }

    // A scene that takes the run up while the seam is crossed (it saw no tick before): its root begins at
    // the knight's place of its first tick.
    const taken = new SceneModel();
    taken.tick(state, []);
    const upAt: Place = { x: state.rider.pos.x, y: state.rider.pos.y };
    for (let k = 0; k < MOVES_A_LEG; k++) {
      if (k > 0) { move(state, model, stride, 0); taken.tick(state, []); }
      const got = seen(state, taken, 1);
      const roots = kept(got.seam!);
      expect(roots?.length, `${what}, taken up while crossed: one root`).toBe(1);
      expectGrowing(roots![0]!, upAt, got.rider, `${what}, taken up while crossed, move ${k}`);
    }
    // And while it is returned: two roots, the first the one place the scene saw, the second begun there.
    again.state = RETURNED;
    again.stateSince = state.clock.tick;
    const late = new SceneModel();
    late.tick(state, []);
    const lateAt: Place = { x: state.rider.pos.x, y: state.rider.pos.y };
    for (let k = 0; k < MOVES_A_LEG; k++) {
      if (k > 0) { move(state, model, stride, 0); late.tick(state, []); }
      const got = seen(state, late, 1);
      const roots = kept(got.seam!);
      expect(roots?.length, `${what}, taken up while returned: two roots`).toBe(2);
      expect(roots![0], `${what}, taken up while returned: the first root is the one place the scene saw`).toEqual([lateAt]);
      expectGrowing(roots![1]!, lateAt, got.rider, `${what}, taken up while returned, move ${k}`);
    }

    // Another look, with a painter of its own and the same state: listed, and no root on it.
    const plain = { ...seamAt(state, cap, 1, other), state: CROSSED, stateSince: state.clock.tick };
    showGround(fight, plain);
    for (let k = 0; k < MOVES_A_LEG; k++) move(state, model, stride, 0);
    const got = seen(state, model, 1, other);
    expect(got.seam, `${what}: the ground of the other look is listed`).toBeDefined();
    expect(rootsOf(got.seam!), `${what}: no root on another look`).toBeUndefined();
  }, RIDE_MS);
});
