// ONE RULE OF THE TILT FOR THE TOUCH STICK AND THE TWO STICKS OF A CONTROLLER
// (the lead's ruling of Dec 11, 2026, 11:57 AM MT, row O3153; floor reader 7's fault 49).
//
// THE PLAN. game-plan/BALANCE-feel.md l.261 and l.513: on the touch stick and the controller the least speed
// (`steer_min_speed_ratio`) is ridden just past the dead zone, the whole speed at `steer_full_tilt` of the
// stick's radius. l.272 and GAME-PLAN-settings.md l.47: the touch dead zone is a share of the stick's radius.
// l.273 and settings l.48: the sensitivity divides the drag to `steer_full_tilt`. l.281: the controller has a
// radial scaled dead zone and an outer saturation, on both sticks.
//
// THE RULE, a clause a test, on each stick by its own reader (src/app/inputs/touch.ts, gamepad.ts):
//   (a) inside the dead zone and at its edge nothing;
//   (b) from nothing at the dead zone's edge in a straight line to `steer_full_tilt` at the plan's full place:
//       the touch stick, a drag of `steer_full_tilt` of the radius over the sensitivity; the controller, a lean
//       of `steer_full_tilt`;
//   (c) from there in a straight line to the whole tilt: the touch stick, at the radius over the sensitivity;
//       the controller, at the outer saturation (the data's value of the prose `gamepad_outer_saturation`);
//   (d) the tilt handed is rounded UP to the grid, so a hair past the dead zone steers one place of the grid;
//   (e) the touch dead zone is the finger's share of the radius BEFORE the sensitivity, one reading for the
//       stick and the tap;
//   (f) both sticks of the controller by the one function.
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS: no lean of his stick rides as slowly as the plan's least speed,
// and the greater his dead zone, the faster the slowest ride; a player who raises the sensitivity of the touch
// stick shrinks its neutral place with it.
// NOT HELD HERE: the speed of a tilt (the rider's curve, src/sim/rider/index.ts `speedShareOfTilt`, and floor
// reader 7's tests/app/stick-least-speed-past-the-dead-zone.test.ts); how the knight faces by the tilt handed
// (a look at play); the page; a real stick.
// No number of the game is typed: the dead zones, the sensitivity, the full tilt and the outer saturation are
// the data's, the ends of a row are the plan's row's (src/ui/settings-rows.ts), the grid is the contract's.
import { describe, expect, it } from 'vitest';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { playerStick } from '../../src/app/inputs/touch';
import { proseNumber, settingNumber, settingWord } from '../../src/data/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow, RangeRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The limit of a test of this file: it leans a stick and reads the data; no window, no ride. */
const RULE_MS = READS_FILES_MS;
type Point = { x: number; y: number };
type Read = (name: string) => string | number;
const PAD_ZONE = 'gamepad_deadzone', TOUCH_ZONE = 'touch_stick_deadzone', SENS = 'touch_stick_sensitivity', MODE = 'touch_stick_mode';
const FULL_TILT = settingNumber('steer_full_tilt');
const SATURATION = proseNumber('gamepad_outer_saturation');
const HALF = 2;
const REST: Point = { x: 0, y: 0 };
/** The float's own slack under a whole place of the grid (a rounding of arithmetic, not a number of the game). */
const SLACK = 1e-9;
/** A tilt on the grid, up and never down: clause (d). */
const up = (tilt: number): number => Math.ceil(tilt * STEER_GRID - SLACK);
/** The tilt half-way between two tilts. */
const between = (a: number, b: number): number => (a + b) / HALF;
const ends = (name: string): number[] => { const row = settingRow(name) as RangeRow; return [row.least, row.most]; };
/** The data's start of a row, as a fresh profile's store hands it. */
const start: Read = (name) => {
  const row = settingRow(name);
  return row !== null && row.kind === 'choice' ? settingWord(name as never) : settingNumber(name as never);
};
/** A player's store: the rows named are the player's, every other at its start. */
const player = (rows: Record<string, string | number>): Read => (name) => rows[name] ?? start(name);

/** A controller with one stick leaned to the right by `lean`, the other at rest, no button down. */
function pad(axis: number, lean: number): PadLike {
  return {
    connected: true,
    axes: Array.from({ length: Math.max(...Object.values(PAD_AXES)) + 1 }, (_, i) => (i === axis ? lean : 0)),
    buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, () => ({ pressed: false })),
  };
}
/** What the controller's reader hands for a lean of one of its sticks, the controller at rest before. */
function padRead(read: Read, axis: number, lean: number): { steer: Point; aim: Point } {
  const reader = new PadReader(read);
  reader.read(pad(axis, 0), true, false);
  const { steer, aim } = reader.read(pad(axis, lean), true, false);
  return { steer, aim };
}
/** The left stick's steer, on the grid. */
const leftTilt = (read: Read, lean: number): Point => padRead(read, PAD_AXES.leftX, lean).steer;
/** The right stick's aim, brought onto the grid (the reader hands it in shares of the whole tilt). */
const rightTilt = (read: Read, lean: number): Point => {
  const { aim } = padRead(read, PAD_AXES.rightX, lean);
  return { x: Math.round(aim.x * STEER_GRID), y: Math.round(aim.y * STEER_GRID) };
};

/** A radius in px for the touch stick: any positive length (the zone's number is at hand). */
const R = settingNumber('touch_stick_zone_pct');
/** A hair of a stick's throw: less than a step of the steer's grid. */
const HAIR = 1 / STEER_GRID / STEER_GRID;
/**
 * The stick's placement that stands where it is (the second choice of the row, as tests/app/touch-rows.test.ts
 * reads it): the floating stick's middle comes after a finger dragged far (the chase, src/app/inputs/touch.ts
 * `chaseRadii`), which at the least sensitivity holds the lean at the full place; the rule of the tilt is the
 * same for both, and the fixed one lets every place of it be reached.
 */
