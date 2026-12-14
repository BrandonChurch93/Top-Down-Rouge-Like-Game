// THE LIFT, MEASURED (the lead's order of Dec 6, 2026, 8:51 PM MT: "the MEASURE on scripted lifts ... for touch
// and for a controllers stick, a thumb that rides one way and lifts while rolling (several roll rates and angles,
// your pick, said), how far the last steer sample stands from the way he rode in the last tenth of a second, and
// how often it is over 30 degrees; then the same rides with your working rule laid in a test alone ... build
// nothing of it in src before my word"). Brandon's word of Dec 5, 2026, 9:31 PM MT: "I have no way to know where
// my attack is coming from".
//
// WHAT STANDS (game-plan/GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he keeps it while
// standing still. Forward weapons use it"; BALANCE-feel.md l.263: the heading turns at once): rider.dir is the
// way of the LAST steer sample that was not at rest (tests/sim/rider/dir.test.ts, clauses (b) and (d)). So what
// a thumb does in its last ticks on the stick is the way his forward weapons strike for as long as he stands.
//
// T IS BUILT (the lead's ruling of Dec 6, 2026, 9:19 PM MT: "T IS THE WORKING RULE ... At a let-go the way kept
// is the one he had rider_stop_s before his last sample; a tap from a standstill is kept as built; no new
// number"; src/sim/rider/index.ts, letGo; tests/sim/rider/let-go.test.ts holds its clauses). What stood before
// it is the line above: the measure of rev 51173862, where this file held the real step to it to the bit, and
// a sum here now (BEFORE T). The real step is held here to T's own sum, to the bit, in every lift (clause 1).
//
// The rides go through the page's own readers (src/app/inputs/touch.ts, TouchStick; src/app/inputs/gamepad.ts,
// PadReader) into the rider's own step; the rules are laid in this file as sums over the same steer samples:
//  - BEFORE T: the way of the last sample not at rest;
//  - W, the working rule of my mail of 8:50 PM: the way is taken only from a tilt past facing_flip_deadzone;
//  - S, laid beside it because W cures no lift but one whose last tilt lies under facing_flip_deadzone (clauses
//    2 and 3 below): where he lets go, the way kept is the
//    way he had rider_stop_s before his last sample;
//  - T, S with a tap kept: where he stood at rest rider_stop_s before his last sample, the way is the last
//    sample's (the rule BUILT);
//  - T+, T with a longer look back, rider_accel_s and rider_stop_s together (facing_flip_s, the plan's tenth
//    of a second, is 0 in the data since BUILD-38 and can lend none).
// No new number in any of them.
//
// THE SCRIPTS ARE MY PICKS, not a thumb's record: no ride of a hand is in the repo. What they lean on (STATED,
// read on the web and not measured by me): a finger's contact point moves as it lifts, "1 millimeter,
// 2 millimeters" (patents.google.com/patent/US8773396B1); the rolls of 3 and 4 mm are my own stretch past
// that, for a thumb's pad, which is broader, and stand on no source. A stick let go swings past its middle,
// "typically" 0.10 to 0.20 of its swing for 30 to 80 ms and up to 0.30 (gpadlab.com/learn/glossary/snapback);
// a tester's own bands are up to 0.05 excellent, 0.05 to 0.15 good, 0.15 to 0.30 worn
// (gpadlab.com/tools/snapback-test). One sample a tick is the script's too: the page reads its stick once a step.
//
// The numbers of the game are read from the data. The numbers of the scripts (millimetres of a roll, ticks of
// a roll, shares of a stick's swing, bearings) and of the measure (the lead's 30 degrees and tenth of a second)
// are named here and are no numbers of the game: no rule reads them.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { PadReader } from '../../../src/app/inputs/gamepad';
import type { PadLike } from '../../../src/app/inputs/gamepad';
import { TouchStick, chaseRadii } from '../../../src/app/inputs/touch';
import { touchStickRadiusPt } from '../../../src/app/open';
import { PI, atan2, cos, hypot, sin } from '../../../src/core/math';
import { settingNumber, settingWord } from '../../../src/data/index';
import { views } from '../../../src/data/views';
import type { TouchStickSizeWord } from '../../../src/data/views';
import { STEER_GRID, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { RIDE_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const fixture = (): Fixture => makeFixture({ modules: { rider } });
const TWO = 1 + 1;
const HALF = 1 / TWO;
const HALF_TURN_DEG = 180;
const PER_CENT = 100;
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** Long enough to be at his whole speed, and to have stopped from it. */
const WHILE = (ACCEL + STOP) * TWO;
const FLIP = settingNumber('facing_flip_deadzone');
const TOUCH_DEAD = settingNumber('touch_stick_deadzone');
const PAD_DEAD = settingNumber('gamepad_deadzone');
const FULL_TILT = settingNumber('steer_full_tilt');
/** The longer look back of T+. */
const LONG = ACCEL + STOP;
const START: Vec = { x: fixture().state.rider.dir.x, y: fixture().state.rider.dir.y };

// THE MEASURE'S OWN (the lead's order): over how many degrees a lift is counted, and the stretch of his ride
// the last sample is held against.
const OVER_DEG = 30;
const TENTH_S = 1 / 10;
const TENTH = ticksOf(TENTH_S);
/** He rides this long before the thumb lifts: at his whole speed, and a tenth of a second and the longest roll besides. */
const RIDE = WHILE + TENTH * TWO;

// THE SCRIPTS' OWN (my picks, said in the report).
/** The ways he rides, in degrees on the screen: on an axis, off every axis, and past a half turn. */
const HEADINGS_DEG = [0, 30, 90, 200];
/** The bearings of a roll from the way he rides, in eighths of a turn: with it, across it, against it. */
const EIGHTHS = 8;
/** A thumb's contact point moved as it lifts, in millimetres. */
const ROLL_MM = [0.5, 1, 2, 3, 4];
/** Over how many ticks it moves before it is gone. */
const ROLL_TICKS = [1, 2, 3, 4, 6];
/**
 * How far the thumb leans from the stick's middle as he rides, in radii: between the stick's dead zone and
 * facing_flip_deadzone, a third past it, twice it, the half, the full gallop, and a far drag (the chase's
 * distance). The stick makes the tilt of the lean (src/app/inputs/stick-tilt.ts, the lead's ruling of Dec 11,
 * 2026, 11:57 AM MT, row O3153: nothing at the dead zone's edge, steer_full_tilt at that share of the radius),
 * so the band W can cut is every lean whose tilt is not past facing_flip_deadzone: clause (3) reads it on the
 * tilt told, not on the lean.
 */
const LEANS = [(TOUCH_DEAD + FLIP) * HALF, FLIP + FLIP / (TWO + 1), FLIP * TWO, HALF, FULL_TILT, chaseRadii()];
/**
 * A controller's stick: how far he leans it as he rides, in shares of its swing. The reader makes the tilt of
 * the lean by the same rule (the print's word "at a tilt of" names the lean of the stick).
 */
const PAD_TILTS = [FLIP * TWO, FLIP * TWO * TWO, 1];
/** The ticks its spring takes to the middle. */
const RETURN_TICKS = [1, 2, 3];
/** How far the thumb sliding off draws the stick aside on its way back, in shares of its swing; to either side. */
const BOWS = [0, 0.05, 0.1, 0.2];
/** How far it swings past the middle (nought: not at all), in shares of its swing, and for how many ticks. */
const OVERSHOOTS = [0, 0.05, 0.1, PAD_DEAD + PAD_DEAD / (EIGHTHS + EIGHTHS - 1), 0.2, 0.3];
const OVER_TICKS = [1, 2, 3];
/**
 * A tap: so many ticks at the full tilt, a quarter and a half turn from the way he stands. A flick: the same
 * out of a ride, with no rest between.
 */
const TAP_TICKS = [1, 2, 3, 4, 5, 6, 8, 9, 10];
const TAP_EIGHTHS = [TWO, TWO * TWO];

// Units: the stick's radius in the points the finger is told in, and in the plan's own millimetres and px of
// the phone it names (BALANCE-feel.md l.271), at the size the data starts with.
const REACH = touchStickRadiusPt();
const SIZE = views.touchStickSize.sizes[settingWord('touch_stick_size') as TouchStickSizeWord];
const REACH_MM = SIZE.radius_mm;
const ptOf = (mm: number): number => (mm * REACH) / REACH_MM;
const mmOf = (pt: number): number => (pt * REACH_MM) / REACH;

const radOf = (deg: number): number => (deg * PI) / HALF_TURN_DEG;
const degOf = (rad: number): number => (rad * HALF_TURN_DEG) / PI;
const unit = (deg: number): Vec => ({ x: cos(radOf(deg)), y: sin(radOf(deg)) });
const tiltOf = (s: Vec): number => hypot(s.x / STEER_GRID, s.y / STEER_GRID);
const atRest = (s: Vec): boolean => s.x === 0 && s.y === 0;
/**
 * A steering's own direction, as the step makes it: the tilt over the grid, over its length.
 * `+ 0` (row O3224, tests/sim/rider/minus-zero.test.ts): the page's readers give a part that rounds to nothing
 * below zero as a minus zero, and the rider stores the stick with a plain zero, so the way he keeps holds a
 * plain zero where the sample held a minus one. The clauses below compare with toEqual, which tells the two
 * apart: this model is the step's, to the sign of a zero.
 */
function wayOf(s: Vec): Vec {
  const tx = (s.x + 0) / STEER_GRID;
  const ty = (s.y + 0) / STEER_GRID;
  const len = hypot(tx, ty);
  return { x: tx / len, y: ty / len };
}
/** The angle between two ways, in degrees, from nought to a half turn. */
function apart(a: Vec, b: Vec): number {
  return degOf(atan2(Math.abs(a.x * b.y - a.y * b.x), a.x * b.x + a.y * b.y));
}

/** One scripted ride and lift: the steer of every tick as the page's reader gives it, the last at rest. */
interface Lift {
  device: 'touch' | 'pad' | 'tap' | 'flick';
  /** The row of the table it counts in. */
  row: string;
  /** What the thumb did, for the step-by-step print. */
  said: string;
  samples: Vec[];
  /** Where the thumb or the stick stood at each sample: millimetres from the stick's middle, or shares of its swing. */
  where: Vec[];
  /** The way he held before the lift began. */
  held: Vec;
  /** The index of the last sample of the steady ride. */
  steady: number;
}

/** A thumb on the floating stick: it leans `lean` radii along `heading`, rides, rolls `mm` at `bearing` over `ticks`, and is gone. */
function touchLift(headingDeg: number, lean: number, mm: number, eighth: number, ticks: number): Lift {
  const stick = new TouchStick(REACH);
  const u = unit(headingDeg);
  const v = unit(headingDeg + (eighth * (HALF_TURN_DEG * TWO)) / EIGHTHS);
  const samples: Vec[] = [];
  const where: Vec[] = [];
  const read = (): void => {
    samples.push(stick.steer());
    const m = stick.middle();
    const at = stick.finger();
    where.push(m === null || at === null ? { x: 0, y: 0 } : { x: mmOf(at.x - m.x), y: mmOf(at.y - m.y) });
  };
  stick.begin(0, 0, 0, { x: 0, y: 0 });
  const px = lean * REACH * u.x;
  const py = lean * REACH * u.y;
  stick.move(px, py);
  for (let i = 0; i < RIDE; i++) read();
  const steady = samples.length - 1;
  for (let i = 1; i <= ticks; i++) {
    stick.move(px + (ptOf(mm) * v.x * i) / ticks, py + (ptOf(mm) * v.y * i) / ticks);
    read();
  }
  stick.end();
  read();
  const leanMm = lean * REACH_MM;
  return {
    device: 'touch',
    row: `lean ${lean.toFixed(TWO + 1)} of the radius (${leanMm.toFixed(1)} mm) | roll ${mm} mm`,
    said: `touch: he rides ${headingDeg} deg at a lean of ${lean.toFixed(TWO + 1)} radii (${leanMm.toFixed(1)} mm); the thumb rolls ${mm} mm at ${(eighth * (HALF_TURN_DEG * TWO)) / EIGHTHS} deg from his way over ${ticks} ticks and is gone`,
    samples, where, held: wayOf(samples[steady]!), steady,
  };
}

/** A controller's stick held at `tilt` along `heading`, let go: back over `back` ticks, drawn `bow` aside, past the middle by `over` for `overTicks`. */
function padLift(headingDeg: number, tilt: number, back: number, bow: number, over: number, overTicks: number): Lift {
  const reader = new PadReader();
  const u = unit(headingDeg);
  const side = unit(headingDeg + HALF_TURN_DEG * HALF);
  const samples: Vec[] = [];
  const where: Vec[] = [];
  const read = (x: number, y: number): void => {
    const pad: PadLike = { connected: true, axes: [x, y, 0, 0], buttons: [] };
    samples.push(reader.read(pad, true, false).steer);
    where.push({ x, y });
  };
  for (let i = 0; i < RIDE; i++) read(tilt * u.x, tilt * u.y);
  const steady = samples.length - 1;
  for (let i = 1; i <= back; i++) {
    const s = i / back;
    const along = tilt * (1 - s);
    const aside = bow * sin(PI * s);
    read(along * u.x + aside * side.x, along * u.y + aside * side.y);
  }
  if (over > 0) for (let i = 0; i < overTicks; i++) read(-over * u.x, -over * u.y);
  read(0, 0);
  return {
    device: 'pad',
    row: `past the middle ${over.toFixed(TWO)} | drawn aside ${Math.abs(bow).toFixed(TWO)}`,
    said: `controller: he rides ${headingDeg} deg at a tilt of ${tilt.toFixed(TWO)}; let go, the stick is back in ${back} ticks, drawn ${bow.toFixed(TWO)} aside, and ${over > 0 ? `swings ${over.toFixed(TWO)} past its middle for ${overTicks} ticks` : 'stops at its middle'}`,
    samples, where, held: wayOf(samples[steady]!), steady,
  };
}

/**
 * A turn he means, `ticks` long at the full tilt, `eighth` eighths of a turn from `heading`: a tap where he
 * `stood` at rest facing it after a ride, a flick straight out of the ride.
 */
function tap(headingDeg: number, eighth: number, ticks: number, stood: boolean): Lift {
  const reader = new PadReader();
  const samples: Vec[] = [];
  const where: Vec[] = [];
  const read = (x: number, y: number): void => {
    samples.push(reader.read({ connected: true, axes: [x, y, 0, 0], buttons: [] }, true, false).steer);
    where.push({ x, y });
  };
  const u = unit(headingDeg);
  const t = unit(headingDeg + (eighth * (HALF_TURN_DEG * TWO)) / EIGHTHS);
  for (let i = 0; i < RIDE; i++) read(u.x, u.y);
  if (stood) for (let i = 0; i < WHILE; i++) read(0, 0);
  for (let i = 0; i < ticks; i++) read(t.x, t.y);
  read(0, 0);
  const steady = samples.length - TWO;
  const word = stood ? 'tap' : 'flick';
  return { device: word, row: `a ${word} of ${ticks} ticks`, said: `a ${word} of ${ticks} ticks ${(eighth * (HALF_TURN_DEG * TWO)) / EIGHTHS} deg from the way he ${stood ? 'stands' : 'rides'}`, samples, where, held: wayOf(samples[steady]!), steady };
}

/** BEFORE T, as a sum: the way of the last sample not at rest (the real step's law until rev 51173862). */
function builtWays(samples: readonly Vec[]): Vec[] {
  let way = START;
  return samples.map((s) => (way = atRest(s) ? way : wayOf(s)));
}
/** W: the way is taken only from a tilt past facing_flip_deadzone. */
function waysW(samples: readonly Vec[]): Vec[] {
  let way = START;
  return samples.map((s) => (way = tiltOf(s) > FLIP ? wayOf(s) : way));
}
/**
 * S: as built while he rides; on the tick he lets go, the way he had `back` ticks before his last sample.
 * `tapKept` (T): where he stood at rest then, the way stays as built, so that a tap from a standstill turns him.
 */
function waysBack(samples: readonly Vec[], back: number, tapKept: boolean): Vec[] {
  const ways: Vec[] = [];
  let way = START;
  samples.forEach((s, i) => {
    if (!atRest(s)) way = wayOf(s);
    else if (i > 0 && !atRest(samples[i - 1]!)) {
      const then = i - 1 - back;
      // Before the run's first sample he stood at rest, the way a run starts.
      if (then < 0) way = tapKept ? way : START;
      else if (!(tapKept && atRest(samples[then]!))) way = ways[then]!;
    }
    ways.push(way);
  });
  return ways;
}
/** The rules laid beside BEFORE T, by the name of each in the table. T is the rule built: the real step is held to it. */
const RULES: Record<string, (samples: readonly Vec[]) => Vec[]> = {
  W: waysW,
  S: (samples) => waysBack(samples, STOP, false),
  T: (samples) => waysBack(samples, STOP, true),
  'T+': (samples) => waysBack(samples, LONG, true),
};
const RULE_NAMES = Object.keys(RULES);
/** The rule built, and the rules that stay sums alone: a column each in the table beside BEFORE T and AS BUILT. */
const BUILT_RULE = 'T';
const SUM_NAMES = RULE_NAMES.filter((name) => name !== BUILT_RULE);

interface Measured {
  lift: Lift;
  /** The way the real step keeps, standing: AS BUILT, which is T. */
  kept: Vec;
  /** The way he stood with before T: the sum of builtWays. */
  before: Vec;
  /** The way he rode in the tenth of a second before his last sample: from where he was to where he is. */
  rode: Vec;
  /** The index of the last sample not at rest. */
  last: number;
  /** The way he would stand under each rule of RULES. */
  ruled: Record<string, Vec>;
}

/** The lift ridden through the rider's own step. */
function ride(lift: Lift): Measured {
  const f = fixture();
  const places: Vec[] = [];
  for (const s of lift.samples) {
    rider.steer(f.state, f.ctx, { type: 'steer', x: s.x, y: s.y, tick: f.state.run.gateTick });
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
    places.push({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
  }
  for (let i = 0; i < WHILE; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
  let last = lift.samples.length - 1;
  while (atRest(lift.samples[last]!)) last -= 1;
  const from = places[last - TENTH]!;
  const to = places[last]!;
  const far = hypot(to.x - from.x, to.y - from.y);
  return {
    lift, last,
    kept: { x: f.state.rider.dir.x, y: f.state.rider.dir.y },
    before: builtWays(lift.samples).at(-1)!,
    rode: far > 0 ? { x: (to.x - from.x) / far, y: (to.y - from.y) / far } : lift.held,
    ruled: Object.fromEntries(RULE_NAMES.map((name) => [name, RULES[name]!(lift.samples).at(-1)!])),
  };
}

function touchLifts(): Lift[] {
  const all: Lift[] = [];
  for (const lean of LEANS) for (const mm of ROLL_MM) for (const h of HEADINGS_DEG) for (let e = 0; e < EIGHTHS; e++) for (const n of ROLL_TICKS) all.push(touchLift(h, lean, mm, e, n));
  return all;
}
function padLifts(): Lift[] {
  const all: Lift[] = [];
  for (const over of OVERSHOOTS) for (const bow of BOWS) for (const sign of bow > 0 ? [1, -1] : [1]) for (const tilt of PAD_TILTS) for (const back of RETURN_TICKS) for (const k of over > 0 ? OVER_TICKS : [1]) for (const h of HEADINGS_DEG) all.push(padLift(h, tilt, back, bow * sign, over, k));
  return all;
}
function taps(stood: boolean): Lift[] {
  const all: Lift[] = [];
  for (const n of TAP_TICKS) for (const e of TAP_EIGHTHS) for (const h of HEADINGS_DEG) all.push(tap(h, e, n, stood));
  return all;
}

/** The ticks of a lift in which the thumb is no more steady: from the first after the steady ride to the last not at rest. */
const loose = (m: Measured): number => m.last - m.lift.steady;

const median = (sorted: readonly number[]): number => (sorted.length % TWO === 1 ? sorted[(sorted.length - 1) / TWO]! : (sorted[sorted.length / TWO - 1]! + sorted[sorted.length / TWO]!) / TWO);
function cell(angles: number[]): string {
  const sorted = [...angles].sort((a, b) => a - b);
  const over = sorted.filter((a) => a > OVER_DEG).length;
  return `${median(sorted).toFixed(1)} / ${sorted.at(-1)!.toFixed(1)} / ${over} (${((over * PER_CENT) / sorted.length).toFixed(1)} %)`;
}
/** The table of one device: a row for each `row` of its lifts, and the whole. `against`: the way a kept way is held to. */
function table(title: string, all: readonly Measured[], against: (m: Measured) => Vec, held = false): string[] {
  const rows = new Map<string, Measured[]>();
  for (const m of all) rows.set(m.lift.row, [...(rows.get(m.lift.row) ?? []), m]);
  const line = (name: string, ms: readonly Measured[], to: (m: Measured) => Vec = against): string =>
    `| ${name} | ${ms.length} | ${cell(ms.map((m) => apart(m.before, to(m))))} | ${cell(ms.map((m) => apart(m.kept, to(m))))} | ${SUM_NAMES.map((r) => cell(ms.map((m) => apart(m.ruled[r]!, to(m))))).join(' | ')} |`;
  return [
    `### ${title}`, '',
    `Each cell: the median in degrees / the most in degrees / how many lifts over ${OVER_DEG} degrees (their share).`, '',
    `| the lifts | n | BEFORE T | AS BUILT (${BUILT_RULE}) | ${SUM_NAMES.join(' | ')} |`,
    `|---|---|---|---|${SUM_NAMES.map(() => '---').join('|')}|`,
    ...[...rows].map(([name, ms]) => line(name, ms)),
    line('ALL', all),
    ...(held ? [line('ALL, held to the way he HELD before the thumb came loose', all, (m) => m.lift.held)] : []), '',
  ];
}
/** One lift, tick by tick, from before the thumb is no more steady. */
function steps(m: Measured): string[] {
  const built = builtWays(m.lift.samples);
  const builtRule = RULES[BUILT_RULE]!(m.lift.samples);
  const ruled = SUM_NAMES.map((r) => RULES[r]!(m.lift.samples));
  const bearing = (v: Vec): string => degOf(atan2(v.y, v.x)).toFixed(1);
  const out = [`${m.lift.said}.`, '', `| tick | thumb or stick (x, y) | steer (x, y) | tilt | BEFORE T way deg | AS BUILT (${BUILT_RULE}) way deg | ${SUM_NAMES.map((r) => `${r} way deg`).join(' | ')} |`, `|---|---|---|---|---|---|${SUM_NAMES.map(() => '---').join('|')}|`];
  for (let i = m.lift.steady - TWO; i < m.lift.samples.length; i++) {
    const p = m.lift.where[i]!;
    const st = m.lift.samples[i]!;
    out.push(`| ${i - m.lift.steady} | ${p.x.toFixed(TWO)}, ${p.y.toFixed(TWO)} | ${st.x}, ${st.y} | ${tiltOf(st).toFixed(TWO + 1)} | ${bearing(built[i]!)} | ${bearing(builtRule[i]!)} | ${ruled.map((w) => bearing(w[i]!)).join(' | ')} |`);
  }
  out.push('', `He stands: BEFORE T ${apart(m.before, m.rode).toFixed(1)} deg from the way he rode in his last tenth of a second; AS BUILT (${BUILT_RULE}) ${apart(m.kept, m.rode).toFixed(1)}; ${SUM_NAMES.map((r) => `${r} ${apart(m.ruled[r]!, m.rode).toFixed(1)}`).join(', ')}.`, '');
  return out;
}

describe('the lift, measured: what a thumb\'s last ticks leave as the way his forward weapons strike (T built)', () => {
  const touch = touchLifts().map(ride);
  const pad = padLifts().map(ride);
  const tapped = taps(true).map(ride);
  const flicked = taps(false).map(ride);

  it('(1) AS BUILT: standing, his way is T\'s, to the bit, in every lift; BEFORE T it was the way of the last sample not at rest', () => {
    for (const m of [...touch, ...pad, ...tapped, ...flicked]) {
      expect(m.kept, m.lift.said).toEqual(m.ruled[BUILT_RULE]);
      expect(m.before, m.lift.said).toEqual(wayOf(m.lift.samples[m.last]!));
    }
  });

  // TURNED Dec 11, 2026 to the ruled tilt of a stick (floor reader 7's fault 49, row O3153; the lead's ruling
  // of 11:57 AM MT; the third screens helper's src/app/inputs/stick-tilt.ts, `stickSteer`, read
  // by PadReader.read). BALANCE-feel.md l.281: "radial scaled dead zone `gamepad_deadzone`"; l.261 and l.513:
  // the least speed is ridden "just outside the dead zone", the whole at steer_full_tilt. The clause held the
  // reader that cut the dead zone and scaled nothing ("the stick tells nothing under gamepad_deadzone"): a tilt
  // under it is now told, of a lean just past it. The rule's own lines are held by the reader's tests
  // (tests/app); here what this measure stands on: nothing inside, something past the edge, and up to the
  // plan's full place never more than the lean.
  it('(2) W, laid on what stood BEFORE T, changes a lift of a controller only where the last sample\'s tilt is not past facing_flip_deadzone; the stick tells nothing of a lean inside gamepad_deadzone and makes the tilt from nothing at its edge, so a swing just past it is told as a tilt under it, and W cuts it', () => {
    const lastTilt = (m: Measured): number => tiltOf(m.lift.samples[m.last]!);
    const changed = pad.filter((m) => apart(m.ruled['W']!, m.before) > 0);
    const inBand = pad.filter((m) => !(lastTilt(m) > FLIP));
    expect(changed.every((m) => inBand.includes(m))).toBe(true);
    for (const m of pad) if (lastTilt(m) > FLIP) expect(m.ruled['W'], m.lift.said).toEqual(m.before);
    // Nothing inside the dead zone; a step of the grid past it, something; and up to steer_full_tilt of the
    // swing no more than the lean itself, the grid's rounding up of its two parts aside.
    const step = 1 / STEER_GRID;
    for (const m of pad) {
      m.lift.where.forEach((p, i) => {
        const lean = hypot(p.x, p.y);
        const tilt = tiltOf(m.lift.samples[i]!);
        if (lean < PAD_DEAD) expect(tilt, m.lift.said).toBe(0);
        if (lean >= PAD_DEAD + step) expect(tilt, m.lift.said).toBeGreaterThan(0);
        if (lean <= FULL_TILT) expect(tilt, m.lift.said).toBeLessThanOrEqual(lean + step * TWO);
      });
    }
    // Scaled, not cut: the least swing past the dead zone among the scripts is told, as a tilt under
    // gamepad_deadzone; it is in the band W cuts, and W changes every such lift.
    const least = Math.min(...OVERSHOOTS.filter((over) => over > PAD_DEAD));
    const just = pad.filter((m) => m.lift.row.startsWith(`past the middle ${least.toFixed(TWO)}`));
    expect(just.length).toBeGreaterThan(0);
    for (const m of just) {
      expect(lastTilt(m), m.lift.said).toBeGreaterThan(0);
      expect(lastTilt(m), m.lift.said).toBeLessThan(PAD_DEAD);
      expect(inBand, m.lift.said).toContain(m);
      expect(changed, m.lift.said).toContain(m);
    }
  });

  it('(3) W, laid on what stood BEFORE T, changes a lift of the touch stick only where the last sample\'s tilt is not past facing_flip_deadzone', () => {
    const changed = touch.filter((m) => apart(m.ruled['W']!, m.before) > 0);
    const inBand = touch.filter((m) => !(tiltOf(m.lift.samples[m.last]!) > FLIP));
    expect(changed.every((m) => inBand.includes(m))).toBe(true);
    // And such lifts are among the scripts: the thumb whose last lean the stick tells as a tilt not past
    // facing_flip_deadzone.
    expect(inBand.length).toBeGreaterThan(0);
  });

  it('(4) S, T and T+: where the thumb is loose for no longer than the look back, he stands the way he held', () => {
    const lifts = [...touch, ...pad];
    for (const [name, back] of [['S', STOP], ['T', STOP], ['T+', LONG]] as const) {
      const short = lifts.filter((m) => loose(m) <= back);
      expect(short.length).toBeGreaterThan(0);
      for (const m of short) expect(m.ruled[name], m.lift.said).toEqual(m.lift.held);
      // T is built: the real step stands so too.
      if (name === BUILT_RULE) for (const m of short) expect(m.kept, m.lift.said).toEqual(m.lift.held);
    }
    // And under T+ that is every lift of these scripts.
    expect(lifts.every((m) => loose(m) <= LONG)).toBe(true);
  });

  it('(5) BEFORE T a stick that swings past its middle by more than gamepad_deadzone left him facing back the way he came; AS BUILT he stands the way he held where it is loose no longer than rider_stop_s', () => {
    const swung = pad.filter((m) => m.lift.where[m.last]!.x * m.lift.held.x + m.lift.where[m.last]!.y * m.lift.held.y < 0);
    // They are every lift whose script swings past the dead zone, and no other.
    expect(swung.map((m) => m.lift.said)).toEqual(pad.filter((m) => OVERSHOOTS.some((over) => over > PAD_DEAD && m.lift.row.startsWith(`past the middle ${over.toFixed(TWO)}`))).map((m) => m.lift.said));
    expect(swung.length).toBeGreaterThan(0);
    // Back to the grid's own rounding of the swing: a step of the grid across the swing as it is told, for
    // each of its two parts, each lift's own (TURNED Dec 11, 2026 with clause 2: the tilt of a swing just past
    // the dead zone is made from nothing at the edge and rounded up to the grid, BALANCE-feel.md l.281 and the
    // ruling of row O3153, so the grid's rounding of its way is each swing's and no more one number for all).
    const hair = (m: Measured): number => degOf(atan2(1, tiltOf(m.lift.samples[m.last]!) * STEER_GRID)) * TWO;
    for (const m of swung) expect(apart(m.before, m.lift.held), m.lift.said).toBeGreaterThanOrEqual(HALF_TURN_DEG - hair(m));
    const cured = swung.filter((m) => loose(m) <= STOP);
    expect(cured.length).toBeGreaterThan(0);
    for (const m of cured) expect(m.kept, m.lift.said).toEqual(m.lift.held);
    // And one that stays inside it tells nothing: he stands as the stick's way back left him, his last
    // sample one of a lean not inside the dead zone (TURNED with clause 2: read on the lean, not the tilt).
    for (const m of pad.filter((x) => !swung.includes(x))) {
      const p = m.lift.where[m.last]!;
      expect(hypot(p.x, p.y), m.lift.said).toBeGreaterThanOrEqual(PAD_DEAD);
    }
  });

  it('(6) WHAT THEY COST: a turn he means that is no longer than the look back is lost: a tap under S, a flick out of a ride under S, T and T+; AS BUILT, T\'s cost', () => {
    const turned = (m: Measured): Vec => wayOf(m.lift.samples[m.last]!);
    const ticksOfIt = (m: Measured, word: string): number => TAP_TICKS.find((n) => m.lift.row === `a ${word} of ${n} ticks`)!;
    for (const m of tapped) {
      // Before T, as built, under W, and under T and T+, which keep a tap: he turns.
      expect(m.before, m.lift.said).toEqual(turned(m));
      expect(m.kept, m.lift.said).toEqual(turned(m));
      for (const name of ['W', 'T', 'T+']) expect(m.ruled[name], m.lift.said).toEqual(turned(m));
      if (ticksOfIt(m, 'tap') <= STOP) expect(apart(m.ruled['S']!, turned(m)), m.lift.said).toBeGreaterThan(OVER_DEG);
      else expect(m.ruled['S'], m.lift.said).toEqual(turned(m));
    }
    for (const m of flicked) {
      expect(m.before, m.lift.said).toEqual(turned(m));
      // As built: a flick of no more than rider_stop_s ticks out of a ride is lost; a longer one turns him.
      if (ticksOfIt(m, 'flick') <= STOP) expect(apart(m.kept, turned(m)), m.lift.said).toBeGreaterThan(OVER_DEG);
      else expect(m.kept, m.lift.said).toEqual(turned(m));
      expect(m.ruled['W'], m.lift.said).toEqual(turned(m));
      for (const [name, back] of [['S', STOP], ['T', STOP], ['T+', LONG]] as const) {
        if (ticksOfIt(m, 'flick') <= back) expect(apart(m.ruled[name]!, turned(m)), m.lift.said).toBeGreaterThan(OVER_DEG);
        else expect(m.ruled[name], m.lift.said).toEqual(turned(m));
      }
    }
  });

  it('the table: every lift counted, and written where LIFT_TABLE names a file (the report holds it)', () => {
    const worstOf = (ms: readonly Measured[]): Measured => ms.reduce((a, b) => (apart(b.before, b.rode) > apart(a.before, a.rode) ? b : a));
    // One bad lift of each device, step by step: a slow walk's thumb rolled back across its middle; a stick swung past it.
    const slow = touch.filter((m) => m.lift.row.startsWith(`lean ${LEANS[TWO]!.toFixed(TWO + 1)}`) && m.lift.row.endsWith(`roll ${ROLL_MM[TWO + 1]} mm`));
    const swung = pad.filter((m) => m.lift.row.startsWith(`past the middle ${OVERSHOOTS[TWO * TWO]!.toFixed(TWO)}`) && m.lift.row.endsWith(`aside ${BOWS[0]!.toFixed(TWO)}`));
    const out = [
      `Lifts: touch ${touch.length}, controller ${pad.length}, taps ${tapped.length}, flicks ${flicked.length}. Angles in degrees, of the way he stands with from the way he rode in the last tenth of a second before his last sample (${TENTH} ticks); "over 30 deg" counts the lifts past ${OVER_DEG}.`,
      `Controller: ${pad.filter((m) => m.lift.where[m.last]!.x * m.lift.held.x + m.lift.where[m.last]!.y * m.lift.held.y < 0).length} lifts swing past gamepad_deadzone, and BEFORE T he stood a half turn from the way he held in every one (clause (5)).`,
      `Read from the data: facing_flip_deadzone ${FLIP}, touch_stick_deadzone ${TOUCH_DEAD}, gamepad_deadzone ${PAD_DEAD}, steer_full_tilt ${FULL_TILT}, rider_stop_s ${STOP} ticks, rider_accel_s ${ACCEL} ticks, the stick's radius ${REACH_MM} mm (${REACH} pt, ${SIZE.radius_px} px on ${views.touchStickSize.on}), the chase ${chaseRadii()} radii.`, '',
      ...table('TOUCH: by the thumb\'s lean and its roll (each row: 4 ways he rides x 8 bearings of the roll x rolls of 1, 2, 3, 4 and 6 ticks)', touch, (m) => m.rode, true),
      ...table('CONTROLLER: by the stick\'s swing past its middle and how far it is drawn aside on its way back (each row: 4 ways x 3 tilts x 1, 2, 3 ticks back x 1, 2, 3 ticks past, both sides)', pad, (m) => m.rode, true),
      ...table('TAPS, what the rules cost: the way he stands with from the way he TAPPED (each row: 4 ways he stood x a quarter and a half turn; the stick of a controller at its full tilt, from a standstill)', tapped, (m) => wayOf(m.lift.samples[m.last]!)),
      ...table('FLICKS, what the rules cost: the way he stands with from the way he FLICKED (the same turns straight out of a ride, no rest between)', flicked, (m) => wayOf(m.lift.samples[m.last]!)),
      '### ONE BAD LIFT OF EACH, STEP BY STEP (tick 0 is the last steady sample; x and y of the thumb in mm from the stick\'s middle, of the stick in shares of its swing; y down the screen)', '',
      ...steps(worstOf(slow)),
      ...steps(worstOf(swung)),
    ];
    expect(touch.length + pad.length + tapped.length + flicked.length).toBe(touchLifts().length + padLifts().length + taps(true).length + taps(false).length);
    const to = process.env['LIFT_TABLE'];
    if (to !== undefined && to !== '') {
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, `${out.join('\n')}\n`);
      // The same two lifts as numbers, for a drawing at true size (no file of the repo).
      const drawn = [worstOf(slow), worstOf(swung)].map((m) => ({ said: m.lift.said, steady: m.lift.steady, where: m.lift.where.slice(m.lift.steady - TWO), samples: m.lift.samples.slice(m.lift.steady - TWO), kept: m.kept, before: m.before, rode: m.rode, held: m.lift.held, ruled: m.ruled }));
      writeFileSync(`${to}.json`, JSON.stringify({ radiusMm: REACH_MM, radiusPx: SIZE.radius_px, dead: TOUCH_DEAD, lifts: drawn }));
    }
  });
});
