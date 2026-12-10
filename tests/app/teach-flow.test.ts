// The lessons on a real ride (game-plan/SCREENS-run.md, Screen 15, l.883 to l.912; LR497): the flow answers the
// screen teach_captions where a lesson's own screen is due, the app keeps what the rules do not hold (the device
// last used, the files the window holds, the lessons the account has seen), and a lesson shown is not shown again.
// The lead's ruling of Dec 4, 2026, 2:14 AM MT: "NO LESSON OF THE RIDE SHOWS ON A REAL RIDE: taken as a fault on
// main ... the flow's row for teach_captions (the lessons due, the device last used, the holds) red first".
// No number of the game is typed: the lesson's time is the plan's setting, the moments are the binder's own names.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { firstRideStart, ticksOf } from '../../src/sim/index';
import { BOSS_MOMENTS, FIRST_BOSS, RIDE, RIDE_CAPTION, RIDE_MOMENTS, builtRide, rideMoment, screens } from '../../src/ui/binders/teach_captions';
import type { RideDevice } from '../../src/ui/binders/teach_captions';
import type { Core } from '../../src/app/core';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { hasLayout } from '../../src/ui/layouts';
import { warn } from '../ui/binders/boss_helpers';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES as NAMED, layoutFile, makeCore, quietField, windowOf } from './helpers';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';

/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const SCREEN = screens[0];
/** The devices the page can tell today (src/app/game.ts: the stick under a finger, the keys, the controller). */
const DEVICES: readonly RideDevice[] = ['touch', 'keys', 'controller'];
const FIRST = 0; // the first fight of the level; the first of a list
const captionTicks = (): number => ticksOf(settingNumber(RIDE_CAPTION));
/** Whether the core's window holds a file of a moment of the screen, at the Text size the store holds. */
const holds = (core: Core) => (moment: string): boolean => hasLayout(SCREEN, moment, core.layout().family, core.store.textSizePct());
/** A first ride from the Title with a device told, no step taken. */
function firstRide(window: string, device?: RideDevice): Core {
  const core = makeCore(window);
  if (device !== undefined) core.setRideDevice(device);
  core.act('menu.title.ride');
  return core;
}