const FIXED = ((settingRow(MODE) as ChoiceRow).choices as [string, string])[1];
/** The app's own touch stick (`playerStick`), fixed at its place, a finger this share of the radius to the right of its middle. */
function touchStick(rows: Record<string, number>, share: number): { steer: Point; rests: boolean } {
  const stick = playerStick(player({ ...rows, [MODE]: FIXED }));
  stick.setReach(R);
  stick.begin(0, REST.x, REST.y, REST);
  stick.move(REST.x + share * R, REST.y);
  return { steer: stick.steer(), rests: stick.rests(share * R, 0) };
}
const touchTilt = (rows: Record<string, number>, share: number): Point => touchStick(rows, share).steer;

/** A stick under the rule: its reader's tilt of a lean, and its three places as shares of its whole throw. */
interface Stick { name: string; tilt: (lean: number) => Point; dead: number; full: number; whole: number }
const STICKS: Stick[] = [
  ...ends(PAD_ZONE).flatMap((dead) => [
    { name: `the controller's left stick, ${PAD_ZONE} ${dead}`, tilt: (lean: number) => leftTilt(player({ [PAD_ZONE]: dead }), lean), dead, full: FULL_TILT, whole: SATURATION },
    { name: `the controller's right stick, ${PAD_ZONE} ${dead}`, tilt: (lean: number) => rightTilt(player({ [PAD_ZONE]: dead }), lean), dead, full: FULL_TILT, whole: SATURATION },
  ]),
  ...ends(TOUCH_ZONE).flatMap((dead) => ends(SENS).map((sens) => (
    { name: `the touch stick, ${TOUCH_ZONE} ${dead}, ${SENS} ${sens}`, tilt: (lean: number) => touchTilt({ [TOUCH_ZONE]: dead, [SENS]: sens }, lean), dead, full: FULL_TILT / sens, whole: 1 / sens }
  ))),
];

describe('the one rule of a stick\'s tilt (BALANCE-feel.md l.261, l.272, l.273, l.281, l.513; row O3153)', () => {
  for (const { name, tilt, dead, full, whole } of STICKS) {
    it(`(a) ${name}: inside the dead zone and at its edge it steers nothing`, () => {
      expect(tilt(dead / HALF)).toEqual(REST);
      expect(tilt(dead - HAIR)).toEqual(REST);
      expect(tilt(dead)).toEqual(REST);
    }, RULE_MS);
    it(`(d) ${name}: a hair past the dead zone it steers one place of the grid`, () => {
      expect(tilt(dead + HAIR)).toEqual({ x: 1, y: 0 });
    }, RULE_MS);
    it(`(b) ${name}: the full tilt at the plan's full place, and half of it half-way from the dead zone's edge`, () => {
      expect(tilt(full)).toEqual({ x: up(FULL_TILT), y: 0 });
      expect(tilt(between(dead, full))).toEqual({ x: up(FULL_TILT / HALF), y: 0 });
    }, RULE_MS);
    it(`(c) ${name}: the whole tilt at the whole place and past it, and half-way to it from the full place half-way between the two tilts`, () => {
      expect(tilt(whole)).toEqual({ x: STEER_GRID, y: 0 });
      expect(tilt(whole + whole)).toEqual({ x: STEER_GRID, y: 0 });
      expect(tilt(between(full, whole))).toEqual({ x: up(between(FULL_TILT, 1)), y: 0 });
    }, RULE_MS);
  }
});

describe('(e) the touch dead zone is the finger\'s share of the radius before the sensitivity (GAME-PLAN-settings.md l.47; BALANCE-feel.md l.272)', () => {
  for (const dead of ends(TOUCH_ZONE)) for (const sens of ends(SENS)) {
    const read = { [TOUCH_ZONE]: dead, [SENS]: sens };
    it(`${TOUCH_ZONE} ${dead}, ${SENS} ${sens}: the stick steers nothing a hair inside ${dead} of the radius and steers a hair past it`, () => {
      expect(touchStick(read, dead - HAIR).steer).toEqual(REST);
      expect(touchStick(read, dead + HAIR).steer).not.toEqual(REST);
    }, RULE_MS);
    it(`${TOUCH_ZONE} ${dead}, ${SENS} ${sens}: the tap reads the same place, at rest a hair inside ${dead} of the radius and not a hair past it`, () => {
      expect(touchStick(read, dead - HAIR).rests).toBe(true);
      expect(touchStick(read, dead + HAIR).rests).toBe(false);
    }, RULE_MS);
  }
});

describe('(f) both sticks of the controller by the one function (BALANCE-feel.md l.281: "on both sticks")', () => {
  for (const dead of ends(PAD_ZONE)) {
    const read = player({ [PAD_ZONE]: dead });
    const leans = [dead / HALF, dead + HAIR, between(dead, FULL_TILT), FULL_TILT, between(FULL_TILT, SATURATION), SATURATION, 1];
    it(`${PAD_ZONE} ${dead}: the right stick's tilt is the left stick's at every lean, and both rise with the lean`, () => {
      const left = leans.map((lean) => leftTilt(read, lean));
      expect(leans.map((lean) => rightTilt(read, lean))).toEqual(left);
      expect(left.map((t) => t.x)).toEqual([...left.map((t) => t.x)].sort((a, b) => a - b));
      expect(new Set(left.map((t) => t.x)).size).toBe(leans.length - 1); // the two whole places hand the one whole tilt
    }, RULE_MS);
  }
});
