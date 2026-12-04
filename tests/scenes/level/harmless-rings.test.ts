// The rings of the harmless things' stand-ins are separated segments (the lead's ruling of Dec 3, 2026,
// 1:52 PM MT, on the chest's rings: "YES, break them too... A stand-in for a harmless thing is held to the
// same line"; game-plan/LEAD-RULINGS.md l.377, LR290 (1): "Danger alone owns ... a closed loop", and (2): a
// harmless cue is "separated segments"). The stand-ins of a chest (its boss ring and the ring of one that is
// touched), a purse, a pickup's halo, a burst, a guard's spark, the knight's mark on the ground and every
// ring lay no closed line. RED CONTROL: an elite's form mark, a danger's, is a closed line and is found.
import { describe, expect, it } from 'vitest';
import { PHASE_1_BODIES, demoScene } from '../../../src/scenes/level/dev/demo-state';
import { CHEST_SOURCES, COIN_LOOKS, ELITE_FORMS, FLAG, PICKUP_LOOKS, RING_LOOKS, SPARK_LOOKS, blankItem } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { BROKEN_RING_SHAPES, STATIC_SHAPES, layItem } from '../../../src/scenes/level/table';
import type { StaticShape } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The closed lines a stand-in can lay: the scene's ring shapes that are not broken. */
const CLOSED: readonly StaticShape[] = ['edge', 'edgeThin'];
/** The kinds of the harmless things: what the knight picks up, opens, is, or is told by. */
const HARMLESS: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'ring', 'burst', 'spark', 'rider', 'number'];

const shapesOf = (it: DrawItem): string[] => {
  const rec = recorder();
  layItem(it, rec.sink);
  return rec.parts.map((part) => part.shape);
};
const closedOf = (it: DrawItem): string[] => shapesOf(it).filter((shape) => (CLOSED as readonly string[]).includes(shape));
const item = (kind: ItemKind, over: Partial<DrawItem>): DrawItem => ({ ...blankItem(), kind, size: 1, t: 0.5, ...over });

describe('the rings of the harmless things\' stand-ins are separated segments (LR290)', () => {
  it('names the closed lines among the scene\'s shapes, and none of them among the broken ones', () => {
    for (const shape of CLOSED) {
      expect(STATIC_SHAPES).toContain(shape);
      expect(BROKEN_RING_SHAPES).not.toContain(shape);
    }
  });

  it('a chest of every source, touched or not, lays no closed line; one of the boss and one that is touched lay a ring of dashes', () => {
    for (const form of CHEST_SOURCES) {
      for (const flags of [0, FLAG.set]) {
        const it = item('chest', { form, flags });
        expect(closedOf(it), `${form} ${flags}`).toEqual([]);
        const rings = shapesOf(it).filter((shape) => (BROKEN_RING_SHAPES as readonly string[]).includes(shape)).length;
        expect(rings, `${form} ${flags}`).toBe((form === 'boss' ? 1 : 0) + (flags ? 1 : 0));
      }
    }
  });

  it('the gold, the pickups, the rings, the sparks and a burst lay no closed line', () => {
    for (const look of COIN_LOOKS) expect(closedOf(item('coin', { look })), look).toEqual([]);
    for (const look of PICKUP_LOOKS) expect(closedOf(item('pickup', { look })), look).toEqual([]);
    for (const look of RING_LOOKS) expect(closedOf(item('ring', { look })), look).toEqual([]);
    for (const look of SPARK_LOOKS) expect(closedOf(item('spark', { look })), look).toEqual([]);
    expect(closedOf(item('burst', {}))).toEqual([]);
    // The ones that have a ring lay it broken: a purse, a pickup's halo, a burst, a guard's spark.
    const broken = (it: DrawItem): boolean => shapesOf(it).some((shape) => (BROKEN_RING_SHAPES as readonly string[]).includes(shape));
    expect(broken(item('coin', { look: COIN_LOOKS[COIN_LOOKS.length - 1]! }))).toBe(true);
    for (const look of PICKUP_LOOKS) expect(broken(item('pickup', { look })), look).toBe(true);
    expect(broken(item('burst', {}))).toBe(true);
  });

  it('nothing harmless of a full picture lays a closed line, the knight\'s mark on the ground with it, in every window of Phase 1 (RED CONTROL: an elite\'s form mark is one)', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const model = new SceneModel();
      model.tick(dev.state, [...dev.events, ...dev.late]);
      const list = copy(model.list(dev.state, 0.5));
      const seen = new Set<ItemKind>();
      for (const it of list) {
        if (!HARMLESS.includes(it.kind)) continue;
        seen.add(it.kind);
        expect(closedOf(it), `${name}: ${it.kind} ${it.look}/${it.form}`).toEqual([]);
      }
      // The picture holds the kinds asked of: the test is not passed by an empty field.
      for (const kind of ['coin', 'pickup', 'chest', 'ring', 'rider'] as const) expect(seen.has(kind), `${name}: ${kind}`).toBe(true);
      const rider = list.find((it) => it.kind === 'rider')!;
      expect(shapesOf(rider).some((shape) => (BROKEN_RING_SHAPES as readonly string[]).includes(shape))).toBe(true);
    }
    // RED CONTROL: the same reader finds the closed line of a danger's mark.
    const elite = item('enemy', { look: PHASE_1_BODIES[0].body, form: ELITE_FORMS[0]!, value: 1 });
    expect(closedOf(elite).length).toBeGreaterThan(0);
  });
});
