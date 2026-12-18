// O4492, addendum 067 (the lead's, Dec 18, 2026, 5:15 AM MT: "which way the knight faces when aim ends").
// The rider's step 5, rule by rule. A side told and still present wins as before, and so does sideways
// steering past facing_flip_deadzone with none told (rule 1). Otherwise:
//  THE FIRST CASE (rule 2): "a side was told on the preceding whole rider step, even if he has stood still a
//      long time";
//  THE SECOND CASE (rule 2): "the steering has ended, the let-go actually goes back for a heading under 046,
//      and a side was told on any kept step from the one supplying that heading through the last step before
//      the let-go, both ends included. Do not reach back even one step farther";
//  THE SIDE (rule 3): "In either case take the side of the heading as this step leaves it (`rider.dir`), if
//      the absolute value of its horizontal component is strictly greater than `facing_flip_deadzone`.
//      Otherwise leave the side as the existing rules give it ... one `riderTurned` only for a change ...
//      Where no aim was told, change nothing, including a gentle ride inside the dead zone";
//  THE MEMORY (rule 4): "the rider's existing `own.rode`. When the ordinary history expires, spare only the
//      last step if told, as a step at rest with its side and telling, not as travel. If cleared, do not keep
//      this extra step. During a carry, keep at most that same evidence of the last whole step and no journey
//      to look back across. Do not turn him in a carry or a lord's finish";
//  THE CLOSED GATE (rule 5): "A pause, choice or other closed gate does not spend a rider step ... A telling
//      made and taken away wholly between steps never turned the knight and must not turn him on return. A
//      save that predates this memory gets no invented history."
// Every ride here is ridden beside its twin, who is steered, carried and stopped as he is and is told
// nothing: after every step all of him but his side is his twin's (his place, his speed, his heading, his
// rear hoof point, the camera's own part) and so is the view.
// No number of the game is typed: the sides are 1 and -1 as rider.facing names them, the lengths are settings,
// the directions sums of the steering's own grid.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Rider, RiderCarry, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

type Side = Rider['facing'];
/** One step of the let-go's memory, as the rider keeps it (src/sim/rider/index.ts, Rode). */
interface Kept { x: number; y: number; f: Side; t?: Side }

const fixture = (): Fixture => makeFixture({ modules: { rider } });
const TWO = 1 + 1;
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** Long enough to be at his whole speed, to have stopped from it, and to be past every look back. */
const WHILE = (ACCEL + STOP) * TWO;
const FLIP = settingNumber('facing_flip_deadzone');
/** The greatest sideways input, on the grid, that is still inside facing_flip_deadzone. */
const DEAD = Math.floor(FLIP * STEER_GRID);
const DEATH = ticksOf(settingNumber('lord_death_s'));
const PHASES = settingNumber('lord_phases');
const REST: Vec = { x: 0, y: 0 };
const UP: Vec = { x: 0, y: -STEER_GRID };
/** Both signs: every clause is ridden toward each side. */
const SIDES: readonly Side[] = [1, -1];
/** The counts of steps from 1 to rider_stop_s: every turn the look back reaches over. */
const SHORT: readonly number[] = Array.from({ length: STOP }, (_, i) => i + 1);
const other = (side: Side): Side => -side as Side;
/** The whole tilt sideways toward a side. */
const toward = (side: Side): Vec => ({ x: side * STEER_GRID, y: 0 });
/** The greatest tilt toward a side that shows no side: inside the dead zone, his heading whole sideways. */
const creep = (side: Side): Vec => ({ x: side * DEAD, y: 0 });

/** A steering's own direction, as the step makes it: the tilt over the grid, over its length. */
function wayOf(s: Vec): Vec {
  const tx = s.x / STEER_GRID;
  const ty = s.y / STEER_GRID;
  const len = hypot(tx, ty);
  return { x: tx / len, y: ty / len };
}
/** The side a steering's sideways part shows, past facing_flip_deadzone; undefined where it is not past it. */
function sideOf(s: Vec): Side | undefined {
  const tx = s.x / STEER_GRID;
  return tx > FLIP ? 1 : tx < -FLIP ? -1 : undefined;
}
/**
 * The edge of rule 3 on the grid: the greatest tilt up or down at which a ride `DEAD` sideways still HEADS
 * past the dead zone. One more tilt and his heading is not past it. Neither steering shows a side.
 */
