// No small bar over a body whose health the large bar at the top shows (the manager's BUILD-37, point 5, as the
// lead mailed it on Dec 3, 2026, 10:48 PM MT; Brandon's word): "a body whose health the large bar at the top
// shows bears no small bar over it. That is a boss, a giant and a lord." Elites and named elites keep the
// small bar; "a body with health that no bar at the top shows keeps it too". The damage figure over a giant
// and a boss still starts where it started (R12). Nothing here is a number of the game.
import { describe, expect, it } from 'vitest';
import type { BossFight, Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, FORMS_WITH_HEALTH, barAtTopShows } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const FIGHT_FORMS = FORMS_WITH_HEALTH.filter((form) => !ELITE_FORMS.includes(form));
const marks = (model: SceneModel, state: State): number[] => model.list(state, 0).filter((o) => o.kind === 'health').map((o) => o.id);
const withHealth = (state: State): Enemy[] => state.enemies.filter((e) => !e.gone && FORMS_WITH_HEALTH.includes(e.form));
function fightOf(state: State, ids: number[], stage: BossFight['stage'] = 'fight'): BossFight {
  const tick = state.clock.tick;
  const fight: BossFight = { fight: 0, last: false, card: 'a test fight', enemyId: ids[0]!, stage, warningUntil: tick, ring: null, open: false, openUntil: tick, own: {} };
  if (ids.length > 1) fight.enemyIds = [...ids].sort((a, b) => a - b);
  return fight;
}
function hitOn(state: State, e: Enemy): SimEvent {
  return { type: 'enemyHit', tick: state.clock.tick, id: e.id, weapon: state.meta.start.loadout.starter, amount: e.maxHp / 2, crit: false, pos: { ...e.pos } };
}
const LORD_CLASS: Enemy['hpClass'] = 'Lord';

describe('no small bar over a body whose health the large bar at the top shows', () => {
  it('has a giant and a boss among the forms with health, and they are the forms of a fight', () => {
    expect(FIGHT_FORMS.length).toBeGreaterThan(0);
    expect(FIGHT_FORMS.length).toBeLessThan(FORMS_WITH_HEALTH.length);
  });

  it('RED CONTROL: with no fight every living body of a form with health bears its small bar', () => {
    for (const win of PHASE_1_WINDOWS) {
      const state = demoScene(aspectOf(win)).state;
      state.boss = null;
      const model = new SceneModel();
      model.tick(state, []);
      const all = withHealth(state);
      expect(new Set(all.map((e) => e.form)).size).toBe(FORMS_WITH_HEALTH.length);
      expect(marks(model, state)).toEqual(all.map((e) => e.id));
      for (const e of all) expect(barAtTopShows(state, e.id)).toBe(false);
    }
  });

  it('lists no small bar over the fight\'s body, a giant\'s or a boss\'s or a lord\'s, and keeps it over every other body with health', () => {
    // A lord is a body of the form boss with the health class Lord (src/sim/contract/types.ts l.468): no form of its own.
    for (const form of FIGHT_FORMS) for (const lord of [false, true]) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const body = state.enemies.find((e) => !e.gone && e.form === form)!;
      if (lord) body.hpClass = LORD_CLASS;
      state.boss = fightOf(state, [body.id]);
      const model = new SceneModel();
      model.tick(state, []);
      expect(barAtTopShows(state, body.id)).toBe(true);
      const kept = withHealth(state).filter((e) => e.id !== body.id);
      expect(kept.length).toBe(withHealth(state).length - 1);
      expect(marks(model, state)).toEqual(kept.map((e) => e.id));
      // The elites and the named elites are all among them.
      for (const e of state.enemies) if (!e.gone && ELITE_FORMS.includes(e.form)) expect(marks(model, state)).toContain(e.id);
      // His body is listed as before, with his share of health on it for a painter.
      const item = copy(model.list(state, 0)).find((o: DrawItem) => o.kind === 'enemy' && o.id === body.id && o.windPart !== true)!;
      expect(item.value).toBe(body.maxHp > 0 ? Math.min(1, Math.max(0, body.hp / body.maxHp)) : 0);
    }
  });

  it('lists none over each body that shares the fight\'s one bar (BossFight.enemyIds), and the bar is back when the fight is gone', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const pair = FIGHT_FORMS.map((form) => state.enemies.find((e) => !e.gone && e.form === form)!);
    expect(pair.length).toBeGreaterThan(1);
    state.boss = fightOf(state, pair.map((e) => e.id));
    const model = new SceneModel();
    model.tick(state, []);
    const got = marks(model, state);
    for (const e of pair) expect(got).not.toContain(e.id);
    expect(got).toEqual(withHealth(state).filter((e) => !pair.includes(e)).map((e) => e.id));
    state.boss = null;
    state.clock.tick++;
    model.tick(state, []);
    expect(marks(model, state)).toEqual(withHealth(state).map((e) => e.id));
  });

  it('starts the damage figure over him where it started with the bar (R12): the figure\'s place is the same with the fight and without', () => {
    const numberOver = (fight: boolean): { x: number; y: number }[] => {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const body = state.enemies.find((e) => !e.gone && e.form === FIGHT_FORMS[0])!;
      state.boss = fight ? fightOf(state, [body.id]) : null;
      const model = new SceneModel();
      model.tick(state, []);
      state.clock.tick++;
      model.tick(state, [hitOn(state, body)]);
      return copy(model.list(state, 0)).filter((o: DrawItem) => o.kind === 'number').map((o: DrawItem) => ({ x: o.x, y: o.y }));
    };
    const without = numberOver(false);
    expect(without.length).toBeGreaterThan(0);
    expect(numberOver(true)).toEqual(without);
  });
});
