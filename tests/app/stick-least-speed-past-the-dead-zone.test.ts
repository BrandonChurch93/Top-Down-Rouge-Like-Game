// JUST PAST THE DEAD ZONE OF A STICK THE KNIGHT RIDES AT THE PLAN'S LEAST SPEED
// (floor reader 7's fault 49, found Dec 11, 2026, beside fault 48, the row Controller dead zone).
//
// THE PLAN. game-plan/BALANCE-feel.md l.261: "on touch stick and gamepad, stick tilt scales speed smoothly
// from `steer_min_speed_ratio = 0.25` (`1.0 L/s`) just outside the dead zone up to `1.00` (`4.0 L/s`) at
// `steer_full_tilt = 0.85` of stick radius, using a mild precision curve `steer_analog_curve = 1.2`." l.513,
// `steer_min_speed_ratio`: "Minimum riding speed ratio just past analog dead zone | Touch and gamepad only".
// l.281, the controller: "radial scaled dead zone `gamepad_deadzone = 0.15` (outer saturation `0.92`)".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He leans his stick a hair past its dead zone to creep between two
// danger marks. The plan gives him its least speed there. The game gives him more: the knight starts off at
// the speed of a lean as large as the whole dead zone, and no lean of the stick rides slower. The greater the
// dead zone, the faster that slowest ride; a player who raises Touch stick dead zone to its greatest loses the
// slow end of his stick with it.
//
// WHY, by reading. The rider's curve (src/sim/rider/index.ts `speedShareOfTilt`) gives the least speed at a
// tilt of nothing and reads the tilt as "already past the device's dead zone" (its marked pick; the contract
// of the inputs: a steer is "the tilt and direction after the device's own settings"). The mouse does so: its
// tilt rises from nothing at the dead zone's edge (src/app/inputs/mouse.ts `mouseSteer`). The two sticks do
// not: each cuts the lean under the dead zone to nothing and hands the lean past it as it stands
// (src/app/inputs/gamepad.ts `PadReader.read`; src/app/inputs/touch.ts `TouchStick.steer`), so the least tilt
// they hand is the dead zone itself. THE CURE LIES IN FILES THAT ARE NOT FLOOR READER 7's: this file is the
// failing test alone.
//
// WHAT IS HELD, under Node, no window and no ride:
//   1. THE RIDER'S SIDE, green before and after: the least tilt of the grid rides at the plan's least speed
//      to within the share of one step of the grid, and a tilt as large as a dead zone rides faster;
//   2. the controller's left stick leaned one step of its row past its dead zone hands a tilt under the dead
//      zone, so the knight rides slower than a tilt of the whole dead zone would have him ride;
//   3. the touch stick, the same, by its own dead zone and its own row's step;
//   4. THE BOUNDS, green before and after: a lean inside the dead zone steers nothing; a full lean hands the
//      full tilt and the full speed.
// NOT HELD HERE: the form of the scaling between the two ends (any that starts near nothing at the dead zone's
// edge passes); the outer saturation of l.281 (the data holds no number of it: NOT MEASURED, no claim); the
// right stick's aim, which is a side and no speed; a player's own value of a dead zone (fault 48 for the
// controller; the touch stick reads the store by its door, by reading); the page; a real stick.
// No number of the game is typed: the dead zones, the sensitivity, the least speed and the full tilt are the
// data's, the step of a lean is the plan's row's (src/ui/settings-rows.ts), the grid is the contract's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { TouchStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID, makeFixture } from '../../src/sim/contract/index';
import { rider, speedShareOfTilt } from '../../src/sim/rider/index';
import { settingRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The limit of a test of this file: it leans a stick and asks the rider's curve; no window, no ride. */
const LEAN_MS = READS_FILES_MS;
const PAD_ZONE = 'gamepad_deadzone', TOUCH_ZONE = 'touch_stick_deadzone';
const HALF = 2;
const REST = { x: 0, y: 0 };
const ctx = makeFixture({ modules: { rider } }).ctx;
const share = (tilt: number): number => speedShareOfTilt(ctx, tilt);
const LEAST = settingNumber('steer_min_speed_ratio');
const GRID_STEP = 1 / STEER_GRID;

/** One step of the plan's row of a dead zone: the least a player can tell two dead zones apart by. */
function rowStep(setting: string): number {
  const row = settingRow(setting);
  if (row === null || row.kind !== 'range') throw new Error(`the plan's row ${setting} is no slider`);
  return row.step;
}

/** The tilt the controller hands for a lean of its left stick, the controller at rest before. */
function padTilt(lean: number): { x: number; y: number } {
  const at = (x: number): PadLike => ({
    connected: true,
    axes: Array.from({ length: Math.max(...Object.values(PAD_AXES)) + 1 }, (_, axis) => (axis === PAD_AXES.leftX ? x : 0)),
    buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, () => ({ pressed: false })),
  });
  const reader = new PadReader();
  reader.read(at(0), true, false);
  return reader.read(at(lean), true, false).steer;
}