const EDGE = ((): number => {
  let y = 0;
  while (y < STEER_GRID && Math.abs(wayOf({ x: DEAD, y: y + 1 }).x) > FLIP) y += 1;
  return y;
})();

/** The knight and his twin: the twin is steered, carried and stopped as he is, and is told nothing. */
interface Pair { f: Fixture; twin: Fixture }
const pair = (make: () => Fixture = fixture): Pair => ({ f: make(), twin: make() });
const both = (p: Pair): Fixture[] => [p.f, p.twin];
/**
 * Him but for the side of his picture and the side told, and but for the let-go's memory, which keeps those
 * two of each of his last steps (Rode). Every other key of him stays in, his own part with it.
 */
function ridden(f: Fixture): unknown {
  const { facing: _facing, faceTold: _told, ...others } = f.state.rider;
  const all = JSON.parse(JSON.stringify(others)) as { own: { rode?: unknown } };
  delete all.own.rode;
  return all;
}
/** One whole step 5. */
function step(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
/** `n` steps under one steering, for him and his twin; after each, all of him but his side is his twin's. */
function go(p: Pair, s: Vec, n: number, each?: () => void): void {
  for (const g of both(p)) rider.steer(g.state, g.ctx, { type: 'steer', x: s.x, y: s.y, tick: g.state.run.gateTick });
  for (let i = 0; i < n; i++) {
    for (const g of both(p)) step(g);
    expect(ridden(p.f)).toEqual(ridden(p.twin));
    expect(p.f.state.view).toEqual(p.twin.state.view);
    each?.();
  }
}
/** The loop's write of the input `face` (src/sim/contract/state.ts, setFaceTold): the key, or none. */
function tell(p: Pair, side?: Side): void {
  if (side === undefined) delete p.f.state.rider.faceTold;
  else p.f.state.rider.faceTold = side;
}
/** A closed gate: the clock goes on for both and no step 5 is run. */
function shut(p: Pair, n: number): void {
  for (const g of both(p)) g.state.clock.tick += n;
}
const facingOf = (p: Pair): Side => p.f.state.rider.facing;
const dirOf = (p: Pair): Vec => ({ x: p.f.state.rider.dir.x, y: p.f.state.rider.dir.y });
/** The sides of the riderTurned events sent since the last asking. */
const turned = (f: Fixture): Side[] => f.ctx.takeEvents().flatMap((e) => (e.type === 'riderTurned' ? [e.facing] : []));
const memory = (f: Fixture): Kept[] | undefined => (f.state.rider.own as unknown as { rode?: Kept[] }).rode;
/** The steps of his memory that are a ride: a journey the let-go could look back at. */
const journey = (f: Fixture): Kept[] => (memory(f) ?? []).filter((k) => k.x !== 0 || k.y !== 0);

/** He rides toward `S` at his whole speed; on the last step of it the other side is told: his picture shows it. */
function toldOnARide(S: Side, make: () => Fixture = fixture): Pair {
  const p = pair(make);
  go(p, toward(S), WHILE);
  expect(facingOf(p)).toBe(S);
  tell(p, other(S));
  go(p, toward(S), 1);
  expect(facingOf(p)).toBe(other(S));
  return p;
}
/**
 * Never told, his picture against his heading: he rode to the other side and stood, then crept toward `S`
 * inside the dead zone and stood again. His picture shows the other side, his heading's side is `S`.
 */
function against(S: Side, make: () => Fixture = fixture): Pair {
  const p = pair(make);
  go(p, toward(other(S)), WHILE);
  go(p, REST, WHILE);
  go(p, creep(S), WHILE);
  go(p, REST, WHILE);
  expect(facingOf(p)).toBe(other(S));
  expect(dirOf(p)).toEqual(wayOf(creep(S)));
  expect(memory(p.f)).toBeUndefined();
  turned(p.f);
  return p;
}
/** A carry asked of both, a body's radius away, to land `ACCEL` steps on (the ask of face-told.test.ts, R102 (f)). */
function carry(p: Pair): void {
  for (const g of both(p)) {
    const now = g.state.clock.tick;
    const { x, y } = g.state.rider.pos;
    const ask: RiderCarry = { to: { x, y: y + settingNumber('rider_body_radius_L') }, at: now + ACCEL, safeUntil: now + ACCEL, by: -1, source: 'test-carry' };
    expect(rider.carry!(g.state, g.ctx, ask)).toBe(true);
  }
}
/**
 * The steps of the wait to the landing: bounded by the wait asked, so it fails by name and never hangs. It
 * says how many steps it waited, and a wait of none fails by name: a carry that was never held, or was over
 * before the first step of it, would let every clause of the wait pass having ridden nothing.
 */
function land(p: Pair, each: () => void): number {
  let waited = 0;
  while (p.f.state.rider.carry !== undefined) {
    go(p, REST, 1, each);
    waited += 1;
    expect(waited, 'the steps the carry was held').toBeLessThanOrEqual(ACCEL + 1);
  }
  expect(waited, 'the steps the carry was held').toBeGreaterThan(0);
  expect(p.twin.state.rider.carry, 'his twin landed on the same step').toBeUndefined();
  return waited;
}
/** A lord's fight laid by hand, its ring so wide that no wall of it is met (finish-still.test.ts, `laid`). */
function inAFight(): Fixture {
  const f = fixture();
  const far = f.state.view.w * DEATH;
  const lord = body(f, far, far, { form: 'boss', hpClass: 'Lord', owner: 'boss', contact: false, targetable: true });
  f.state.boss = {
    fight: 0, last: true, card: 'test-lord', enemyId: lord.id, stage: 'fight', warningUntil: 0,
    ring: { x: 0, y: 0, r: far * TWO, locked: true }, open: false, openUntil: 0, own: {},
    phase: PHASES, phases: PHASES,
  };
  return f;
}

describe('067: the steerings of these clauses', () => {
  it('a creep shows no side and heads whole sideways; the edge of rule 3 lies on the grid, one tilt apart; the stop and the speeding up are whole steps, more than none', () => {
    // Every count of steps below is made of these two: with none of either a clause would ride nothing.
    expect(STOP).toBeGreaterThan(0);
    expect(ACCEL).toBeGreaterThan(0);
    expect(SHORT.length).toBe(STOP);
    for (const S of SIDES) {
      expect(sideOf(toward(S))).toBe(S);
      expect(sideOf(creep(S))).toBeUndefined();
      expect(wayOf(creep(S))).toEqual(wayOf(toward(S)));
    }
    expect(EDGE).toBeGreaterThan(0);
    expect(EDGE).toBeLessThan(STEER_GRID);
    expect(Math.abs(wayOf({ x: DEAD, y: EDGE }).x)).toBeGreaterThan(FLIP);
    expect(Math.abs(wayOf({ x: DEAD, y: EDGE + 1 }).x)).not.toBeGreaterThan(FLIP);
  });
});

describe.each(SIDES)('067, the first case, his heading\'s side %i: a side was told on the whole step before, none is told now', (S) => {
  const O = other(S);
  /** The steps he stands under the telling: none (the telling and the ride end on one step) to past every look back. */
  const STOOD: readonly number[] = [...Array.from({ length: STOP + TWO + TWO }, (_, i) => i), WHILE + WHILE];

  it.each(STOOD)('(a) he rode under the telling and stands %i steps under it; it is taken away: on the first whole step he faces his heading\'s side, one riderTurned, and stands so', (n) => {
    const p = toldOnARide(S);
    go(p, REST, n, () => {
      expect(facingOf(p)).toBe(O);
      expect(dirOf(p)).toEqual(wayOf(toward(S)));
    });
    turned(p.f);
    tell(p);
    go(p, REST, 1);
    expect(dirOf(p)).toEqual(wayOf(toward(S)));
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([S]);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(S));
    expect(turned(p.f)).toEqual([]);
  });

  it.each(SHORT)('(b) a tap: he stands under the telling and rides %i steps toward the other side; lift and telling end on one step: the tap\'s way is kept as built and he faces its side', (n) => {
    const p = pair();
    tell(p, O);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    go(p, toward(S), n, () => expect(facingOf(p)).toBe(O));
    turned(p.f);
    tell(p);
    go(p, REST, 1);
    expect(dirOf(p)).toEqual(wayOf(toward(S)));
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([S]);
    go(p, REST, WHILE, () => {
      expect(facingOf(p)).toBe(S);
      expect(dirOf(p)).toEqual(wayOf(toward(S)));
    });
    expect(turned(p.f)).toEqual([]);
  });

  it('(c) slow steering: he creeps inside the dead zone under the telling; it is taken away as he creeps: his steering shows no side, his heading does, and he faces it on that step', () => {
    const p = pair();
    tell(p, O);
    go(p, creep(S), WHILE, () => expect(facingOf(p)).toBe(O));
    expect(dirOf(p)).toEqual(wayOf(creep(S)));
    turned(p.f);
    tell(p);
    go(p, creep(S), 1);
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([S]);
    go(p, creep(S), WHILE, () => expect(facingOf(p)).toBe(S));
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(S));
    expect(turned(p.f)).toEqual([]);
  });

  it('(d) the same creep, never told: nothing turns ("Where no aim was told, change nothing, including a gentle ride inside the dead zone")', () => {
    const p = against(S);
    go(p, creep(S), WHILE, () => expect(facingOf(p)).toBe(O));
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    expect(turned(p.f)).toEqual([]);
  });

  it('(e) the edge, in: his heading is past the dead zone by the least the grid has: the telling gone, he faces its side', () => {
    const s: Vec = { x: S * DEAD, y: -EDGE };
    expect(sideOf(s)).toBeUndefined();
    const p = pair();
    tell(p, O);
    go(p, s, WHILE, () => expect(facingOf(p)).toBe(O));
    turned(p.f);
    tell(p);
    go(p, s, 1);
    expect(Math.abs(dirOf(p).x)).toBeGreaterThan(FLIP);
    expect(Math.sign(dirOf(p).x)).toBe(S);
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([S]);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(S));
    expect(turned(p.f)).toEqual([]);
  });

  it('(f) the edge, out: one tilt more and his heading is not past the dead zone: he keeps the side the telling left him, riding and at the let-go', () => {
    const s: Vec = { x: S * DEAD, y: -(EDGE + 1) };
    expect(sideOf(s)).toBeUndefined();
    const p = pair();
    tell(p, O);
    go(p, s, WHILE, () => expect(facingOf(p)).toBe(O));
    turned(p.f);
    tell(p);
    go(p, s, 1);
    expect(Math.abs(dirOf(p).x)).not.toBeGreaterThan(FLIP);
    expect(facingOf(p)).toBe(O);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    expect(turned(p.f)).toEqual([]);
  });

  it('(g) the side told is his heading\'s own: taken away, nothing turns and no event is sent', () => {
    const p = pair();
    go(p, toward(S), WHILE);
    tell(p, S);
    go(p, toward(S), 1);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(S));
    turned(p.f);
    tell(p);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(S));
    expect(turned(p.f)).toEqual([]);
  });

  it('(h) aim again: each telling turns him to it and each end of it back to his heading\'s side, one riderTurned a turn; taken away and told again with no step between, nothing turns', () => {
    const p = toldOnARide(S);
    go(p, REST, WHILE);
    turned(p.f);
    for (let i = 0; i < TWO; i++) {
      tell(p);
      go(p, REST, 1);
      expect(facingOf(p)).toBe(S);
      expect(turned(p.f)).toEqual([S]);
      tell(p, O);
      go(p, REST, 1);
      expect(facingOf(p)).toBe(O);
      expect(turned(p.f)).toEqual([O]);
    }
    // Rule 1: "Do not turn on a change of input alone."
    tell(p);
    tell(p, O);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    expect(turned(p.f)).toEqual([]);
  });

  it('(i) a closed gate spends no step: the telling stood on his last whole step and goes under the gate: on the first whole step after it he faces his heading\'s side', () => {
    const p = toldOnARide(S);
    go(p, REST, 1);
    turned(p.f);
    shut(p, WHILE);
    tell(p);
    shut(p, WHILE);
    expect(facingOf(p)).toBe(O);
    go(p, REST, 1);
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([S]);
  });

  it('(j) under the gate the telling goes and is told again: nothing turns', () => {
    const p = toldOnARide(S);
    go(p, REST, 1);
    turned(p.f);
    shut(p, WHILE);
    tell(p);
    shut(p, WHILE);
    tell(p, O);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    expect(turned(p.f)).toEqual([]);
  });
});

