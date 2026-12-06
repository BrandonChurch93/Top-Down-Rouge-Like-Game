// No enemy's small health bar while the Revive prompt is up (the lead's ruling of Dec 5, 2026, 2:15 AM MT, as
// mailed to the scene's builder at 2:20 AM MT; the mapper's row O1399): "NO ENEMY'S BAR WHILE THE REVIVE PROMPT
// IS UP (... a Rammer's bar 0.18 L from him reads as his; the bars come back on the step the prompt closes)".
// The prompt is the rules' overlay of the kind `revive` (src/sim/contract/types.ts, ReviveOverlay; exact-rules
// G1). Under a hand or a chest the bars stay. Nothing here is a number of the game.
import { describe, expect, it } from 'vitest';
import type { Enemy, Overlay, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FACING_MARK_LOOK, FORMS_WITH_HEALTH } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
const NONE: SimEvent[] = [];
const REVIVE: Overlay['kind'] = 'revive';
const bars = (model: SceneModel, state: State): number[] => model.list(state, 0).filter((o) => o.kind === 'health').map((o) => o.id);
const withHealth = (state: State): Enemy[] => state.enemies.filter((e) => !e.gone && FORMS_WITH_HEALTH.includes(e.form));
/** The demo scene with no fight: every living body of a form with health bears its small bar (tests/scenes/level/bar-top.test.ts). */
function bed(win: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel; all: number[] } {
  const state = demoScene(aspectOf(win)).state;
  state.boss = null;
  state.run.overlay = null;
  const model = new SceneModel();
  model.tick(state, NONE);
  return { state, model, all: withHealth(state).map((e) => e.id) };
}
/** The prompt as the rider's rules lay it (src/sim/rider/index.ts, the step of a death with a charge left). */
const prompt = (state: State): Overlay => ({ kind: REVIVE, inputFrom: state.run.gateTick });

describe('no enemy\'s small bar while the Revive prompt is up', () => {
  it('RED CONTROL: with no overlay every living body of a form with health bears its bar, in every window of the plan', () => {
    for (const win of PHASE_1_WINDOWS) {
      const b = bed(win);
      expect(b.all.length).toBeGreaterThan(0);
      expect(bars(b.model, b.state)).toEqual(b.all);
    }
  }, TEST_MS);

  it('lists none while the prompt stands, on its first picture and on every later one, in every window of the plan', () => {
    for (const win of PHASE_1_WINDOWS) {
      const b = bed(win);
      b.state.run.overlay = prompt(b.state);
      expect(bars(b.model, b.state), win).toEqual([]);
      // The world stands under the prompt and the gate's ticks go on (Run.gateTick): the scene is ticked with the same world tick.
      for (let n = 0; n < 3; n++) {
        b.state.run.gateTick++;
        b.model.tick(b.state, NONE);
        expect(bars(b.model, b.state), `${win} ${n}`).toEqual([]);
      }
    }
  }, TEST_MS);

  it('the bars come back on the step the prompt closes, each where it was', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const before = b.model.list(b.state, 0).filter((o) => o.kind === 'health').map((o) => ({ id: o.id, x: o.x, y: o.y, value: o.value }));
    b.state.run.overlay = prompt(b.state);
    b.state.run.gateTick++;
    b.model.tick(b.state, NONE);
    expect(bars(b.model, b.state)).toEqual([]);
    b.state.run.overlay = null;
    b.state.run.gateTick++;
    b.model.tick(b.state, NONE);
    const after = b.model.list(b.state, 0).filter((o) => o.kind === 'health').map((o) => ({ id: o.id, x: o.x, y: o.y, value: o.value }));
    expect(after).toEqual(before);
  }, TEST_MS);

  it('takes nothing else from the list: every item that is no bar stands as it stands under another overlay, where the bars stay', () => {
    // Under an overlay the world stands and the list is laid at the world's own tick, so the list under the
    // prompt is held against the list under a hand, the same state but for the overlay's kind.
    const b = bed(PHASE_1_WINDOWS[0]);
    // The quiet mark of his facing goes with the bar under his mount, and so under the prompt too (kit/addenda/036, rule 8; tests/scenes/level/aim-way.test.ts): it is no part of this holding.
    const strip = (): string[] => b.model.list(b.state, 0).filter((o) => o.kind !== 'health' && !(o.kind === 'warning' && o.look === FACING_MARK_LOOK)).map((o) => `${o.kind} ${o.id} ${o.look} ${o.form} ${o.x} ${o.y} ${o.size} ${o.flags}`);
    b.state.run.overlay = { kind: 'hand', inputFrom: b.state.run.gateTick } as unknown as Overlay;
    const underHand = strip();
    expect(bars(b.model, b.state)).toEqual(b.all);
    b.state.run.overlay = prompt(b.state);
    expect(strip()).toEqual(underHand);
    expect(underHand.length).toBeGreaterThan(b.all.length);
  }, TEST_MS);

  it('under a Level up hand and under a chest the bars stay: the ruling names the Revive prompt alone', () => {
    for (const kind of ['hand', 'chest'] as const) {
      const b = bed(PHASE_1_WINDOWS[0]);
      // Only the overlay's kind is read by the scene's list here; the rest of it is the rules' own.
      b.state.run.overlay = { kind, inputFrom: b.state.run.gateTick } as unknown as Overlay;
      expect(bars(b.model, b.state), kind).toEqual(b.all);
    }
  }, TEST_MS);
});
