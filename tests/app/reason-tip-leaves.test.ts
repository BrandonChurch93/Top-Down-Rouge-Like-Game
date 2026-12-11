// A REASON'S TIP LEAVES WHEN ITS LIST IS MOVED: the core's door and the page's word (the keeper's row O2852; found
// on the built page by floor reader 6, Dec 10, 2026, and the app's builder's yes of 5:57 PM MT: "before a wheel, a
// drag or the bar moves a list while a tip's form shows, the form is put away and then the list moves; one quiet
// door in core.ts beside askReason that returns the paused group, no sound, no press").
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. On a phone held sideways, at a larger Text size, he pauses a ride,
// opens the Settings' Save group and taps the dim `IMPORT SAVE CODE`: the tip with its reason stands over the
// row. He moves the list. The rows move and the tip stays where it was laid: it lies on another row and points at
// a third.
//
// THE PLAN. game-plan/rulings/LR508.md l.23, (h): "a tip never lies on a control other than the one it speaks of".
// The tip of Import's reason is laid over the page, outside the list (`tip over import`, the kit's `tooltip`
// part); Delete's reason is a row of the list and moves with it.
//
// WHAT IS ASKED:
// - of the core's door `tipLeaves`, in each window whose family carries the forms of a press, at each Text size:
//   while the form of Import's or of Delete's reason shows it puts the form away, answers true, and the paused
//   group stands as before the press; it sends no sound; asked again it answers false and the screen stands;
// - of the same door where no such form shows (the Title, Pause, the paused group, the Save group opened from the
//   Title): false, and the screen stands;
// - of the page's word `tipOverPage` (src/app/paused-reason.ts), by the carried files of this family at each Text
//   size: true for the form of Import's reason (a tip laid outside every window that moves), false for the form
//   of Delete's and for the paused group.
// NOT ASKED HERE, and NOT MEASURED by this file: that the page asks the two when a list is moved (src/app/game.ts;
// tests/app/reason-tip-list-page-check.mjs asks it of the built page). The tip of "Save code copied." over Export
// is of the same class and is not held here (the second screens' helper's forms).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import * as reasons from '../../src/app/paused-reason';
import { pctOf } from '../../src/ui/chest-extras';
import { layoutMoments } from '../../src/ui/layouts';
import type { LayoutElement } from '../../src/ui/layouts';
import type { Moves } from '../../src/sound/count';
import { SoundSession } from '../../src/sound/session';
import type { Signal } from '../../src/sound/triggers';
import { textScales } from '../../src/ui/window-rule';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, layoutFile, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and rides two steps. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCALES = textScales();
const TEXT_SIZE = 'text_size_pct';
const EXPORT = 'menu.settings.export', IMPORT = 'menu.settings.import', DELETE = 'menu.settings.delete';
const GEAR = 'settings';

/** The door and the word this file asks for: read as they may not stand yet (the red), so the file is typed either way. */
const tipLeaves = (core: Core): boolean | undefined => (core as unknown as { tipLeaves?: () => boolean }).tipLeaves?.();
const tipOverPage = (elements: readonly LayoutElement[]): boolean | undefined => (reasons as unknown as { tipOverPage?: (e: readonly LayoutElement[]) => boolean }).tipOverPage?.(elements);

/** A count of the sound that keeps what it was sent (tests/app/resume-road.test.ts has the same). */
class Kept extends SoundSession {
  readonly sent: Signal[] = [];
  override signal(signal: Signal): Moves {
    this.sent.push(signal);
    return super.signal(signal);
  }
}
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
function pausedSave(window: string, size: number): { core: Core; sounds: Kept } {
  const sounds = new Kept();
  const core = createCore({ window: windowOf(window), seed: SEED, sounds });
  core.store.setSetting(TEXT_SIZE, size);
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  expect(core.act(PAUSE_SETTINGS)).toBe('screen');
  toSave(core);
  return { core, sounds };
}
/** The moments of the Settings this window's family carries. */
const held = (core: Core): string[] => layoutMoments(core.layout().family).filter((m) => m.startsWith(`${SETTINGS}/`)).map((m) => m.slice(SETTINGS.length + 1));
/** The form composed with the reason of a dead row, as the paused group names it (src/app/paused-reason.ts). */
const formOf = (paused: string, control: string): string => `${paused}${reasons.REASON_FORM[control]!}`;

describe('a reason\'s tip leaves when its list is moved: the core\'s door (LR508 l.23 (h); the keeper\'s row O2852)', () => {
  let asked = 0;
  for (const window of WINDOWS) for (const scale of SCALES) {
    const size = pctOf(scale);
    const probe = pausedSave(window, size).core;
    const paused = probe.screen().moment!;
    if (!held(probe).includes(formOf(paused, IMPORT))) continue;
    asked += 1;
    for (const row of [IMPORT, DELETE]) {
      it(`${window}, Text ${size}: while the form of the reason of ${row} shows the door puts it away, quietly, and the paused group stands; asked again it answers no`, () => {
        const { core, sounds } = pausedSave(window, size);
        const before = core.screen();
        expect(core.act(row)).toBe('none');
        expect(core.screen()).toEqual({ id: SETTINGS, moment: formOf(paused, row) });
        const sent = sounds.sent.length;
        const tick = core.state()!.clock.tick;
        expect(tipLeaves(core), 'the door answers that a form was put away').toBe(true);
        expect(core.screen()).toEqual(before);
        expect(sounds.sent.length, 'no sound').toBe(sent);
        expect(core.state()!.clock.tick, 'the ride held').toBe(tick);
        expect(tipLeaves(core), 'asked again').toBe(false);
        expect(core.screen()).toEqual(before);
      }, TEST_MS);
    }
    it(`${window}, Text ${size}: by the carried files a tip lies over the page in the form of Import's reason alone`, () => {
      const family = probe.layout().family;
      const of = (moment: string): boolean | undefined => tipOverPage(layoutFile(SETTINGS, moment, family, scale).elements);
      expect(of(formOf(paused, IMPORT)), 'Import\'s reason: a tip outside every window that moves').toBe(true);
      expect(of(formOf(paused, DELETE)), 'Delete\'s reason: a row of the list').toBe(false);
      expect(of(paused), 'the paused group').toBe(false);
    }, TEST_MS);
  }
  it('a window of the showcase carries the forms of a press', () => { expect(asked).toBeGreaterThan(0); });

  for (const window of WINDOWS) {
    it(`${window}: where no form of a reason shows the door answers no and the screen stands: the Title, the Save group from the Title, Pause, the paused Save group`, () => {
      const core = createCore({ window: windowOf(window), seed: SEED });
      const stands = (what: string): void => {
        const before = core.screen();
        expect(tipLeaves(core), what).toBe(false);
        expect(core.screen(), what).toEqual(before);
      };
      stands('the Title');
      expect(core.act(GEAR)).toBe('screen');
      toSave(core);
      stands('the Save group from the Title');
      const paused = pausedSave(window, pctOf(SCALES[0]!)).core;
      const before = paused.screen();
      expect(tipLeaves(paused), 'the paused Save group').toBe(false);
      expect(paused.screen()).toEqual(before);
      expect(paused.act('back')).not.toBe('none');
      const pause = paused.screen();
      expect(tipLeaves(paused), 'Pause').toBe(false);
      expect(paused.screen()).toEqual(pause);
    }, TEST_MS);
  }
});
