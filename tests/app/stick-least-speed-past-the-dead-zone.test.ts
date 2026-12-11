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
// THE RULE, by the lead's ruling of Dec 11, 2026, 11:57 AM MT (fr7zt), to which this file is turned: "FAULT 49
// (row O3153) IS THEREFORE BOTH STICKS, ONE RULE: inside the dead zone nothing; the tilt handed is 0 at the
// dead zones edge and rises in a straight line to steer_full_tilt at the plans full place (touch: a drag of
// steer_full_tilt of the radius over the sensitivity ...; controller: a lean of steer_full_tilt), then on in a
// straight line to the whole tilt (touch: at the radius over the sensitivity, as today; controller: at the
// outer saturation 0.92, a value the pipeline builder lays by name), rounded UP to the grid as the mouse is.
// ... the touch dead zone is the fingers share of the radius BEFORE the sensitivity (settings l.47). Both
// sticks of the controller; no line of src/sim moves." The two lines of tests/app/touch-rows.test.ts that held
// what was built (l.118, l.132) are turned by the cure's builder in the cure's commit, not here.
//
// WHAT IS HELD, under Node, no window and no ride. A STICK AS HELD is the controller's left stick on the data's
// own dead zone, the touch stick on the data's own settings, and the touch stick on each pair of the ends of
// its two rows (Touch stick dead zone, Touch stick sensitivity) as a player sets them:
//   1. THE RIDER'S SIDE, green before and after: the least tilt of the grid rides at the plan's least speed
//      to within the share of one step of the grid, and a tilt as large as a dead zone rides faster;
//   2. THE BOUNDS, on the data's own settings, green before and after: a lean of half the dead zone steers
//      nothing; a lean at the plan's full place hands `steer_full_tilt` and the full speed; a whole lean hands
//      the whole tilt;
//   3. THE EDGE: a hair inside the dead zone steers nothing; a hair past it hands the least place of the grid,
//      and one step of the dead zone's row past it the rule's tilt, far under the dead zone;
//   4. THE FIRST STRETCH: at each quarter between the dead zone's edge and the plan's full place the tilt
//      handed is the straight line's from nothing to `steer_full_tilt`, rounded up to the grid;
//   5. THE SECOND STRETCH: at each quarter between the plan's full place and the whole place, and at the whole
//      place, the tilt handed is the straight line's from `steer_full_tilt` to the whole tilt, rounded up (on
//      the touch stick: at the leans a finger can hold, the floating stick's middle chasing it beyond
//      `chaseRadii`);
//   6. RADIAL (l.281, "radial scaled dead zone"), on the data's own settings: a lean on the slant hands a
//      tilt of the same size as the same lean along one axis, the same on both axes;
//   7. THE RIGHT STICK, green before and after: inside the dead zone it tells no side, past it the side of its
//      lean. Its aim is a side and no speed (src/app/inputs/face.ts `faceOfStick`), so the rule's scaling
//      changes nothing a player meets there and none is held.
// PICK, marked, to turn when the data bears it: the controller's whole place, the outer saturation, is read
// from the plan's own line (BALANCE-feel.md l.281); the lead's ruling says the pipeline builder lays it by
// name, and no name of it stands in the data on this head. To turn: `OUTER` reads the data's name.
// NOT HELD HERE: a player's own value of the Controller dead zone (fault 48, row O3151:
// tests/app/controller-dead-zone-row-is-read.test.ts; the controller here leans on the data's start); the
// right stick's scaling; the D-pad; the chase of the floating stick's middle; the page; a real stick.
// No number of the game is typed: the dead zones, the sensitivity, the least speed and the full tilt are the
// data's, the ends and the step of a row are the plan's row's (src/ui/settings-rows.ts), the outer saturation
// is the plan's line read, the grid is the contract's. What is typed: the quarters a stretch is judged at.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { faceOfStick } from '../../src/app/inputs/face';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { TouchStick, chaseRadii } from '../../src/app/inputs/touch';
import type { ReadSetting } from '../../src/app/inputs/touch';
import { settingNumber, settingWord } from '../../src/data/index';
import { STEER_GRID, makeFixture } from '../../src/sim/contract/index';
import { rider, speedShareOfTilt } from '../../src/sim/rider/index';
import { settingRow } from '../../src/ui/settings-rows';
import type { RangeRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The limit of a test of this file: it leans a stick and asks the rider's curve; no window, no ride. */
const LEAN_MS = READS_FILES_MS;
const PAD_ZONE = 'gamepad_deadzone', TOUCH_ZONE = 'touch_stick_deadzone', TOUCH_SENS = 'touch_stick_sensitivity';
const HALF = 2;
const REST = { x: 0, y: 0 };
type Point = typeof REST;
const ctx = makeFixture({ modules: { rider } }).ctx;
const share = (tilt: number): number => speedShareOfTilt(ctx, tilt);
const LEAST = settingNumber('steer_min_speed_ratio');
const FULL = settingNumber('steer_full_tilt');
const GRID_STEP = 1 / STEER_GRID;
/** A hair of a lean: less than a step of the steer's grid (as tests/app/touch-rows.test.ts `HAIR`). */
const HAIR = GRID_STEP / STEER_GRID;
/** The parts of a place of the grid a product of floats may lose: a tool's tolerance, no number of the game. */
const SLACK = 1e-6;
/** Where a stretch is judged between its two ends: its quarters. */
const QUARTERS = [1 / 4, 1 / 2, 3 / 4];

/** The plan's row of a slider. */
function rangeRow(setting: string): RangeRow {
  const row = settingRow(setting);
  if (row === null || row.kind !== 'range') throw new Error(`the plan's row ${setting} is no slider`);
  return row;
}

/**
 * PICK, marked (see the head): the controller's whole place, read from the plan's own line until the data
 * bears it by name (game-plan/BALANCE-feel.md l.281: "radial scaled dead zone `gamepad_deadzone = 0.15` (outer
 * saturation `0.92`) on both sticks").
 */
const OUTER = (() => {
  const line = readFileSync(new URL('../../game-plan/BALANCE-feel.md', import.meta.url), 'utf8').split('\n').find((l) => l.startsWith('- **Controller**') && l.includes(PAD_ZONE));
  const found = /outer saturation `([\d.]+)`/.exec(line ?? '')?.[1];
  if (found === undefined) throw new Error('the plan\'s line of the controller names no outer saturation');
  return Number(found);
})();

/** The three places of a stick, in shares of its whole lean: the dead zone's edge, the plan's full place, the whole place. */
interface Places { dead: number; full: number; whole: number }
/** The tilt the lead's rule gives a lean, as a share of the whole tilt, before the grid. */
function ruled(lean: number, at: Places): number {
  if (lean <= at.dead) return 0;
  if (lean <= at.full) return (FULL * (lean - at.dead)) / (at.full - at.dead);
  if (lean < at.whole) return FULL + ((1 - FULL) * (lean - at.full)) / (at.whole - at.full);
  return 1;
}
/** `places` of the grid are `tilt` rounded UP to the grid, as the mouse is (src/app/inputs/mouse.ts `mouseSteer`). */
function expectUp(places: number, tilt: number, what: string): void {
  expect.soft(Number.isInteger(places), `${what}: ${places} is a place of the grid`).toBe(true);
  expect.soft(places, `${what}: the rule's tilt is ${tilt}, never rounded under`).toBeGreaterThanOrEqual(tilt * STEER_GRID - SLACK);
  expect.soft(places - tilt * STEER_GRID, `${what}: the rule's tilt is ${tilt}, ${places} places are handed, less than one place over`).toBeLessThan(1 + SLACK);
}

/** A controller as the browser gives it, its two sticks leaned. */
const pad = (left: Point, right: Point = REST): PadLike => ({
  connected: true,
  axes: Array.from({ length: Math.max(...Object.values(PAD_AXES)) + 1 }, (_, axis) => (axis === PAD_AXES.leftX ? left.x : axis === PAD_AXES.leftY ? left.y : axis === PAD_AXES.rightX ? right.x : axis === PAD_AXES.rightY ? right.y : 0)),
  buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, () => ({ pressed: false })),
});
/** What the controller hands on a ride for its sticks leaned so, the controller at rest before. */
function padRead(left: Point, right: Point = REST): ReturnType<PadReader['read']> {
  const reader = new PadReader();
  reader.read(pad(REST), true, false);
  return reader.read(pad(left, right), true, false);
}
/** A lean of this size: along one axis, or on the slant, the same on both. */
const leaned = (lean: number, slant: boolean): Point => (slant ? { x: lean / Math.SQRT2, y: lean / Math.SQRT2 } : { x: lean, y: 0 });

