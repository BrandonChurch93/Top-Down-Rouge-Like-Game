// THE SPEED A TILTED STICK ASKS, MEASURED IN PLAY against the data's three settings `steer_min_speed_ratio`,
// `steer_full_tilt` and `steer_analog_curve`.
//
// THE PLAN: game-plan/BALANCE-feel.md l.261, "Analog tilt vs all-or-nothing: on touch stick and gamepad, stick
// tilt scales speed smoothly from `steer_min_speed_ratio = 0.25` (`1.0 L/s`) just outside the dead zone up to
// `1.00` (`4.0 L/s`) at `steer_full_tilt = 0.85` of stick radius, using a mild precision curve
// `steer_analog_curve = 1.2`."; its row of the file's settings, l.515, "`steer_analog_curve` | 1.2 | exponent
// | Response curve exponent for analog precision near centre | Touch and gamepad only".
//
// WHY THIS TEST: `steer_analog_curve` was named in no test. The rider's own test
// (tests/sim/rider/motion.test.ts, "a stick") asks the two ends of the rider's function and sets one ridden
// speed beside that same function: it holds whatever the exponent is.
//
// THE BED: the whole game (the real modules, the game's own first start). For each tilt a new run: the
// knight is steered at that tilt along one direction from the first tick, for twice the time the plan gives
// him to reach his speed (`rider_accel_s`), and his speed is read from the state (the length of rider.vel),
// as a share of his build's mount speed. The step he took on the last tick is asked to be that speed's, so
// the speed read is one he rode and nothing held him. A `steer` is the tilt "after the device's own
// settings" (src/sim/contract/inputs.ts): the dead zone and the sensitivity are the device's and the app's.
//
// WHAT IS ASKED, on a ladder of tilts over the grid of `steer` and at the grid's steps beside the full tilt:
//   BY THE PLAN'S OWN WORDS
//   1. "up to `1.00` ... at `steer_full_tilt`": at the full tilt and at every tilt past it he rides his
//      mount's speed whole; one step of the grid under it, less;
//   2. "from `steer_min_speed_ratio` ... just outside the dead zone": at the least tilt of the grid he rides
//      at the ratio or over it, and nearer to it than to the next rung of the ladder;
//   3. "scales speed smoothly": from rung to rung of the ladder his speed rises, every time;
//   4. "a mild precision curve", "exponent for analog precision near centre": the setting is over 1, and at
//      every tilt strictly between the ends his speed lies UNDER the straight line between them: the stick
//      gives finer steps near the centre than a straight scale would;
//   5. the direction is no part of it: the same tilt along another axis and along a diagonal rides the same
//      speed.
//   BY THE RIDER'S PICK OF THE FORMULA (src/sim/rider/index.ts, speedShareOfTilt: "the plan gives the two
//   ends ... and the curve's exponent, not the formula between them. Read as min + (1 - min) x (tilt / full)
//   ^ curve"), named as a PICK here too:
//   6. at every tilt between the ends the share he rides is that formula's on the three settings, and the
//      exponent measured back from each tilt is `steer_analog_curve`.
// If the PICK is turned, ask 6 turns with it; asks 1 to 5 stand on the plan alone. SAID PLAINLY: asks 1 to 5
// hold any exponent over 1; the number of `steer_analog_curve` itself is held by ask 6 alone, so by the PICK.
//
// NOT asked: the dead zone and the stick's sensitivity (the app's: tests/app/stick-look.test.ts,
// tests/data/touch-stick-look.test.ts); the keys (`1.00` in 8 directions: the rider's own test); how long he
// takes to reach the speed (`rider_accel_s`, the rider's own test); a slow patch under him.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { buildData, firstRideStart } from '../../src/sim/contract/index';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;

const MIN = 'steer_min_speed_ratio';
const FULL = 'steer_full_tilt';
const CURVE = 'steer_analog_curve';
/** The rungs of the ladder over the grid: the test's own count, no number of the game. */
const RUNGS = 50;
/** The test's own seed: the knight's speed in the first ticks of a run turns on none. */
const SEED = 1;
/** How near two speeds or two exponents stand to be held equal: sums and powers of settings. */
const NEAR = 1e-9;

const data = buildData();
const start = firstRideStart(data);

/** What a run measured at one tilt along (x, y) on the grid. */
interface Ridden { x: number; y: number; tilt: number; share: number; stepShare: number; mount: number }

