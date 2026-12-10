// THE LANCE'S LANE IS LISTED ONCE MORE, ON THE GROUND UNDER THE DANGER MARKS, AS ITS REACH (the lead's row of
// Dec 6, 2026, 12:16 PM MT, for the short round after T53, "yours with the effects painter": "the kept band of
// the Lance is laid in SHAPE_LAYER.over ... and so lies OVER the bodies in the lane and greys them; it goes on
// the ground under the bodies and the marks, as the reach of the Greatsword is listed; the live thrust stays
// where it is"; the effects' painter's finding of 12:15 PM MT on his dev stills).
// The scene's half: the Lance's capsule is listed a second time where the Greatsword's reach is, with the
// word `reach` for its state and every other word the first's; the first listing stays under the knight and
// over the enemies (kinds.ts, SHAPES_UNDER_THE_KNIGHT). Which of the two the band is laid for is the painter's.
// RED before the row: the capsule was listed once.
// The state is the scene's demo state with shapes laid by hand; every length is the knight's radius or a
// named time. The rule reads no view: the bed is laid at no view by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { DANGER_MARK_KINDS, ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { greatsword } from '../../../src/sim/weapons/greatsword';
import { knightLance } from '../../../src/sim/weapons/knight_lance';
import { unbrokenCharge } from '../../../src/sim/weapons/unbroken_charge';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { CHARGE_LOOK, LANCE_LOOK, SHAPES_REACH_UNDER_THE_MARKS, SHAPE_REACH, isKnight, isShapeReachUnderTheMarks, isShapeUnderTheKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** What the reach lies under: every danger mark, every body and loose thing, and the marks a body carries. */
const OVER_IT: readonly ItemKind[] = ['hazard', 'warning', 'gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
/** What it lies over: the floor. */
const UNDER_IT: readonly ItemKind[] = ['ground'];
/** What the thrust, the first listing, stays over: every enemy and its marks (SHAPES_UNDER_THE_KNIGHT). */
const UNDER_THE_THRUST: readonly ItemKind[] = ['enemy', 'health'];
const R = riderRadius();
/** A lane's half breadth as a share of the knight's radius: the test's own, no number of the game. */
const SHARE = 1 / 2;
/** A made-up run that reads no file: the machine's time for it. */
const ORDER_TEST_MS = 60_000;
/** The words of the item that the second listing has of the first, each the same. */
const SAME_WORDS = ['id', 'x', 'y', 'x2', 'y2', 'size', 'size2', 'angle', 'arc', 'facing', 'look', 'form', 'value', 'shape', 't', 'stateSince', 'until', 'endAt', 'keptUntil'] as const satisfies readonly (keyof DrawItem)[];

/** The ids of the shapes laid here, by what each is. */
const ID = { lance: 1, evolved: 2, charge: 3, otherLane: 4 } as const;
/** The two that are of the row. */
const OF_THE_ROW: readonly number[] = [ID.lance, ID.evolved];
/** How often a shape of the row is listed. */
const TWICE = ['reach', 'thrust'].length;

function laid(state: State, id: number, weapon: string, form: WeaponShape['form'], shape: AnyShape): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form, from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  state.shapes.push(sh);
}

/** The demo scene with the Lance's lane from the knight, plain and evolved, and two lanes that are not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  const state = dev.state;
  const { x, y } = state.rider.pos;
  state.shapes = [];
  const lane = (dx: number, dy: number): AnyShape => ({ kind: 'capsule', x0: x, y0: y, x1: x + dx * (R + R), y1: y + dy * (R + R), r: R * SHARE });
  laid(state, ID.lance, knightLance.id, 'base', lane(1, 0));
  laid(state, ID.evolved, knightLance.id, 'evolved', lane(-1, 0));
  // RED CONTROLS: the fusion's lane (under the knight too, and not of the row: the row names the Lance); a lane of another weapon.
  laid(state, ID.charge, unbrokenCharge.id, 'base', lane(0, 1));
  laid(state, ID.otherLane, greatsword.id, 'base', lane(0, -1));
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

const shapesOf = (list: DrawItem[], id: number): DrawItem[] => list.filter((it) => it.kind === 'shape' && it.id === id);
/** Where the things of those kinds stand in a list. The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him. */
const placesOf = (list: DrawItem[], kinds: readonly ItemKind[]): number[] => list.flatMap((it, i) => (kinds.includes(it.kind) && it.windPart !== true ? [i] : []));

/** The row's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  // The picture is a full one: the floor, a danger mark, bodies, a health mark, loose things.
  for (const kind of ['ground', 'hazard', 'enemy', 'health', 'gem'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
  for (const id of OF_THE_ROW) {
    const both = shapesOf(list, id);
    expect(both.length, `${where}: shape ${id} is listed twice`).toBe(TWICE);
    const [reach, thrust] = both as [DrawItem, DrawItem];
    // The second listing, laid first: the reach, by its word; the first keeps the rules' phase.
    expect(reach.state, `${where}: shape ${id}, the word of the reach`).toBe(SHAPE_REACH);
    expect(thrust.state, `${where}: shape ${id}, the thrust keeps the rules' phase`).toBe('live');
    for (const word of SAME_WORDS) expect(reach[word], `${where}: shape ${id}, ${word}`).toEqual(thrust[word]);
    const at = list.indexOf(reach);
    expect(at, `${where}: the reach under the knight`).toBeLessThan(knight);
    for (const i of placesOf(list, OVER_IT)) expect(i, `${where}: the reach under ${list[i]!.kind} ${list[i]!.id}`).toBeGreaterThan(at);
    for (const i of placesOf(list, UNDER_IT)) expect(i, `${where}: the reach over ${list[i]!.kind} ${list[i]!.id}`).toBeLessThan(at);
    // The thrust stays where it was: under the knight, over every enemy and its marks.
    const first = list.indexOf(thrust);
    expect(first, `${where}: the thrust under the knight`).toBeLessThan(knight);
    for (const i of placesOf(list, UNDER_THE_THRUST)) expect(i, `${where}: the thrust over ${list[i]!.kind} ${list[i]!.id}`).toBeLessThan(first);
  }
  // RED CONTROL: what is not of the row is listed once.
  for (const id of [ID.charge, ID.otherLane]) {
    const one = shapesOf(list, id);
    expect(one.length, `${where}: shape ${id} is listed once`).toBe(1);
    expect(one[0]!.state, `${where}: shape ${id}`).toBe('live');
  }
}

describe("the Lance's lane is listed once more on the ground under the danger marks, as its reach", () => {
  it("names the row, the Lance's look by the rules' own id with the kind of a capsule; the first listing keeps its row under the knight; the fusion's lane is not of the row", () => {
    expect(LANCE_LOOK).toBe(knightLance.id);
    expect(CHARGE_LOOK).toBe(unbrokenCharge.id);
    expect(SHAPES_REACH_UNDER_THE_MARKS.map(([look, shape]) => `${look} ${shape}`)).toContain(`${knightLance.id} capsule`);
    expect(isShapeReachUnderTheMarks(knightLance.id, 'capsule')).toBe(true);
    expect(isShapeReachUnderTheMarks(knightLance.id, 'circle')).toBe(false);
    expect(isShapeReachUnderTheMarks(unbrokenCharge.id, 'capsule')).toBe(false);
    expect(isShapeUnderTheKnight(knightLance.id, 'capsule')).toBe(true);
    expect(DANGER_MARK_KINDS as readonly string[]).not.toContain(SHAPE_REACH);
  }, ORDER_TEST_MS);

  it('RED FIRST: lists it LIVE twice: the reach over the floor and under every danger mark, every body and the knight, the thrust where it was; the two the same in every word but `state`; every other lane once, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, alpha ${alpha}`;
        held(list, where);
        for (const it of list) if (it.state === SHAPE_REACH) expect(it.kind, where).toBe('shape');
      }
    }
  }, ORDER_TEST_MS);

  it("lists it KEPT twice in the same places, where it lay on its last live tick, and never after the first: on the tick after the lane's last neither is listed", () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      const live = copy(model.list(state, 1));
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      let last = state.clock.tick;
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, kept, alpha ${alpha}`;
        held(list, where);
        for (const id of OF_THE_ROW) for (const it of shapesOf(list, id)) {
          expect(it.keptUntil, where).toBeGreaterThanOrEqual(state.clock.tick);
          last = Math.max(last, it.keptUntil!);
          // Where it lay on its last live tick: the band neither turns nor travels (the lead's bound of 10:35 AM MT).
          const was = shapesOf(live, id).find((o) => o.state === it.state)!;
          expect([it.x, it.y, it.x2, it.y2], `${where}: shape ${id}`).toEqual([was.x, was.y, was.x2, was.y2]);
        }
      }
      // Bound: the kept time's own ticks.
      while (state.clock.tick <= last) {
        const list = copy(model.list(state, 0));
        for (const id of OF_THE_ROW) {
          const both = shapesOf(list, id);
          expect(both.length, `${name}, tick ${state.clock.tick}, shape ${id}`).toBe(TWICE);
          expect(both.filter((o) => o.state === SHAPE_REACH).length, `${name}, tick ${state.clock.tick}, shape ${id}`).toBe(1);
        }
        state.clock.tick++;
        state.run.gateTick++;
        model.tick(state, []);
      }
      const after = copy(model.list(state, 0));
      for (const id of OF_THE_ROW) expect(shapesOf(after, id).length, `${name}: after the lane's last tick, shape ${id}`).toBe(0);
    }
  }, ORDER_TEST_MS);
});
