// The road to Remap keys by what is attached (game-plan/GAME-PLAN-settings.md l.55: Remap keys is "Shown while a
// keyboard is attached (or a controller, while the controller list of Section 4 stays), not by the device's
// shape (LR394)"; the lead's order of Dec 3, 2026, 4:28 PM MT). The Settings' Controls group is the form that
// holds the row where a keyboard or a controller is attached, in every window; the row opens Remap keys on a
// list this family holds, the build's own on the two phones (src/app/roads.ts; src/app/core.ts, settingsMoment).
// The names of the forms are read from what the family holds, not typed. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { BUILT } from '../../src/ui/binders/remap_keys';
import { layoutMoments } from '../../src/ui/layouts';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const GEAR = 'settings';
const CONTROLS = 'menu.settings.group_controls';
const REMAP = 'remap_keys';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const ATTACHED = [
  { name: 'nothing', now: {} },
  { name: 'a keyboard', now: { keyboard: true } },
  { name: 'a controller', now: { controller: true } },
  { name: 'both', now: { keyboard: true, controller: true } },
] as const;

/** The Settings' Controls group of a window with something attached, opened by the gear of the Title and the group's tab. */
function toControls(window: string, now: { keyboard?: boolean; controller?: boolean }): Core {
  const core = makeCore(window);
  core.setAttached(now);
  core.openScreen('title', 'returning_main');
  expect(core.act(GEAR)).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  expect(core.screen().id).toBe('settings');
  return core;
}
const hasRow = (core: Core): boolean => composed(core).controls.some((c) => c.id === ROW && c.enabled);

describe('the road to Remap keys by what is attached', () => {
  for (const window of WINDOWS) {
    it(`${window}: the Controls group holds REMAP KEYS where a keyboard or a controller is attached, and the row opens Remap keys on a list of this family`, () => {
      const told: string[] = [];
      for (const { name, now } of ATTACHED) {
        const core = toControls(window, now);
        const touch = core.window().touch;
        const moment = core.screen().moment!;
        const shown = hasRow(core);
        told.push(`${name}: ${moment}${shown ? ' (REMAP KEYS)' : ''}`);
        // The row is shown by what is attached, not by the shape: without touch the keyboard is the window's own.
        const due = !touch || 'keyboard' in now || 'controller' in now;
        expect(shown, `${window}, ${name}: ${moment}`).toBe(due);
        if (!shown) continue;
        expect(core.act(ROW), `${window}, ${name}: the row`).toBe('screen');
        expect(core.screen().id).toBe(REMAP);
        const family = core.layout().family;
        const held = layoutMoments(family).filter((m) => m.startsWith(`${REMAP}/`)).map((m) => m.slice(REMAP.length + 1));
        expect(held, `${window}: the family holds the moment Remap keys stands on`).toContain(core.screen().moment);
        // The planning's list where the family holds it; the build's own where it does not.
        const plain = held.filter((m) => !m.endsWith(BUILT));
        expect(core.screen().moment!.endsWith(BUILT), `${window}, ${name}: ${core.screen().moment}`).toBe(plain.length === 0);
        expect(composed(core).controls.length, `${window}, ${name}: Remap keys is composed with its controls`).toBeGreaterThan(0);
        told[told.length - 1] += ` -> ${REMAP}/${core.screen().moment}`;
      }
      console.log(`remap-road: ${window}: ${told.join('; ')}`);
    });
  }

  it('what is attached is read when the group is opened: a controller that comes changes the group at its next opening, and one that goes takes the row away', () => {
    const touchWindows = WINDOWS.filter((window) => makeCore(window).window().touch);
    expect(touchWindows.length).toBeGreaterThan(0);
    for (const window of touchWindows) {
      const core = toControls(window, {});
      const bare = core.screen().moment;
      expect(hasRow(core), window).toBe(false);
      core.setAttached({ controller: true });
      expect(core.act(CONTROLS)).toBe('screen');
      expect(core.screen().moment, window).not.toBe(bare);
      expect(hasRow(core), window).toBe(true);
      core.setAttached({ controller: false });
      expect(core.act(CONTROLS)).toBe('screen');
      expect(core.screen().moment, window).toBe(bare);
    }
  });
});
