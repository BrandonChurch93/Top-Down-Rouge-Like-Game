// THE LINES OF src/sim/weapons/spiked_flail.ts THAT A ONE-LINE CHANGE LEFT GREEN, EACH HELD HERE BY A TEST OF ITS
// OWN (the keeper's lot PV, his mail of Dec 11, 2026, 11:56 PM MT: "every one-line change of a rule ... for the
// live ones write the tests that hold them, tests alone"). Tests alone: no line of src is changed.
// Found by 104 one-line changes of spiked_flail.ts l.15 to l.76, each ridden against the 35 test files that run
// the weapon's step or `swing` or `flailStep`: 92 were caught, 12 were not. Five of the twelve change an outcome
// and are held here (l.33; l.43 and l.44; l.47; l.70, the row's name); seven change none as the contract and the
// data stand and are named in the builder's record (l.15, l.42, l.52 twice, l.62, l.68, l.70 the loop's end).
// The plan and the contract by file and line (the words stand there):
//   game-plan/BALANCE-weapons.md l.126 (the timing table, the row `flail`: the path, and the column
//     "Follows the knight"), l.253 (`w_flail_ball_radius_L`), l.254 (`w_flail_rot_stacks_per_hit`).
//   src/sim/contract/modules.ts l.433 to l.437 (`hitProp`: the weapon tests its own shape against the prop's
//     pos and radius).
// AS BUILT, held as built (readings of spiked_flail.ts, none of the plan's own words): the ball hits along its
// whole path of the tick, from the place it stood at the tick's start (l.43 to l.47, l.56), and the angle the
// weapon keeps is kept under one turn (l.33).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count of ticks. No number of the game is typed: every time, length and count is read
// from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settings } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import { CLOCKWISE, stepSeconds, stubField } from '../../../src/sim/contract/index';
import type { DataId, Enemy, FieldModule, Vec } from '../../../src/sim/contract/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'spiked_flail';
const rows = checkRows(ID);

/** The test's own nudge either side of a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
const HALF = 1 / 2;
/** The decimal places two angles are held equal to. The test's own. */
const DIGITS = 9;
/** A few ticks past a thing's reckoned tick. The test's own count. */
const SPARE = 2;
/** The tick of the ride, counted from the tick the weapon is taken, whose path the witness lies on. The test's own count. */
const AT_TICK = 7;
/** How far the test lays the knight from the place the bed starts him at, on each axis, in lengths of chain and ball together. The test's own count. */
const AWAY = 6;
/** The circles the kept angle is watched for. The test's own count. */
const TWICE = 2;
/** A prop that is a point: its own size reaches over no edge. The test's own. */
const POINT = 0;
/** A row of no stack: the test's own value for `w_flail_rot_stacks_per_hit`, laid in memory and put back. */
const NO_STACK = 0;

interface Bed {
  fx: WeaponFixture;
  /** The tick the weapon is taken on. */
  taken: number;
  /** The facing when the weapon was taken, as an angle of the state's own axes. */
  facing: number;
  /** One circle in seconds (game-plan/BALANCE-build.md l.35). */
  period: number;
  /** One tick's turn, signed as the clock turns on the screen. */
  step: number;
  /** The ball's centre from the knight (game-plan/BALANCE-build.md l.36). */
  chain: number;
  /** The ball's hit radius under the build's Area. */
  ball: number;
}

/** What the plan gives the bed's build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_flail_period_s', r) / d.attackRateMult);
  const window = fx.state.view.base;
  const authored = rowSetting('w_flail_chain_L', r);
  const hold = Math.max(authored, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  const way = forward(fx);
  return {
    fx, taken: fx.state.clock.tick, facing: Math.atan2(way.y, way.x), period, step: (CLOCKWISE * TURN * stepSeconds()) / period,
    chain: Math.min(authored * d.areaMult, hold), ball: settingNumber('w_flail_ball_radius_L') * d.areaMult,
  };
}

/**
 * The bed of a row with the knight laid, by the test's hand, AWAY lengths of chain and ball from where the bed
 * starts him, on both axes: a place that is the middle of nothing.
 */