describe.each(SIDES)('067, the second case, he rides toward %i: the let-go goes back for a heading and a side was told on a step it looks back over', (S) => {
  const O = other(S);
  const TELLS: readonly number[] = [1, WHILE];
  /** He rides; `tells` steps the other side is told; `after` more steps none is; then he lets go: that one step. */
  function lifted(tells: number, after: number): Pair {
    const p = pair();
    go(p, toward(S), WHILE);
    tell(p, O);
    go(p, toward(S), tells, () => expect(facingOf(p)).toBe(O));
    tell(p);
    // With none told his sideways steering shows its side at once, as ever (R102 (e)).
    go(p, toward(S), after, () => expect(facingOf(p)).toBe(S));
    turned(p.f);
    go(p, REST, 1);
    return p;
  }
  /** The last told step from his last ridden step back to the one supplying the heading, both ends included. */
  const REACHED = TELLS.flatMap((tells) => Array.from({ length: STOP + 1 }, (_, after) => ({ tells, after })));
  /**
   * THE FAR END OF THE REACH, AND WHICH RIDE TELLS IT. Included ("both ends included"): (a) with the last told
   * step `rider_stop_s` steps before his last ridden step, and (c) with a roll of `rider_stop_s` steps: there
   * the one told step looked back over is the very step supplying the heading; a rule leaving that step out
   * keeps the told side. "Not ... even one step farther": NO RIDDEN RIDE CAN TELL A REACH OF EXACTLY ONE STEP
   * MORE. The step after a told step is the first case's: with none told it takes his heading's side wherever
   * his heading has one, so where the supplying step follows a told step either his picture is his heading's
   * side already or his heading has no side, and both rules leave him the same. (b) rides that step and says
   * so. A reach of TWO steps more and of any more is told by (g): a telling, one step straight up with none
   * told, then a creep, which shows no side and heads whole sideways.
   */
  /** One step farther back, and two. */
  const PAST = TELLS.flatMap((tells) => [STOP + 1, STOP + TWO].map((after) => ({ tells, after })));

  it.each(REACHED)('(a) told $tells steps, the last of them $after steps before his last ridden step: he stands facing his heading\'s side: the aim he let go of does not come back', ({ after, tells }) => {
    const p = lifted(tells, after);
    expect(dirOf(p)).toEqual(wayOf(toward(S)));
    expect(facingOf(p)).toBe(S);
    // Where the telling and the ride end on one step, that step turns him, once; else he was turned already.
    expect(turned(p.f)).toEqual(after === 0 ? [S] : []);
    go(p, REST, WHILE + WHILE, () => expect(facingOf(p)).toBe(S));
    expect(turned(p.f)).toEqual([]);
  });

  it.each(PAST)('(b) told $tells steps, the last of them $after steps before his last ridden step: not reached, "not one step farther": as it was', ({ after, tells }) => {
    const p = lifted(tells, after);
    expect(dirOf(p)).toEqual(wayOf(toward(S)));
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([]);
    go(p, REST, WHILE + WHILE, () => expect(facingOf(p)).toBe(S));
    expect(turned(p.f)).toEqual([]);
  });

  it.each(SHORT)('(c) the telling goes as his thumb rolls %i steps toward the told side and lifts: he stands the way he rode and faces that way\'s side, one riderTurned', (n) => {
    const p = pair();
    go(p, toward(S), WHILE);
    tell(p, O);
    go(p, toward(S), WHILE, () => expect(facingOf(p)).toBe(O));
    tell(p);
    go(p, toward(O), n, () => expect(facingOf(p)).toBe(O));
    turned(p.f);
    go(p, REST, 1);
    expect(dirOf(p)).toEqual(wayOf(toward(S)));
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([S]);
    go(p, REST, WHILE + WHILE, () => {
      expect(facingOf(p)).toBe(S);
      expect(dirOf(p)).toEqual(wayOf(toward(S)));
    });
    expect(turned(p.f)).toEqual([]);
  });

  it('(d) a turn of more than rider_stop_s steps after the telling is kept as built: his way and his side are the turn\'s', () => {
    const p = pair();
    go(p, toward(S), WHILE);
    tell(p, O);
    go(p, toward(S), WHILE);
    tell(p);
    go(p, toward(O), STOP + 1, () => expect(facingOf(p)).toBe(O));
    turned(p.f);
    go(p, REST, WHILE + WHILE, () => {
      expect(facingOf(p)).toBe(O);
      expect(dirOf(p)).toEqual(wayOf(toward(O)));
    });
    expect(turned(p.f)).toEqual([]);
  });

  it.each([0, ...SHORT, STOP + 1])('(e) the old vertical control: the heading he keeps is straight up, the telling gone %i steps before he lets go: he keeps the side the telling left him', (after) => {
    const p = pair();
    go(p, toward(S), WHILE);
    tell(p, O);
    go(p, UP, WHILE, () => expect(facingOf(p)).toBe(O));
    tell(p);
    go(p, UP, after, () => expect(facingOf(p)).toBe(O));
    turned(p.f);
    go(p, REST, WHILE + WHILE, () => {
      expect(facingOf(p)).toBe(O);
      expect(dirOf(p)).toEqual(wayOf(UP));
    });
    expect(turned(p.f)).toEqual([]);
  });

  it('(f) the telling stands at the let-go and after: it rules, as before', () => {
    const p = pair();
    go(p, toward(S), WHILE);
    tell(p, O);
    go(p, toward(S), WHILE);
    turned(p.f);
    go(p, REST, WHILE + WHILE, () => {
      expect(facingOf(p)).toBe(O);
      expect(dirOf(p)).toEqual(wayOf(toward(S)));
    });
    expect(turned(p.f)).toEqual([]);
  });

  it.each([STOP + 1, STOP + TWO, WHILE])('(g) a telling past the reach: told on a ride straight up, one step up with none told, then a creep of %i steps toward the side, and the lift: no step looked back over was told: his way goes back and is the creep\'s, his side stays', (n) => {
    const p = pair();
    go(p, toward(O), WHILE);
    go(p, UP, WHILE);
    tell(p, O);
    go(p, UP, 1, () => expect(facingOf(p)).toBe(O));
    tell(p);
    // The first whole step with none told: his heading is straight up and has no side to take (rule 3).
    go(p, UP, 1, () => expect(facingOf(p)).toBe(O));
    // The creep shows no side and no aim was present on the step before it: nothing turns as he creeps.
    go(p, creep(S), n, () => expect(facingOf(p)).toBe(O));
    // All the let-go looks back over is the creep: a ride past the dead zone by its heading, told nothing.
    expect((memory(p.f) ?? []).length).toBe(STOP + 1);
    expect(journey(p.f).length).toBe(STOP + 1);
    expect((memory(p.f) ?? []).every((k) => k.t === undefined)).toBe(true);
    turned(p.f);
    go(p, REST, 1);
    expect(dirOf(p)).toEqual(wayOf(creep(S)));
    expect(facingOf(p)).toBe(O);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    expect(turned(p.f)).toEqual([]);
  });
});

