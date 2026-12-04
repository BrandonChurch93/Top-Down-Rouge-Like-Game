// A WORLD THAT STANDS IS DRAWN AT ALPHA 1 (the lead's ruling of Dec 4, 2026, 12:44 AM MT: "no rule of the sim
// moves for those four; the drawing lays every body at its place (alpha 1) while the gate is closed. Red
// first: under each of the four, two draws at unlike alphas give one picture list, the knight's and an
// enemy's place equal to the rules' place; a control with the gate open (the ease still works)").
// The four: a hand, the revive prompt, Pause, the death moment. Under each the rules keep every body's
// `prev` a stride behind its `pos` for as long as the gate is closed (STATED by the rider's and the field's
// agent, 12:44 AM MT), and the page's loop hands the scene the frame's own share, which moves with every
// picture that is no whole tick long (MEASURED on the app's loop: out/work/scene/stands/ALPHA-main.json).
// Rides of the real rules; every place is read from the rules' state, none is typed. The shares of a tick
// the pictures are asked at are the test's own (no number of the game).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, gateClosed, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import { isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** Two unlike shares of a tick, and the two ends: what a loop can hand a picture. */
const SHARES = [0, 0.25, 0.75, 1] as const;
/** The steps the knight rides one way before he turns back: he moves on every tick and stays where the bodies come. */
const TURN_EVERY = 45;
/** The steps a state that stands is asked again after: the gate counts on, the world does not. */
const STANDS_ON = 5;
/** A whole ride of the rules in one test: the machine's time for it, on a busy machine too (no number of the game). */
const LONG_TEST_MS = 240_000;

type Sim = ReturnType<typeof createSim>;

/** The answer to whatever stands open: Rise again at the prompt, the first choice of every other. */
function answer(state: State): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay === null) return [];
  if (state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') {
    if (overlay.stage === 'reveal') return [{ type: 'skip' }];
    if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
    return [{ type: 'prompt', prompt: 'chestCollect' }];
  }
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  if (overlay.cards.length === 0) return [{ type: 'skip' }];
  return [{ type: 'pick', position: 0 }];
}

const steerAt = (step: number): InputBody => ({ type: 'steer', x: Math.floor(step / TURN_EVERY) % 2 === 0 ? STEER_GRID : -STEER_GRID, y: 0 });
const moved = (b: { pos: { x: number; y: number }; prev: { x: number; y: number } }): boolean => b.pos.x !== b.prev.x || b.pos.y !== b.prev.y;
const place = (it: DrawItem): [number, number] => [it.x, it.y];
const riderOf = (list: readonly DrawItem[]): DrawItem => list.find(isKnight)!;

/** The enemies a picture shows that moved on the last tick: their ids. */
function movingShown(model: SceneModel, state: State): number[] {
  const shown = new Set(copy(model.list(state, SHARES[0])).filter((it) => it.kind === 'enemy').map((it) => it.id));
  return state.enemies.filter((e) => !e.gone && moved(e) && shown.has(e.id)).map((e) => e.id);
}

/** A state that stands: one list at every share, the knight and every moving enemy shown at the rules' place. */
function standsAtItsPlace(model: SceneModel, state: State): void {
  expect(gateClosed(state)).toBe(true);
  // The proof asks something: the knight moved on the last tick, and an enemy in the picture did.
  expect(moved(state.rider)).toBe(true);
  const ids = movingShown(model, state);
  expect(ids.length).toBeGreaterThan(0);
  const lists = SHARES.map((share) => copy(model.list(state, share)));
  for (const list of lists) expect(list).toEqual(lists[0]);
  expect(place(riderOf(lists[0]!))).toEqual([state.rider.pos.x, state.rider.pos.y]);
  for (const id of ids) {
    const e = state.enemies.find((b) => b.id === id)!;
    expect(place(lists[0]!.find((it) => it.kind === 'enemy' && it.id === id)!)).toEqual([e.pos.x, e.pos.y]);
  }
  // The cross-fade of a cut stands with it.
  for (const share of SHARES) expect(model.cutFade(state, share)).toBe(model.cutFade(state, SHARES[0]));
}

