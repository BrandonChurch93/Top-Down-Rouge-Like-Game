// REMAP KEYS, WHAT IS ATTACHED CHANGES WHILE THE LIST STANDS (beside tests/app/remap-tabs-attached.test.ts,
// floor reader 9's, the keeper's O2640, which opens the list with what is attached already).
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.309: "with one of the two the view holds that one list and no
// tabs, with both the two tabs". The page tells the core what is attached when it changes (Core.setAttached);
// the view that stood was made of what was attached when the list was opened, and stayed so.
//
// HELD: a controller attached while the keyboard's list stands lays the two tabs at once, the keyboard's list
// still standing, and the controller's tab opens its list; the controller taken off, the one list of the
// keyboard stands with no tab. Off Remap keys the telling moves no screen.
// The tabs and the devices are the binder's own names; nothing of the game is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { CONTROL, DEVICES } from '../../src/ui/binders/remap_keys';
import type { RemapView } from '../../src/ui/binders/remap_keys';
import { composed, makeCore } from './helpers';

const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const [KEYBOARD, CONTROLLER] = DEVICES;
const TABS: string[] = [CONTROL.tab[KEYBOARD], CONTROL.tab[CONTROLLER]];
const tabsOf = (core: Core): string[] => composed(core).controls.map((c) => c.id).filter((id) => TABS.includes(id)).sort();
const view = (core: Core): RemapView => core.view() as RemapView;

describe('GAME-PLAN-settings.md l.309: the lists by what is attached now', () => {
  it('a controller attached while the keyboard\'s list stands: the two tabs at once, the list still the keyboard\'s; taken off, the one list and no tab', () => {
    const core = makeCore('wide');
    expect(core.act(SETTINGS)).toBe('screen');
    expect(core.act(CONTROLS)).toBe('screen');
    expect(core.act(ROW)).toBe('screen');
    expect(core.screen().id).toBe(REMAP);
    expect(view(core).device).toBe(KEYBOARD);
    expect(tabsOf(core), 'a keyboard alone').toEqual([]);
    core.setAttached({ controller: true });
    expect(core.screen().id).toBe(REMAP);
    expect(view(core).device, 'the list that stood stays').toBe(KEYBOARD);
    expect(tabsOf(core), 'a keyboard and a controller').toEqual([...TABS].sort());
    expect(core.act(CONTROL.tab[CONTROLLER])).toBe('screen');
    expect(view(core).device).toBe(CONTROLLER);
    core.setAttached({ controller: false });
    expect(core.screen().id).toBe(REMAP);
    expect(view(core).device, 'the list of the device that is left').toBe(KEYBOARD);
    expect(tabsOf(core), 'the controller taken off').toEqual([]);
  });

  it('off Remap keys the telling moves no screen', () => {
    const core = makeCore('wide');
    expect(core.act(SETTINGS)).toBe('screen');
    const stood = core.screen();
    core.setAttached({ controller: true });
    expect(core.screen()).toEqual(stood);
  });
});
