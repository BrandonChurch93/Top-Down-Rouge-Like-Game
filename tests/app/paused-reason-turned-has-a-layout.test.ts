// A PHONE TURNED WITH A DEAD ROW'S REASON OPEN IN THE PAUSED SETTINGS: THE CORE GOES ON NAMING THE TIP'S FORM,
// AND THE UPRIGHT PHONE HOLDS NO LAYOUT OF IT (floor reader 7, walk 331 of Dec 11, 2026, under Node, on the
// app's line 9fa3fcf9; the forms of a reason are that line's alone, main has none).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a phone held sideways he pauses a ride, opens the Settings and
// their Save group and presses the dead Import: the tip says why (the keeper's row O2852). He turns the phone
// upright. The ride rests and the window is laid in the upright phone's family; the Settings still stand on
// the tip's form, which is composed for the sideways phone alone; the page asks the upright phone for it
// (src/app/game.ts `refresh`: "The screen ... has no layout for ...") and there is none.
//
// THE RULE. game-plan/rulings/LR515.md l.21 (h): "nothing lost on an open hand or prompt: an open page is laid
// again in the new family at the same moment and focus." A page that is laid again has a layout to be laid by.
// Beside this file: tests/app/menu-turned-has-a-layout.test.ts (the same off a ride: the Resume panel's tile
// name, the Outfitter's look under a lord), a head of its own.
//
// WHY, by reading (src/app/core.ts): `askReason` puts the Settings on the tip's form by the moments of the
// family that stands; after the rest of a turn `applyWindow` lays the new family and the menu's moment is
// chosen again by no line (`tipLeaves` is asked by a list that moves and by nothing else).
//
// WHAT IS HELD HERE, under Node, with no page, at each Text size: after the turn and its rest the window has
// the other family, the Settings stand, and that family holds the layout the page will ask for (the page's own
// two calls, `formMoment` then `hasLayout`). The turn the other way, where no tip's form is composed, and the
// same turn with no reason asked pass today: they say the rig turns a paused Settings that has a layout.
//
// NOT HELD HERE: what stands in the tip's place after the turn (the group with its reason lines, by reading
// `tipLeaves`); the focus; Delete's reason; the built page.
//
// No number of the game is typed here: the rest is the settings' own, a turn the two windows of one glass.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { windowRestS } from '../../src/app/open';
import { NOT_IN_RUN, SETTINGS_OPENS } from '../../src/app/roads';
import { stepHz } from '../../src/sim/index';
import { pctOf } from '../../src/ui/chest-extras';
import { formMoment } from '../../src/ui/flow';
import { hasLayout } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, windowOf } from './helpers';
import { WINDOWS } from './pause-page';

/** The time limit of each test of this file, its own: a ride begins and the layouts are read. */
const TEST_MS = RIDES_LOOP_MS;
const TEXT_SIZE = 'text_size_pct';
const EXPORT = 'menu.settings.export';
const IMPORT = NOT_IN_RUN.find((id) => SETTINGS_OPENS[id] === 'import_save')!;
/** The steps of a turn's rest (src/app/core.ts `setWindow`), and one more for the window to be laid. */
const REST = Math.round(windowRestS() * stepHz()) + 1;
/** The turns of a glass: each pair of the showcase's touch windows where the width of the one is the height of the other. */
const TURNS = WINDOWS.flatMap((from) => WINDOWS.filter((to) => to !== from && windowOf(to).touch && windowOf(from).touch
  && windowOf(to).width === windowOf(from).height && windowOf(to).height === windowOf(from).width).map((to) => ({ from, to })));

/** The Settings over a paused ride, on the group that holds Export, at a Text size. */
function pausedSave(window: string, size: number): Core {
  const core = makeCore(window);
  core.store.setSetting(TEXT_SIZE, size);
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  expect(core.act(PAUSE_SETTINGS)).toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
  return core;
}
/** What the page asks for when it lays the core's screen (src/app/game.ts `refresh`), and whether the window's family holds it. */
function asked(core: Core): { screen: string; moment: string; held: boolean } {
  const { id, moment } = core.screen();
  const family = core.layout().family, pct = core.store.textSizePct();
  const form = formMoment(id, String(moment), family, pct);
  return { screen: id, moment: form, held: hasLayout(id, form, family, pct) };
}
/** Turn the glass and let the ride rest; the family the window then has. */
function turned(core: Core, to: string): string {
  core.setWindow(windowOf(to));
  for (let n = 0; n < REST; n += 1) core.step();
  return core.layout().family;
}

describe('a phone turned over the paused Settings: the family it now has holds the layout of what stands', () => {
  it('the showcase holds a glass that turns', () => {
    expect(TURNS.length, 'the turns of the showcase').toBeGreaterThan(0);
  });
  for (const { from, to } of TURNS) for (const size of textScales().map(pctOf)) {
    for (const reason of [true, false]) {
      it(`${from} to ${to}, Text ${size}: ${reason ? 'the dead Import pressed for its reason' : 'no reason asked'}`, { timeout: TEST_MS }, () => {
        const core = pausedSave(from, size);
        if (reason) core.act(IMPORT);
        const before = core.layout().family;
        expect(asked(core).held, 'before the turn the page has its layout').toBe(true);
        const family = turned(core, to);
        expect(family, 'the window has the other family after its rest').not.toBe(before);
        const now = asked(core);
        expect(now.screen, 'the Settings stand after the turn').toBe(SETTINGS);
        expect(now.held, `after the turn the page asks ${family} for ${now.screen}/${now.moment}`).toBe(true);
      });
    }
  }
});
