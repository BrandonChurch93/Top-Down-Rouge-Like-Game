// UNDER "ABANDON AND RIDE?" THE ROAD HANDS THE LOADOUT'S OWN VIEW OF THE ACCOUNT FOR THE RIDE ASKED
// (the keeper's row O3948, the app's part; game-plan/SCREENS-menus.md l.579, the requested ride; l.582, the
// Loadout's row: a mount says its state; src/ui/own-rules.ts l.9: "nothing behind a prompt changes its look
// the moment the prompt opens").
// The prompt's binder lays the Loadout behind the dim by the Loadout's own `show` (src/ui/binders/abandon_confirm.ts,
// PICK J115; held by tests/ui/binders/abandon-ride-ground.test.ts and abandon-ride-owned.test.ts). Handed the
// ride alone it can show owned only what every account owns and what the ride names; what this account owns
// beyond that is the road's to hand: the field `loadout` of the row abandon_confirm of src/app/roads.ts (the
// apps builder's YES BY PATH of Dec 14, 2026, 12:09:04 PM MT). This file holds that field on the road of
// src/app/core.ts over a save, and that the road of the Resume panel, which asks no ride, hands none.
// This file is the apps builder's by path, written by the third screens helper on that yes. Its setup is its
// own: the road to the Loadout over a ride saved and left, walked as tests/app/resume-road.test.ts walks it
// (`left`, `atLoadout`), written anew; no line of another file is moved and no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { abandonMoment } from '../../src/ui/binders/abandon_confirm';
import type { AbandonView } from '../../src/ui/binders/abandon_confirm';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { ABANDON } from '../../src/ui/binders/resume_panel';
import { RIDE } from '../../src/ui/binders/title';
import { quietField, SEED, windowOf } from './helpers';

/** The window the page stands in: a name of config/showcase.json, the one tests/app/resume-road.test.ts rides in. */
const WINDOW = 'wide';
const PAUSE = 'pause';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
/** The road from Main to the Loadout of the level the map opens on (tests/app/land-gate.test.ts walks the same). */
const TO_LOADOUT = ['level_select', 'menu.map.enter', 'menu.land.start'];
const PROMPT = 'abandon_confirm';

interface Page { core: Core; saves: Saves }
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/** A page whose ride was saved and left: from the Title of a first launch a ride, Pause, Leave, Save and leave; Main stands with the card. */
async function left(): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField });
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  await settled(saves);
  expect(core.act(LEAVE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe('leave_prompt');
  expect(core.act(SAVE_AND_LEAVE), 'Save and leave takes the press').not.toBe('none');
  await settled(saves);
  core.step();
  expect(core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
  return { core, saves };
}
/** Main with a ride saved, walked to the Loadout. */
async function atLoadout(): Promise<Page> {
  const at = await left();
  for (const id of TO_LOADOUT) expect(at.core.act(id), id).toBe('screen');
  expect(at.core.screen().id).toBe('loadout');
  return at;
}

describe('row O3948, the app\'s part: the prompt of an Abandon hands the Loadout\'s view where a ride is asked (SCREENS-menus.md l.579, l.582)', () => {
  it('the prompt of the ride road hands the Loadout\'s own view of the account for the ride asked: what the Loadout showed owned stands owned behind the prompt', async () => {
    const { core } = await atLoadout();
    const was = core.view() as LoadoutView;
    expect(core.act(RIDE_OUT)).toBe('screen');
    expect(core.screen()).toEqual({ id: PROMPT, moment: abandonMoment('ride') });
    const view = core.view() as AbandonView;
    expect(view.ride, 'the ride asked').toEqual({ level: was.level, starter: was.starter, mount: was.mount });
    expect(view.loadout, 'the Loadout\'s view is handed').toBeDefined();
    expect({ level: view.loadout?.level, starter: view.loadout?.starter, mount: view.loadout?.mount }).toEqual(view.ride);
    expect(view.loadout?.starters).toEqual(was.starters);
    expect(view.loadout?.mounts).toEqual(was.mounts);
  });

  it('the prompt of the Resume panel asks no ride and is handed none: neither a ride nor a Loadout\'s view', async () => {
    const { core } = await left();
    expect(core.act(RESUME_CARD)).toBe('screen');
    expect(core.screen().id).toBe('resume_panel');
    expect(core.act(ABANDON)).toBe('screen');
    expect(core.screen()).toEqual({ id: PROMPT, moment: abandonMoment('resume') });
    const view = core.view() as AbandonView;
    expect(view.ride).toBeUndefined();
    expect(view.loadout).toBeUndefined();
  });
});
