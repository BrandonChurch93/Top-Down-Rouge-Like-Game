// A breakable prop that broke stays on the scene's list for a short named time with the tick it broke in
// `brokenAt`, where it stood, for a painter alone (kit/REQUESTS.md R17; the lead's mail of Dec 3, 2026,
// 3:26 AM MT). The rules drop the prop from state.field.props in the tick it breaks and send no event, so
// the scene reads the break from the list of two ticks that follow each other.
// Every expected number is read from the scene's own named length, from the state or worked out here.
import { afterEach, describe, expect, it } from 'vitest';
import type { State } from '../../../src/sim/contract/index';
import { BROKEN_SHOW_TICKS } from '../../../src/scenes/level/broken-props';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { CHEST_SOURCES, propLook } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { CLEARED_SHOW_TICKS } from '../../../src/scenes/level/standin-style';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

function begin(window: string = PHASE_1_WINDOWS[0]): { model: SceneModel; state: State } {
  const state = demoScene(aspectOf(window)).state;
  expect(state.field.props.length).toBeGreaterThan(1);
  return { model: new SceneModel(), state };
}

function step(model: SceneModel, state: State, ticks = 1): void {
  state.clock.tick += ticks;
  model.tick(state, []);
}

/** The field's break, as it stands on main: the prop leaves the list in the tick it breaks. */
function breakFirst(state: State): State['field']['props'][number] {
  return state.field.props.splice(0, 1)[0]!;
}

function props(model: SceneModel, state: State, alpha = 0): DrawItem[] {
  return copy(model.list(state, alpha)).filter((it) => it.kind === 'prop');
}

let painted = false;
function paint(): void {
  register('prop', ANY, ANY, () => {});
  painted = true;
}
afterEach(() => {
  if (painted) unregister('prop', ANY, ANY);
  painted = false;
});

describe('a prop that broke', () => {
  it('stays on the list for a painter with the tick it broke, where it stood, under the ones that stand', () => {
    for (const window of PHASE_1_WINDOWS) {
      paint();
      const { model, state } = begin(window);
      step(model, state);
      const standing = props(model, state);
      expect(standing.length).toBe(state.field.props.length);
      for (const it of standing) expect(it.brokenAt).toBeUndefined();
      const was = breakFirst(state);
      step(model, state);
      const at = state.clock.tick;
      const list = props(model, state);
      expect(list.length).toBe(standing.length);
      const broken = list.filter((it) => it.brokenAt !== undefined);
      expect(broken.length).toBe(1);
      const b = broken[0]!;
      expect([b.id, b.x, b.y, b.size, b.look, b.form, b.brokenAt, b.t]).toEqual([was.id, was.pos.x, was.pos.y, was.radius, propLook(was.kind), '', at, 0]);
      // Beneath every prop that stands.
      expect(list[0]!.brokenAt).toBe(at);
      for (const it of list.slice(1)) expect(it.brokenAt).toBeUndefined();
      unregister('prop', ANY, ANY);
      painted = false;
    }
  });

  it('is listed for the named time and no longer, with the share of it that is spent', () => {
    paint();
    const { model, state } = begin();
    step(model, state);
    const was = breakFirst(state);
    step(model, state);
    const at = state.clock.tick;
    const half = 0.5;
    for (let n = 0; n < BROKEN_SHOW_TICKS; n++) {
      const it = props(model, state, half).find((p) => p.id === was.id);
      expect(it, `tick ${n} of the time`).toBeDefined();
      expect(it!.brokenAt).toBe(at);
      expect(it!.t).toBeCloseTo((n + half) / BROKEN_SHOW_TICKS, 12);
      expect(it!.t).toBeLessThan(1);
      step(model, state);
    }
    expect(state.clock.tick - at).toBe(BROKEN_SHOW_TICKS);
    expect(props(model, state).find((p) => p.id === was.id)).toBeUndefined();
    // The one length the build has for a prop leaving the picture.
    expect(BROKEN_SHOW_TICKS).toBe(CLEARED_SHOW_TICKS);
  });

  it('is not listed where no painter answers: the stand-in\'s prop is gone at the tick it broke', () => {
    const { model, state } = begin();
    step(model, state);
    const was = breakFirst(state);
    step(model, state);
    const list = props(model, state);
    expect(list.length).toBe(state.field.props.length);
    expect(list.find((p) => p.id === was.id)).toBeUndefined();
    for (const it of list) expect(it.brokenAt).toBeUndefined();
  });

  it('takes nothing as broken over a jump of the state, and forgets all at a reset', () => {
    paint();
    const { model, state } = begin();
    step(model, state);
    let was = breakFirst(state);
    // Two ticks at once: the scene did not see the tick between.
    step(model, state, 2);
    expect(props(model, state).find((p) => p.id === was.id)).toBeUndefined();
    step(model, state);
    was = breakFirst(state);
    step(model, state);
    expect(props(model, state).find((p) => p.id === was.id)?.brokenAt).toBe(state.clock.tick);
    model.reset();
    step(model, state);
    expect(props(model, state).find((p) => p.id === was.id)).toBeUndefined();
  });
});

describe('the demo state\'s chests', () => {
  it('show every source of a chest the scene can draw, the war chest among them', () => {
    const sources = new Set(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.field.chests.map((c) => c.source));
    for (const source of CHEST_SOURCES) expect(sources.has(source), source).toBe(true);
  });
});
