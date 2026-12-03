// The sounds of the drawn props (src/scenes/level/prop-sounds.ts): the scene says when a sounding prop comes
// into the rules' view and, for a sound that loops, when it leaves. The sound owner's lines of Dec 3, 2026,
// 2:03 AM MT: `{ trigger: 'scene.propInView', key: <the cue id> }` for each such cue of src/data/sound.json
// and `scene.propOutOfView` with the same key for those that loop; where the sound's own list of lines is in
// the tree (src/sound/lines.ts), none of the scene's lines is left unsent.
// Every expected number is read from the data or worked out here from the state.
import { afterEach, describe, expect, it } from 'vitest';
import { soundCues } from '../../../src/data/index';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { PROP_IN_VIEW, PROP_OUT_OF_VIEW, setPropSource, soundingProps } from '../../../src/scenes/level/prop-sounds';
import type { PropPlace, PropSignal } from '../../../src/scenes/level/prop-sounds';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The sound's own list of the lines a source must send, where the tree holds it (not on main at this rev). */
interface SoundLines {
  linesFrom(source: 'scene'): { trigger: string; key: string }[];
  unsent(source: 'scene', sent: readonly PropSignal[]): unknown[];
}
const found = Object.values(import.meta.glob('../../../src/sound/lines.ts', { eager: true }));
const sound = found.length > 0 ? (found[0] as SoundLines) : null;

/** The cues of the data that the picture alone knows the moment of, read here apart from the scene's own reading. */
const drawn = Object.entries(soundCues).filter(([, cue]) => /drawn prop/.test(String(cue['plays_when'])));
const looping = drawn.filter(([, cue]) => cue['loop'] === 'loop').map(([id]) => id);

/** A model on the demo's state, the view of the first window of phase 1. */
function begin(): { model: SceneModel; state: State } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  return { model: new SceneModel(), state };
}

/** One more tick of the rules: the clock, then the scene. */
function step(model: SceneModel, state: State): PropSignal[] {
  state.clock.tick++;
  model.tick(state, []);
  return model.takeSignals();
}

afterEach(() => setPropSource(null));