/** The data's start of a row of the touch stick, as a fresh profile's store hands it. */
const start: ReadSetting = (name) => (settingRow(name)?.kind === 'choice' ? settingWord(name as never) : settingNumber(name as never));
/** A player's store: the rows named are the player's, every other at its start. */
const player = (rows: Record<string, number>): ReadSetting => (name) => rows[name] ?? start(name);
/** The tilt the touch stick hands for a finger drawn this share of its radius from where it landed. */
function touchTilt(read: ReadSetting, lean: number, slant: boolean): Point {
  const reach = settingNumber('touch_stick_zone_pct'); // a radius in px for the test: any positive length
  const stick = new TouchStick(reach, read);
  stick.begin(0, 0, 0, REST);
  const to = leaned(lean, slant);
  stick.move(reach * to.x, reach * to.y);
  return stick.steer();
}

/** A stick as held: its three places, the tilt it hands for a lean, and the farthest lean it can hold. */
interface Held { name: string; zone: string; at: Places; farthest: number; tilt(lean: number, slant?: boolean): Point }
function touchHeld(name: string, read: ReadSetting): Held {
  const sens = Number(read(TOUCH_SENS));
  return { name, zone: TOUCH_ZONE, at: { dead: Number(read(TOUCH_ZONE)), full: FULL / sens, whole: 1 / sens }, farthest: chaseRadii(read), tilt: (lean, slant = false) => touchTilt(read, lean, slant) };
}
const AT_START: Held[] = [
  { name: 'the controller\'s left stick', zone: PAD_ZONE, at: { dead: settingNumber(PAD_ZONE), full: FULL, whole: OUTER }, farthest: 1, tilt: (lean, slant = false) => padRead(leaned(lean, slant)).steer },
  touchHeld('the touch stick', start),
];
const [ZONES, SENSES] = [rangeRow(TOUCH_ZONE), rangeRow(TOUCH_SENS)];
const BY_A_PLAYER: Held[] = [SENSES.least, SENSES.most].flatMap((sens) => [ZONES.least, ZONES.most].map((dead) => touchHeld(`the touch stick, a player's dead zone ${dead} and sensitivity ${sens}`, player({ [TOUCH_ZONE]: dead, [TOUCH_SENS]: sens }))));
const STICKS = [...AT_START, ...BY_A_PLAYER];

