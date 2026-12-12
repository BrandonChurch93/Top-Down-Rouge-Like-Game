// The way back and the gear (game-plan/SCREENS-menus.md l.569, "Parent and Back": "Escape, controller B, the
// visible Back arrow ... take the same route"; l.575 "Gear opens Settings"; l.576 "Back returns to Title";
// l.577 "Back returns to its exact opener"). Every press here is a press of a control the composed screen holds.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, PAUSE_SETTINGS } from '../../src/app/core';
import { REASON_FORM } from '../../src/app/paused-reason';
import { NOT_IN_RUN } from '../../src/app/roads';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { layoutMoments } from '../../src/ui/layouts';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The windows of the showcase (its `note` is a line of words, no window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** Press a control the screen shows live; the test fails where the screen holds none of that id. */
function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control, `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBeDefined();
  expect(control!.enabled, `${core.screen().id}: "${id}" is live`).toBe(true);
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}
const GEAR = 'settings';
const toMain = (core: Core): void => { core.openScreen('title', 'returning_main'); press(core, 'menu.title.main_menu'); };
/** The road from Main to the Loadout (SCREENS-menus.md l.576 "Level Select opens World Map"; l.569, the parents): the control pressed, the screen it opens. */
const DOWN: readonly [string, string][] = [['level_select', 'world_map'], ['menu.map.enter', 'land_view'], ['menu.land.start', 'loadout']];

describe('the way back', () => {
  for (const window of WINDOWS) {
    it(`${window}: Loadout, Land view and Main each go back to the screen they were opened from; the Title has no way back`, () => {
      const core = makeCore(window);
      toMain(core);
      const stood = [core.screen()];
      for (const [control, screen] of DOWN) {
        press(core, control);
        expect(core.screen().id).toBe(screen);
        stood.push(core.screen());
      }
      // Back from each returns to the screen it was opened from, as it stood.
      for (const opener of stood.slice(0, -1).reverse()) {
        press(core, BACK);
        expect(core.screen()).toEqual(opener);
      }
      // Main draws no Back arrow on the touch shapes (LR124): the key takes the same route there.
      expect(takeIntent(core, new Focus(), composed(core).controls, keyIntent('Escape', 'page')!)).toBe('screen');
      expect(core.screen().id).toBe('title');
      expect(core.act(BACK)).toBe('none');
      expect(core.screen().id).toBe('title');
    });

    it(`${window}: the focus of a new screen lands on no Back arrow and no gear, so Confirm goes forward`, () => {
      const core = makeCore(window);
      toMain(core);
      for (const [id] of DOWN) {
        const controls = composed(core).controls;
        const first = new Focus().on(core.screen(), controls);
        expect(controls.find((c) => c.id === first)?.aside, `${core.screen().id}: ${first}`).toBe(false);
        press(core, id);
      }
      expect(new Focus().on(core.screen(), composed(core).controls)).not.toBe(BACK);
    });
  }
});

describe('the gear', () => {
  for (const window of WINDOWS) {
    for (const from of ['title', 'main_menu']) {
      it(`${window}: on ${from} it opens the Settings, each tab of the rail opens its group, and Back returns to ${from}`, () => {
        const core = makeCore(window);
        if (from === 'title') core.openScreen('title', 'returning_main'); else toMain(core);
        const opener = core.screen();
        press(core, GEAR);
        expect(core.screen().id).toBe('settings');
        const held = layoutMoments(core.layout().family);
        const seen = new Set<string>();
        const tabs = composed(core).controls.filter((c) => c.id.startsWith('menu.settings.group_')).map((c) => c.id);
        expect(tabs.length).toBeGreaterThan(1);
        for (const tab of tabs) {
          press(core, tab);
          const now = core.screen();
          expect(now.id).toBe('settings');
          expect(held, `${tab}: its moment has a layout in this window's family`).toContain(`settings/${now.moment}`);
          expect(now.moment!.startsWith(tab.slice('menu.settings.'.length)), `${tab} opens ${now.moment}`).toBe(true);
          // The file of the moment shows its own tab as the one picked.
          expect(composed(core).controls.map((c) => c.id)).toContain(tab);
          seen.add(now.moment!);
        }
        expect(seen.size).toBe(tabs.length);
        press(core, BACK);
        expect(core.screen()).toEqual(opener);
      });
    }
  }
});

