// THE PYRE NOVA'S RING IS LISTED TWICE (kit/REQUESTS.md R192: "The scene lists the Pyre Nova's ring twice, once
// under the bodies and the knight and once over them, with a word that tells the two, as R123 lists a hazard's
// line twice"). The word is the contract's (src/contracts/world.ts, WorldItem.over): "The FIRST listing lies
// under the bodies and the knight and says no word; the SECOND lies over them, where the kind lay before the
// word, and on it, and on it alone, `over` is true. The second item is the first with this word".
// The picture is the one tests/scenes/level/pyre-ring-ground.test.ts lays: the demo scene, the Nova's ring about
// the knight, and three shapes that are not of the row. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { pyreNova } from '../../../src/sim/weapons/pyre_nova';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, PYRE_LOOK, SHAPES_OVER_TOO, SHAPES_UNDER_THE_MARKS, isKnight, isShapeOverToo, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The shares of a step a picture is listed at. */
const ALPHAS = [0, 0.5, 1] as const;
/** The kinds the second listing lies over: the floor, a mark's fill (not its line, listed once more after the bodies), every body and its swing. */
const UNDER_THE_SECOND: readonly ItemKind[] = ['ground', 'hazard', 'enemy', 'swing'];
const R = riderRadius();
/** The limit of a test of this file that lists every window, in ms. No number of the game. */
const ORDER_TEST_MS = 60_000;
/** The ids of the shapes laid: stand-ins of this test. */
const ID = { ring: 1, otherRing: 2, disc: 3, ground: 4 } as const;

function laid(state: State, id: number, weapon: string, shape: AnyShape): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  state.shapes.push(sh);
}

/** The demo scene with the Pyre Nova's ring about the knight, and three shapes that are not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  const state = dev.state;
  const { x, y } = state.rider.pos;
  state.shapes = [];
  laid(state, ID.ring, pyreNova.id, { kind: 'ring', x, y, rInner: R, rOuter: R * 2 });
  // RED CONTROLS: a ring of another weapon; a shape of the Nova's look that is no ring; a ground look.
  laid(state, ID.otherRing, state.meta.start.loadout.starter, { kind: 'ring', x, y, rInner: R, rOuter: R * 2 });
  laid(state, ID.disc, pyreNova.id, { kind: 'circle', x, y, r: R });
  laid(state, ID.ground, GROUND_SHAPE_LOOKS[0]!, { kind: 'circle', x, y, r: R });
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

const shapesOf = (list: DrawItem[], id: number): DrawItem[] => list.filter((it0) => it0.kind === 'shape' && it0.id === id);

/** The row's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  for (const kind of ['ground', 'hazard', 'enemy'] as const) expect(list.some((it0) => it0.kind === kind), `${where}: ${kind}`).toBe(true);
  // TWICE: the first with no word, the second with the word, and no third.
  const rings = shapesOf(list, ID.ring);
  expect(rings.length, `${where}: the ring twice`).toBe(2);
  const [first, second] = rings as [DrawItem, DrawItem];
  expect(first.over, `${where}: the first says no word`).toBeUndefined();
  expect(second.over, `${where}: the second says the word`).toBe(true);
  // THE SECOND IS THE FIRST WITH THIS WORD: every other field as on the first.
  expect({ ...second, over: undefined }, `${where}: the second is the first`).toEqual({ ...first, over: undefined });
  // WHERE: the first under the knight and every body; the second over them.
  const at1 = list.indexOf(first), at2 = list.indexOf(second);
  expect(at1, `${where}: the first under the knight`).toBeLessThan(knight);
  expect(at2, `${where}: the second over the knight`).toBeGreaterThan(knight);
  for (const kind of UNDER_THE_SECOND) for (const it0 of list.filter((i) => i.kind === kind && i.line !== true)) expect(list.indexOf(it0), `${where}: the second over ${kind} ${it0.id}`).toBeLessThan(at2);
  for (const it0 of list.filter((i) => i.kind === 'enemy')) expect(list.indexOf(it0), `${where}: the first under enemy ${it0.id}`).toBeGreaterThan(at1);
  // WHERE THE KIND LAY BEFORE THE WORD: among the shapes over the bodies in the rules' own order, so before
  // the other weapon's ring, which the rules list after it.
  expect(at2, `${where}: the second in the rules' order`).toBeLessThan(list.indexOf(shapesOf(list, ID.otherRing)[0]!));
  // RED CONTROL: what is not of the row is listed once and says no word.
  for (const id of [ID.otherRing, ID.disc, ID.ground]) {
    const others = shapesOf(list, id);
    expect(others.length, `${where}: shape ${id} once`).toBe(1);
    expect(others[0]!.over, `${where}: shape ${id} says no word`).toBeUndefined();
  }
  // And no item of another kind says it.
  for (const it0 of list) if (it0.kind !== 'shape') expect(it0.over, `${where}: ${it0.kind} ${it0.id}`).toBeUndefined();
}

describe('the Pyre Nova\'s ring is listed twice, under the bodies and over them', () => {
  it('names the one row, the Nova\'s look by the rules\' own id with the kind of a ring: a row of the shapes under the marks', () => {
    expect(PYRE_LOOK).toBe(pyreNova.id);
    expect(SHAPES_OVER_TOO).toEqual([[PYRE_LOOK, 'ring']]);
    for (const [look, shape] of SHAPES_OVER_TOO) {
      expect(isShapeOverToo(look, shape)).toBe(true);
      expect(SHAPES_UNDER_THE_MARKS.some(([l, s]) => l === look && s === shape)).toBe(true);
    }
    expect(isShapeOverToo(PYRE_LOOK, 'circle')).toBe(false);
    expect(isShapeOverToo(GROUND_SHAPE_LOOKS[0]!, 'ring')).toBe(false);
    expect(isShapeOverToo(PYRE_LOOK, undefined)).toBe(false);
  });

  it('lists it LIVE twice: the first under every body and the knight, the second over them with the word, alike in every other field, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) held(copy(model.list(state, alpha)), `${name}, alpha ${alpha}`);
    }
  }, ORDER_TEST_MS);

  it('lists it KEPT twice in the same places: on the tick after it left the rules\' list, both with the same end', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, kept, alpha ${alpha}`;
        held(list, where);
        for (const it0 of shapesOf(list, ID.ring)) expect(it0.keptUntil, where).toBeGreaterThanOrEqual(state.clock.tick);
      }
    }
  }, ORDER_TEST_MS);
});