function bedAway(r: CheckRow, field?: FieldModule): Bed {
  const fx = weaponFixture(ID, r.rank, r.form, field ? { modules: { field } } : {});
  const b = laid(fx, r);
  const off = AWAY * (b.chain + b.ball);
  fx.state.rider.pos = { x: fx.state.rider.pos.x + off, y: fx.state.rider.pos.y + off };
  return b;
}

/** Half the straight way of the first ball in one tick: from the path's middle to either end. */
const halfWay = (b: Bed): number => b.chain * Math.sin(Math.abs(b.step) * HALF);
/** The middle of the first ball's straight way on the tick AT_TICK, as an offset from the knight. */
function pathMiddle(b: Bed): Vec {
  const a = b.facing + (AT_TICK + HALF) * b.step;
  const far = b.chain * Math.cos(Math.abs(b.step) * HALF);
  return { x: Math.cos(a) * far, y: Math.sin(a) * far };
}
/**
 * A place the first ball reaches on the tick AT_TICK ALONE of its circle, as an offset from the knight: out
 * from the middle of that tick's straight way, past the ball's radius from both of the way's ends and within it
 * of the way itself. Midway between the two limits. The premises are held where it is used.
 */
function besideThePath(b: Bed): { at: Vec; out: number } {
  const h = halfWay(b);
  const out = (b.ball + Math.sqrt(b.ball * b.ball - h * h)) * HALF;
  const a = b.facing + (AT_TICK + HALF) * b.step;
  const far = b.chain * Math.cos(Math.abs(b.step) * HALF) + out;
  return { at: { x: Math.cos(a) * far, y: Math.sin(a) * far }, out };
}
/** The premises of `besideThePath`: the place is within the ball of the way and past the ball from both its ends. */
function holdBeside(b: Bed, out: number): void {
  const h = halfWay(b);
  expect(h).toBeLessThan(b.ball);
  expect(out).toBeLessThan(b.ball);
  expect(Math.hypot(out, h)).toBeGreaterThan(b.ball);
  // The tick lies in the first half of the first circle: no other ball of the row has come round to the place.
  expect((AT_TICK + SPARE) * Math.abs(b.step)).toBeLessThan(TURN * HALF * HALF);
}

const ticksHit = (b: Bed, e: Enemy): number[] => b.fx.hits.filter((h) => h.enemyId === e.id).map((h) => h.tick - b.taken);
/** The ticks of `circles` circles, the last one whole. */
const ticksOf = (b: Bed, circles: number): number => Math.ceil((circles * b.period) / stepSeconds());

/** A prop given to the field: its id, the weapon it is given under, the tick. */
interface Given { id: number; by: DataId; tick: number }
/** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
function fieldOf(given: Given[]): FieldModule {
  return {
    ...stubField,
    hitProp(state, _ctx, id, by) {
      given.push({ id, by, tick: state.clock.tick });
      return true;
    },
  };
}

/** A setting that is one number, moved in memory for one asking and put back. */
function moved<T>(name: string, to: number, ask: () => T): T {
  const s = (settings as Record<string, Setting | undefined>)[name];
  if (!s || typeof s.value !== 'number') throw new Error(`The data holds no one number ${name}`);
  const kept = s.value;
  s.value = to;
  try {
    return ask();
  } finally {
    s.value = kept;
  }
}

