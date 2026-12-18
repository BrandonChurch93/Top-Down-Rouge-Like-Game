// ROW O4483: THE MOUSE'S FORM OF THE RIDE'S LESSON STANDS ONLY WHILE THE MOUSE STEERS
// (the lead's cm368 and cm431 of Dec 17, 2026; floor reader 5's terms T1 to T8 of 4:01:49 PM MT that day).
//
// THE PLAN. game-plan/SCREENS-run.md l.889, Screen 15, (1): the ride's lesson with "the icon of the device last
// used"; "pressing a movement key turns it to the caps and a mouse press turns it back", said of the mouse that
// steers. THE RULING (the lead's fr7r3 (4) of Dec 11, 2026): "the mouse form shows where a pointer is attached
// and Mouse control is Steer".
//
// WHAT A PLAYER MET. A computer, a mouse, no key pressed. In Settings he steps Mouse control by clicks through
// Off, Steer and back to Face, and presses Ride. The first ride opened on `Point to ride` beside the mouse's
// icon. Nothing steers by the pointer under Face: the lesson told him of a ride the game does not give.
//
// WHY, by reading. The page tells the core a form of the mouse at a press or a step made while Mouse control is
// Steer (src/app/game.ts, `steerFromMouse` and the press) and tells nothing when the control leaves Steer. The
// core kept the form told and the lesson read it (src/app/core.ts, `deviceNow`).
//
// WHAT IS HELD, under Node, a first ride of an empty save, Mouse control and Hold click to steer set by the
// store's own door, the device told as the page tells it (`core.setRideDevice`), no step taken. Each case reads
// the lesson's DEVICE (`core.ui().lesson.device`) apart from the SCREEN and its moment: the touch and the keys
// stand on one moment by name (src/ui/binders/teach_captions.ts, RIDE_MOMENTS), so the moment alone cannot tell
// them apart (the lead's cm433).
//   FALL FIRST on the core as it stood (four cases, named F1 to F4 in their titles):
//     F1 a window with no touch, a mouse form told, Mouse control Face: the keys' lesson.
//     F2 the same at Off: the keys' lesson.
//     F3 a window of touch, a mouse form told, Face and Off: the touch's lesson.
//     F4 a form told under Steer stands; the control turned to Face, the keys' lesson at once; back at Steer the
//        form stands again with nothing told between: what was told is kept, not rewritten.
//   STAND before and after (guards G1 to G6): under Steer the point form and the hold form, each on its own
//     moment; the touch, the controller and the keys, told, answered as told under every choice of the control;
//     nothing told, the window's own.
// NOT HELD: what the lesson draws; the page's own telling (src/app/game.ts is imported by no test: the page
// check holds it, tests/app/page-check.mjs, only=face); a window of touch with a mouse form under Steer (row
// O3191: tests/app/mouse-steered-first-ride-shows-its-lesson.test.ts).
// No number of the game is typed: the choices are the setting's own row, the moments the binder's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { MOUSE_FACE } from '../../src/app/inputs/face';
import { MOUSE_HOLD, MOUSE_MODE, MOUSE_STEER } from '../../src/app/inputs/mouse';
import { RIDE_MOMENTS, rideMoment, screens } from '../../src/ui/binders/teach_captions';
import type { RideDevice } from '../../src/ui/binders/teach_captions';
import { hasLayout } from '../../src/ui/layouts';
import { flagWords, settingRow } from '../../src/ui/settings-rows';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, makeCore, windowOf } from './helpers';

const SCREEN = screens[0];
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const NO_TOUCH = WINDOWS.filter((name) => !windowOf(name).touch);
const MOUSE: readonly RideDevice[] = ['mouse_hold', 'mouse_point'];
/** The choices of Mouse control, the row's own, and those of them with which the mouse does not steer. */
const ROW = settingRow(MOUSE_MODE);
const CHOICES: readonly string[] = ROW !== null && ROW.kind === 'choice' ? ROW.choices : [];
const NOT_STEER = CHOICES.filter((choice) => choice !== MOUSE_STEER);
const OFF = NOT_STEER.filter((choice) => choice !== MOUSE_FACE);
/** Hold click to steer: the flag's two words, on then off. */
const [HOLD_ON, HOLD_OFF] = flagWords();

/** A first ride from the Title: the two settings of the mouse set, then the device told (none where null), no step taken. */
function firstRide(window: string, mode: string, told: RideDevice | null, hold = false): Core {
  const core = makeCore(window);
  core.store.setSetting(MOUSE_MODE, mode);
  core.store.setSetting(MOUSE_HOLD, hold ? HOLD_ON : HOLD_OFF);
  if (told !== null) core.setRideDevice(told);
  core.act('menu.title.ride');
  return core;
}
/** Whether the core's window holds a file of a moment of the lesson's screen, at the Text size the store holds. */
const holds = (core: Core) => (moment: string): boolean => hasLayout(SCREEN, moment, core.layout().family, core.store.textSizePct());
/** What the lesson answers now: its device, and the screen with its moment. */
const lesson = (core: Core) => ({ device: core.ui().lesson?.device ?? null, screen: core.screen() });
/** The lesson of a device as it must stand in the core's window: the device, and its moment on the lesson's screen. */
const of = (core: Core, device: RideDevice) => ({ device, screen: { id: SCREEN, moment: rideMoment(device, holds(core)) } });