describe.each(SIDES)('067: no side was told on a whole step (his picture against his heading\'s side %i): nothing turns', (S) => {
  const O = other(S);

  it('(a) never told: he stands as he stood', () => {
    const p = against(S);
    go(p, REST, WHILE + WHILE, () => expect(facingOf(p)).toBe(O));
    expect(turned(p.f)).toEqual([]);
    expect(memory(p.f)).toBeUndefined();
  });

  it.each(SIDES)('(b) the side %i told and taken away with no step between: nothing turns, then or after, and nothing is remembered', (told) => {
    const p = against(S);
    tell(p, told);
    tell(p);
    go(p, REST, WHILE, () => {
      expect(facingOf(p)).toBe(O);
      expect(memory(p.f)).toBeUndefined();
    });
    expect(turned(p.f)).toEqual([]);
  });

  it.each(SIDES)('(c) the side %i told and taken away wholly under a closed gate: nothing turns on the return', (told) => {
    const p = against(S);
    shut(p, WHILE);
    tell(p, told);
    shut(p, WHILE);
    tell(p);
    shut(p, WHILE);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    expect(turned(p.f)).toEqual([]);
  });
});

describe.each(SIDES)('067, rule 4, a carry (he rode toward %i): at most the evidence of his last whole step, no journey; no turn in the carry', (S) => {
  const O = other(S);

  it('(a) the side stood told on his last whole step and goes in the wait: he does not turn in the carry; on the first whole step after it he faces his heading\'s side, one riderTurned', () => {
    const p = toldOnARide(S);
    turned(p.f);
    carry(p);
    go(p, REST, 1, () => expect(facingOf(p)).toBe(O));
    tell(p);
    land(p, () => {
      expect(facingOf(p)).toBe(O);
      expect(journey(p.f)).toEqual([]);
    });
    expect(turned(p.f)).toEqual([]);
    go(p, REST, 1);
    expect(dirOf(p)).toEqual(wayOf(toward(S)));
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([S]);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(S));
    expect(turned(p.f)).toEqual([]);
  });

  it.each(SIDES)('(b) the side %i told and taken away wholly inside the wait, none on his last whole step: nothing turns, in the carry or after', (told) => {
    const p = against(S);
    carry(p);
    tell(p, told);
    go(p, REST, 1, () => expect(facingOf(p)).toBe(O));
    tell(p);
    land(p, () => expect(facingOf(p)).toBe(O));
    go(p, REST, WHILE, () => {
      expect(facingOf(p)).toBe(O);
      expect(memory(p.f)).toBeUndefined();
    });
    expect(turned(p.f)).toEqual([]);
  });

  it.each(SHORT)('(c) no journey is looked back at across it: told to the ask, none after; a ride of %i steps after the carry is kept as built, his way and his side', (n) => {
    const p = toldOnARide(S);
    carry(p);
    tell(p);
    land(p, () => expect(facingOf(p)).toBe(O));
    turned(p.f);
    go(p, toward(O), n, () => expect(facingOf(p)).toBe(O));
    go(p, REST, WHILE, () => {
      expect(facingOf(p)).toBe(O);
      expect(dirOf(p)).toEqual(wayOf(toward(O)));
    });
    expect(turned(p.f)).toEqual([]);
  });
});