describe('the sounds of the drawn props', () => {
  it('holds every cue of the data that names the drawn prop, and no other, a looping one marked', () => {
    expect(drawn.length).toBeGreaterThan(0);
    expect(looping.length).toBeGreaterThan(0);
    expect(looping.length).toBeLessThan(drawn.length);
    expect(soundingProps().map((p) => p.key)).toEqual(drawn.map(([id]) => id));
    expect(soundingProps().filter((p) => p.loops).map((p) => p.key)).toEqual(looping);
  });

  it('sends nothing where no one says where a sounding prop stands', () => {
    const { model, state } = begin();
    for (const _ of soundingProps()) expect(step(model, state)).toEqual([]);
  });

  it('says each prop once when it comes into view, a looping one again when it leaves, and each again when it comes back', () => {
    const { model, state } = begin();
    const v = state.view;
    let places: PropPlace[] = [];
    setPropSource(() => places);
    const sent: PropSignal[] = [];
    const inView = soundingProps().map((p) => ({ key: p.key, x: v.x, y: v.y }));
    const away = inView.map((p) => ({ ...p, x: v.x + v.w, y: v.y + v.h }));

    // All in view: one line a prop, in the order the source gave them.
    places = inView;
    let got = step(model, state);
    sent.push(...got);
    expect(got).toEqual(drawn.map(([id]) => ({ trigger: PROP_IN_VIEW, key: id })));
    // Still in view: nothing more.
    expect(step(model, state)).toEqual([]);
    // All out of view: only the looping ones say so.
    places = away;
    got = step(model, state);
    sent.push(...got);
    expect(got).toEqual(looping.map((id) => ({ trigger: PROP_OUT_OF_VIEW, key: id })));
    expect(step(model, state)).toEqual([]);
    // No longer named by the source at all: the same as away, and nothing twice.
    places = [];
    expect(step(model, state)).toEqual([]);
    // Back in view: said again.
    places = inView;
    expect(step(model, state)).toEqual(drawn.map(([id]) => ({ trigger: PROP_IN_VIEW, key: id })));
    // Named no more while in view: a looping one leaves.
    places = [];
    expect(step(model, state)).toEqual(looping.map((id) => ({ trigger: PROP_OUT_OF_VIEW, key: id })));

    // Every line the sound owner named: one in view for each cue, one out of view for each loop.
    const lines = sent.map((s) => `${s.trigger} ${s.key}`);
    expect(new Set(lines).size).toBe(drawn.length + looping.length);
    for (const [id] of drawn) expect(lines).toContain(`${PROP_IN_VIEW} ${id}`);
    for (const id of looping) expect(lines).toContain(`${PROP_OUT_OF_VIEW} ${id}`);
  });

  it('counts a prop in view while any of it is, by the rules\' view at the tick, on every side', () => {
    const { model, state } = begin();
    const v = state.view;
    const key = looping[0];
    const r = state.enemies[0]!.radius;
    let place: PropPlace = { key, x: v.x, y: v.y, r };
    setPropSource(() => [place]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const edge = { x: v.x + (dx * v.w) / 2, y: v.y + (dy * v.h) / 2 };
      // Its middle off the view by less than its reach: in view.
      place = { key, x: edge.x + (dx * r) / 2, y: edge.y + (dy * r) / 2, r };
      expect(step(model, state)).toEqual([{ trigger: PROP_IN_VIEW, key }]);
      // By more than its reach: out of it.
      place = { key, x: edge.x + dx * (r + r), y: edge.y + dy * (r + r), r };
      expect(step(model, state)).toEqual([{ trigger: PROP_OUT_OF_VIEW, key }]);
      // With no reach given, the middle alone counts.
      place = { key, x: edge.x + (dx * r) / 2, y: edge.y + (dy * r) / 2 };
      expect(step(model, state)).toEqual([]);
    }
    // The view moves over a prop that stands still: the same two lines.
    place = { key, x: v.x + v.w, y: v.y, r };
    expect(step(model, state)).toEqual([]);
    v.x += v.w;
    expect(step(model, state)).toEqual([{ trigger: PROP_IN_VIEW, key }]);
    v.x -= v.w;
    expect(step(model, state)).toEqual([{ trigger: PROP_OUT_OF_VIEW, key }]);
  });

  it('says a prop once where two of it stand in view, and out of view only when the last has left', () => {
    const { model, state } = begin();
    const v = state.view;
    const key = looping[0];
    const here = { key, x: v.x, y: v.y };
    const off = { key, x: v.x + v.w, y: v.y };
    let places: PropPlace[] = [here, { ...here }];
    setPropSource(() => places);
    expect(step(model, state)).toEqual([{ trigger: PROP_IN_VIEW, key }]);
    places = [off, here];
    expect(step(model, state)).toEqual([]);
    places = [off, { ...off }];
    expect(step(model, state)).toEqual([{ trigger: PROP_OUT_OF_VIEW, key }]);
  });

  it('keeps no signal over a taking, and none of a run before over a reset', () => {
    const { model, state } = begin();
    const key = looping[0];
    setPropSource((view) => [{ key, x: view.x, y: view.y }]);
    state.clock.tick++;
    model.tick(state, []);
    expect(model.takeSignals()).toEqual([{ trigger: PROP_IN_VIEW, key }]);
    expect(model.takeSignals()).toEqual([]);
    state.clock.tick++;
    model.tick(state, []);
    model.reset();
    expect(model.takeSignals()).toEqual([]);
    // After the reset the prop in view is new again.
    expect(step(model, state)).toEqual([{ trigger: PROP_IN_VIEW, key }]);
  });

  // The sound's own proof, as its owner asked it: held as soon as src/sound/lines.ts is in the tree.
  it.skipIf(!sound)('leaves none of the sound\'s lines of the scene unsent', () => {
    const { model, state } = begin();
    const v = state.view;
    let places: PropPlace[] = soundingProps().map((p) => ({ key: p.key, x: v.x, y: v.y }));
    setPropSource(() => places);
    const sent = step(model, state);
    places = [];
    sent.push(...step(model, state));
    expect(sound!.linesFrom('scene').length).toBe(drawn.length + looping.length);
    expect(sound!.unsent('scene', sent)).toEqual([]);
  });
});
