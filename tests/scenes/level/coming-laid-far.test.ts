// The cue of an elite the rules lay farther out than the spawn margin (the enemies' builder's line of Dec 10,
// 2026, 3:34 PM MT, on tests/scenes/level/coming.test.ts, "is listed on a run of the real rules at the first
// elite's arrival": over his movers the first elite of that ride is born where a prop holds the edge point,
// and the director's march outward (src/sim/director/index.ts, freeOutward; game-plan/ENEMIES-behaviours.md
// l.29, "Skip blocked or unsafe points") bears him farther past the edge than the cue was listed from, so
// he had no cue at his arrival).
// game-plan/ENEMIES-elites.md l.18: "Each elite enters from an unblocked camera edge ... with a gold edge
// arrow", and one that fell behind "re-enters at the nearest clear camera edge ... a fresh gold edge arrow".
// Held here: the cue is listed from the tick the rules lay him, wherever they lay him: at his birth (the
// rules' Enemy.spawnTick) and at a re-entry (the rules set him at a new place, his place of the tick before
// the same, his first tick on screen back to none), and through every tick of his way in. One who is not
// laid at that tick and stands as far out has none (RED CONTROL), and one who is left behind farther than he
// was laid has none either: he is the app's to point at.
// Every number is read from the data or the scene; no number of the game is typed.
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
/** A long made-up run in one test: the machine's time for it. No number of the game. */
const HEAVY_TEST_MS = 60_000;

/** Put a body outside one edge of the view by `out` L past it, not yet on screen, as the rules set one at a new place. */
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
const eliteOf = (state: State): Enemy => state.enemies.find((o) => o.form === ELITE_FORMS[0])!;
/** Twice as far out as the scene lists a cue from by the margin, and his own width: where a march outward may bear him. */
const farOf = (e: Enemy): number => eliteComingFromL() * 2 + e.radius * 2;

