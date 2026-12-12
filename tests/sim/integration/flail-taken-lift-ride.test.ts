// THE FLAIL'S FIRST PLACE WHERE IT IS TAKEN AT A LET-GO, ON THE REAL LOOP (row O1940 of work/OWED.md, whose
// line names "the Flail's first place" NOT HELD after forward-lift-ride.test.ts). The plan's timing table,
// game-plan/BALANCE-weapons.md l.126, the Flail's row: "Continuous: the ball starts on the facing when the
// weapon is taken and turns clockwise one full circle per `w_flail_period_s`; it never stops." For a starter
// that is the run's first tick, before any let-go (tests/sim/weapons/spiked_flail_clauses.test.ts holds it
// on the weapon's own bed). Here the Flail is TAKEN in the middle of a ride, about a let-go:
// kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 2, "The blade and the forward weapons turn
// with a roll for its ticks and are back on the kept way on the let-go tick", and
// game-plan/GAME-PLAN-systems.md l.92, "Facing is the last direction ridden; he keeps it while standing
// still".
// THE FAULT A PLAYER MEETS, were it otherwise: he picks the Flail on a card as his thumb lifts with a roll,
// and its ball starts off to the side his thumb brushed, not before him where the plan says it starts.
// THE STAGE, the test's own and no rule: the run's starter is the data's own; each LIFT rides a way, rolls a
// quarter turn or a half turn, and lets go (the bed's LiftRider). THE TEST'S HAND, by the contract's own
// door for it (`cards.grant`, "give an item (a new one at rank 1 ...)"), at the head of one step, before
// the knight moves in it, gives him the Flail: as a pick under a hand does before the step that follows.
// Three TAKES: on the last step of the roll (the thumb still down); on the step of the let-go; and on a
// step he stands on, after his time to a halt. Beside each lift two TWINS, taken on the same step: the one
// who rode the lift's way straight and let go on the same step, and the one who rode the turn's way so.
// THE BALL ROUND HIM, read from the state alone: the place of the Flail's one circle less his place, at
// every step from the take to the ride's end. Two are one where they lie no further apart than the
// rounding of the places they were written from (as forward-lift-ride.test.ts reads a way).
// One clause a test:
//   the stage is whole;
//   l.126 with rule 2 and l.92: taken on the step of a let-go whose roll is not kept, or standing after it,
//     the ball round him is the straight twin's at every step from its first: it starts on the kept way;
//   THE RED CONTROL, rule 2's other half ("a turn of more than rider_stop_s steps is kept, as built"): where
//     the turn lasted one step more the ball parts from the straight twin's on its first step, and is the
//     turned twin's at every step;
//   l.126 with rule 2, "turn with a roll for its ticks": taken on a step of the roll, the ball starts on
//     the way he rides that step, the turned twin's; and, as l.126 says of its turning ("one full circle
//     per `w_flail_period_s`; it never stops"), it is the turned twin's still at every step through the
//     let-go and the standstill: a ball once started is turned by no let-go;
//   and the bed's guards on every such ride, each beside its straight twin's.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// NOT HELD HERE: a Flail taken on a card at a real hand (the hand's draw is not the test's to choose; the
// thumb under a hand is held by hand-lift-ride.test.ts); its second rank and its evolved form taken so;
// the Comet Flail made at a chest; what the ball strikes; a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, the weapon is named by its data id, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { catalogue, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { Ctx, InputBody, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Starter = RunStart['loadout']['starter'];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;

/** The Flail, by its data id (BALANCE-weapons.md l.126, l.238). */
const FLAIL: Starter = 'spiked_flail';
/** The starters of the Armoury, in the catalogue's order. */
const STARTERS = catalogue['Armoury and build IDs']!.order;
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the turn: twice his time to full ride and to a halt, so he rode his way for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps of a ride of this file: half the time of the first caption. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) / TWO;
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The two turns of a lift: a quarter turn (a thumb's roll) and a half turn (a stick that swings past its middle). */
const TURNS: readonly (readonly [string, (way: Steer) => Steer])[] = [
  ['a quarter turn', (way) => ({ type: 'steer', x: -way.y + NONE, y: way.x })],
  ['a half turn', (way) => ({ type: 'steer', x: -way.x + NONE, y: -way.y + NONE })],
];
/** The rolls that are not kept: the least, one step, and the most, the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The roll that is kept: one step more. */
const KEPT_ROLL = STOP + ONCE;
/** The takes: the world's tick of the step at whose head the Flail is given, for a roll of so many steps. */
const TAKES = {
  /** The last step of the roll: the thumb is still down. */
  inTheRoll: (roll: number): number => RIDE + roll,
  /** The step of the let-go: the first with no steer. */
  atTheLetGo: (roll: number): number => RIDE + roll + ONCE,
  /** A step he stands on: past his time to a halt after the let-go. */
  standing: (roll: number): number => RIDE + roll + STOP + TWO,
} as const;
type Take = keyof typeof TAKES;
const AFTER: readonly Take[] = ['atTheLetGo', 'standing'];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];