describe('the ride\'s lesson on a real ride (Screen 15 (1))', () => {
  for (const window of WINDOW_NAMES) {
    for (const device of DEVICES) {
      it(`${window}, ${device}: the lesson stands from the Ride on the device's moment, on a file the window holds, until the setting's time has run; then the HUD, and never again`, () => {
        const core = firstRide(window, device);
        const moment = rideMoment(device, holds(core));
        expect(core.screen()).toEqual({ id: SCREEN, moment });
        // The window holds the file it is sent to: no device is left with no lesson in any window.
        expect(holds(core)(moment), `${SCREEN}/${moment} in ${core.layout().family}`).toBe(true);
        expect(() => layoutFile(SCREEN, moment, core.layout().family)).not.toThrow();
        let steps = 0;
        while (core.screen().id === SCREEN) {
          expect(core.screen().moment).toBe(moment);
          expect(steps, 'the lesson ends').toBeLessThanOrEqual(captionTicks());
          core.step();
          steps += 1;
        }
        // It stood for the setting's time of the rules' own clock, no more and no less.
        expect(core.state()!.clock.tick).toBe(captionTicks());
        expect(core.screen().id).toBe('hud');
        expect(core.ui().lessonsSeen).toContain(RIDE);
        for (let i = 0; i < captionTicks(); i++) { core.step(); expect(core.screen().id).not.toBe(SCREEN); }
      });
    }
  }

  it('every window: the device\'s own built file is the moment where the window holds one, the device\'s own moment where it holds none', () => {
    for (const window of WINDOW_NAMES) {
      for (const device of DEVICES) {
        const core = firstRide(window, device);
        const built = builtRide(device);
        expect(core.screen().moment, `${window} ${device}`).toBe(holds(core)(built) ? built : RIDE_MOMENTS[device]);
      }
    }
    // The build's own files are carried: a window holds one for the keys and one for the controller.
    const builtFor = (device: RideDevice): string[] => WINDOW_NAMES.filter((window) => firstRide(window, device).screen().moment === builtRide(device));
    expect(builtFor('keys').length).toBeGreaterThan(0);
    expect(builtFor('controller').length).toBeGreaterThan(0);
  });

  it('it changes at once when the player changes device, with no step between', () => {
    for (const window of WINDOW_NAMES) {
      const core = firstRide(window);
      const seen = new Set<string>();
      for (const device of DEVICES) {
        core.setRideDevice(device);
        expect(core.screen()).toEqual({ id: SCREEN, moment: rideMoment(device, holds(core)) });
        seen.add(core.screen().moment!);
      }
      // The controller's moment is never the one of the touch or of the keys.
      expect(seen.size, window).toBeGreaterThan(1);
    }
  });

  it('with no device told, a window of touch shows the touch\'s lesson and a window with none the keys\'', () => {
    for (const window of WINDOW_NAMES) {
      const core = firstRide(window);
      const device: RideDevice = core.window().touch ? 'touch' : 'keys';
      expect(core.screen()).toEqual({ id: SCREEN, moment: rideMoment(device, holds(core)) });
    }
  });

  it('it is gone in the step the rider steers, is marked seen, and does not come back when he stands still again', () => {
    const core = firstRide(WINDOW_NAMES[0]!);
    core.step();
    expect(core.screen().id).toBe(SCREEN);
    core.steer(1, 0);
    core.step();
    expect(core.screen().id).toBe('hud');
    expect(core.ui().lessonsSeen).toContain(RIDE);
    expect(core.state()!.clock.tick).toBeLessThan(captionTicks());
    core.steer(0, 0);
    while (core.state()!.clock.tick < captionTicks()) { core.step(); expect(core.screen().id).not.toBe(SCREEN); }
  });

  it('the lesson\'s screen is one of live play: Pause is its own, and a Pause over it does not end it', () => {
    expect(LIVE_SCREENS).toContain(SCREEN);
    const core = firstRide(WINDOW_NAMES[0]!);
    core.step();
    const moment = core.screen().moment;
    expect(core.act('pause')).not.toBe('none');
    core.step();
    expect(core.screen().id).toBe('pause');
    expect(core.act('run.pause.resume')).not.toBe('none');
    // Back on the ride, the lesson stands as it stood: it was covered, not shown out.
    for (let i = 0; core.screen().id === 'pause' && i < captionTicks(); i++) core.step();
    expect(core.screen()).toEqual({ id: SCREEN, moment });
    expect(core.ui().lessonsSeen ?? []).not.toContain(RIDE);
  });

  it('a lesson cut short by the ride\'s end was not shown out: it is not marked, and the next ride of the page begins under it (K1\'s sight of 3:13 AM MT)', () => {
    const core = firstRide(WINDOW_NAMES[0]!);
    core.step();
    expect(core.screen().id).toBe(SCREEN);
    // Out by Pause's own prompts (Leave, End the run, its confirm), the rider never steered and the lesson's time not run.
    expect(core.act('pause')).toBe('input');
    core.step();
    const tick = core.state()!.clock.tick;
    for (const id of ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) {
      expect(core.act(id), id).toBe('input');
      core.step();
    }
    // End the run goes to the Main menu (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (3)): no ride stands;
    // its clock stood under the Pause from the tick read there.
    expect(core.state()).toBeNull();
    expect(core.screen().id).toBe('main_menu');
    expect(tick).toBeLessThan(captionTicks());
    expect(core.ui().lessonsSeen ?? []).not.toContain(RIDE);
    core.openScreen('title', 'first_ride');
    core.act('menu.title.ride');
    core.step();
    expect(core.screen().id).toBe(SCREEN);
  });

  it('a lesson seen is the account\'s: the next ride of the page shows none; a ride played back shows none', () => {
    const core = firstRide(WINDOW_NAMES[0]!);
    core.steer(1, 0);
    core.step();
    expect(core.screen().id).toBe('hud');
    core.openScreen('title', 'first_ride');
    core.act('menu.title.ride');
    expect(core.screen().id).toBe('hud');
    const played = makeCore(WINDOW_NAMES[0]!);
    played.setPlayback(true);
    played.act('menu.title.ride');
    expect(played.state()).not.toBeNull();
    expect(played.screen().id).toBe('hud');
  });

  it('the rules are not told of a lesson: a ride with it and the same ride played back with none end one state', () => {
    const live = firstRide(WINDOW_NAMES[0]!);
    for (let i = 0; i < captionTicks(); i++) live.step();
    const played = makeCore(WINDOW_NAMES[0]!);
    played.setPlayback(true);
    played.act('menu.title.ride');
    for (let i = 0; i < captionTicks(); i++) played.step();
    expect(played.stateHash()).toBe(live.stateHash());
  });
});