describe('the rider\'s side of the least speed (BALANCE-feel.md l.261, l.513)', () => {
  it('the least tilt of the grid rides at the plan\'s least speed, and a tilt as large as a dead zone rides faster', () => {
    expect(share(GRID_STEP)).toBeGreaterThanOrEqual(LEAST);
    expect(share(GRID_STEP) - LEAST).toBeLessThan(GRID_STEP);
    for (const { zone } of AT_START) expect(share(settingNumber(zone as never)), zone).toBeGreaterThan(share(GRID_STEP));
  }, LEAN_MS);

  it('the places of every stick stand in their order: the dead zone\'s edge, the plan\'s full place, the whole place', () => {
    for (const { name, at } of STICKS) {
      expect(at.dead, name).toBeGreaterThan(0);
      expect(at.full, name).toBeGreaterThan(at.dead);
      expect(at.whole, name).toBeGreaterThan(at.full);
    }
  }, LEAN_MS);
});

describe('THE BOUNDS, on the data\'s own settings (hold today)', () => {
  for (const { name, zone, at, tilt } of AT_START) {
    it(`${name}: a lean of half ${zone} steers nothing; a lean at the plan's full place hands steer_full_tilt and the full speed; a whole lean hands the whole tilt`, () => {
      expect(tilt(at.dead / HALF), `a lean of ${at.dead / HALF}`).toEqual(REST);
      const full = tilt(at.full);
      expectUp(full.x, FULL, `a lean of ${at.full}`);
      expect(full.y).toBe(0);
      expect(share(full.x / STEER_GRID), 'the share of the full speed there').toBe(1);
      expect(tilt(1), 'a whole lean').toEqual({ x: STEER_GRID, y: 0 });
    }, LEAN_MS);
  }

  it('the controller\'s right stick: inside the dead zone it tells no side, past it the side of its lean', () => {
    const dead = settingNumber(PAD_ZONE);
    expect(faceOfStick(padRead(REST, { x: dead / HALF, y: 0 }).aim), `a lean of ${dead / HALF}`).toBeUndefined();
    for (const side of [1, -1] as const) expect(faceOfStick(padRead(REST, { x: side * (dead + rangeRow(PAD_ZONE).step), y: 0 }).aim), `a lean one step past ${dead} to the side ${side}`).toBe(side);
  }, LEAN_MS);
});

