// THE ONE DEAD CONTROL WHOSE PRESS THE PAGE HANDS THE CORE (the keeper's row O2852; the app's builder's yes of
// Dec 10, 2026, 5:36 PM MT: "THE PRESS OF A DIMMED ROW OF THE SETTINGS on the sideways phone goes to core.act and
// to pressedOn, as LR508 (h) asks ... Only where the plan says a dead press shows a thing: a dead control anywhere
// else still answers nothing").
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. On a phone held sideways, over a paused ride, he taps the dim `IMPORT
// SAVE CODE` or `DELETE SAVE` of the Settings and nothing says why it is dead: the page takes a press on an enabled
// control alone (src/app/game.ts `controlAt`), so the core's door (tests/app/paused-reason-press.test.ts) is
// reached by no finger.
//
// THE PLAN. game-plan/rulings/LR508.md l.23, (h): "On the sideways phone it is not drawn: a tap on a dead button,
// or the focus on it, shows it".
//
// WHAT IS HELD HERE, under Node, with no page: THE WORD THE PAGE ASKS of a dimmed control under a press
// (src/app/paused-reason.ts `reasonPress`): yes for the two dead rows of the paused Save group where the window's
// family carries the forms of their reason, on the group and on each of those forms; no for every other control
// of that screen, in every other window, on the Save group outside a ride, and on another screen.
// NOT HELD HERE: that the page asks the word and hands the press on (src/app/game.ts; the built page's check
// tests/app/dead-press-page-check.mjs holds it); the keys' and the pad's focus.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import * as reasons from '../../src/app/paused-reason';
import { NOT_IN_RUN } from '../../src/app/roads';
import { pctOf } from '../../src/ui/chest-extras';
import { layoutMoments } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files and rides two steps. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SIZES = textScales().map((scale) => pctOf(scale));
const TEXT_SIZE = 'text_size_pct';
const EXPORT = 'menu.settings.export';
const GEAR = 'settings';

/** The page's word, read loosely so that this file is red by its expects and not by its types. */
type ReasonPress = (screen: { id: string; moment: string | null }, family: string, control: string) => boolean;
const word = (): ReasonPress => {
  const fn = (reasons as unknown as { reasonPress?: ReasonPress }).reasonPress;
  expect(fn, 'src/app/paused-reason.ts names the word `reasonPress`').toBeTypeOf('function');
  return fn!;
};

/** The Save group brought up on the Settings that stand open. */
function toSave(core: Core): void {
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
}
/** A ride begun and paused, the Settings opened from Pause, the Save group shown. */
function pausedSave(window: string, size: number): Core {
  const core = makeCore(window);
  core.store.setSetting(TEXT_SIZE, size);
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  expect(core.act(PAUSE_SETTINGS)).toBe('screen');
  toSave(core);
  return core;
}
const asked = (core: Core): string[] => {
  const yes = word();
  return composed(core).controls.map((c) => c.id).filter((id) => yes(core.screen(), core.layout().family, id)).sort();
};

describe('the page hands the core a press on a dimmed control only where the plan says a dead press shows a thing (LR508.md l.23 (h); the keeper\'s row O2852)', () => {
  let onPress = 0;
  for (const window of WINDOWS) for (const size of SIZES) {
    it(`${window}, Text ${size}: over a paused ride the word says yes for the dead rows where their reason is a press's, and for nothing else`, () => {
      const core = pausedSave(window, size);
      const paused = core.screen().moment!;
      const forms = Object.values(reasons.REASON_FORM).map((end) => `${SETTINGS}/${paused}${end}`).filter((form) => layoutMoments(core.layout().family).includes(form));
      const want = forms.length === 0 ? [] : [...NOT_IN_RUN].sort();
      if (forms.length > 0) onPress += 1;
      expect(asked(core), `on ${paused}`).toEqual(want);
      // On each form of a reason the other dead row can be pressed still, and the same one again.
      for (const id of NOT_IN_RUN) {
        core.act(id);
        expect(asked(core), `on ${core.screen().moment} after ${id}`).toEqual(want);
      }
      // Another group of the same Settings: no control is the word's.
      const other = composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id)).find((tab) => { core.act(tab); return !composed(core).controls.some((c) => c.id === EXPORT); });
      expect(other, 'a group that is not the Save group').toBeDefined();
      expect(asked(core)).toEqual([]);
    }, TEST_MS);

    it(`${window}, Text ${size}: outside a ride, and on another screen, the word says no`, () => {
      const core = makeCore(window);
      core.store.setSetting(TEXT_SIZE, size);
      expect(asked(core), 'the Title').toEqual([]);
      expect(core.act(GEAR)).toBe('screen');
      toSave(core);
      expect(asked(core), 'the Save group opened from the Title').toEqual([]);
      const yes = word();
      // The paused group's own name under another screen's id is not the Settings'.
      const paused = pausedSave(window, size);
      for (const id of NOT_IN_RUN) expect(yes({ id: 'pause', moment: paused.screen().moment }, paused.layout().family, id), id).toBe(false);
      for (const id of NOT_IN_RUN) expect(yes({ id: SETTINGS, moment: null }, paused.layout().family, id), id).toBe(false);
    }, TEST_MS);
  }

  it('one window at least has the press, at every Text size', () => {
    expect(onPress).toBeGreaterThan(0);
    expect(onPress % SIZES.length).toBe(0);
  });
});