/** The ball round him on one tick: its place less his, and the size of the places that was written from. */
interface Round { dx: number; dy: number; reach: number }
/** What a ride of this file met. */
interface Met {
  name: string; letGoAt: number; gaveAt: number; before: number;
  /** The Flail's circles seen on each tick; the ball round him on each tick it was one. */
  count: Map<number, number>; ball: Map<number, Round>; vel: Map<number, string>;
  faults: number; firstFault: string; ridden: number;
}

/** The real modules with the stage's hand at the head of the step whose tick is `takeAt`: it gives the Flail through the cards' own door and writes nothing else. */
function staged(takeAt: number): { modules: Modules; stage: { gaveAt: number; before: number } } {
  const real = buildModules();
  const stage = { gaveAt: NO_TICK, before: NONE };
  const modules: Modules = {
    ...real,
    director: {
      ...real.director,
      spawn(state: State, ctx: Ctx): void {
        if (stage.gaveAt === NO_TICK && state.clock.tick === takeAt && state.run.phase === 'live') {
          stage.gaveAt = state.clock.tick;
          stage.before = state.shapes.filter((s) => s.weapon === FLAIL).length;
          real.cards.grant(state, ctx, FLAIL);
        }
        real.director.spawn(state, ctx);
      },
    },
  };
  return { modules, stage };
}

