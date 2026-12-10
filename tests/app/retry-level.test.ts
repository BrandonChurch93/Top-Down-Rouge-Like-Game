// RETRY WHERE NO LOADOUT CAN OPEN BEGINS THE LEVEL JUST ENDED (work/OWED.md row O2223: a finding of the screens
// app's builder, a row of its own by the lead's mail of Dec 9, 2026, 2:35 AM MT; the screens app builder's brief
// of Dec 10, 2026, 2:03 AM MT: "the ended ride's own loadout (its meta.start), as the Restart's cure does").
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.89, F6 ("Victory Retry opens Loadout on the same level"); l.110
// ("Defeat; Retry opens same level Loadout"); game-plan/GAME-PLAN-systems.md l.566. The level is the SAME level.
//
// WHAT STANDS (src/app/core.ts, `actInRun`, the branch of `run.result.retry`): where the window's family holds
// no layout of the Loadout's moment the ride begins at once, and it is begun with no deed, so its start is
// the first ride's: the first level and the first starter and mount, whatever level was just lost.
//
// HOW THE BRANCH IS REACHED HERE: every family holds the Loadout's layouts today, so the test lays a review
// door over the road (CoreOptions.review, src/app/review-door.ts: "its rows lie over the road's own") whose
// one row is the Loadout's own with a moment no family holds. Nothing else of the door does anything. The
// same door with the moment left alone is the control: there Retry opens the Loadout on the level lost.
//
// No number of the game is typed: the level and the starter are read from the data's own lists, any that is
// not the first ride's.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { ReviewDoor } from '../../src/app/review-door';
import { ROADS } from '../../src/app/roads';
import { firstRideStart } from '../../src/sim/index';
import type { RunStart } from '../../src/sim/index';
import { LANDS_KEPT, levelName } from '../../src/ui/binders/g2/account';
import { STARTERS } from '../../src/ui/binders/loadout';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, toDefeat, windowOf } from './helpers';

/** The time one case may take, in ms: it rides the real loop to a death (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const RETRY_LEVEL_MS = RIDES_LOOP_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RETRY = 'run.result.retry';
/** A moment of the Loadout no family holds a layout of. */
const NO_MOMENT = 'held_by_no_family';

/** A review door that changes the Loadout's row alone: with `shut`, its moment is one no family holds. */
function door(shut: boolean): ReviewDoor {
  const loadout = ROADS.loadout!;
  return {
    lands: [],
    roads: { loadout: shut ? { ...loadout, moment: () => NO_MOMENT } : loadout },
    lay: (file) => file,
    fieldZoom: () => null,
    atStart: () => {},
  };
}

const first = firstRideStart();
/** A level that is not the first ride's: the first of the data's levels, in the plan's order, under another name. */
const OTHER_LEVEL = LANDS_KEPT.flatMap((land) => land.levels.map((l) => levelName(land.code, l.level))).find((name) => name !== String(first.level));
/** A starter that is not the first ride's: the first other of the data's starters. */
const OTHER_STARTER = STARTERS.find((id) => id !== String(first.loadout.starter));

/** A ride of the other level with the other starter, begun as a tool begins one, and lost by a real death (./helpers `toDefeat`). */
function lost(window: string, shut: boolean): { core: Core; start: RunStart } {
  const core = createCore({ window: windowOf(window), seed: SEED, review: door(shut) });
  const start: RunStart = { ...structuredClone(firstRideStart(core.data)), level: OTHER_LEVEL as RunStart['level'], loadout: { starter: OTHER_STARTER as RunStart['loadout']['starter'], mount: first.loadout.mount }, firstRun: false };
  core.startRun(start, SEED, core.capRow());
  core.step();
  expect(String(core.state()!.meta.start.level), `${window}: the ride is of the other level`).toBe(OTHER_LEVEL);
  toDefeat(core);
  expect(core.screen().id, window).toBe('defeat');
  return { core, start: structuredClone(core.state()!.meta.start) };
}

describe('Retry where the window\'s family holds no Loadout (O2223)', () => {
  it('the data holds a level and a starter that are not the first ride\'s', () => {
    expect(OTHER_LEVEL).toBeDefined();
    expect(OTHER_STARTER).toBeDefined();
  }, RETRY_LEVEL_MS);

  for (const window of WINDOWS) {
    it(`${window}: the ride begun is the level just lost, with the lost ride's own starter and mount, and it is no first run`, () => {
      const { core, start } = lost(window, true);
      expect(core.act(RETRY), 'Retry is taken').toBe('screen');
      core.step();
      const state = core.state();
      expect(state, 'a ride stands').not.toBeNull();
      expect(state!.run.end, 'and it is a new one').toBeNull();
      expect(String(state!.meta.start.level), 'the level just lost, not the first ride\'s').toBe(String(start.level));
      expect(state!.meta.start.loadout, 'the lost ride\'s own loadout').toEqual(start.loadout);
      expect(state!.meta.start.firstRun, 'a Retry is no first run').toBe(false);
    }, RETRY_LEVEL_MS);
  }

  it('the control: the same door with the Loadout\'s moment left alone opens the Loadout on the level lost', () => {
    const { core, start } = lost(WINDOWS[0]!, false);
    expect(core.act(RETRY)).toBe('screen');
    expect(core.screen().id).toBe('loadout');
    expect((core.view() as LoadoutView).level).toBe(String(start.level));
  }, RETRY_LEVEL_MS);
});