describe.each(SIDES)('067, rule 4, a lord\'s finish (he rode toward %i): no turn in it; the last told step is kept across it as across a carry', (S) => {
  const O = other(S);
  /** The killing hit, and the level told over by hand after it (no stage of the loop: finish-still.test.ts, (5)). */
  const dying = (p: Pair): void => both(p).forEach((g) => { g.state.boss!.stage = 'dying'; });
  const over = (p: Pair): void => both(p).forEach((g) => { g.state.boss = null; });

  it('(a) his death begins on a told ride and the telling goes in it: he does not turn through the finish and no journey is kept; on the first whole step after it he faces his heading\'s side', () => {
    const p = toldOnARide(S, inAFight);
    turned(p.f);
    dying(p);
    go(p, REST, 1, () => expect(facingOf(p)).toBe(O));
    tell(p);
    go(p, REST, WHILE, () => {
      expect(facingOf(p)).toBe(O);
      expect(journey(p.f)).toEqual([]);
    });
    expect(turned(p.f)).toEqual([]);
    over(p);
    go(p, REST, 1);
    expect(dirOf(p)).toEqual(wayOf(toward(S)));
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([S]);
  });

  it.each(SIDES)('(b) the side %i told and taken away wholly inside the finish, none on his last whole step: nothing turns, in it or after', (told) => {
    const p = against(S, inAFight);
    dying(p);
    tell(p, told);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    tell(p);
    go(p, REST, 1, () => expect(facingOf(p)).toBe(O));
    over(p);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    expect(turned(p.f)).toEqual([]);
  });
});

