// THE RIDE'S OWN PICTURES ARE ASKED AT THE PRESS, BESIDE THE LAND (the lead's ruling of Dec 5, 2026, 9:10 PM MT,
// row (c), on the sheets builder's measure of the wait after RIDE: "the 42 item icons the first step waits for
// [...] are asked only after the land stands [...] RULED: [...] (c) the icons are asked at the press beside the
// land").
// Held here, the core's side and the list's: a press that waits for its land names the START the ride would
// have (`Core.wantedStart`), nothing is begun, counted or kept by reading it, and the list made of that start
// (`startPictures`) is the list the ride is told when it begins (`ridePictures` of its state), picture for
// picture. That the page asks the net for them while the land still comes is the page's to hold
// (tests/app/page-check.mjs, `only=press`). No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ridePictures, startPictures } from '../../src/app/ride-list';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { makeCore, WINDOW_NAMES } from './helpers';

const RIDE = 'menu.title.ride';
/** The reference windows (the list's one line that is no window is left out). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** A core whose page asks the door: the test answers. */
function gated(core: Core = makeCore()): Core {
  core.onLandAsk = () => undefined;
  return core;
}

describe('the start of the ride a press waits to begin', () => {
  it('no press waits: there is none', () => {
    expect(gated().wantedStart()).toBeNull();
  }, RIDES_LOOP_MS);

  it('a core no page asks for rides at once, and no start waits', () => {
    const core = makeCore();
    core.act(RIDE);
    expect(core.state()).not.toBeNull();
    expect(core.wantedStart()).toBeNull();
  }, RIDES_LOOP_MS);

  for (const name of WINDOWS) {
    it(`${name}: the press names the start the ride then begins with, and reading it begins, counts and changes nothing`, () => {
      const core = gated(makeCore(name));
      const runs = core.store.runsStarted();
      const screen = core.screen();
      core.act(RIDE);
      const first = core.wantedStart();
      expect(first).not.toBeNull();
      // Read again it is the same start, and a start of its own each time (the ride's is not handed out).
      expect(core.wantedStart()).toEqual(first);
      expect(core.wantedStart()).not.toBe(first);
      expect(core.asking()).toBe(true);
      expect(core.state()).toBeNull();
      expect(core.store.runsStarted()).toBe(runs);
      expect(core.screen()).toEqual(screen);
      core.landAnswer(true);
      expect(core.wantedStart()).toBeNull();
      expect(core.state()!.meta.start).toEqual(first);
    }, RIDES_LOOP_MS);

    it(`${name}: the pictures of that start are the list the ride is told when it begins`, () => {
      const core = gated(makeCore(name));
      core.act(RIDE);
      const atPress = startPictures(core.wantedStart()!);
      core.landAnswer(true);
      const told = ridePictures(core.state()!);
      expect(told.length).toBeGreaterThan(0);
      expect(atPress).toEqual(told);
    }, RIDES_LOOP_MS);
  }

  it('the land does not stand: the start still waits under the plate, and goes with the way back', () => {
    const core = gated();
    core.act(RIDE);
    const first = core.wantedStart();
    core.landAnswer(false);
    expect(core.refused()).not.toBeNull();
    expect(core.wantedStart()).toEqual(first);
    core.act(BACK);
    expect(core.refused()).toBeNull();
    expect(core.wantedStart()).toBeNull();
  }, RIDES_LOOP_MS);
});
