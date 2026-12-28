import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { RIDE } from '../../src/ui/binders/title';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { FAMILIES, referenceSize, referenceWindow } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED } from './helpers';

// title.103: the old first_ride_starting picture must not replace the live field,
// even during the interval between pressing Ride and the level becoming available.
it.each(FAMILIES)('%s: Ride keeps the Title until the real run takes over', (family) => {
  const ref = referenceSize(family);
  const window = referenceWindow(family, { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt });
  const core = createCore({ window, seed: SEED });
  core.onLandAsk = () => undefined;
  const title = { id: 'title', moment: 'first_ride' };
  expect(core.screen()).toEqual(title);
  expect(core.act(RIDE)).toBe('screen');
  expect(core.asking()).toBe(true);
  expect(core.screen()).toEqual(title);
  expect(core.state()).toBeNull();
  core.landAnswer(true);
  expect(core.state()?.meta.start.firstRun).toBe(true);
  expect(core.state()?.run.phase).toBe('live');
  expect(LIVE_SCREENS).toContain(core.screen().id);
}, RIDES_LOOP_MS);
