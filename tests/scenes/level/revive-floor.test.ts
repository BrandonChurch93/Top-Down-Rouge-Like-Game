// A revive's paint on the floor, an item of its own (the lead's order of Dec 3, 2026, 1:52 PM MT: "They are
// floor paint: laid under every body"; the effects' painter's word of 1:58 PM MT): at the event `revived`
// the scene lists two items of the kind `ring`: the look `reviveFloor` with the ground's own things, over
// the weapons' ground shapes and under the gems, the gold, every body and the knight; and the look `revive`
// where it was, over the knight. Both have one place, size and time and follow him.
// The stand-in of a revive is one ring of dashes, which is floor paint: the floor's item lays it, the item
// over the knight lays nothing of the stand-in. Every value is read from the state and the scene's lists.
import { describe, expect, it } from 'vitest';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, RING_LOOKS, RING_REVIVE, RING_REVIVE_FLOOR, blankItem, isGroundShape, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { BROKEN_RING_SHAPES, layItem } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** The kinds that lie under a revive's floor paint, and those that lie over it. */
const UNDER: readonly ItemKind[] = ['ground', 'arena', 'warning', 'hazard'];
const OVER: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health', 'rider', 'shot', 'trace', 'spark', 'burst', 'number'];

/** The demo state with a ground shape of the knight's about him, and a model told of a revive at this tick. */
function risen(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const tick = state.clock.tick;
  const first = state.shapes![0]!;
  state.shapes!.push({ ...first, id: first.id + 1, slot: first.slot + 1, weapon: GROUND_SHAPE_LOOKS[1]!, shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: riderRadius() * 2 } });
  const model = new SceneModel();
  const rose: SimEvent = { type: 'revived', tick };
  model.tick(state, [...dev.events, rose]);
  return { state, model };
}
const ringOf = (list: DrawItem[], look: string): DrawItem[] => list.filter((it) => it.kind === 'ring' && it.look === look);

describe('a revive\'s paint on the floor, an item of its own', () => {
  it('names the two looks of a revive among the ring\'s looks', () => {
    expect(RING_LOOKS).toContain(RING_REVIVE);
    expect(RING_LOOKS).toContain(RING_REVIVE_FLOOR);
    expect(RING_REVIVE_FLOOR).not.toBe(RING_REVIVE);
  });

  it('lists the floor\'s item over the ground\'s things and the ground shapes and under the loose things, every body and the knight; the other over the knight; one place, size and time, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = risen(name);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const floors = ringOf(list, RING_REVIVE_FLOOR);
        const overs = ringOf(list, RING_REVIVE);
        expect([floors.length, overs.length]).toEqual([1, 1]);
        const floor = floors[0]!;
        const over = overs[0]!;
        const at = list.indexOf(floor);
        // The state holds a ground shape, bodies and loose things: the order is asked of a full picture.
        const grounded = list.filter((it) => it.kind === 'shape' && isGroundShape(it.look));
        expect(grounded.length).toBeGreaterThan(0);
        for (const it of grounded) expect(list.indexOf(it)).toBeLessThan(at);
        for (const kind of UNDER) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), kind).toBeLessThan(at);
        for (const kind of OVER) {
          const of = list.filter((i) => i.kind === kind);
          for (const it of of) expect(list.indexOf(it), kind).toBeGreaterThan(at);
        }
        expect(list.some((it) => it.kind === 'enemy')).toBe(true);
        expect(list.some((it) => it.kind === 'gem')).toBe(true);
        // The other stays over the knight (RED CONTROL of the floor's place: the same test puts it on the other side of him).
        expect(list.indexOf(over)).toBeGreaterThan(list.findIndex((it) => it.kind === 'rider'));
        expect(at).toBeLessThan(list.findIndex((it) => it.kind === 'rider'));
        // One place, size and time; both on the knight as he is drawn.
        const rider = list.find((it) => it.kind === 'rider')!;
        expect([floor.x, floor.y, floor.size, floor.t]).toEqual([over.x, over.y, over.size, over.t]);
        expect([floor.x, floor.y]).toEqual([rider.x, rider.y]);
      }
    }
  });

  it('both follow the knight and end together, and no other event lays a floor item', () => {
    const { state, model } = risen(PHASE_1_WINDOWS[0]);
    let seen = 0;
    for (;;) {
      state.clock.tick++;
      state.rider.prev = { ...state.rider.pos };
      state.rider.pos = { x: state.rider.pos.x + riderRadius(), y: state.rider.pos.y };
      model.tick(state, []);
      const list = copy(model.list(state, 1));
      const floors = ringOf(list, RING_REVIVE_FLOOR);
      const overs = ringOf(list, RING_REVIVE);
      expect(floors.length).toBe(overs.length);
      if (floors.length === 0) break;
      seen++;
      const rider = list.find((it) => it.kind === 'rider')!;
      expect([floors[0]!.x, floors[0]!.y, overs[0]!.x, overs[0]!.y]).toEqual([rider.x, rider.y, rider.x, rider.y]);
      expect(floors[0]!.t).toBe(overs[0]!.t);
    }
    expect(seen).toBeGreaterThan(0);
    // A state with no revive: no floor item, whatever else the demo's events lay.
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const plain = new SceneModel();
    plain.tick(dev.state, [...dev.events, ...dev.late]);
    const list = copy(plain.list(dev.state, 0));
    expect(list.some((it) => it.kind === 'ring')).toBe(true);
    expect(ringOf(list, RING_REVIVE_FLOOR)).toEqual([]);
  });

  it('the stand-in: the floor\'s item lays the one ring of dashes, the item over the knight lays nothing', () => {
    const item = (look: string): DrawItem => ({ ...blankItem(), kind: 'ring', look, size: 1, t: 0.5 });
    const floor = recorder();
    expect(layItem(item(RING_REVIVE_FLOOR), floor.sink)).toBe(false);
    expect(floor.parts.map((part) => BROKEN_RING_SHAPES.includes(part.shape as (typeof BROKEN_RING_SHAPES)[number]))).toEqual([true]);
    const over = recorder();
    expect(layItem(item(RING_REVIVE), over.sink)).toBe(false);
    expect([over.parts, over.pictures]).toEqual([[], []]);
  });
});