describe('the mouse\'s form of the ride\'s lesson stands only while the mouse steers (row O4483)', () => {
  it('the rig: a window of touch and one with none; Mouse control has Steer, Face and one choice more; the moments of the mouse are not the keys\'', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
    expect(NO_TOUCH.length).toBeGreaterThan(0);
    expect(CHOICES).toContain(MOUSE_STEER);
    expect(NOT_STEER).toContain(MOUSE_FACE);
    expect(OFF.length).toBe(1);
    expect(HOLD_ON).not.toBe(HOLD_OFF);
    expect(HOLD_ON).not.toBe('');
    for (const form of MOUSE) expect(RIDE_MOMENTS[form]).not.toBe(RIDE_MOMENTS.keys);
    // The store's door sets the control: read back.
    expect(String(firstRide(NO_TOUCH[0]!, MOUSE_STEER, null).store.setting(MOUSE_MODE))).toBe(MOUSE_STEER);
  });

  it('F1: a window with no touch, a mouse form told, Mouse control Face: the keys\' lesson, the device the keys', () => {
    for (const window of NO_TOUCH) for (const form of MOUSE) {
      const core = firstRide(window, MOUSE_FACE, form);
      expect(lesson(core), `${window}, ${form} told, ${MOUSE_FACE}`).toEqual(of(core, 'keys'));
    }
  });

  it('F2: a window with no touch, a mouse form told, Mouse control Off: the keys\' lesson, the device the keys', () => {
    for (const window of NO_TOUCH) for (const form of MOUSE) {
      const core = firstRide(window, OFF[0]!, form);
      expect(lesson(core), `${window}, ${form} told, ${OFF[0]}`).toEqual(of(core, 'keys'));
    }
  });

  it('F3: a window of touch, a mouse form told, Mouse control Face and Off: the touch\'s lesson, the device the touch', () => {
    for (const window of TOUCH) for (const form of MOUSE) for (const mode of NOT_STEER) {
      const core = firstRide(window, mode, form);
      expect(lesson(core), `${window}, ${form} told, ${mode}`).toEqual(of(core, 'touch'));
    }
  });

  it('F4: a form told under Steer stands; the control at Face, the keys\' lesson at once; back at Steer the form again, nothing told between', () => {
    for (const window of NO_TOUCH) for (const form of MOUSE) {
      const core = firstRide(window, MOUSE_STEER, form, form === 'mouse_hold');
      expect(lesson(core), `${window}, ${form} told, ${MOUSE_STEER}`).toEqual(of(core, form));
      for (const mode of NOT_STEER) {
        core.store.setSetting(MOUSE_MODE, mode);
        expect(lesson(core), `${window}, ${form} told, then ${mode}`).toEqual(of(core, 'keys'));
      }
      core.store.setSetting(MOUSE_MODE, MOUSE_STEER);
      expect(lesson(core), `${window}, ${form} told, back at ${MOUSE_STEER}`).toEqual(of(core, form));
    }
  });

  it('G1: under Steer with Hold click to steer off, the point form told: its own moment, the device the point form', () => {
    for (const window of NO_TOUCH) {
      const core = firstRide(window, MOUSE_STEER, 'mouse_point', false);
      expect(lesson(core), window).toEqual(of(core, 'mouse_point'));
      expect(holds(core)(lesson(core).screen.moment ?? ''), window).toBe(true);
    }
  });

  it('G2: under Steer with Hold click to steer on, the hold form told: its own moment, the device the hold form', () => {
    for (const window of NO_TOUCH) {
      const core = firstRide(window, MOUSE_STEER, 'mouse_hold', true);
      expect(lesson(core), window).toEqual(of(core, 'mouse_hold'));
      expect(holds(core)(lesson(core).screen.moment ?? ''), window).toBe(true);
    }
  });

  it('G3: the touch told in a window of touch is the touch\'s lesson under every choice of Mouse control', () => {
    for (const window of TOUCH) for (const mode of CHOICES) {
      const core = firstRide(window, mode, 'touch');
      expect(lesson(core), `${window}, ${mode}`).toEqual(of(core, 'touch'));
    }
  });

  it('G4: the controller told is the controller\'s lesson in every window under every choice of Mouse control', () => {
    for (const window of WINDOWS) for (const mode of CHOICES) {
      const core = firstRide(window, mode, 'controller');
      expect(lesson(core), `${window}, ${mode}`).toEqual(of(core, 'controller'));
      expect(lesson(core).screen.moment, `${window}, ${mode}`).not.toBe(rideMoment('keys', holds(core)));
    }
  });

  it('G5: the keys told are the keys\' lesson in every window under every choice of Mouse control, a window of touch too', () => {
    for (const window of WINDOWS) for (const mode of CHOICES) {
      const core = firstRide(window, mode, 'keys');
      expect(lesson(core), `${window}, ${mode}`).toEqual(of(core, 'keys'));
    }
  });

  it('G6: nothing told: the touch\'s lesson in a window of touch, the keys\' in a window with none, under every choice of Mouse control', () => {
    for (const window of WINDOWS) for (const mode of CHOICES) {
      const core = firstRide(window, mode, null);
      expect(lesson(core), `${window}, ${mode}`).toEqual(of(core, windowOf(window).touch ? 'touch' : 'keys'));
    }
  });
});
