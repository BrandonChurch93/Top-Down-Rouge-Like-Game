// OWED O2617, the app's side, through the core on a real save: a page opened on a store that holds a ride left
// mid-way stands on the Title with the Resume card first, the card opens the Resume panel, and the panel's way
// back is the Title. A failing test alone (no file of src): asked by the scaffold builder's yes of Dec 10, 2026,
// 10:01 AM MT; the binder's side stands in tests/ui/binders/title-resume.test.ts.
//
// game-plan/SCREENS-menus.md l.570, the Title's row of "Parent and Back": "Resume (when a run is saved): opens
// the Resume panel (Resume / Discard)". l.578: "Resume panel | Title (returning) or Main menu | the screen that
// opened it". l.575: the Title "has no parent".
// The moment is the planning's own `returning_resume` (research/round7/compose/list/, carried under
// src/ui/layouts/title/), the door the control the Title's binder names (RESUME_CARD of src/ui/binders/title.ts).
// The store is the save's own door of memory: what a second save reads from it is what a page loaded again
// would read. The ride is left by the rules' own checkpoint at a Pause (exact-rules l.121, H2).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { OPENS } from '../../src/ui/binders/g2/deeds';
import { CLOSE } from '../../src/ui/binders/resume_panel';
import { RESUME_CARD } from '../../src/ui/binders/title';
import { composed, SEED, windowOf } from './helpers';

/** The test rides the real loop to a Pause and opens the save three times: its own named limit. */
const RIDES_THE_LOOP_MS = 240_000;
const MAIN_MENU = 'menu.title.main_menu';
const RESUME_MOMENT = 'returning_resume';

/** A page on a store: the save opened, and the app's core over it. */
async function page(map: Map<string, string>): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves }) };
}
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);

/** A store that holds a ride left mid-way: begun at the Title, ridden to a Pause, the checkpoint answered. */
async function storeWithRide(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const { saves, core } = await page(map);
  expect(core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  expect(core.act('pause')).toBe('input');
  core.step();
  await saves.retry();
  expect(saves.hasRun()).toBe(true);
  const read = await createSaves({ door: memoryDoor(new Map(map)) }).open();
  expect(read.run.kind).toBe('ready');
  return map;
}

describe('O2617: the Title of a returning profile with a ride saved, through the core on a real save', () => {
  it('a page opened on the store stands on the Title with the Resume card live before MAIN MENU', async () => {
    const { core } = await page(new Map(await storeWithRide()));
    expect(core.screen()).toEqual({ id: 'title', moment: RESUME_MOMENT });
    const ids = live(core);
    expect(ids).toContain(RESUME_CARD);
    expect(ids).toContain(MAIN_MENU);
    expect(ids.indexOf(RESUME_CARD)).toBeLessThan(ids.indexOf(MAIN_MENU));
  }, RIDES_THE_LOOP_MS);

  it('the card opens the Resume panel, and the panel\'s way back is the Title as it stood', async () => {
    const { core } = await page(new Map(await storeWithRide()));
    expect(core.act(RESUME_CARD)).toBe('screen');
    expect(core.screen().id).toBe(OPENS.resume);
    expect(core.act(CLOSE)).toBe('screen');
    expect(core.screen()).toEqual({ id: 'title', moment: RESUME_MOMENT });
    expect(live(core)).toContain(RESUME_CARD);
  }, RIDES_THE_LOOP_MS);

  it('MAIN MENU goes on to the Main menu as today, the ride still saved', async () => {
    const { saves, core } = await page(new Map(await storeWithRide()));
    expect(core.act(MAIN_MENU)).toBe('screen');
    expect(core.screen().id).toBe(OPENS.main);
    expect(saves.hasRun()).toBe(true);
  }, RIDES_THE_LOOP_MS);
});
