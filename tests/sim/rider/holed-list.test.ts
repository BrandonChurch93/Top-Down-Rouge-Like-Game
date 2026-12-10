// THE WAY OUT'S OWN LIST IS TYPED BY THE SHAPE A HAZARD MAY COME TO CARRY (the lead's row of Dec 6, 2026,
// 5:29 PM MT, the named limit of O1300: "your way out reads a hazard whole until its owner types HazardShape.
// THE ROW: your way out types its list by HazardShape, red first, BEFORE the first holed hazard rides").
// The contract: src/sim/contract/types.ts, HazardShape = AnyShape | HoledShape, "what Hazard.shape will be";
// "a reader that takes a HazardShape answers the hole in one of two ways, both by name: it tests the hole
// ... or it says that it fills it". The way out TESTS the hole (the lead's ruling of Dec 4, 2026, 1:41 AM MT
// on game-plan/boss-cards/LA7-gloaming-glade.md l.54, "the band passes on both sides of the stone and the
// strip behind it stays safe"; held as scenes by tests/sim/rider/holed.test.ts, which hands the shape PAST
// the type by a cast). What was not held: the type. The way out's list was the contract's LaidShape, whose
// shape is an AnyShape, so
//  (1) a hand that would lay a holed shape could not hand it with no cast, and filled it (wholeOf) to pass;
//  (2) the day the contract turns Hazard.shape to HazardShape, the way out's own gathering would not compile
//      (MEASURED by a probe of that one word on a copy of the tree, Dec 6, 2026, 5:40 PM MT: four lines of
//      src/sim/rider/way-out.ts, in gather).
// The clauses here are held by tsc where they name a type (a line of this file that would not compile is
// the red) and by the scene beside it:
//  (a) the way out's list takes every shape a hazard may come to carry: its `shape` is the contract's
//      HazardShape, no narrower and no wider;
//  (b) a holed shape is laid by a hand with NO cast, and the strip is a way; filled, there is none;
//  (c) the answer with no cast is the answer the cast gave, to the bit;
//  (d) what the contract hands today still fits: a LaidShape is one of the way out's list, and the rider's
//      module as the contract types it (ctx.modules.rider.wayOut) gives the same answer for the same list.
// No number of the game is typed: the strip is the plan's own width, every other length is a setting or
// reckoned from settings and his mount's speed, and a time is so many steps of the probe.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, shapeBox, shapeHoled, stepSeconds, ticksOf, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, Fixture, HazardShape, HoledShape, LaidShape, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { probeBearings, probeStepS, wayOut } from '../../../src/sim/rider/way-out';
import type { Laid } from '../../../src/sim/rider/way-out';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
/** The strip's width as the plan has it (LA7-gloaming-glade.md l.53), and its half. */
const HALF = settingNumber('boggart.lee_width_L') / TWO;
const STEP = ticksOf(probeStepS());
const N = probeBearings().length;

/** True where two types are one type, each taking the other. */
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
/** (a), held by tsc: the shape of the way out's list is the contract's HazardShape. */
const LIST_SHAPE_IS_HAZARD_SHAPE: Same<Laid['shape'], HazardShape> = true;
/** (d), held by tsc: what the contract hands today is one of the way out's list. */
const CONTRACT_LAID_FITS: LaidShape extends Laid ? true : false = true;

/** A rider at tick 1 on open ground, with the field's stub. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
const at = (f: Fixture): Vec => ({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
const now = (f: Fixture): number => f.state.clock.tick;
/** A length no ride of a test comes to the end of. */
const longOf = (f: Fixture): number => f.state.build.derived.mountSpeed * stepSeconds() * STEP * N * TWO;
/** (b), held by tsc: a shape that hurts from so many steps on, for one step, handed with NO cast. */
const laid = (f: Fixture, shape: HazardShape, fromSteps: number): Laid => ({ shape, from: now(f) + STEP * fromSteps, to: now(f) + STEP * (fromSteps + 1) });
/** The same, PAST the type, as tests/sim/rider/holed.test.ts handed it before the list was typed. */
const cast = (f: Fixture, shape: HazardShape, fromSteps: number): LaidShape => ({ shape: shape as AnyShape, from: now(f) + STEP * fromSteps, to: now(f) + STEP * (fromSteps + 1) });
/** A band that floods his ground, with a strip cut through it along x through his place (holed.test.ts, flooded). */
function flooded(f: Fixture): HoledShape {
  const o = at(f);
  const long = longOf(f);
  return shapeHoled({ kind: 'circle', x: o.x, y: o.y, r: long }, shapeBox(o.x - long * TWO, o.y, o.x + long * TWO, o.y, HALF));
}

describe('the way out\'s own list is typed by HazardShape (the lead\'s row of Dec 6, 2026, 5:29 PM MT; O1300\'s named limit)', () => {
  it('(a) the shape of the way out\'s list is the contract\'s HazardShape, no narrower and no wider (tsc holds the line)', () => {
    expect(LIST_SHAPE_IS_HAZARD_SHAPE).toBe(true);
  });
  it('(b) a holed band laid by a hand with no cast: standing in its strip he has a way out as he stands; with the hole filled there is none', () => {
    const f = bed();
    const holed = flooded(f);
    const out = wayOut(f.state, f.ctx, [laid(f, holed, N)]);
    expect(out).not.toBeNull();
    expect(out!.still).toBe(true);
    expect(out!.at).toBe(now(f));
    expect(wayOut(f.state, f.ctx, [laid(f, wholeOf(holed), N)])).toBeNull();
  });
  it('(c) the answer with no cast is the answer the cast gave, to the bit', () => {
    const f = bed();
    const holed = flooded(f);
    const typed = wayOut(f.state, f.ctx, [laid(f, holed, N)]);
    expect(typed).not.toBeNull();
    expect(typed).toStrictEqual(wayOut(f.state, f.ctx, [cast(f, holed, N)]));
  });
  it('(d) what the contract hands today still fits: a LaidShape is one of the list, and the module as the contract types it gives the same answer', () => {
    expect(CONTRACT_LAID_FITS).toBe(true);
    const f = bed();
    const holed = flooded(f);
    const door = f.ctx.modules.rider.wayOut;
    expect(door).toBeDefined();
    for (const list of [[cast(f, holed, N)], [cast(f, wholeOf(holed), N)], []]) {
      expect(door!(f.state, f.ctx, list)).toStrictEqual(wayOut(f.state, f.ctx, list));
    }
  });
});
