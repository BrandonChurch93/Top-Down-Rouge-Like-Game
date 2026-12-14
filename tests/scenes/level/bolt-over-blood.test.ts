// THE BLOOD OF A FOE THE THUNDER BELL'S BOLT STRUCK LIES UNDER THE BOLT; THE HIT FIGURE STAYS OVER IT (row
// O2878 of work/OWED.md, the effects' painter's, seen on his strips of Dec 10, 2026: "THUNDER BELL: the blood
// and the hit figure lie over the bolt", the order of the layers being the scene's; floor reader 8, Dec 11:
// "no test of main holds it").
// WHAT STANDS, and is held here:
//  - the bolt is the weapon's circle at the struck place, listed with the shapes under the knight (kinds.ts,
//    SHAPES_UNDER_THE_KNIGHT, the lead's fx54: "under the knight and over every enemy and its marks";
//    under-knight-shapes.test.ts holds it against the bodies and their marks, and names no spark and no burst);
//  - the spark of the hit and the burst of the death (the spray is the burst's own picture) lie with the body
//    (kinds.ts, SPARKS_LIE.withBody; the lead's sc180; spark-with-body.test.ts, burst-under-knight.test.ts),
//    and so under the bolt: the blood no longer lies over it;
//  - the figure of the hit stays on top (spark-with-body.test.ts: "the number of a hit stays on top").
//    PICK (Rule 24; no plan line orders a figure against a weapon's shape): it stays over the bolt, because a
//    player reads it. To undo: none here, nothing is built; the order is model.ts's.
// RED CONTROL: under the list's old word (SPARKS_LIE.onTop) the same spark and the same burst are listed over
// the bolt, as the painter saw them.
// The state is the scene's demo state, the bolt laid by hand as the weapon lays it (src/sim/weapons/frame.ts,
// show). It reads no pack and rides no loop. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { AnyShape, Enemy, SimEvent, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BELL_LOOK, SPARKS_LIE, isKnight, isShapeUnderTheKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem, SparksLie } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A made-up step that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const TEST_MS = 60_000;
/** How far from the knight's place the struck body is set, in radii of that body: clear of him. */
const APART = 3;
/** The id of the bolt's shape laid here. */
const BOLT = 1;

/** Where the struck body stands, from the knight's place, in steps of APART radii of the body: [across, down]. */
const PLACES: readonly (readonly [name: string, across: number, down: number])[] = [
  ['up the screen from him', 0, -1],
  ['at his own height, beside him', 1, 0],
  ['down the screen from him', 0, 1],
];

function stand(e: Enemy, x: number, y: number): void {
  e.pos = { x, y };
  e.prev = { x, y };
  delete e.act;
  delete e.pose;
}

/** A shape as a weapon shows it (frame.ts, show): from this tick, live. */
function shown(state: State, id: number, weapon: string, shape: AnyShape): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick, phase: 'live', shape };
  state.shapes.push(sh);
}

interface Struck { list: DrawItem[]; at: { x: number; y: number } }

/**
 * The demo scene in the window; its first living regular is set at the place. In the next step the bolt
 * strikes there: the weapon's circle, live, the hit (a critical one, so that its figure is listed) and, where
 * `dies`, the death. The picture of that step under the word.
 */
function strike(name: (typeof PHASE_1_WINDOWS)[number], across: number, down: number, dies: boolean, word: SparksLie): Struck {
  const state = demoScene(aspectOf(name)).state;
  const model = new SceneModel();
  model.sparksLie = word;
  const struck = state.enemies.find((e) => !e.gone && e.hp > 0 && e.form === 'regular')!;
  expect(struck).toBeDefined();
  const r = state.rider.pos;
  const d = APART * struck.radius;
  stand(struck, r.x + across * d, r.y + down * d);
  state.shapes = [];
  model.tick(state, []);
  const at = { ...struck.pos };
  state.clock.tick++;
  const tick = state.clock.tick;
  shown(state, BOLT, BELL_LOOK, { kind: 'circle', x: at.x, y: at.y, r: struck.radius });
  const events: SimEvent[] = [{ type: 'enemyHit', tick, id: struck.id, weapon: BELL_LOOK, amount: 1, crit: true, pos: { ...at } }];
  if (dies) {
    events.push({ type: 'enemyKilled', tick, id: struck.id, body: struck.body, form: struck.form, weapon: BELL_LOOK, credit: true, pos: { ...at } });
    state.enemies = state.enemies.filter((e) => e.id !== struck.id);
  }
  model.tick(state, events);
  return { list: copy(model.list(state, 0)), at };
}

const boltAt = (list: readonly DrawItem[]): number => list.findIndex((it) => it.kind === 'shape' && it.id === BOLT);
const knightAt = (list: readonly DrawItem[]): number => list.findIndex((it) => isKnight(it));
const markAt = (list: readonly DrawItem[], kind: DrawItem['kind'], at: { x: number; y: number }): number => list.findIndex((it) => it.kind === kind && it.x === at.x && it.y === at.y);
const figureAt = (list: readonly DrawItem[]): number => list.findIndex((it) => it.kind === 'number');

describe('the blood of a foe the Thunder Bell\'s bolt struck lies under the bolt, the hit figure over it (row O2878)', () => {
  it('the bolt\'s circle is of the shapes under the knight', () => {
    expect(isShapeUnderTheKnight(BELL_LOOK, 'circle')).toBe(true);
  }, TEST_MS);

  for (const name of PHASE_1_WINDOWS) {
    for (const [place, across, down] of PLACES) {
      it(`${name}, ${place}: the foe lives: the spark of the hit under the bolt, the bolt under the knight, the figure over the bolt`, () => {
        const { list, at } = strike(name, across, down, false, SPARKS_LIE.withBody);
        const [bolt, spark, figure, knight] = [boltAt(list), markAt(list, 'spark', at), figureAt(list), knightAt(list)];
        for (const i of [bolt, spark, figure, knight]) expect(i).toBeGreaterThanOrEqual(0);
        expect(spark).toBeLessThan(bolt);
        expect(bolt).toBeLessThan(knight);
        expect(figure).toBeGreaterThan(bolt);
      }, TEST_MS);

      it(`${name}, ${place}: the foe dies: the spark and the burst of its death under the bolt, the figure over the bolt`, () => {
        const { list, at } = strike(name, across, down, true, SPARKS_LIE.withBody);
        const [bolt, spark, burst, figure, knight] = [boltAt(list), markAt(list, 'spark', at), markAt(list, 'burst', at), figureAt(list), knightAt(list)];
        for (const i of [bolt, spark, burst, figure, knight]) expect(i).toBeGreaterThanOrEqual(0);
        expect(spark).toBeLessThan(bolt);
        expect(burst).toBeLessThan(bolt);
        expect(bolt).toBeLessThan(knight);
        expect(figure).toBeGreaterThan(bolt);
      }, TEST_MS);

      it(`RED CONTROL, ${name}, ${place}: under the old word the same spark and burst are listed over the bolt`, () => {
        const { list, at } = strike(name, across, down, true, SPARKS_LIE.onTop);
        const bolt = boltAt(list);
        expect(bolt).toBeGreaterThanOrEqual(0);
        expect(markAt(list, 'spark', at)).toBeGreaterThan(bolt);
        expect(markAt(list, 'burst', at)).toBeGreaterThan(bolt);
      }, TEST_MS);
    }
  }
});