/** One ride on the real modules: `way` for RIDE steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands; the Flail given at the head of the step `takeAt`. */
function rideOf(view: string, st: RunStart, way: Steer, turn: Steer | null, roll: number, take: Take): Met {
  const count = new Map<number, number>();
  const ball = new Map<number, Round>();
  const vel = new Map<number, string>();
  const { modules, stage } = staged(TAKES[take](roll));
  const rider = new LiftRider(way, RIDE, turn, roll, (state: State) => {
    const tick = state.clock.tick;
    if (count.has(tick)) return;
    const him = state.rider.pos;
    const circles = state.shapes.flatMap((s) => (s.weapon === FLAIL && s.shape.kind === 'circle' ? [s.shape] : []));
    count.set(tick, circles.length);
    vel.set(tick, `${state.rider.vel.x},${state.rider.vel.y}`);
    const c = circles[NONE];
    if (circles.length === ONCE && c !== undefined) ball.set(tick, { dx: c.x - him.x, dy: c.y - him.y, reach: Math.abs(c.x) + Math.abs(c.y) + Math.abs(him.x) + Math.abs(him.y) });
  });
  const name = `${view}, the way ${way.x},${way.y}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y}`} for ${roll}, taken ${take}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: st, capSteps: STEPS, modules });
  return { name, letGoAt: rider.letGoAt, gaveAt: stage.gaveAt, before: stage.before, count, ball, vel, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** The straight rides, each ridden once: a twin of many lifts. */
const twins = new Map<string, Met>();
function twinOf(view: string, st: RunStart, way: Steer, roll: number, take: Take): Met {
  const key = `${view} ${way.x},${way.y} ${roll} ${take}`;
  if (!twins.has(key)) twins.set(key, rideOf(view, st, way, null, roll, take));
  return twins.get(key)!;
}

/** A lift and its twins: the knight who rolled; the one who rode his way straight; the one who rode the turn's way straight. */
interface Trio { name: string; take: Take; roll: number; lift: Met; straight: Met; turned: Met }

/** Every lift of a roll and a take, at both views, each beside its twins. */
function triosOf(roll: number, take: Take): Trio[] {
  return VIEWS.flatMap(([view, st]) => WAYS.flatMap((way) => TURNS.map(([, turn]): Trio => {
    const lift = rideOf(view, st, way, turn(way), roll, take);
    return { name: lift.name, take, roll, lift, straight: twinOf(view, st, way, roll, take), turned: twinOf(view, st, turn(way), roll, take) };
  })));
}

/** The rides of this file, ridden once at the first asking. */
interface Rides { notKept: Trio[]; kept: Trio[]; inRoll: Trio[] }
let ridden: Rides | null = null;
function rides(): Rides {
  if (ridden === null) {
    ridden = {
      notKept: AFTER.flatMap((take) => ROLLS.flatMap((roll) => triosOf(roll, take))),
      kept: AFTER.flatMap((take) => triosOf(KEPT_ROLL, take)),
      inRoll: ROLLS.flatMap((roll) => triosOf(roll, 'inTheRoll')),
    };
  }
  return ridden;
}
const every = (r: Rides): Trio[] => [...r.notKept, ...r.kept, ...r.inRoll];

/** The ticks of a ride from its take to its last asking (he is asked before each step: the last on the tick before the ride's last step). */
function ticksFrom(m: Met): number[] {
  const out: number[] = [];
  for (let tick = m.gaveAt; tick < m.ridden; tick += ONCE) out.push(tick);
  return out;
}

/** How far two balls of one tick lie apart round their knights, over the most that rounding can part them: no more than ONCE where they are one. */
function apart(a: Met, b: Met, tick: number): number {
  const [p, q] = [a.ball.get(tick), b.ball.get(tick)];
  if (p === undefined || q === undefined) throw new Error(`${a.name}: no one ball to read on the tick ${tick}`);
  const gap = Math.abs(p.dx - q.dx) + Math.abs(p.dy - q.dy);
  return gap === NONE ? NONE : gap / (Number.EPSILON * (p.reach + q.reach));
}
/** The widest gap of a ride to a twin, over its ticks. */
const widest = (a: Met, b: Met): number => Math.max(...ticksFrom(a).map((tick) => apart(a, b, tick)));

describe('the Flail taken at a let-go, on the real loop: its ball starts on the facing, which at a let-go is the kept way', () => {
  it('the stage is whole: the Flail is a starter of the Armoury and not the run\'s first; every knight was given it once, on his take\'s step, carried none before, and showed one ball on every step from it; every lift let go on its twins\' step; the takes fell where they are named', () => {
    const R = rides();
    expect(STARTERS).toContain(FLAIL);
    expect(FLAIL).not.toBe(start.loadout.starter);
    const lifts = VIEWS.length * WAYS.length * TURNS.length;
    expect([R.notKept.length, R.kept.length, R.inRoll.length]).toEqual([AFTER.length * ROLLS.length * lifts, AFTER.length * lifts, ROLLS.length * lifts]);
    for (const t of every(R)) {
      for (const m of [t.lift, t.straight, t.turned]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.letGoAt, m.name).toBe(RIDE + t.roll);
        expect([m.gaveAt, m.before], m.name).toEqual([TAKES[t.take](t.roll), NONE]);
        // None before the take, and one ball on every step from it to the ride's end.
        expect([...m.count.entries()].filter(([tick, n]) => n !== (tick < m.gaveAt ? NONE : ONCE)), m.name).toEqual([]);
        expect(ticksFrom(m).length, m.name).toBeGreaterThan(STOP);
        expect(m.count.has(m.ridden - ONCE), m.name).toBe(true);
        // Where the take fell: he rode on the step before a take in the roll and at the let-go, and stood on the step before a take standing.
        expect(m.vel.get(m.gaveAt - ONCE) === `${NONE},${NONE}`, m.name).toBe(t.take === 'standing');
      }
    }
    console.log(`  the Flail taken at a let-go: ${R.notKept.length} lifts of ${ROLLS.join(' and ')} steps and ${R.kept.length} of ${KEPT_ROLL}, taken on the let-go's step and standing; ${R.inRoll.length} lifts taken on the roll's last step; ${twins.size} straight twins; ${VIEWS.length} views; ${STEPS} steps a ride`);
  });

  it('l.126 with rule 2 and l.92: taken on the step of a let-go whose roll is not kept, or standing after it, the ball round him is the straight twin\'s at every step from its first: it starts on the kept way', () => {
    let most = NONE;
    let read = NONE;
    for (const t of rides().notKept) {
      const gap = widest(t.lift, t.straight);
      most = Math.max(most, gap);
      read += ticksFrom(t.lift).length;
      expect(gap, t.name).toBeLessThanOrEqual(ONCE);
      // And so that the clause is held by the rule and not by a ball that reads no way: the turned twin's ball lies elsewhere on its first step.
      expect(apart(t.lift, t.turned, t.lift.gaveAt), t.name).toBeGreaterThan(ONCE);
    }
    console.log(`  taken at a let-go that is not kept: ${read} steps read; the widest gap to the straight twin's ball is ${most} of what rounding allows`);
  });

  it('THE RED CONTROL: a turn of one step more than rider_stop_s is kept: the ball parts from the straight twin\'s on its first step and is the turned twin\'s at every step', () => {
    for (const t of rides().kept) {
      expect(apart(t.lift, t.straight, t.lift.gaveAt), t.name).toBeGreaterThan(ONCE);
      expect(widest(t.lift, t.turned), t.name).toBeLessThanOrEqual(ONCE);
    }
  });

  it('l.126 with rule 2, "turn with a roll for its ticks": taken on a step of the roll the ball starts on the way he rides that step, the turned twin\'s, and is the turned twin\'s still at every step through the let-go and the standstill: no let-go turns a ball once started', () => {
    let read = NONE;
    for (const t of rides().inRoll) {
      // The take was a step of the roll, and the let-go came after it.
      expect(t.lift.gaveAt, t.name).toBe(t.lift.letGoAt);
      expect(widest(t.lift, t.turned), t.name).toBeLessThanOrEqual(ONCE);
      expect(apart(t.lift, t.straight, t.lift.gaveAt), t.name).toBeGreaterThan(ONCE);
      read += ticksFrom(t.lift).length;
    }
    console.log(`  taken on a step of the roll: ${read} steps read, the ball the turned twin's on each`);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    for (const t of every(rides())) for (const m of [t.lift, t.straight, t.turned]) expect([m.name, m.faults, m.firstFault], m.name).toEqual([m.name, NONE, '']);
  });
});
