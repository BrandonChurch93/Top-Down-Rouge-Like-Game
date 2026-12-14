// A PICTURE THAT IS NEVER THINNED FOR A FOE BEHIND IT, BY ITS PAINTER'S OWN WORD (T49: src/contracts/world.ts,
// WorldPainter.wholeOverFoes; the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's ask of 9:26 AM MT;
// his rulings of 9:29 and 11:22 AM MT: foes only, "the block never thins over a foe; it thins for a danger
// mark under it and for the knight behind it"). The scene reads the word off the answer of lookFor, as it
// reads `dimInMark`: a solid whose painter says it stays whole over a living body hidden behind it, and gives
// way to a danger mark under it and to the knight behind it as any solid. A painter that says nothing gives
// way to all three, as before (solid-gives-way.test.ts). No painter of main says the word yet (STATED): the
// painters here are the test's own. Every expected number is read from the data or is a length of the test's
// own (named below).
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, solidCircle, ticksOf } from '../../../src/sim/contract/index';
import type { Solid, State } from '../../../src/sim/contract/index';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { drawnHeightL } from '../../../src/scenes/level/bodies';
import { riderRadius, solidGivesS, solidOverKnightShare, solidSeenThroughShare } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** The test's own picture of a round solid: this many of its radius wide about its middle and this many high over its anchor. No number of the game. */
const WIDE = 6;
const HIGH = 8;
/** Ticks far enough off that a test's mark neither lands nor ends in it. No number of the game. */
const FAR_TICKS = 100_000;
const WHITE = 0xffffff;

/** The test's picture of a solid: tall, its foot on the anchor. */
const lay = (item: WorldItem, sink: WorldSink): void => {
  sink.picture('a test', item.x, item.y, WIDE * item.size, HIGH * item.size, 0, WHITE, 1, 0.5, 1);
};
/** The same picture by a painter that says nothing, and by one that says the word. */
const plain: WorldPainter = (item, sink) => lay(item, sink);
const whole: WorldPainter = Object.assign((item: WorldItem, sink: WorldSink): void => lay(item, sink), { wholeOverFoes: true as const });

let registered = false;
afterEach(() => {
  if (registered) unregister('solid', ANY, ANY);
  registered = false;
});

interface Bed { state: State; model: SceneModel; solid: Solid }
function bed(window: string, painter: WorldPainter): Bed {
  if (registered) unregister('solid', ANY, ANY);
  register('solid', ANY, ANY, painter);
  registered = true;
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  const solid: Solid = { id: 1, class: 'small', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, settingNumber('prop_small_radius_L')) };
  state.field.solids = [solid];
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, solid };
}
/** As many ticks as a solid takes to give way whole, and one more: what is wanted of it, it then has. */
function settle(b: Bed): DrawItem[] {
  for (let i = 0; i <= ticksOf(solidGivesS()); i++) {
    b.state.clock.tick++;
    b.model.tick(b.state, []);
  }
  return copy(b.model.list(b.state, 1));
}
const solidsOf = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'solid');

describe('WorldPainter.wholeOverFoes, read by the scene', () => {
  it('a solid whose painter says the word stays whole over a living body hidden behind it; the same solid by a painter that says nothing gives way (RED CONTROL)', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const painter of [plain, whole]) {
        const b = bed(window, painter);
        const s = b.solid.shape;
        // Behind it: north of the anchor, its whole picture inside the solid's (the picture holds it with room to spare, or this proves nothing).
        const behind = placeBody(b.state, PHASE_1_BODIES[0]!, s.x, s.y - s.r * 2);
        expect(drawnHeightL(behind.radius)).toBeLessThan(Math.min(WIDE, HIGH - 2) * s.r);
        // PICK (ONE bound for the two ways: WIDE and HIGH - 2 are one number here, and the scene takes a body's picture as wide as it is high, model.ts bodyBox): the lesser of the solid's width and of its height over the body's feet. To undo: the two expects of the text b07fdf28.
        const list = settle(b);
        const solids = solidsOf(list);
        expect(solids.length).toBe(1);
        if (painter === whole) expect(solids[0]!.gives, `${window}: whole over the foe`).toBeUndefined();
        else expect([...solids[0]!.gives!.under], `${window}: gives way to the foe`).toEqual([solidSeenThroughShare()]);
        // The body's place in the order does not move by the word: behind the solid, under it.
        expect(list.findIndex((it) => it.kind === 'enemy' && it.id === behind.id)).toBeLessThan(list.indexOf(solids[0]!));
      }
    }
  }, TEST_MS);

  it('the word is of foes only: with it the solid still gives way to a danger mark under it and to the knight behind it', () => {
    for (const window of PHASE_1_WINDOWS) {
      // A danger mark behind the picture's upper half.
      let b = bed(window, whole);
      let s = b.solid.shape;
      const t = b.state.clock.tick;
      addHazard(b.state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: s.x, y: s.y - (HIGH * s.r) / 2, r: s.r }, liveAt: t + FAR_TICKS, endAt: t + 2 * FAR_TICKS, once: true, own: {} });
      let solids = solidsOf(settle(b));
      expect(solids.length).toBe(1);
      expect([...solids[0]!.gives!.under], `${window}: the mark`).toEqual([solidSeenThroughShare()]);
      // The knight behind it: north of the anchor, as near as the rules let him stand.
      b = bed(window, whole);
      s = b.solid.shape;
      b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
      b.state.rider.prev = { ...b.state.rider.pos };
      solids = solidsOf(settle(b));
      expect(solids.map((it) => it.givePart), `${window}: the knight`).toEqual(['under', 'over']);
      expect([...solids[1]!.gives!.over]).toEqual([solidOverKnightShare()]);
    }
  }, TEST_MS);
});