/** A new run steered at (x, y) on the grid from the first tick, for twice `rider_accel_s`. */
function ridden(x: number, y: number): Ridden {
  const sim = createSim(start, SEED, 'computer', buildModules());
  const state = sim.state;
  const ticks = ticksOf(settingNumber('rider_accel_s')) * 2;
  let step = 0;
  for (let i = 0; i < ticks; i++) {
    const from = { x: state.rider.pos.x, y: state.rider.pos.y };
    sim.step([{ type: 'steer', x, y }]);
    if (state.run.overlay !== null || state.run.end !== null) throw new Error(`steered at (${x}, ${y}): the run stood or ended in its first ${ticks} ticks`);
    step = Math.hypot(state.rider.pos.x - from.x, state.rider.pos.y - from.y);
  }
  const mount = state.build.derived.mountSpeed;
  return { x, y, tilt: Math.hypot(x, y) / STEER_GRID, share: Math.hypot(state.rider.vel.x, state.rider.vel.y) / mount, stepShare: (step * ticksOf(1)) / mount, mount };
}

describe('the speed a tilted stick asks is the plan\'s, in play', () => {
  const min = settingNumber(MIN);
  const full = settingNumber(FULL);
  const curve = settingNumber(CURVE);
  /** The full tilt on the grid. */
  const fullAt = Math.round(full * STEER_GRID);
  /** The straight line between the two ends, at a tilt. */
  const line = (tilt: number): number => min + (1 - min) * (tilt / full);

  let kept: Ridden[] | null = null;
  /** The ladder: the least tilt of the grid, every rung, and the grid's steps beside the full tilt. */
  function ladder(): Ridden[] {
    if (kept) return kept;
    const rung = STEER_GRID / RUNGS;
    const at = new Set<number>([1, fullAt - 1, fullAt, fullAt + 1, STEER_GRID]);
    for (let i = 1; i <= RUNGS; i++) at.add(Math.round(i * rung));
    kept = [...at].sort((a, b) => a - b).map((x) => ridden(x, 0));
    return kept;
  }

  it('the plan sets a least share under the whole, a full tilt inside the stick on the grid, and an exponent', () => {
    expect(min).toBeGreaterThan(0);
    expect(min).toBeLessThan(1);
    expect(full).toBeGreaterThan(0);
    expect(full).toBeLessThan(1);
    // The full tilt stands on the grid: else "at the full tilt" could not be steered.
    expect(Math.abs(fullAt / STEER_GRID - full)).toBeLessThan(NEAR);
    expect(curve).toBeGreaterThan(0);
    // The ladder has rungs under the full tilt and over it.
    expect(ladder().filter((r) => r.tilt < full).length).toBeGreaterThan(2);
    expect(ladder().filter((r) => r.tilt > full).length).toBeGreaterThan(2);
  }, RUNS_THE_LOOP_MS);

  it('the speed read is the speed ridden: his step on the last tick is that speed\'s, at every tilt', () => {
    for (const r of ladder()) expect(Math.abs(r.stepShare - r.share), `tilt ${r.tilt}: he asks ${r.share} of his mount's speed and rode ${r.stepShare} of it on the last tick`).toBeLessThan(NEAR);
  }, RUNS_THE_LOOP_MS);

  it('at steer_full_tilt and at every tilt past it he rides his mount\'s speed whole; one step of the grid under it, less', () => {
    const top = ladder().filter((r) => r.tilt >= full - NEAR);
    expect(top.length).toBeGreaterThan(1);
    for (const r of top) expect(Math.abs(r.share - 1), `tilt ${r.tilt}: ${r.share} of his mount's speed`).toBeLessThan(NEAR);
    const under = ladder().find((r) => r.x === fullAt - 1)!;
    expect(under.share, `tilt ${under.tilt}, one step of the grid under the full tilt`).toBeLessThan(1);
    // The mount's speed of the first start is the knight's riding speed.
    expect(top[0]!.mount).toBe(settingNumber('knight_ride_speed_L_s'));
  }, RUNS_THE_LOOP_MS);

  it('at the least tilt he rides at steer_min_speed_ratio or over it, and nearer to it than to the next rung', () => {
    const least = ladder()[0]!;
    const next = ladder()[1]!;
    expect(least.x).toBe(1);
    expect(least.share, `tilt ${least.tilt}`).toBeGreaterThanOrEqual(min);
    expect(least.share - min, `tilt ${least.tilt}: ${least.share}; the ratio is ${min}; the next rung, tilt ${next.tilt}, rides ${next.share}`).toBeLessThan(next.share - least.share);
  }, RUNS_THE_LOOP_MS);

  it('from rung to rung his speed rises, every time, up to the full tilt', () => {
    const rising = ladder().filter((r) => r.tilt <= full + NEAR);
    for (let i = 1; i < rising.length; i++) {
      const a = rising[i - 1]!, b = rising[i]!;
      expect(b.share, `tilt ${a.tilt} rides ${a.share}; tilt ${b.tilt} rides ${b.share}`).toBeGreaterThan(a.share);
    }
    expect(rising.length).toBeGreaterThan(2);
  }, RUNS_THE_LOOP_MS);

  it('the exponent is over 1, and between the ends his speed lies under the straight line between them', () => {
    expect(curve, `${CURVE}: "precision near centre" is an exponent over 1`).toBeGreaterThan(1);
    const between = ladder().filter((r) => r.tilt < full - NEAR);
    expect(between.length).toBeGreaterThan(2);
    let widest = { tilt: 0, by: 0 };
    for (const r of between) {
      expect(r.share, `tilt ${r.tilt}: ${r.share}; the straight line between the ends gives ${line(r.tilt)}`).toBeLessThan(line(r.tilt));
      if (line(r.tilt) - r.share > widest.by) widest = { tilt: r.tilt, by: line(r.tilt) - r.share };
    }
    console.log(`the stick, ${between.length} tilts between the ends: ${min} of the mount's speed (${(min * between[0]!.mount).toFixed(2)} L/s) at the least, the whole (${between[0]!.mount} L/s) from tilt ${full}; under the straight line by ${widest.by.toFixed(4)} at the most, at tilt ${widest.tilt}`);
  }, RUNS_THE_LOOP_MS);

  it('the direction is no part of it: the same tilt along the other axis and along a diagonal rides the same speed', () => {
    const between = ladder().filter((r) => r.tilt < full - NEAR);
    const picked = [between[1]!, between[Math.floor(between.length / 2)]!, between[between.length - 2]!];
    for (const r of picked) {
      for (const [x, y] of [[-r.x, 0], [0, r.x], [0, -r.x]] as const) {
        const other = ridden(x, y);
        expect(Math.abs(other.share - r.share), `tilt ${r.tilt} along (${x}, ${y}): ${other.share}; along (${r.x}, 0): ${r.share}`).toBeLessThan(NEAR);
      }
      // A diagonal of whole steps of the grid: its own tilt, and the ladder's speeds on either side of it.
      const part = Math.round(r.x * Math.SQRT1_2);
      const diagonal = ridden(part, -part);
      const below = ridden(Math.floor(diagonal.tilt * STEER_GRID), 0);
      const above = ridden(Math.ceil(diagonal.tilt * STEER_GRID), 0);
      expect(diagonal.share, `a diagonal of tilt ${diagonal.tilt}: ${diagonal.share}; along one axis at tilt ${below.tilt}: ${below.share}`).toBeGreaterThanOrEqual(below.share - NEAR);
      expect(diagonal.share, `a diagonal of tilt ${diagonal.tilt}: ${diagonal.share}; along one axis at tilt ${above.tilt}: ${above.share}`).toBeLessThanOrEqual(above.share + NEAR);
    }
  }, RUNS_THE_LOOP_MS);

  it('PICK of the rider, the formula between the ends: min + (1 - min) x (tilt / full) ^ curve, the exponent measured back at every tilt', () => {
    const between = ladder().filter((r) => r.tilt < full - NEAR);
    let asked = 0;
    for (const r of between) {
      const formula = min + (1 - min) * (r.tilt / full) ** curve;
      expect(Math.abs(r.share - formula), `tilt ${r.tilt}: ${r.share}; the formula gives ${formula}`).toBeLessThan(NEAR);
      // The exponent that carries this tilt to this speed between the two ends.
      const measured = Math.log((r.share - min) / (1 - min)) / Math.log(r.tilt / full);
      // The nearer the full tilt, the less a share tells of the exponent: held to the places the speed is held to there.
      expect(Math.abs(measured - curve), `tilt ${r.tilt}: the exponent measured back is ${measured}; ${CURVE} is ${curve}`).toBeLessThan(NEAR / Math.abs(Math.log(r.tilt / full)) + NEAR);
      asked += 1;
    }
    expect(asked).toBeGreaterThan(2);
  }, RUNS_THE_LOOP_MS);
});