describe('the Settings from Pause (SCREENS-menus.md l.577, l.588: Back returns to its exact opener, Pause)', () => {
  for (const window of WINDOWS) {
    it(`${window}: Pause opens the Settings over the run, the run waits, the rows that are not a run's take no press, and Back returns to Pause`, () => {
      const toPause = (): Core => {
        const made = makeCore(window);
        made.act('menu.title.ride');
        made.step();
        made.act('pause');
        made.step();
        expect(made.screen().id).toBe('pause');
        return made;
      };
      // A twin that stays on Pause: the run under the Settings is the run under Pause, step for step.
      const core = toPause(), twin = toPause();
      const paused = core.screen();
      expect(core.stateHash()).toBe(twin.stateHash());
      press(core, PAUSE_SETTINGS);
      expect(core.screen().id).toBe('settings');
      expect(core.state(), 'the run is held under the Settings').not.toBeNull();
      const held = layoutMoments(core.layout().family);
      const tabs = composed(core).controls.filter((c) => c.id.startsWith('menu.settings.group_')).map((c) => c.id);
      expect(tabs.length).toBeGreaterThan(1);
      let fromPause = 0;
      for (const tab of tabs) {
        press(core, tab);
        const now = core.screen();
        expect(held).toContain(`settings/${now.moment}`);
        // A group composed for a paused run is the one shown, where this family holds it.
        const own = `${tab.slice('menu.settings.group_'.length)}_from_pause`;
        if (held.includes(`settings/${own}`)) { expect(now.moment).toBe(own); fromPause += 1; }
        for (const id of NOT_IN_RUN) {
          if (!composed(core).controls.some((c) => c.id === id)) continue;
          expect(core.act(id), `${id} over a paused run`).toBe('none');
          // The press is not taken. Where this family carries the form composed with that row's reason, the form
          // shows (game-plan/rulings/LR508.md l.23 (h): "a tap on a dead button, or the focus on it, shows it";
          // src/app/paused-reason.ts; the keeper's row O2852); everywhere else the screen stands.
          const reason = `${now.moment}${REASON_FORM[id] ?? ''}`;
          expect(core.screen()).toEqual(REASON_FORM[id] !== undefined && held.includes(`settings/${reason}`) ? { id: 'settings', moment: reason } : now);
        }
      }
      expect(fromPause, 'the Save group has a layout for a paused run').toBeGreaterThan(0);
      core.step();
      twin.step();
      expect(core.stateHash(), 'under the Settings the run waits as it waits on Pause').toBe(twin.stateHash());
      press(core, BACK);
      expect(core.screen()).toEqual(paused);
      // And the run goes on from Pause as before.
      expect(core.act('run.pause.resume'), 'Resume is an input of the run').toBe('input');
      core.step();
      expect(core.screen().id).not.toBe('pause');
    });
  }
});

describe('a screen of the menus opened from outside as the road shows it', () => {
  it('is bound and live, takes its presses, and goes back to Main, then to the Title', () => {
    const core = makeCore();
    core.openLive('loadout', 'save_a');
    expect(core.fixed()).toBe(false);
    expect(core.screen()).toEqual({ id: 'loadout', moment: 'save_a' });
    expect(composed(core).controls.some((c) => c.enabled && c.id === 'menu.loadout.ride_out')).toBe(true);
    press(core, BACK);
    expect(core.screen().id).toBe('main_menu');
    press(core, BACK);
    expect(core.screen().id).toBe('title');
    // Opened by its fixed moment the same screen takes no press.
    core.openScreen('loadout', 'save_a');
    expect(core.fixed()).toBe(true);
    expect(core.act(BACK)).toBe('none');
  });
});
