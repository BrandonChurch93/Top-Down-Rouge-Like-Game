// THE BURST OF A FOE'S DEATH BESIDE THE KNIGHT LIES UNDER HIM (the lead's sc180 of Dec 10, 2026, 1:57 PM MT:
// "the spray of a foes fall is drawn OVER the knight today when the body falls beside him ... RULED: it goes
// UNDER the knight, as the ball of a flail does by fx50; its order against the other bodies stays as it is").
// The spray is the burst's own picture (src/world/effects/index.ts l.652: paint(PACK, 'burst', ...)), laid on
// the list's item of kind `burst`.
// spark-with-body.test.ts holds the burst of a death UP the screen from the knight. Here: a death at his own
// height on either side of him, and a death down the screen from him, of every form the demo scene holds; and
// the order against the bodies that live is the body's own, by the place of the death.
// RED CONTROL: under the list's old word (kinds.ts, SPARKS_LIE.onTop: the order of main 57b00891) the same
// burst is listed over the knight.
// Nothing here is a number of the game: the places are set by the bodies' own radius and the knight's place.
import { describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SPARKS_LIE } from '../../../src/scenes/level/kinds';
import type { DrawItem, SparksLie } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** How far from the knight's place a body is set, in radii of that body: clear of him, and beside him. */
const APART = 3;

/** Where the dying body stands, from the knight's place, in steps of APART radii of the body: [across, down]. */
const PLACES: readonly (readonly [name: string, across: number, down: number])[] = [
  ['at his own height, on his left', -1, 0],
  ['at his own height, on his right', 1, 0],
  ['down the screen from him', 0, 1],
  ['down the screen and beside him', 1, 1],
];

function stand(e: Enemy, x: number, y: number): void {
  e.pos = { x, y };
  e.prev = { x, y };
  delete e.act;
  delete e.pose;
}
function killOf(state: State, e: Enemy): SimEvent {
  return { type: 'enemyKilled', tick: state.clock.tick, id: e.id, body: e.body, form: e.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...e.pos } };
}
const riderAt = (list: readonly DrawItem[]): number => list.findIndex((it) => it.kind === 'rider');
const burstAt = (list: readonly DrawItem[], at: { x: number; y: number }): number => list.findIndex((it) => it.kind === 'burst' && it.x === at.x && it.y === at.y);
const living = (list: readonly DrawItem[], e: Enemy): number => list.findIndex((it) => it.kind === 'enemy' && it.id === e.id && it.deadAt === undefined);

/** The forms of the demo scene's living bodies, each once. */
function forms(): string[] {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  return [...new Set(state.enemies.filter((e) => !e.gone && e.hp > 0).map((e) => e.form))];
}

/**
 * The demo scene; the first living body of `form` is set at the place, a second living body up the screen
 * from the death and a third down the screen from it; the first dies in the next step. The picture of
 * that step under the word.
 */
function death(form: string, across: number, down: number, word: SparksLie): { list: DrawItem[]; died: { x: number; y: number }; above: Enemy; below: Enemy } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  model.sparksLie = word;
  const dying = state.enemies.find((e) => !e.gone && e.hp > 0 && e.form === form)!;
  const [above, below] = state.enemies.filter((e) => !e.gone && e.hp > 0 && e.id !== dying.id && e.form === 'regular');
  const r = state.rider.pos;
  const d = APART * dying.radius;
  stand(dying, r.x + across * d, r.y + down * d);
  // The two that live: in the dying body's column, one up the screen from it and one down the screen, each clear of it.
  stand(above!, dying.pos.x, dying.pos.y - d - APART * above!.radius);
  stand(below!, dying.pos.x, dying.pos.y + d + APART * below!.radius);
  model.tick(state, []);
  const died = { ...dying.pos };
  state.clock.tick++;
  const killed = killOf(state, dying);
  state.enemies = state.enemies.filter((e) => e.id !== dying.id);
  model.tick(state, [killed]);
  return { list: copy(model.list(state, 0)), died, above: above!, below: below! };
}

describe('the burst of a foe\'s death beside the knight is listed under him', () => {
  it('the demo scene holds a regular and a form that is none', () => {
    const all = forms();
    expect(all).toContain('regular');
    expect(all.length).toBeGreaterThan(1);
  }, TEST_MS);

  for (const form of forms()) {
    for (const [name, across, down] of PLACES) {
      it(`${form}, ${name}: the burst is listed, under the knight`, () => {
        const { list, died } = death(form, across, down, SPARKS_LIE.withBody);
        const burst = burstAt(list, died);
        expect(burst).toBeGreaterThanOrEqual(0);
        expect(riderAt(list)).toBeGreaterThanOrEqual(0);
        expect(burst).toBeLessThan(riderAt(list));
      }, TEST_MS);

      it(`${form}, ${name}: its order against the bodies that live is the body's own: over the one up the screen, under the one down the screen`, () => {
        const { list, died, above, below } = death(form, across, down, SPARKS_LIE.withBody);
        const burst = burstAt(list, died);
        expect(living(list, above)).toBeGreaterThanOrEqual(0);
        expect(burst).toBeGreaterThan(living(list, above));
        expect(burst).toBeLessThan(living(list, below));
      }, TEST_MS);

      it(`RED CONTROL, ${form}, ${name}: under the old word the same burst is listed over the knight`, () => {
        const { list, died } = death(form, across, down, SPARKS_LIE.onTop);
        expect(burstAt(list, died)).toBeGreaterThan(riderAt(list));
      }, TEST_MS);
    }
  }
});
