// The gold edge cues of an elite going off and coming on go with Guide arrows off (the manager's BUILD-37,
// point 3 (f), as the lead mailed it on Dec 3, 2026, 10:48 PM MT: "they are the plan's elite edge arrows and
// go with Guide arrows off"; game-plan/GAME-PLAN-exact-rules.md l.236, J30: "The chest and elite arrows
// disappear"; game-plan/GAME-PLAN-settings.md l.188: "only chest and elite information arrows can be hidden").
// The scene is told the player's word (setGuideArrows) and lists neither cue while it is off; on is as before.
// Every number is read from the data or from the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING, RING_GOING } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

const rings = (model: SceneModel, state: State, look: string): number[] => model.list(state, 0).filter((o) => o.kind === 'ring' && o.look === look).map((o) => o.id);

/** An elite put outside the right edge as far as the rules bring one on, not yet on screen; the scene ticked once. */
function coming(): { model: SceneModel; state: State; e: Enemy } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const e = state.enemies.find((o) => o.form === ELITE_FORMS[0])!;
  const v = state.view;
  const x = v.x + v.w / 2 + settingNumber('spawn_ring_margin_L') + e.radius;
  e.pos = { x, y: v.y };
  e.prev = { x, y: v.y };
  e.vel = { x: 0, y: 0 };
  e.onScreenTick = -1;
  const model = new SceneModel();
  state.clock.tick++;
  model.tick(state, []);
  return { model, state, e };
}

/** An elite taken off at a boss's warning, as the rules say it; the scene ticked with the event. */
function going(model: SceneModel, state: State): Enemy {
  const e = state.enemies.find((o) => !o.gone && o.form === ELITE_FORMS[0])!;
  model.tick(state, []);
  state.clock.tick++;
  const tick = state.clock.tick;
  state.boss = { ...state.boss!, stage: 'warning', warningUntil: tick + Math.ceil(settingNumber('boss_warning_s') * settingNumber('sim_step_hz')) };
  e.gone = true;
  const events: SimEvent[] = [{ type: 'eliteWithdrawn', tick, id: e.id, body: e.body, hp: e.hp }];
  model.tick(state, events);
  return e;
}

describe('the elite\'s gold edge cues go with Guide arrows off', () => {
  it('RED CONTROL: with the scene told nothing, and told on, the coming\'s cue is listed and said', () => {
    const { model, state, e } = coming();
    expect(rings(model, state, RING_COMING)).toEqual([e.id]);
    expect(model.cuedBodies()).toEqual([e.id]);
    model.setGuideArrows(true);
    expect(rings(model, state, RING_COMING)).toEqual([e.id]);
  });

  it('lists no coming cue and says none while Guide arrows is off, at once and on the ticks after, and both again when it is on', () => {
    const { model, state, e } = coming();
    model.setGuideArrows(false);
    expect(rings(model, state, RING_COMING)).toEqual([]);
    expect(model.cuedBodies()).toEqual([]);
    state.clock.tick++;
    model.tick(state, []);
    expect(rings(model, state, RING_COMING)).toEqual([]);
    expect(model.cuedBodies()).toEqual([]);
    // His body is listed or not as before: the setting takes the cue alone.
    model.setGuideArrows(true);
    expect(rings(model, state, RING_COMING)).toEqual([e.id]);
    expect(model.cuedBodies()).toEqual([e.id]);
  });

  it('lists no going cue while Guide arrows is off; his body goes off as before', () => {
    const on = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const shown = new SceneModel();
    const went = going(shown, on);
    // RED CONTROL: on, the going's cue is there.
    expect(rings(shown, on, RING_GOING)).toEqual([went.id]);
    const off = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const hidden = new SceneModel();
    hidden.setGuideArrows(false);
    const e = going(hidden, off);
    expect(rings(hidden, off, RING_GOING)).toEqual([]);
    const bodies = (model: SceneModel, state: State, id: number): number => model.list(state, 0).filter((o) => o.kind === 'enemy' && o.id === id).length;
    expect(bodies(hidden, off, e.id)).toBe(bodies(shown, on, went.id));
    expect(bodies(hidden, off, e.id)).toBeGreaterThan(0);
    hidden.setGuideArrows(true);
    expect(rings(hidden, off, RING_GOING)).toEqual([e.id]);
  });

  it('keeps the word through a reset: it is the player\'s, not the run\'s', () => {
    const { model, state } = coming();
    model.setGuideArrows(false);
    model.reset();
    state.clock.tick++;
    model.tick(state, []);
    expect(rings(model, state, RING_COMING)).toEqual([]);
    expect(model.cuedBodies()).toEqual([]);
  });
});
