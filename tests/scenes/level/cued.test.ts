// One body, one edge cue (the manager's BUILD-37, point 3, as the lead mailed it on Dec 3, 2026, 10:48 PM MT):
// "From the tick the scene lists a body's coming cue, the app lays no marker of that body. When the scene
// lists it no more and his centre still lies off the ground shown, the app's marker stands again." The app
// lays its markers BEFORE the scene's picture of the same frame (the app's builder, 10:57 PM MT), so the scene
// says at tick() whose coming cue the pictures of that tick list: SceneModel.cuedBodies(), LevelScene's
// optional word. Held here: the ids it gives and the ids of the cues in the pictures of that tick are one
// list, at every tick of an elite's way in from far outside, through each edge. Every number is read from
// the data or from the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING, eliteComingFromL, eliteComingS } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

const SHARES = [0, 1 / 4, 1 / 2, 3 / 4] as const;
const EDGES = ['left', 'right', 'up', 'down'] as const;
type Edge = (typeof EDGES)[number];
const INTO: Record<Edge, { dx: number; dy: number }> = { left: { dx: 1, dy: 0 }, right: { dx: -1, dy: 0 }, up: { dx: 0, dy: 1 }, down: { dx: 0, dy: -1 } };

/** Put a body outside one edge of the view by `out` L past it, not yet on screen. */
function putOut(state: State, e: Enemy, edge: Edge, out: number): void {
  const v = state.view;
  const x = edge === 'left' ? v.x - v.w / 2 - out : edge === 'right' ? v.x + v.w / 2 + out : v.x;
  const y = edge === 'up' ? v.y - v.h / 2 - out : edge === 'down' ? v.y + v.h / 2 + out : v.y;
  e.pos = { x, y };
  e.prev = { x, y };
  e.vel = { x: 0, y: 0 };
  e.onScreenTick = -1;
}
/** Not the whole of his box outside the view: the rules' own word for "on screen" (game-plan/BALANCE-feel.md l.404). */
function onScreen(state: State, e: Enemy): boolean {
  const v = state.view;
  return Math.max(Math.abs(e.pos.x - v.x) - v.w / 2 - e.radius, Math.abs(e.pos.y - v.y) - v.h / 2 - e.radius) < 0;
}
/** One tick as the rules run a body: the tick, where it was, its first tick on screen, then its move. */
function walk(state: State, e: Enemy, dx: number, dy: number): void {
  state.clock.tick++;
  e.prev = { x: e.pos.x, y: e.pos.y };
  if (e.onScreenTick < 0 && onScreen(state, e)) e.onScreenTick = state.clock.tick;
  e.pos = { x: e.pos.x + dx, y: e.pos.y + dy };
}
/** The ids of the coming cues in the picture at `alpha`. */
const drawn = (model: SceneModel, state: State, alpha: number): number[] => model.list(state, alpha).filter((o) => o.kind === 'ring' && o.look === RING_COMING).map((o) => o.id);

/**
 * A long made-up run in one test (measured over 200 ms alone): the machine's time for it, under a loaded whole run
 * too (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own). No number of the game.
 */
const HEAVY_TEST_MS = 60_000;

describe('whose coming cue the scene lists, said at the tick (cuedBodies)', () => {
  const grace = ticksOf(eliteComingS());
  // His step: a Run-class body's of one tick (any step would do; this one is read).
  const step = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s') * stepSeconds();

  it('says none in the scene as it stands, before any tick and after a reset', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    expect(model.cuedBodies()).toEqual([]);
    model.tick(state, []);
    expect(model.cuedBodies()).toEqual([]);
    const e = state.enemies.find((o) => o.form === ELITE_FORMS[0])!;
    putOut(state, e, EDGES[0], settingNumber('spawn_ring_margin_L') + e.radius);
    state.clock.tick++;
    model.tick(state, []);
    expect(model.cuedBodies()).toEqual([e.id]);
    model.reset();
    expect(model.cuedBodies()).toEqual([]);
  });

  it('is the list of the cues in every picture of that tick, through each edge and in each window: none while he is too far out, his id from the cue\'s first tick to its last, none after', () => {
    for (const win of PHASE_1_WINDOWS) for (const edge of EDGES) {
      const state = demoScene(aspectOf(win)).state;
      const e = state.enemies.find((o) => o.form === ELITE_FORMS[0])!;
      // From twice as far out as the scene lists a cue from, and his own width.
      const far = eliteComingFromL() * 2 + e.radius * 2;
      putOut(state, e, edge, far);
      const model = new SceneModel();
      model.tick(state, []);
      // RED CONTROL: too far out there is no cue in the picture, and none is said.
      expect(drawn(model, state, 0)).toEqual([]);
      expect(model.cuedBodies()).toEqual([]);
      const phases: ('before' | 'cued' | 'after')[] = [];
      const ticks = Math.ceil((far + e.radius * 2) / step) + grace + grace;
      for (let i = 0; i < ticks; i++) {
        walk(state, e, INTO[edge].dx * step, INTO[edge].dy * step);
        model.tick(state, []);
        const said = [...model.cuedBodies()];
        for (const alpha of SHARES) expect(drawn(model, state, alpha), `${edge} tick ${state.clock.tick} share ${alpha}`).toEqual(said);
        expect(said.length).toBeLessThanOrEqual(1);
        if (said.length === 1) expect(said[0]).toBe(e.id);
        const phase = said.length === 1 ? 'cued' : phases.includes('cued') ? 'after' : 'before';
        if (phases[phases.length - 1] !== phase) phases.push(phase);
      }
      // The test bites: all three were seen, in that order, once each.
      expect(phases, edge).toEqual(['before', 'cued', 'after']);
      // After: he is on the ground shown, and nothing is said of him.
      expect(e.onScreenTick).toBeGreaterThan(0);
      expect(state.clock.tick).toBeGreaterThanOrEqual(e.onScreenTick + grace);
    }
  }, HEAVY_TEST_MS);

  it('says nothing of an elite the rules hold no more', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const e = state.enemies.find((o) => o.form === ELITE_FORMS[0])!;
    putOut(state, e, EDGES[1], settingNumber('spawn_ring_margin_L') + e.radius);
    const model = new SceneModel();
    state.clock.tick++;
    model.tick(state, []);
    expect(model.cuedBodies()).toEqual([e.id]);
    e.gone = true;
    state.clock.tick++;
    model.tick(state, []);
    expect(model.cuedBodies()).toEqual([]);
    expect(drawn(model, state, 0)).toEqual([]);
  });
});
