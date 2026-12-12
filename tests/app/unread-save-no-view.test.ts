// WHERE A WINDOW HOLDS NO LAYOUT OF THE VIEW OF A SAVE THIS BUILD CANNOT READ (the keeper's row O3100;
// src/app/core.ts, `recoveryView`): the page does not stand on a view it cannot lay. It stands on the Title, and
// says under the storage banner that nothing is saved (game-plan/SCREENS-menus.md l.550: "Playing on puts the
// banner of rule BN on every menu"; game-plan/GAME-PLAN-exact-rules.md l.135, H9: "not auto-replaced").
//
// Every family holds the view today (tests/app/unread-save-view.test.ts holds that), so the case is made here by
// a list of layouts that leaves the view's moments out; every other name of the list is the real one. The road
// with the view is tests/app/unread-save-road.test.ts. No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { unreadOf } from '../../src/app/trouble';
import { GROUNDS, OFFERS, SAYS, noticeMoment, screens as NOTICE_SCREENS } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { STORAGE, momentOf as titleMoment } from '../../src/ui/binders/title';
import { layoutMoments } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';

vi.mock('../../src/ui/layouts', async (original) => {
  const real = await original<typeof import('../../src/ui/layouts')>();
  const notices = await import('../../src/ui/binders/save_notices');
  const view = `${notices.screens[0]}/`;
  // The list of a family without the view: the two moments of the notices' folder that are the view's are left out.
  const views = (['newer', 'damaged'] as const).map((trouble) => notices.noticeMoment(trouble, notices.GROUNDS[0]));
  return { ...real, layoutMoments: (family: Parameters<typeof real.layoutMoments>[0]) => real.layoutMoments(family).filter((m) => !views.some((moment) => m === `${view}${moment}`)) };
});

const CASE_MS = RIDES_LOOP_MS;
const TITLE = 'title';
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
const NOTICE = NOTICE_SCREENS[0];
const CASES: readonly Trouble[] = ['newer', 'damaged'];

/** A store a first page left, read by a build one version under it (`newer`) or cut short (`damaged`). */
async function savesOn(trouble: Trouble): Promise<{ map: Map<string, string>; before: Map<string, string>; saves: Saves }> {
  const map = new Map<string, string>();
  const first = createSaves({ door: memoryDoor(map) });
  await first.open();
  const rider = createCore({ window: windowOf(WINDOW_NAMES[0]!), seed: SEED, saves: first });
  rider.act(RIDE);
  for (let n = 0; rider.screen().id !== HUD && n < handLimit(); n++) rider.step();
  rider.step();
  rider.act(PAUSE);
  rider.step();
  await first.retry();
  expect(map.size, 'the first page wrote its save').toBeGreaterThan(0);
  if (trouble === 'damaged') for (const [key, value] of [...map]) map.set(key, value.slice(0, Math.floor(value.length / 2)));
  const before = new Map(map);
  const rules = readSaveRules();
  const saves = createSaves(trouble === 'newer' ? { door: memoryDoor(map), rules: { ...rules, accountVersion: rules.accountVersion - 1 } } : { door: memoryDoor(map) });
  await saves.open();
  return { map, before, saves };
}

describe('a window with no layout of the view of a save this build cannot read', () => {
  for (const trouble of CASES) {
    it(`${trouble}: the page stands on the Title under the storage banner, with RIDE and the banner's offers, and the store is as it was`, async () => {
      const { map, before, saves } = await savesOn(trouble);
      expect(unreadOf(saves.local()), 'what the test stands on: the save cannot read the store').toBe(trouble);
      const core = createCore({ window: windowOf(WINDOW_NAMES[0]!), seed: SEED, saves });
      // What the test stands on: the list this page reads holds no view of the trouble.
      expect(layoutMoments(core.layout().family)).not.toContain(`${NOTICE}/${noticeMoment(trouble, GROUNDS[0])}`);
      expect(core.screen()).toEqual({ id: TITLE, moment: titleMoment({ fresh: true, run: false, trouble: STORAGE }) });
      expect(core.banner()).toBe(STORAGE);
      const drawn = composed(core);
      expect(drawn.items.some((item) => item.kind === 'text' && item.text === words(SAYS[STORAGE]!))).toBe(true);
      expect(drawn.controls.filter((c) => c.enabled).map((c) => c.id)).toEqual(expect.arrayContaining([...OFFERS[STORAGE], RIDE]));
      await saves.retry();
      expect(map, 'the store is as it was').toEqual(before);
    }, CASE_MS);
  }
});