/** The tilt the touch stick hands for a finger drawn to a lean, on the data's own settings. */
function touchTilt(lean: number): { x: number; y: number } {
  const reach = settingNumber('touch_stick_zone_pct'); // a reach in px for the test: any positive length
  const stick = new TouchStick(reach);
  stick.begin(0, 0, 0, { x: 0, y: 0 });
  stick.move((reach * lean) / settingNumber('touch_stick_sensitivity'), 0);
  return stick.steer();
}

const STICKS = [
  { name: 'the controller\'s left stick', zone: PAD_ZONE, tilt: padTilt },
  { name: 'the touch stick', zone: TOUCH_ZONE, tilt: touchTilt },
] as const;

describe('the rider\'s side of the least speed (BALANCE-feel.md l.261, l.513)', () => {
  it('the least tilt of the grid rides at the plan\'s least speed, and a tilt as large as a dead zone rides faster', () => {
    expect(share(GRID_STEP)).toBeGreaterThanOrEqual(LEAST);
    expect(share(GRID_STEP) - LEAST).toBeLessThan(GRID_STEP);
    for (const { zone } of STICKS) expect(share(settingNumber(zone)), zone).toBeGreaterThan(share(GRID_STEP));
  }, LEAN_MS);
});

describe('just past its dead zone a stick rides at the plan\'s least speed (BALANCE-feel.md l.261, l.281)', () => {
  for (const { name, zone, tilt } of STICKS) {
    const dead = settingNumber(zone);
    it(`${name}, THE BOUNDS: a lean inside ${zone} steers nothing; a full lean hands the full tilt and the full speed`, () => {
      expect(tilt(dead / HALF), `a lean of ${dead / HALF}`).toEqual(REST);
      const full = tilt(1);
      expect(full, 'a full lean').toEqual({ x: STEER_GRID, y: 0 });
      expect(share(full.x / STEER_GRID)).toBe(1);
    }, LEAN_MS);

    // THE TOUCH STICK'S CLAUSE WAITS, expected to fail (the lead's sh3aw of Dec 11, 2026, 10:31 AM MT: "DO NOT
    // touch the touch stick, its files or tests/app/touch-rows.test.ts until I rule, plan against test ... the
    // one test of the touch stick ... waits ... and floor reader 7 turns it after my ruling"; tests/app/touch-rows.test.ts
    // holds the opposite). The controller's is ridden. To undo: `clause` is `it` for both.
    const clause = zone === TOUCH_ZONE ? it.fails : it;
    clause(`${name}: a lean one step of its row past ${zone} hands a tilt under the dead zone, so the ride is slower than a tilt of the whole dead zone`, () => {
      const lean = dead + rowStep(zone);
      const handed = tilt(lean);
      expect(handed, `a lean of ${lean}, past the dead zone of ${dead}, steers`).not.toEqual(REST);
      const told = handed.x / STEER_GRID;
      expect.soft(told, `a lean of ${lean}, one step past the dead zone of ${dead}: the tilt handed is ${told}`).toBeLessThan(dead);
      expect.soft(share(told), `the knight rides at ${share(told)} of his speed there; the plan's least is ${LEAST}, and a tilt of the whole dead zone rides at ${share(dead)}`).toBeLessThan(share(dead));
    }, LEAN_MS);
  }
});