describe('spiked_flail.ts: the lines a one-line change left green (BALANCE-weapons.md l.126, l.253, l.254; modules.ts l.433 to l.437)', () => {
  for (const r of rows) {
    it(`${r.label}: BALANCE-weapons.md l.126 (the column "Follows the knight") and spiked_flail.ts l.43, l.44, the knight laid away from the place the bed starts him at on both axes: a body beside the first ball's way of one tick is first hit on that tick, and in one circle no ball hits a body that lies half the knight's x from that way's middle, nor one half his y from it`, () => {
      const b = bedAway(r);
      const at = b.fx.state.rider.pos;
      // The premise: the knight stands off both axes by more than twice the ball's whole reach.
      expect(Math.abs(at.x) * HALF).toBeGreaterThan((b.chain + b.ball) * TWICE);
      expect(Math.abs(at.y) * HALF).toBeGreaterThan((b.chain + b.ball) * TWICE);
      const beside = besideThePath(b);
      holdBeside(b, beside.out);
      const witness = still(b.fx, beside.at.x, beside.at.y);
      const middle = pathMiddle(b);
      const offX = still(b.fx, middle.x - at.x * HALF, middle.y);
      const offY = still(b.fx, middle.x, middle.y - at.y * HALF);
      // The premise: neither of the two lies within any ball's reach of the knight.
      for (const e of [offX, offY]) expect(Math.hypot(e.pos.x - at.x, e.pos.y - at.y)).toBeGreaterThan((b.chain + b.ball) * (1 + HAIR));
      run(b.fx, ticksOf(b, 1) + SPARE);
      expect(ticksHit(b, witness)[0]).toBe(AT_TICK);
      expect(ticksHit(b, offX)).toEqual([]);
      expect(ticksHit(b, offY)).toEqual([]);
    });

    it(`${r.label}: modules.ts l.433 to l.437 and spiked_flail.ts l.47, as built: a prop that is a point, beside the first ball's way of one tick and past the ball's radius from both ends of that way, is given to the field on that tick alone, under the weapon's id`, () => {
      const given: Given[] = [];
      const b = bedAway(r, fieldOf(given));
      const at = b.fx.state.rider.pos;
      const beside = besideThePath(b);
      holdBeside(b, beside.out);
      const id = b.fx.state.nextId.prop++;
      b.fx.state.field.props.push({ id, pos: { x: at.x + beside.at.x, y: at.y + beside.at.y }, kind: 'standard', hp: 1, radius: POINT });
      run(b.fx, AT_TICK + 1 + SPARE);
      expect(given.map((g) => ({ id: g.id, by: g.by, tick: g.tick - b.taken }))).toEqual([{ id, by: ID, tick: AT_TICK }]);
    });

    it(`${r.label}: spiked_flail.ts l.33, as built: after ${TWICE} circles the angle the weapon keeps is under one turn, and it is the facing and the ticks' turns less whole turns`, () => {
      const b = laid(weaponFixture(ID, r.rank, r.form), r);
      const ticks = ticksOf(b, TWICE) + SPARE;
      // The premise: the ride turns the ball more than the circles watched.
      expect(ticks * Math.abs(b.step)).toBeGreaterThan(TWICE * TURN);
      run(b.fx, ticks);
      const kept = b.fx.slot.own['angle'];
      expect(typeof kept).toBe('number');
      expect(Math.abs(kept as number)).toBeLessThan(TURN);
      const off = ((kept as number) - (b.facing + ticks * b.step)) / TURN;
      expect(off - Math.round(off)).toBeCloseTo(0, DIGITS);
    });

    it(`${r.label}: BALANCE-weapons.md l.254 and spiked_flail.ts l.70: with the row w_flail_rot_stacks_per_hit laid at no stack in memory, a body on the chain is hit again in ${TWICE} circles for the amount of its first hit; as the row stands the later hit is the greater`, () => {
      const ride = (): number[] => {
        const b = laid(weaponFixture(ID, r.rank, r.form), r);
        const beside = besideThePath(b);
        const foe = still(b.fx, beside.at.x, beside.at.y);
        run(b.fx, ticksOf(b, TWICE) + SPARE);
        return b.fx.hits.filter((h) => h.enemyId === foe.id).map((h) => h.amount);
      };
      // The premise: as the row stands a hit lays Rot, and a later hit on the body is raised by it.
      expect(settingNumber('w_flail_rot_stacks_per_hit')).toBeGreaterThan(NO_STACK);
      const marked = ride();
      expect(marked.length).toBeGreaterThan(1);
      expect(marked.at(-1)!).toBeGreaterThan(marked[0]!);
      const bare = moved('w_flail_rot_stacks_per_hit', NO_STACK, ride);
      expect(bare.length).toBe(marked.length);
      expect(bare[0]).toBe(marked[0]);
      for (const amount of bare) expect(amount).toBe(bare[0]);
    });
  }
});