/** The control: with the gate open the ease works, the knight between his two places by the share. */
function easesWhileItRuns(model: SceneModel, state: State): void {
  expect(gateClosed(state)).toBe(false);
  expect(moved(state.rider)).toBe(true);
  const r = state.rider;
  for (const share of SHARES) {
    const at = place(riderOf(model.list(state, share)));
    expect(at[0]).toBeCloseTo(r.prev.x + (r.pos.x - r.prev.x) * share);
    expect(at[1]).toBeCloseTo(r.prev.y + (r.pos.y - r.prev.y) * share);
  }
  expect(place(riderOf(model.list(state, SHARES[0])))).not.toEqual(place(riderOf(model.list(state, SHARES[3]))));
}

/** A ride begun: the knight rides to and fro, the scene ticked with every step. */
function ride(revive: boolean): { sim: Sim; model: SceneModel; step: (more?: InputBody[]) => void; steps: () => number } {
  const start = firstRideStart();
  const sim = createSim({ ...start, purchases: { ...start.purchases, revive }, view: viewOf(aspectOf(PHASE_1_WINDOWS[0])) }, 1, 'computer', buildModules());
  const model = new SceneModel();
  let steps = 0;
  const step = (more: InputBody[] = []): void => {
    const report = sim.step([steerAt(steps), ...answer(sim.state), ...more]);
    steps++;
    model.tick(sim.state, report.events);
  };
  return { sim, model, step, steps: () => steps };
}

/** The state asked again, a few steps on, with nothing answered: it stands for as long as the gate is closed. */
function standsOn(sim: Sim, model: SceneModel): void {
  const tick = sim.state.clock.tick;
  for (let k = 0; k < STANDS_ON; k++) {
    standsAtItsPlace(model, sim.state);
    const report = sim.step([]);
    expect(report.worldTick).toBe(false);
    model.tick(sim.state, report.events);
  }
  expect(sim.state.clock.tick).toBe(tick);
  standsAtItsPlace(model, sim.state);
}

describe('a world that stands is drawn at alpha 1', () => {
  // The most steps a ride of this file takes: twice a level's length (a step under a prompt is no tick).
  const MOST = ticksOf(settingNumber('level_length_s')) * 2;

  it('under Pause: one list at every share, the knight and an enemy at the rules\' place; before it, with the gate open, the ease works (CONTROL)', () => {
    const { sim, model, step, steps } = ride(false);
    // Ridden until an enemy in the picture moves beside the moving knight, with nothing open.
    while (steps() < MOST && !(sim.state.run.overlay === null && moved(sim.state.rider) && movingShown(model, sim.state).length > 0)) step();
    easesWhileItRuns(model, sim.state);
    step([{ type: 'pause' }]);
    expect(sim.state.run.pause).not.toBeNull();
    standsOn(sim, model);
  }, LONG_TEST_MS);

  it('under a hand, under the revive prompt and in the death moment, on one ride with the Revive bought', () => {
    const { sim, model, step, steps } = ride(true);
    const met = { hand: 0, revive: 0, death: 0 };
    let open: string | null = null;
    while (steps() < MOST && sim.state.run.end === null) {
      step();
      const overlay = sim.state.run.overlay;
      const now = overlay === null ? null : overlay.kind;
      // Each hand and each prompt at the step it opens, before any answer; one that opened on a tick on which
      // the knight or every shown enemy stood asks nothing and is passed by.
      if (now !== null && now !== open && (now === 'hand' || now === 'revive') && moved(sim.state.rider) && movingShown(model, sim.state).length > 0) {
        standsAtItsPlace(model, sim.state);
        met[now]++;
      }
      open = now;
    }
    expect(met.hand).toBeGreaterThan(0);
    expect(met.revive).toBeGreaterThan(0);
    // The death that ends the run: the world stands, the fall is the painter's own count (sinceEnd).
    expect(sim.state.run.end).not.toBeNull();
    standsOn(sim, model);
    met.death++;
    expect(met.death).toBe(1);
  }, LONG_TEST_MS);
});