describe('the cue of an elite the rules lay farther out than the spawn margin', () => {
  const grace = ticksOf(eliteComingS());
  // His step: a Run-class body's of one tick (any step would do; this one is read).
  const step = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s') * stepSeconds();

  it('RED CONTROL: one who stands as far out and was not laid at this tick has no cue, and none is said', () => {
    for (const edge of EDGES) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const e = eliteOf(state);
      expect(e.spawnTick).not.toBe(state.clock.tick);
      // There, and a step nearer (the last test below reads both).
      for (const out of [farOf(e), farOf(e) - step]) {
        putOut(state, e, edge, out);
        const model = new SceneModel();
        model.tick(state, []);
        expect(drawn(model, state, 0), edge).toEqual([]);
        expect(model.cuedBodies(), edge).toEqual([]);
      }
    }
  });

  it('born at this tick that far out: his cue is listed from that tick, at every tick of his way in, to its end; through each edge, in each window', () => {
    for (const win of PHASE_1_WINDOWS) for (const edge of EDGES) {
      const state = demoScene(aspectOf(win)).state;
      const e = eliteOf(state);
      const far = farOf(e);
      const model = new SceneModel();
      model.tick(state, []);
      state.clock.tick++;
      putOut(state, e, edge, far);
      e.spawnTick = state.clock.tick;
      model.tick(state, []);
      const where = `${win}, ${edge}`;
      expect(model.cuedBodies(), `${where}: at his birth`).toEqual([e.id]);
      for (const alpha of SHARES) expect(drawn(model, state, alpha), `${where}: at his birth, share ${alpha}`).toEqual([e.id]);
      const phases: ('cued' | 'after')[] = ['cued'];
      const ticks = Math.ceil((far + e.radius * 2) / step) + grace + grace;
      for (let i = 0; i < ticks; i++) {
        walk(state, e, INTO[edge].dx * step, INTO[edge].dy * step);
        model.tick(state, []);
        const said = [...model.cuedBodies()];
        for (const alpha of SHARES) expect(drawn(model, state, alpha), `${where} tick ${state.clock.tick} share ${alpha}`).toEqual(said);
        const phase = said.length === 1 ? 'cued' : 'after';
        if (said.length === 1) expect(said[0]).toBe(e.id);
        if (phases[phases.length - 1] !== phase) phases.push(phase);
      }
      // One cue, in one piece: listed from his birth, then done, and not again.
      expect(phases, where).toEqual(['cued', 'after']);
      expect(e.onScreenTick).toBeGreaterThan(0);
      expect(state.clock.tick).toBeGreaterThanOrEqual(e.onScreenTick + grace);
    }
  }, HEAVY_TEST_MS);

  it('born that far out and standing there (a prop before him): his cue stays, tick after tick', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const e = eliteOf(state);
    const model = new SceneModel();
    model.tick(state, []);
    state.clock.tick++;
    putOut(state, e, EDGES[1], farOf(e));
    e.spawnTick = state.clock.tick;
    model.tick(state, []);
    for (let i = 0; i < grace + grace; i++) {
      walk(state, e, 0, 0);
      model.tick(state, []);
      expect(model.cuedBodies(), `tick ${state.clock.tick}`).toEqual([e.id]);
    }
  });

  it('set that far out again by the rules at a later tick (the far-behind recovery): a cue from that tick', () => {
    for (const edge of EDGES) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const e = eliteOf(state);
      const model = new SceneModel();
      // On the ground shown, long past his arrival: no cue.
      model.tick(state, []);
      walk(state, e, 0, 0);
      model.tick(state, []);
      expect(model.cuedBodies(), edge).toEqual([]);
      // The recovery: a new place, his place of the tick before the same, his first tick on screen none.
      state.clock.tick++;
      putOut(state, e, edge, farOf(e));
      model.tick(state, []);
      expect(model.cuedBodies(), `${edge}: at the tick he is set there`).toEqual([e.id]);
      for (const alpha of SHARES) expect(drawn(model, state, alpha), `${edge}, share ${alpha}`).toEqual([e.id]);
      walk(state, e, INTO[edge].dx * step, INTO[edge].dy * step);
      model.tick(state, []);
      expect(model.cuedBodies(), `${edge}: a tick on`).toEqual([e.id]);
    }
  });

  it('left behind farther than he was laid, by more than his own radius: no cue; within the margin\'s reach again: his cue', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const e = eliteOf(state);
    const edge = EDGES[1];
    const far = farOf(e);
    const model = new SceneModel();
    model.tick(state, []);
    state.clock.tick++;
    putOut(state, e, edge, far);
    e.spawnTick = state.clock.tick;
    model.tick(state, []);
    expect(model.cuedBodies()).toEqual([e.id]);
    // He walks away from the view, a step a tick, until he is his radius and a step farther than he was laid.
    const away = Math.ceil(e.radius / step) + 2;
    for (let i = 0; i < away; i++) {
      walk(state, e, -INTO[edge].dx * step, -INTO[edge].dy * step);
      model.tick(state, []);
    }
    expect(model.cuedBodies(), 'left behind').toEqual([]);
    expect(drawn(model, state, 0)).toEqual([]);
    // And in again: none until the margin's own reach, then his cue.
    const back = Math.ceil((far + e.radius * 2) / step) + away;
    const phases: ('none' | 'cued')[] = ['none'];
    let beyond = 0;
    for (let i = 0; i < back && e.onScreenTick < 0; i++) {
      walk(state, e, INTO[edge].dx * step, INTO[edge].dy * step);
      model.tick(state, []);
      const phase = model.cuedBodies().length === 1 ? 'cued' : 'none';
      if (phases[phases.length - 1] !== phase) phases.push(phase);
      // Where he was laid counts no more: there, and a step nearer, he has none (the RED CONTROL's two places).
      const past = Math.max(Math.abs(e.pos.x - state.view.x) - state.view.w / 2, Math.abs(e.pos.y - state.view.y) - state.view.h / 2);
      if (past < far - step) continue;
      beyond++;
      expect(phase, `tick ${state.clock.tick}`).toBe('none');
    }
    expect(beyond).toBeGreaterThan(away);
    expect(phases).toEqual(['none', 'cued']);
  });
});
