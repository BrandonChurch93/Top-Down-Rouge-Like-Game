// The scene asks the painted world where the sounding props stand (src/world/index.ts, propsInView; WORLD 3):
// with no source of its own named, the feeds of the painters that lay the props are the scene's source, each
// answering only while its pack's textures stand. The door is tried with a pack that "stands" without a
// picture: the loader alone is replaced, as tests/world/sheets/held.test.ts does it.
// Every expected word is read from the data; the places are worked out here from the state's view.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { PROP_IN_VIEW, PROP_OUT_OF_VIEW, setPropSource, soundingProps } from '../../../src/scenes/level/prop-sounds';
import type { PropSignal } from '../../../src/scenes/level/prop-sounds';
import { enter, entered, feedProps, leave } from '../../../src/world/index';
import type { PropPlace } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf } from './run';

const PACK = 'scene-prop-feed-test';
/** A pack file with nothing in it: no part, no frame, no look. Its fields are the packer's, none of the game's. */
const fake = vi.hoisted(() => ({ json: { pack: 'scene-prop-feed-test', packer: 1, format: 'webp', pxPerL: 1, sheets: [], parts: {}, frames: {}, looks: [], sources: {}, originals: {}, memoryBytes: 0 } as unknown }));
vi.mock('../../../src/world/sheets/load', async (real) => ({
  ...(await real<typeof import('../../../src/world/sheets/load')>()),
  canLoad: () => true,
  loadPack: () => Promise.resolve({ json: fake.json, textures: new Map(), release: () => undefined }),
}));

afterEach(() => { leave(PACK); feedProps(PACK, null); setPropSource(null); });

function begin(): { model: SceneModel; state: State } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  return { model: new SceneModel(), state };
}

function step(model: SceneModel, state: State): PropSignal[] {
  state.clock.tick++;
  model.tick(state, []);
  return model.takeSignals();
}

describe('the sounding props of the painted world (propsInView)', () => {
  const looping = soundingProps().find((p) => p.loops)!.key;
  const once = soundingProps().find((p) => !p.loops)!.key;

  it('sends what the world\'s feed says, with the rules\' view, once a tick, and only while the feed\'s pack stands', async () => {
    const { model, state } = begin();
    const v = state.view;
    const places: PropPlace[] = [{ key: looping, x: v.x, y: v.y }, { key: once, x: v.x, y: v.y }];
    const feed = vi.fn(() => places);
    feedProps(PACK, feed);
    // The pack does not stand: its props are not drawn, so none sounds, and the feed is not asked.
    expect(step(model, state)).toEqual([]);
    expect(feed).not.toHaveBeenCalled();
    // It stands: each prop in view is said, in the feed's order; the feed is asked once a tick, with the view.
    await enter(PACK);
    expect(entered(PACK)).toBe(true);
    expect(step(model, state)).toEqual([{ trigger: PROP_IN_VIEW, key: looping }, { trigger: PROP_IN_VIEW, key: once }]);
    expect(feed).toHaveBeenCalledTimes(1);
    expect(feed).toHaveBeenLastCalledWith(state.view);
    expect(step(model, state)).toEqual([]);
    expect(feed).toHaveBeenCalledTimes(2);
    // A picture asks nothing: the signals move by the rules' ticks alone.
    model.list(state, 0);
    model.list(state, 0.5);
    expect(feed).toHaveBeenCalledTimes(2);
    // The pack leaves: the props are drawn no more, and the looping one is said to be out of view.
    leave(PACK);
    expect(step(model, state)).toEqual([{ trigger: PROP_OUT_OF_VIEW, key: looping }]);
    expect(feed).toHaveBeenCalledTimes(2);
  });

  it('gives way to a source named in the scene (a proof page, a test), and comes back when that is taken off', async () => {
    const { model, state } = begin();
    const v = state.view;
    const feed = vi.fn((): PropPlace[] => [{ key: once, x: v.x, y: v.y }]);
    feedProps(PACK, feed);
    await enter(PACK);
    setPropSource(() => [{ key: looping, x: v.x, y: v.y }]);
    expect(step(model, state)).toEqual([{ trigger: PROP_IN_VIEW, key: looping }]);
    expect(feed).not.toHaveBeenCalled();
    setPropSource(null);
    expect(step(model, state)).toEqual([{ trigger: PROP_IN_VIEW, key: once }, { trigger: PROP_OUT_OF_VIEW, key: looping }]);
    expect(feed).toHaveBeenCalledTimes(1);
  });
});
