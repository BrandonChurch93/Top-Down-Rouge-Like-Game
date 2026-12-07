// A SHOW THAT SAYS SO (T51, src/sim/contract/types.ts, WeaponShape.show; the lead's rulings of Dec 6, 2026,
// 2:10 and 2:34 AM MT on the scene's finding, model.ts, isShortShow, PICK (b); the sentence at the item's
// `shape` in src/contracts/world.ts: "A show is a shape that says so (WeaponShape.show) and, where it does
// not say the word, a shape of no flight whose told life is under the scene's short time").
// THE FAULT IT CURES: a show of ONE step (a burst, a thread, a beam's flash) is written `from: now, until:
// now`, as a standing thing's first step is; caught on the step the world stops (a hand, a pause, a chest) it
// hung for the whole stand.
// HELD HERE, on the demo state with shapes laid by hand:
//  - a shape of one step that SAYS THE WORD, caught on the step the world stops, runs out by the gate's
//    ticks: kept the scene's short time and gone; RED CONTROL, the same shape without the word stands for the
//    whole stand, as a standing thing's first step must;
//  - a shape that says the word and whose life is LONGER than the scene's short time, caught on its last
//    tick, runs out by the gate's ticks too (the word, not its ticks, makes it a show); RED CONTROL, the same
//    without the word stands. (Caught with life left it stands with the world: the lead's order of Dec 7,
//    2026, 2:23 AM MT, show-stands.test.ts.)
// The rule reads no view: the bed is laid at no view by name. No tick of a life is typed: each is read from
// the scene's own names and the data.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SHAPE_KEPT_S, riderRadius, shapeCases, shortShowTicks } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, which rides no loop, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The longest life a short show has where it does not say the word, in ticks, and the scene's short kept time. */
const SHORT = shortShowTicks();
const KEPT = ticksOf(SHAPE_KEPT_S);
/** A weapon of the data that is no mutation line's (a line's circle of one tick is a reading of its own, R91). */
const WEAPON = shapeCases().map(([look]) => look).find((look) => !look.startsWith('mutation_'))!;

interface Bed { model: SceneModel; state: State; shapes: WeaponShape[] }

/** The scene's demo state, its body laid at no view by name, and no shape in it. */
function begin(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
  state.shapes = [];
  return { model: new SceneModel(), state, shapes: [] };
}
function shapesOf(bed: Bed): DrawItem[] {
  return copy(bed.model.list(bed.state, 0)).filter((it) => it.kind === 'shape');
}
/** One more tick of the rules: the list written whole, a shape on it from its first tick to its last. */
function step(bed: Bed): DrawItem[] {
  bed.state.clock.tick++;
  bed.state.run.gateTick++;
  const now = bed.state.clock.tick;
  bed.state.shapes = bed.shapes.filter((sh) => sh.from <= now && now <= sh.until);
  bed.model.tick(bed.state, []);
  return shapesOf(bed);
}
/** One more step of the game with the world held: the gate's tick goes on, the world's stands. */
function held(bed: Bed, told: boolean): DrawItem[] {
  bed.state.run.gateTick++;
  if (told) bed.model.tick(bed.state, []);
  return shapesOf(bed);
}
const of = (list: DrawItem[], id: number): DrawItem | undefined => list.find((it) => it.id === id);

/** A burst of the rules about the knight, from the next tick, `life` ticks long; with the word or without. */
function burst(bed: Bed, id: number, life: number, show: boolean): WeaponShape {
  const r = bed.state.rider;
  const from = bed.state.clock.tick + 1;
  const sh: WeaponShape = { id, slot: 0, weapon: WEAPON, form: 'base', from, until: from + life - 1, phase: 'live', ...(show ? { show: true as const } : {}), shape: { kind: 'ring', x: r.pos.x, y: r.pos.y, rInner: riderRadius(), rOuter: riderRadius() * 2 } };
  bed.shapes.push(sh);
  return sh;
}

describe('a show that says so (WeaponShape.show)', () => {
  it('a show of one step that says the word, caught on the step the world stops, is kept the scene\'s short time by the gate\'s ticks and is gone, told of the held steps or not; the same shape without the word stands for the whole stand (RED CONTROL)', () => {
    expect(KEPT).toBeGreaterThan(0);
    for (const told of [true, false]) {
      const bed = begin();
      const said = burst(bed, 1, 1, true);
      const silent = burst(bed, 2, 1, false);
      const first = step(bed);
      const now = bed.state.clock.tick;
      expect(said.from).toBe(now);
      expect(said.until).toBe(now);
      for (const sh of [said, silent]) expect(of(first, sh.id)?.endAt, `shape ${sh.id}`).toBeUndefined();
      // The loop's bound: the kept time and two steps over it.
      for (let n = 1; n <= KEPT + 2; n++) {
        const list = held(bed, told);
        const at = `told ${told}, held step ${n}`;
        const item = of(list, said.id);
        if (n <= KEPT) {
          // Ended by the scene's clock on the first held step, and kept on: every tick it says is that clock's.
          expect(item, at).toBeDefined();
          expect(item!.t, at).toBe(1);
          expect(now - item!.endAt!, at).toBe(n);
          expect(item!.keptUntil! - item!.endAt!, at).toBe(KEPT);
        } else {
          expect(item, at).toBeUndefined();
        }
        // RED CONTROL: without the word it is a standing thing's first step, and stands with the world.
        expect(of(list, silent.id), at).toEqual(of(first, silent.id));
      }
    }
  }, TEST_MS);

  it('a show longer than the scene\'s short time that says the word, caught on its last tick, runs out by the gate\'s ticks under a held world; the same without the word stands (RED CONTROL)', () => {
    // TURNED by the lead's order of Dec 7, 2026, 2:23 AM MT (kinds.ts, SHOW_RUNS_OUT_WHEN; show-stands.test.ts):
    // a show with life left stands with the world, so the word is read here on the show's LAST tick, where
    // it has nothing left in the world.
    // Longer than the short time by the kept time: no length of the game typed.
    const life = SHORT + KEPT;
    const bed = begin();
    const said = burst(bed, 1, life, true);
    const silent = burst(bed, 2, life, false);
    let first: DrawItem[] = [];
    // The loop's bound: the show's own life.
    for (let n = 0; n < life; n++) first = step(bed);
    const now = bed.state.clock.tick;
    expect(now).toBe(said.until);
    expect(of(first, said.id)?.endAt).toBeUndefined();
    // The loop's bound: its kept time and two steps over it.
    for (let n = 1; n <= KEPT + 2; n++) {
      const list = held(bed, n % 2 === 0);
      const at = `held step ${n}`;
      const item = of(list, said.id);
      if (n <= KEPT) {
        expect(item, at).toBeDefined();
        expect(item!.t, at).toBe(1);
        expect(now - item!.endAt!, at).toBe(n);
      } else {
        expect(item, at).toBeUndefined();
      }
      // RED CONTROL: a long shape that does not say the word stands in the world, and stands with it.
      expect(of(list, silent.id), at).toEqual(of(first, silent.id));
    }
  }, TEST_MS);
});
