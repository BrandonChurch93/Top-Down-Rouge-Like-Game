// OWED O3191: ON THE iPAD AND ON BOTH PHONES A FIRST RIDE STEERED BY THE MOUSE SHOWS ITS FIRST LESSON
// (floor reader 7's walk 223 of Dec 11, 2026; the lead's ruling fr7r3 (4) of 3:50 PM MT that day; the keeper's
// number of 3:53 PM MT that day).
//
// THE PLAN. game-plan/SCREENS-run.md l.889, Screen 15, (1): the ride's lesson "at run start on the live
// battlefield", with "the icon of the device last used". game-plan/GAME-PLAN-settings.md l.49, the row Mouse
// control: "Shown while a pointer is attached, not by the device's shape (LR394)." THE RULING (the lead's mail
// fr7r3 (4), a working pick): "the mouse form shows where a pointer is attached and Mouse control is Steer",
// not by the device's shape.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. An iPad or a phone with a mouse, Mouse control set to Steer. He
// presses Ride with the mouse. The first ride opens with no lesson at all: nothing says `Hold to ride` or
// `Point to ride`, in any form.
//
// WHY, by reading. The page tells the mouse as the ride's device in a window of touch as in any other
// (src/app/game.ts, "A press of the mouse that steers is the ride's device from the press on"). The lesson
// stands on the device's own moment (src/ui/binders/teach_captions.ts, RIDE_MOMENTS, rideMoment), and a lesson
// whose moment the window holds no file of is not shown (src/ui/flow.ts, lessonStands; LR497). The folder
// src/ui/layouts/teach_captions holds the two forms of the mouse for the computer alone. THE CURE IS NOT THIS
// FILE'S AND NOT ITS WRITER'S: six pairs are left out (two forms by three families), as O83 found the keys'
// and the controller's left out.
//
// WHAT IS HELD, under Node, at each of the three Text sizes, a first ride of an empty save, the device told as
// the page tells it (`core.setRideDevice`) before the press of Ride:
//   THE CONTROL, green today: the computer, each form of the mouse: the ride opens on the lesson, on the
//     form's moment; each window of touch, the touch: the ride opens on the lesson.
//   OWED: the iPad and both phones, each form of the mouse: the ride opens on the lesson, on the form's moment
//     (the device's own, or the build's own of the device: `builtRide`).
// NOT HELD: what the lesson draws (the icon, the words' place: the files' own, and their owner's); the page's
// own reading of the pointer (src/app/game.ts is imported by no test); a built page.
// No number of the game is typed: the moments are the binder's, the Text sizes the setting's own steps.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { RIDE_MOMENTS, builtRide } from '../../src/ui/binders/teach_captions';
import type { RideDevice } from '../../src/ui/binders/teach_captions';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { WINDOW_NAMES, makeCore, windowOf } from './helpers';

/** This file's own time limit: a first ride begun, on each window at each Text size. */
const MOUSE_LESSON_MS = RIDES_REAL_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const NO_TOUCH = WINDOWS.filter((name) => !windowOf(name).touch);
const MOUSE: readonly RideDevice[] = ['mouse_hold', 'mouse_point'];
const LESSONS = 'teach_captions';
/** The steps of the Text size above the first: none, one, two. */
const SIZES = textScales().map((_, i) => i);

/** A first ride begun with the device told and the Text size stepped up `size` times: where it opens. */
function opens(window: string, device: RideDevice, size: number): { core: Core; pct: number } {
  const core = makeCore(window);
  core.act(SETTINGS);
  core.act('menu.settings.group_display');
  for (let i = 0; i < size; i += 1) core.act('setting:text_size_pct:more');
  core.act('back');
  if (MOUSE.includes(device)) core.store.setSetting('mouse_control_mode', 'steer'); // row O4483: a mouse form is the lesson's only while Mouse control is Steer (the ruling above); the touch's rig runs as it ran
  core.setRideDevice(device);
  core.act('menu.title.ride');
  core.step();
  return { core, pct: core.store.textSizePct() };
}

describe('the ride\'s lesson in the mouse\'s form, where a pointer steers (the lead\'s ruling fr7r3 (4))', () => {
  it('the rig: there is a window of touch, one with none, and three Text sizes', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
    expect(NO_TOUCH.length).toBeGreaterThan(0);
    expect(new Set(SIZES.map((size) => opens(NO_TOUCH[0]!, 'touch', size).pct)).size).toBe(SIZES.length);
  });
  for (const size of SIZES) {
    for (const window of NO_TOUCH) for (const device of MOUSE) {
      it(`THE CONTROL: ${window}, ${device}, Text size step ${size}: the ride opens on the lesson, on the form's moment`, { timeout: MOUSE_LESSON_MS }, () => {
        const { core } = opens(window, device, size);
        expect(core.screen().id).toBe(LESSONS);
        expect([RIDE_MOMENTS[device], builtRide(device)]).toContain(core.screen().moment);
      });
    }
    for (const window of TOUCH) {
      it(`THE CONTROL: ${window}, touch, Text size step ${size}: the ride opens on the lesson`, { timeout: MOUSE_LESSON_MS }, () => {
        expect(opens(window, 'touch', size).core.screen().id).toBe(LESSONS);
      });
      for (const device of MOUSE) {
        it(`${window}, ${device}, Text size step ${size}: the ride opens on the lesson, on the form's moment`, { timeout: MOUSE_LESSON_MS }, () => {
          const { core, pct } = opens(window, device, size);
          expect(core.screen().id, `Text ${pct}: the ride opened on ${core.screen().id}/${String(core.screen().moment)}`).toBe(LESSONS);
          expect([RIDE_MOMENTS[device], builtRide(device)]).toContain(core.screen().moment);
        });
      }
    }
  }
});
