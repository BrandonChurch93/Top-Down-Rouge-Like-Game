// PREVIOUS TAB LEAVES THE SAVE GROUP, HOWEVER THE SAVE STANDS (the lead's order fr7m of Dec 10, 2026, 7:00 PM MT:
// "go on reading the Settings screens as a player meets them, a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or a controller. He pauses a run, opens
// Settings and steps through the groups by Next tab (`E`, `RB`) to the last, Save. He presses Previous tab (`Q`,
// `LB`) to go back to Gameplay: nothing happens, at any press. So too from the Title when the save cannot be
// written, and when the save is open in another tab of the browser: the two moments he is sent to the Save
// group to read what is wrong are the two he cannot leave it by the key that brought him.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.297, Settings and Save modals: "Arrows/`Q`/`E` switch category",
// "`LB`/`RB` or D-pad switch category". l.262, l.263: the logical actions Previous tab and Next tab.
//
// WHY, by reading (the tree of 9cdf45d3; the same line stands on main caf5e0f3, read at GitHub). The taker
// (src/app/inputs/intents.ts `takeIntent`, `tab`) finds the tab that is open by the NAME of the moment shown:
// the group's own name, or one that opens with it. The Save group is shown under other names where the save
// asks another form (src/app/core.ts `settingsMoment`: the form over a paused run, the forms of a save in
// trouble), no tab is found open, and the press is nobody's. Over the app builder's 5f53a17f a save kept in the
// browser shows the group under another name too (`save_browser_scope`): the fault was every player's there.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, for each way the save stands
// that the save's own tests make (tests/app/settings-save-status.test.ts) and over a paused run: Next tab from
// the group the Settings open on to the last, then Previous tab as many times: each press is taken and the
// first group shows again. The intent is the one the key and the shoulder both say
// (tests/app/tabs-played.test.ts holds that they say it).
// NOT HELD HERE: the words of the Save group's forms (tests/app/settings-save-status.test.ts); the focus after
// the switch.
//
// No group, no moment and no key is typed here: the tabs are those the composed file bears, the presses as
// many as the tabs. What is typed is the made wallet of the save's own tests.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { SaveStatus } from '../../src/app/save/index';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, stepTo, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

/** The limit of a test of this file: it opens a save, and one of its ways rides to the Pause. */
const TEST_MS = RIDES_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The Title's ride, the HUD it comes to, the Pause's own control and its screen (tests/app/remap-key-played.test.ts has the same). */
const RIDE = 'menu.title.ride', HUD = 'hud', PAUSE = 'pause';
/** The made wallets, the test's own (tests/app/save/tabs.test.ts has the same). */
const STORED = 1, BEYOND = 2;
/** How the Settings are come to: from the Title with the save as it stands each way, and over a paused run. */
const WAYS: readonly (SaveStatus | 'paused')[] = ['saved', 'cannotSave', 'elsewhere', 'paused'];

/** A core on the Settings, the save standing as named (made as tests/app/settings-save-status.test.ts makes it). */
async function onSettings(way: SaveStatus | 'paused', window: string): Promise<Core> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  await a.saves.changeAccount((draft) => { draft.gold = STORED; });
  if (way === 'cannotSave') {
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold = BEYOND; })).saved).toBe(false);
  }
  if (way === 'elsewhere') {
    const b = await openPage(store.door(), web.tab());
    expect((await within(b.saves.takeOver())).status).toBe('saved');
  }
  if (way !== 'paused') expect(a.saves.status()).toBe(way);
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves });
  core.setAttached({ keyboard: true });
  if (way === 'paused') {
    expect(core.act(RIDE)).toBe('screen');
    stepTo(core, HUD);
    core.act(PAUSE);
    stepTo(core, PAUSE);
    expect(core.act(PAUSE_SETTINGS), `${window}: SETTINGS of the Pause`).toBe('screen');
  } else expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  return core;
}

describe('Previous tab leaves the Save group, however the save stands', () => {
  for (const window of WINDOWS) {
    for (const way of WAYS) {
      it(`${window}, ${way}: Next tab to the last group, then Previous tab back to the first`, async () => {
        const core = await onSettings(way, window);
        const focus = new Focus();
        const tab = (step: 1 | -1) => takeIntent(core, focus, composed(core).controls, { kind: 'tab', step });
        const tabs = new Set(composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))).size;
        expect(tabs).toBeGreaterThan(1);
        const first = core.screen().moment;
        const shown = new Set([first]);
        for (let i = 1; i < tabs; i += 1) {
          expect(tab(1), `${window}, ${way}: Next tab, press ${i}, at ${String(core.screen().moment)}`).toBe('screen');
          shown.add(core.screen().moment);
        }
        expect(shown.size, `${window}, ${way}: every group was shown once`).toBe(tabs);
        const last = core.screen().moment;
        console.log(`tabs-from-save-forms: ${window}, ${way}: the last group shows as ${String(last)}; Previous tab there: ${tab(-1)}`);
        // Back to the last group if the press above was taken, so the count below is whole either way.
        if (core.screen().moment !== last) tab(1);
        const stuck: string[] = [];
        for (let i = 1; i < tabs; i += 1) {
          const at = core.screen().moment;
          if (tab(-1) !== 'screen') stuck.push(`Previous tab, press ${i}, at ${String(at)}: not taken`);
        }
        expect(stuck).toEqual([]);
        expect(core.screen().moment, `${window}, ${way}: the first group shows again`).toBe(first);
      }, TEST_MS);
    }
  }
});