describe('a lesson shown out is kept in the save (exact-rules l.143, I2: the First Ride\'s flags; src/app/save/account.ts, first_ride)', () => {
  /** A page on a store: the save opened, and the app's core over it, a first ride begun on it. */
  async function page(map: Map<string, string>): Promise<{ saves: Saves; core: Core }> {
    const saves = createSaves({ door: memoryDoor(map) });
    await saves.open();
    const core = createCore({ window: windowOf(WINDOW_NAMES[0]!), seed: SEED, saves });
    core.startRun(firstRideStart(), SEED, core.capRow());
    return { saves, core };
  }
  /** Everything asked of the store so far has been answered: the save answers its asks in their order. */
  const settled = (saves: Saves): Promise<unknown> => saves.retry();

  it('the lesson steered away is written among the account\'s flags, once; a page opened later on the same store shows none, and one on a new store shows it', async () => {
    const map = new Map<string, string>();
    const first = await page(map);
    expect(first.saves.account().first_ride).not.toContain(RIDE);
    first.core.step();
    expect(first.core.screen().id).toBe(SCREEN);
    // Standing under the lesson writes nothing.
    await settled(first.saves);
    expect(first.saves.account().first_ride).not.toContain(RIDE);
    first.core.steer(1, 0);
    first.core.step();
    expect(first.core.screen().id).toBe('hud');
    await settled(first.saves);
    expect(first.saves.account().first_ride.filter((key) => key === RIDE)).toEqual([RIDE]);
    // The next page of the same store: the save tells it, and no lesson stands at the start of its ride.
    const later = await page(map);
    expect(later.saves.account().first_ride).toContain(RIDE);
    later.core.step();
    expect(later.core.screen().id).toBe('hud');
    expect(later.core.ui().lessonsSeen ?? []).toContain(RIDE);
    // A page of a new store: the same ride begins under the lesson.
    const other = await page(new Map<string, string>());
    other.core.step();
    expect(other.core.screen().id).toBe(SCREEN);
  });

  it('a page with no save keeps it with the page alone', () => {
    const core = firstRide(WINDOW_NAMES[0]!);
    core.steer(1, 0);
    core.step();
    expect(core.ui().lessonsSeen).toContain(RIDE);
    expect(makeCore(WINDOW_NAMES[0]!).ui().lessonsSeen ?? []).not.toContain(RIDE);
  });
});

describe('the first boss\'s lesson on a real ride (Screen 15 (4))', () => {
  for (const window of WINDOW_NAMES) {
    it(`${window}: through the warning of the run's first boss the lesson's screen stands in the warning's place; the warning over, it is seen and the next warning is the warning's own`, () => {
      // No foe on the field: the warning is laid by the test's own hand and the stub of the boss leaves it as laid.
      const core = makeCore(window, SEED, quietField);
      core.act('menu.title.ride');
      // Past the ride's lesson.
      core.steer(1, 0);
      core.step();
      core.steer(0, 0);
      const state = core.state()!;
      warn(state, FIRST);
      expect(core.screen()).toEqual({ id: SCREEN, moment: BOSS_MOMENTS.marks });
      expect(holds(core)(BOSS_MOMENTS.marks)).toBe(true);
      core.step();
      expect(core.screen()).toEqual({ id: SCREEN, moment: BOSS_MOMENTS.marks });
      // The warning over (the fight begins): the lesson was shown.
      state.boss!.stage = 'fight';
      core.step();
      expect(core.screen().id).toBe('boss_bar');
      expect(core.ui().lessonsSeen).toContain(FIRST_BOSS);
      state.boss!.stage = 'warning';
      expect(core.screen().id).toBe('boss_warning');
    });
  }
});
