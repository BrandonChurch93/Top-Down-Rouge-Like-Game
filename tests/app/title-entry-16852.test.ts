import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { makeCore, WINDOW_NAMES } from './helpers';

// title.103: the old first_ride_starting picture must not replace the live field,
// even during the interval between pressing Ride and the level becoming available.
it.each(WINDOW_NAMES)('%s: Ride keeps the Title until the real run takes over', (window) => {
  const core = makeCore(window);
  core.onLandAsk = () => undefined;
  const title = { id: 'title', moment: 'first_ride' };
  expect(core.screen()).toEqual(title);
  expect(core.act(RIDE)).toBe('screen');
  expect(core.asking()).toBe(true);
  expect(core.screen()).toEqual(title);
  expect(core.state()).toBeNull();
  core.landAnswer(true);
  expect(core.state()?.meta.start.firstRun).toBe(true);
  expect(core.screen().id).toBe('hud');
}, RIDES_LOOP_MS);