describe.each(SIDES)('067, rule 4, the memory (he rode toward %i): the last told step is spared, as a step at rest; a state holds it; an old save holds none', (S) => {
  const O = other(S);

  it('(a) a told standstill past the look back holds exactly its last step, at rest, with its side and the telling; his twin holds none; the telling gone, it is gone on that step', () => {
    const p = toldOnARide(S);
    // While a ridden step is still looked back at, the memory is no longer than it ever was.
    go(p, REST, STOP, () => {
      // A memory that is not there falls here by its count, and does not throw.
      expect((memory(p.f) ?? []).length).toBeGreaterThan(0);
      expect((memory(p.f) ?? []).length).toBeLessThanOrEqual(STOP + 1);
      expect(journey(p.f).length).toBeGreaterThan(0);
    });
    go(p, REST, WHILE + WHILE, () => {
      expect(memory(p.f)).toEqual([{ x: 0, y: 0, f: O, t: O }]);
      expect(memory(p.twin)).toBeUndefined();
    });
    tell(p);
    go(p, REST, 1);
    expect(memory(p.f)).toBeUndefined();
    go(p, REST, WHILE, () => expect(memory(p.f)).toBeUndefined());
  });

  it('(b) a copied state: a copy of him at that standstill turns as he does when the telling goes', () => {
    const p = toldOnARide(S);
    go(p, REST, WHILE + WHILE);
    const copy = fixture();
    Object.assign(copy.state.rider, structuredClone(p.f.state.rider));
    Object.assign(copy.state.view, structuredClone(p.f.state.view));
    Object.assign(copy.state.stats, structuredClone(p.f.state.stats));
    copy.state.clock.tick = p.f.state.clock.tick;
    expect(copy.state.rider.facing).toBe(O);
    delete copy.state.rider.faceTold;
    step(copy);
    expect(copy.state.rider.facing).toBe(S);
    expect(turned(copy)).toEqual([S]);
    expect(memory(copy)).toBeUndefined();
  });

  it('(c) a save from before this memory holds none at a told standstill: no history is invented: the telling gone, he keeps the side he has', () => {
    const p = toldOnARide(S);
    go(p, REST, WHILE + WHILE);
    // The state as every save before 067 holds it there: no step of his is remembered.
    delete p.f.state.rider.own['rode'];
    turned(p.f);
    tell(p);
    go(p, REST, WHILE, () => expect(facingOf(p)).toBe(O));
    expect(turned(p.f)).toEqual([]);
  });

  it('(d) the same save taken up, one whole step under the telling, then none: that step was told, and he faces his heading\'s side', () => {
    const p = toldOnARide(S);
    go(p, REST, WHILE + WHILE);
    delete p.f.state.rider.own['rode'];
    go(p, REST, 1, () => expect(facingOf(p)).toBe(O));
    turned(p.f);
    tell(p);
    go(p, REST, 1);
    expect(facingOf(p)).toBe(S);
    expect(turned(p.f)).toEqual([S]);
  });
});