describe('one rule for both sticks (the lead\'s ruling of Dec 11, 2026, 11:57 AM MT; BALANCE-feel.md l.261, l.281, l.513; GAME-PLAN-settings.md l.47)', () => {
  for (const { name, zone, at, farthest, tilt } of STICKS) {
    it(`${name}, THE EDGE: a hair inside the dead zone of ${at.dead} steers nothing, a hair past it hands the least place of the grid, and one step of the row past it the rule's tilt`, () => {
      expect.soft(tilt(at.dead - HAIR), `a lean a hair inside the dead zone of ${at.dead}`).toEqual(REST);
      expect.soft(tilt(at.dead + HAIR), `a lean a hair past the dead zone of ${at.dead}: the knight rides at the plan's least speed`).toEqual({ x: 1, y: 0 });
      const lean = at.dead + rangeRow(zone).step;
      const handed = tilt(lean);
      expectUp(handed.x, ruled(lean, at), `a lean of ${lean}, one step of the row past the dead zone`);
      expect.soft(share(handed.x / STEER_GRID), `the knight rides at ${share(handed.x / STEER_GRID)} of his speed there; the plan's least is ${LEAST}, and a tilt of the whole dead zone rides at ${share(at.dead)}`).toBeLessThan(share(at.dead));
    }, LEAN_MS);

    it(`${name}, THE FIRST STRETCH: from the dead zone's edge (${at.dead}) to the plan's full place (${at.full}) the tilt rises in a straight line from nothing to steer_full_tilt`, () => {
      for (const quarter of QUARTERS) {
        const lean = at.dead + (at.full - at.dead) * quarter;
        const handed = tilt(lean);
        expectUp(handed.x, ruled(lean, at), `a lean of ${lean}`);
        expect.soft(handed.y, `a lean of ${lean} along one axis`).toBe(0);
      }
    }, LEAN_MS);

    it(`${name}, THE SECOND STRETCH: from the plan's full place (${at.full}) to the whole place (${at.whole}) the tilt rises in a straight line from steer_full_tilt to the whole tilt`, () => {
      const far = Math.min(at.whole, farthest);
      const leans = [...QUARTERS.map((quarter) => at.full + (at.whole - at.full) * quarter).filter((lean) => lean < far), far];
      for (const lean of leans) expectUp(tilt(lean).x, ruled(lean, at), `a lean of ${lean}`);
      // Past the plan's full place the knight rides at his full speed, wherever the stretch is judged.
      expect(share(tilt(far).x / STEER_GRID), `the share of the full speed at the farthest lean judged, ${far}`).toBe(1);
    }, LEAN_MS);
  }

  for (const { name, at, tilt } of AT_START) {
    it(`${name}, RADIAL: a lean on the slant hands a tilt of the same size as the same lean along one axis, the same on both axes`, () => {
      for (const quarter of QUARTERS) {
        const lean = at.dead + (at.full - at.dead) * quarter;
        const handed = tilt(lean, true);
        expect.soft(handed.x, `a lean of ${lean} on the slant: both axes`).toBe(handed.y);
        const size = Math.hypot(handed.x, handed.y) / STEER_GRID;
        expect.soft(size, `a lean of ${lean} on the slant: the rule's tilt is ${ruled(lean, at)}`).toBeGreaterThanOrEqual(ruled(lean, at) - SLACK);
        expect.soft(size - ruled(lean, at), `a lean of ${lean} on the slant: the rule's tilt is ${ruled(lean, at)}, no more than a place of each axis over`).toBeLessThan(Math.SQRT2 * GRID_STEP + SLACK);
      }
    }, LEAN_MS);
  }
});
