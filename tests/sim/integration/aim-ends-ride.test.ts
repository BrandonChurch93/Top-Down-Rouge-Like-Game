// O4492 (addendum 067, the lead's working pick of Dec 18, 2026): THE AIM TAKEN AWAY, ON THE REAL LOOP.
//
// WHAT IS ASKED (067, rules 1 to 7): only whole rider steps count. A side told and still there wins. Where a
// side was told on the whole step before and is gone on this one, he shows the side of his way (rider.dir,
// where it lies past facing_flip_deadzone), decided once, with one `riderTurned` for a change. At a let-go
// that goes back under 046, a side told on any kept step from the one that gives the heading through the
// last before the let-go, both ends counted and not one step farther, does the same. A closed gate spends
// no rider step: a telling taken away under it turns him on the first whole step behind it; one made and
// taken away wholly between two steps never turns him. A warning already made never moves; a new warning
// reads the side he really shows. `resumeSim` keeps the warning recorded; H4's `resumeRide` makes a whole
// new warning at the saved facing, before any input takes the telling away.
//
// WHAT THIS FILE IS: rides of the real modules stepped by hand through the real loop (createSim, step,
// resumeSim, resumeRide), its real inputs (steer, face, pause, resume, freeze, thaw) and its real gate. No
// turn is played by the test: what he shows is read from the state the loop leaves.
//
// RED AND GREEN ON MAIN BEFORE THE CURE (each its own case; the word stands in each title):
//   RED:   (a) the clear at a standstill; (b) the let-go inside the look back; (c) the first whole step
//          behind a gate; (f) the two twins behind the clear; (g) a warning ON and AFTER the clear; (h) the
//          two take-ups behind the clear.
//   GREEN: the bed; a way with no side; the twin never told; (b) one step farther; (c) under the gate and
//          the gate alone; (d) told again with no step between; (e) told and gone with no step between;
//          (f) the twins one, call for call; (g) a warning BEFORE the clear and the three under a telling
//          that stands; (h) the two take-ups as they are made and their warnings through the clear.
//
// NO NUMBER OF THE GAME IS TYPED HERE: the steps come from the settings by name, the fight from the level by
// its name. Every loop says its count and fails on nought.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, buildModules, createSim, resumeRide, resumeSim, ticksOf } from '../../../src/sim/index';
import type { InputBody, Sim, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, level, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Side = State['rider']['facing'];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The two sides of his picture, as the state writes them: names of the state, no number of the game. */
const RIGHT: Side = 1;
const LEFT: Side = -1;
const SIDES: readonly Side[] = [RIGHT, LEFT];
/** The events counted (src/sim/contract/events.ts). */
const TURNED = 'riderTurned';
const WARNED = 'bossWarning';
/** The look back of the let-go, in his steps. */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before anything is asked: twice his time to full ride and to a halt. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps he stands so that the look back holds no ridden step, and the steps watched behind a moment. */
const LONG = STOP + TWO;
/** The calls a decision nobody asked may take to close: a bound, not a figure of the rule. */
const WAIT = ticksOf(settingNumber('teach_ride_caption_s'));
/** The dead zone of his picture, and a creep of whole grid parts well inside it. */
const DEAD = settingNumber('facing_flip_deadzone');
const CREEP = Math.floor((DEAD * STEER_GRID) / TWO);
/** The fight of the warning cases, found in the level by its name. */
const BOAR = 'Giant Boar Raider';
const FIGHT = level.fights.findIndex((fight) => JSON.stringify(fight).includes(BOAR));
/** How long he stood before a side was told: at once behind the let-go, and past the look back. */
const RESTS: readonly number[] = [NONE, LONG];
/** How many whole steps a side was told: a tap, and around the look back. */
const TOLD: readonly number[] = [ONCE, STOP, STOP + ONCE, STOP + TWO];

const LET_GO: Steer = { type: 'steer', x: NONE, y: NONE };
const CLEAR: InputBody = { type: 'face' };
const steer = (side: Side): Steer => ({ type: 'steer', x: side * STEER_GRID, y: NONE });
const creep = (side: Side): Steer => ({ type: 'steer', x: side * CREEP, y: NONE });
const tell = (side: Side): InputBody => ({ type: 'face', side });
const other = (side: Side): Side => (side === RIGHT ? LEFT : RIGHT);
const name = (side: Side): string => (side === RIGHT ? 'right' : 'left');

/** The two gates of the loop a page closes and opens by an input. */
interface Gate {
  readonly word: string;
  readonly close: InputBody;
  readonly open: InputBody;
}
const GATES: readonly Gate[] = [
  { word: 'a Pause', close: { type: 'pause' }, open: { type: 'resume' } },
  { word: 'the window frozen', close: { type: 'freeze' }, open: { type: 'thaw' } },
];

/** A ride stepped by hand: the sim, the bed's standing rider for a decision nobody asked, and what was counted. */
interface Ride {
  readonly sim: Sim;
  readonly stand: StandRider;
  /** The calls spent on a decision nobody asked. */
  unasked: number;
  /** The events `riderTurned` since the ride was taken in hand. */
  turns: number;
  /** The events `bossWarning` since the ride was taken in hand. */
  warned: number;
}

/** A ride of the bed's first-ride start on fresh modules, or a sim taken up, in the test's hand. */
function begin(sim: Sim = createSim(start, BED_SEEDS[NONE], 'computer', buildModules())): Ride {
  return { sim, stand: new StandRider(), unasked: NONE, turns: NONE, warned: NONE };
}

/** One call of the loop; true when a whole step ran. */
function call(ride: Ride, inputs: readonly InputBody[] = []): boolean {
  const report = ride.sim.step(inputs);
  ride.turns += report.events.filter((event) => event.type === TURNED).length;
  ride.warned += report.events.filter((event) => event.type === WARNED).length;
  return report.worldTick;
}

/** One whole step with these inputs. A decision nobody asked is answered by the bed's standing rider, and counted. */
function whole(ride: Ride, inputs: readonly InputBody[] = []): void {
  let ran = call(ride, inputs);
  let waited = NONE;
  while (!ran) {
    if (ride.sim.state.run.overlay === null) throw new Error('the gate is closed, no decision stands and a whole step was looked for');
    if (waited >= WAIT) throw new Error('a decision nobody asked does not close');
    waited += ONCE;
    ride.unasked += ONCE;
    ran = call(ride, ride.stand.inputs(ride.sim.state));
  }
}

/** One call under a gate looked for closed. */
function closed(ride: Ride, inputs: readonly InputBody[]): void {
  if (call(ride, inputs)) throw new Error('a whole step ran where the gate was looked for closed');
}

const rider = (ride: Ride): State['rider'] => ride.sim.state.rider;
/** The side of a way, where it lies past the dead zone; null where it has none. */
const sideOf = (x: number): Side | null => (x > DEAD ? RIGHT : x < -DEAD ? LEFT : null);
const way = (ride: Ride): Side | null => sideOf(rider(ride).dir.x);
const resting = (ride: Ride): boolean => rider(ride).vel.x === NONE && rider(ride).vel.y === NONE;

/** His facing on each of the next `more` whole steps, nothing asked. */
function facings(ride: Ride, more: number): Side[] {
  const seen: Side[] = [];
  for (let i = NONE; i < more; i++) {
    whole(ride);
    seen.push(rider(ride).facing);
  }
  return seen;
}

/** He rides to `side` for RIDE steps, lets go and stands `rest` whole steps more. None is told. */
function stood(side: Side, rest: number): Ride {
  const ride = begin();
  whole(ride, [steer(side)]);
  for (let i = ONCE; i < RIDE; i++) whole(ride);
  whole(ride, [LET_GO]);
  for (let i = NONE; i < rest; i++) whole(ride);
  return ride;
}

/** The same, and then the other side is told for `steps` whole steps. */
function told(side: Side, rest: number, steps: number): Ride {
  const ride = stood(side, rest);
  whole(ride, [tell(other(side))]);
  for (let i = ONCE; i < steps; i++) whole(ride);
  return ride;
}

/**
 * He rides to `side` for RIDE steps with the other side told from the first; the telling is last there on
 * the ridden step `back` before his last ridden step; then he lets go. What he shows at the let-go and on
 * the LONG steps behind it, and his turns from the telling's end on.
 */
function lifted(side: Side, back: number): { seen: Side[]; turned: number } {
  const ride = begin();
  const last = RIDE - back;
  whole(ride, [steer(side), tell(other(side))]);
  for (let i = TWO; i <= last; i++) whole(ride);
  const before = ride.turns;
  for (let i = last + ONCE; i <= RIDE; i++) whole(ride, i === last + ONCE ? [CLEAR] : []);
  whole(ride, back === NONE ? [LET_GO, CLEAR] : [LET_GO]);
  return { seen: [rider(ride).facing, ...facings(ride, LONG)], turned: ride.turns - before };
}

/** What a gate closed over a ride showed: under it call by call, and on the whole steps behind it. */
interface Gated {
  under: Side[];
  turnedUnder: number;
  behind: Side[];
  turnedBehind: number;
  /** The calls a decision nobody asked took in these steps: none is looked for. */
  asked: number;
}

/** The gate closes, each of `inside` is one call under it, the gate opens on a whole step, LONG steps follow. */
function gated(ride: Ride, gate: Gate, inside: readonly (readonly InputBody[])[]): Gated {
  const asked = ride.unasked;
  const before = ride.turns;
  const under: Side[] = [];
  closed(ride, [gate.close]);
  under.push(rider(ride).facing);
  for (const inputs of inside) {
    closed(ride, inputs);
    under.push(rider(ride).facing);
  }
  const turnedUnder = ride.turns - before;
  whole(ride, [gate.open]);
  const behind = [rider(ride).facing, ...facings(ride, LONG)];
  return { under, turnedUnder, behind, turnedBehind: ride.turns - before - turnedUnder, asked: ride.unasked - asked };
}

/** He rides to the other side, lets go and stands past the look back, then creeps to `side` inside the dead zone. None is told. */
function crept(side: Side): Ride {
  const ride = stood(other(side), LONG);
  whole(ride, [creep(side)]);
  for (let i = ONCE; i < RIDE; i++) whole(ride);
  return ride;
}

/** A told standstill and its twin, taken up by resumeSim from a copy of the state. */
function twins(side: Side): { ride: Ride; twin: Ride; held: unknown[] } {
  const ride = told(side, LONG, STOP);
  const held = [rider(ride).faceTold ?? null, rider(ride).facing, way(ride), resting(ride)];
  const twin = begin(resumeSim(JSON.parse(JSON.stringify(ride.sim.state)) as State, buildModules()));
  return { ride, twin, held };
}

/** The test's hand lays the warning of the level's Giant Boar Raider due: the loop's step 14 asks the boss for it on the next whole step. */
function dueNow(ride: Ride): void {
  const state = ride.sim.state;
  if (state.run.phase !== 'live' || state.run.overlay !== null || state.boss !== null || state.due.bossWarning !== null) {
    throw new Error('the warning cannot be laid due here');
  }
  state.due.bossWarning = FIGHT;
}

/** The side the warning that stands took, read from the fight's own bag; a word where there is none. */
function marked(ride: Ride): Side | string {
  const fight = ride.sim.state.boss;
  if (fight === null) return 'no fight stands';
  const side = (fight.own as { side?: unknown }).side;
  return side === RIGHT ? RIGHT : side === LEFT ? LEFT : `no side in the bag: ${JSON.stringify(side)}`;
}

/** The tick the warning that stands ends. */
function until(ride: Ride): number {
  const fight = ride.sim.state.boss;
  if (fight === null) throw new Error('no fight stands');
  return fight.warningUntil;
}

/**
 * A save inside a warning: he stands faced to `side`, none told, and the warning is made; then the other
 * side is told for STOP whole steps; the state is written out and taken up twice, by resumeSim and by H4's
 * resumeRide.
 */
function taken(side: Side): { held: unknown[]; end: number; pure: Ride; anew: Ride } {
  const ride = stood(side, LONG);
  dueNow(ride);
  whole(ride);
  const made = marked(ride);
  const end = until(ride);
  whole(ride, [tell(other(side))]);
  for (let i = ONCE; i < STOP; i++) whole(ride);
  const held = [ride.warned, made, marked(ride), rider(ride).facing, rider(ride).faceTold ?? null];
  const save = JSON.stringify(ride.sim.state);
  const pure = begin(resumeSim(JSON.parse(save) as State, buildModules()));
  const anew = begin(resumeRide(JSON.parse(save) as State, buildModules()));
  return { held, end, pure, anew };
}

describe('O4492 (067): the aim taken away, on the real loop', () => {
  it('GREEN, the bed of this file: he rides to a side, lets go and shows it, his way with it; told the other side he shows that, turned once, his way kept', () => {
    expect(STOP).toBeGreaterThan(ONCE);
    expect(CREEP).toBeGreaterThan(NONE);
    expect(FIGHT).toBeGreaterThanOrEqual(NONE);
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    for (const side of SIDES) {
      for (const rest of RESTS) {
        const ride = stood(side, rest);
        const first = [rider(ride).facing, way(ride), rider(ride).faceTold ?? null];
        const before = ride.turns;
        whole(ride, [tell(other(side))]);
        seen.push([...first, rider(ride).facing, way(ride), ride.turns - before]);
        wanted.push([side, side, null, other(side), side, ONCE]);
      }
    }
    expect(seen.length).toBe(SIDES.length * RESTS.length);
    expect(seen.length).toBeGreaterThan(NONE);
    expect(seen).toEqual(wanted);
  });

  it('RED before the cure, (a): a side told at a standstill and taken away: he shows the side of his way on the first whole step behind it and on, turned once', () => {
    const faults: string[] = [];
    let tried = NONE;
    for (const side of SIDES) {
      for (const rest of RESTS) {
        for (const steps of TOLD) {
          const ride = told(side, rest, steps);
          const before = ride.turns;
          whole(ride, [CLEAR]);
          const seen = [rider(ride).facing, ...facings(ride, LONG)];
          const turned = ride.turns - before;
          tried += ONCE;
          if (seen.some((facing) => facing !== side) || turned !== ONCE) {
            faults.push(`his way ${name(side)}, stood ${rest}, told ${steps}: he shows ${seen.map(name).join(' ')}, turned ${turned}`);
          }
        }
      }
    }
    expect(tried).toBe(SIDES.length * RESTS.length * TOLD.length);
    expect(tried).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('GREEN, the control of (a): a way straight up or down has no side: the telling taken away turns nothing', () => {
    const faults: string[] = [];
    let tried = NONE;
    for (const y of [STEER_GRID, -STEER_GRID]) {
      for (const steps of [ONCE, STOP + TWO]) {
        const ride = begin();
        whole(ride, [{ type: 'steer', x: NONE, y }]);
        for (let i = ONCE; i < RIDE; i++) whole(ride);
        whole(ride, [LET_GO]);
        for (let i = NONE; i < LONG; i++) whole(ride);
        const had = rider(ride).facing;
        const none = way(ride);
        whole(ride, [tell(other(had))]);
        for (let i = ONCE; i < steps; i++) whole(ride);
        const before = ride.turns;
        whole(ride, [CLEAR]);
        const seen = [rider(ride).facing, ...facings(ride, LONG)];
        const turned = ride.turns - before;
        tried += ONCE;
        if (none !== null || seen.some((facing) => facing !== other(had)) || turned !== NONE) {
          faults.push(`steer y ${y}, told ${steps}: the side of his way ${String(none)}, he shows ${seen.map(name).join(' ')} where ${name(other(had))} was told, turned ${turned}`);
        }
      }
    }
    expect(tried).toBe(TWO * TWO);
    expect(faults).toEqual([]);
  });

  it('GREEN, the twin never told: the same way on every whole step as the one told and cleared, and the side of his way shown from the let-go on, no turn', () => {
    const faults: string[] = [];
    let compared = NONE;
    for (const side of SIDES) {
      const script: (readonly InputBody[])[] = [[steer(side)]];
      for (let i = ONCE; i < RIDE; i++) script.push([]);
      script.push([LET_GO]);
      for (let i = NONE; i < LONG; i++) script.push([]);
      const from = script.length;
      script.push([tell(other(side))]);
      for (let i = ONCE; i < STOP; i++) script.push([]);
      script.push([CLEAR]);
      for (let i = NONE; i < LONG; i++) script.push([]);
      const toldOne = begin();
      const never = begin();
      let before = NONE;
      script.forEach((inputs, at) => {
        if (at === from) before = never.turns;
        whole(toldOne, inputs);
        whole(never, inputs.filter((input) => input.type !== 'face'));
        compared += ONCE;
        const ways = [JSON.stringify(rider(toldOne).dir), JSON.stringify(rider(never).dir)];
        if (ways[NONE] !== ways[ONCE]) faults.push(`his way ${name(side)}, step ${at}: the ways ${ways.join(' and ')}`);
        if (at >= from && rider(never).facing !== side) faults.push(`his way ${name(side)}, step ${at}: the twin never told shows ${name(rider(never).facing)}`);
      });
      if (never.turns - before !== NONE) faults.push(`his way ${name(side)}: the twin never told turned ${never.turns - before}`);
    }
    expect(compared).toBe(SIDES.length * (RIDE + ONCE + LONG + STOP + ONCE + LONG));
    expect(compared).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('RED before the cure, (b): a side told on a ride and gone on a kept step of the let-go, both ends counted: he shows the side of his way at the let-go and at rest, turned once since the telling', () => {
    const faults: string[] = [];
    let tried = NONE;
    for (const side of SIDES) {
      for (let back = NONE; back <= STOP; back++) {
        const { seen, turned } = lifted(side, back);
        tried += ONCE;
        if (seen.some((facing) => facing !== side) || turned !== ONCE) {
          faults.push(`his way ${name(side)}, last told ${back} before his last ridden step: he shows ${seen.map(name).join(' ')}, turned ${turned}`);
        }
      }
    }
    expect(tried).toBe(SIDES.length * (STOP + ONCE));
    expect(tried).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('GREEN, the control of (b): a side told on a ride and gone one step farther than the look back: the let-go keeps the side of his way, turned once since the telling', () => {
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    for (const side of SIDES) {
      const far = lifted(side, STOP + ONCE);
      seen.push([far.seen.every((facing) => facing === side), far.seen.length, far.turned]);
      wanted.push([true, ONCE + LONG, ONCE]);
    }
    expect(seen.length).toBe(SIDES.length);
    expect(seen).toEqual(wanted);
  });

  it('GREEN, (c) under the gate: a telling taken away under a closed gate turns nothing while it is closed, and no decision opens there', () => {
    const faults: string[] = [];
    let tried = NONE;
    for (const gate of GATES) {
      for (const side of SIDES) {
        const got = gated(told(side, LONG, STOP), gate, [[CLEAR], []]);
        tried += ONCE;
        if (got.under.some((facing) => facing !== other(side)) || got.turnedUnder !== NONE || got.asked !== NONE) {
          faults.push(`${gate.word}, his way ${name(side)}: under it he shows ${got.under.map(name).join(' ')}, turned ${got.turnedUnder}, calls of a decision ${got.asked}`);
        }
      }
    }
    expect(tried).toBe(GATES.length * SIDES.length);
    expect(tried).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('RED before the cure, (c) behind the gate: he shows the side of his way on the first whole step behind the gate and on, turned once', () => {
    const faults: string[] = [];
    let tried = NONE;
    for (const gate of GATES) {
      for (const side of SIDES) {
        const got = gated(told(side, LONG, STOP), gate, [[CLEAR], []]);
        tried += ONCE;
        if (got.behind.some((facing) => facing !== side) || got.turnedBehind !== ONCE) {
          faults.push(`${gate.word}, his way ${name(side)}: behind it he shows ${got.behind.map(name).join(' ')}, turned ${got.turnedBehind}`);
        }
      }
    }
    expect(tried).toBe(GATES.length * SIDES.length);
    expect(tried).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('GREEN, the control of (c): a gate closed and opened with the telling standing keeps the told side, under it and behind it', () => {
    const faults: string[] = [];
    let tried = NONE;
    for (const gate of GATES) {
      for (const side of SIDES) {
        const got = gated(told(side, LONG, STOP), gate, [[], []]);
        tried += ONCE;
        if ([...got.under, ...got.behind].some((facing) => facing !== other(side)) || got.turnedUnder !== NONE || got.turnedBehind !== NONE) {
          faults.push(`${gate.word}, his way ${name(side)}: he shows ${[...got.under, ...got.behind].map(name).join(' ')}, turned ${got.turnedUnder} and ${got.turnedBehind}`);
        }
      }
    }
    expect(tried).toBe(GATES.length * SIDES.length);
    expect(tried).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('GREEN, (d): taken away and told again with no whole step between, in one call and under each gate: the told side stands and nothing turns', () => {
    const faults: string[] = [];
    let tried = NONE;
    for (const side of SIDES) {
      const one = told(side, LONG, STOP);
      const before = one.turns;
      whole(one, [CLEAR, tell(other(side))]);
      const seen = [rider(one).facing, ...facings(one, LONG)];
      tried += ONCE;
      if (seen.some((facing) => facing !== other(side)) || one.turns - before !== NONE) {
        faults.push(`in one call, his way ${name(side)}: he shows ${seen.map(name).join(' ')}, turned ${one.turns - before}`);
      }
      for (const gate of GATES) {
        const got = gated(told(side, LONG, STOP), gate, [[CLEAR], [tell(other(side))]]);
        tried += ONCE;
        if ([...got.under, ...got.behind].some((facing) => facing !== other(side)) || got.turnedUnder !== NONE || got.turnedBehind !== NONE) {
          faults.push(`${gate.word}, his way ${name(side)}: he shows ${[...got.under, ...got.behind].map(name).join(' ')}, turned ${got.turnedUnder} and ${got.turnedBehind}`);
        }
      }
    }
    expect(tried).toBe(SIDES.length * (ONCE + GATES.length));
    expect(tried).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('GREEN, (e): on a creep inside the dead zone, his picture to one side and his way to the other, none told: a side told and taken away with no whole step between turns nothing', () => {
    const faults: string[] = [];
    let tried = NONE;
    for (const side of SIDES) {
      for (const said of SIDES) {
        const one = crept(side);
        const first = [rider(one).facing, way(one), rider(one).faceTold ?? null];
        const before = one.turns;
        whole(one, [tell(said), CLEAR]);
        const seen = [rider(one).facing, ...facings(one, LONG)];
        tried += ONCE;
        if (JSON.stringify(first) !== JSON.stringify([other(side), side, null])) faults.push(`in one call, his way ${name(side)}: the creep stands as ${JSON.stringify(first)}`);
        if (seen.some((facing) => facing !== other(side)) || one.turns - before !== NONE) {
          faults.push(`in one call, his way ${name(side)}, ${name(said)} told: he shows ${seen.map(name).join(' ')}, turned ${one.turns - before}`);
        }
        for (const gate of GATES) {
          const got = gated(crept(side), gate, [[tell(said)], [CLEAR]]);
          tried += ONCE;
          if ([...got.under, ...got.behind].some((facing) => facing !== other(side)) || got.turnedUnder !== NONE || got.turnedBehind !== NONE) {
            faults.push(`${gate.word}, his way ${name(side)}, ${name(said)} told: he shows ${[...got.under, ...got.behind].map(name).join(' ')}, turned ${got.turnedUnder} and ${got.turnedBehind}`);
          }
        }
      }
    }
    expect(tried).toBe(SIDES.length * SIDES.length * (ONCE + GATES.length));
    expect(tried).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('GREEN, (f) the twins: a state copied at a told standstill holds the telling, and taken up by resumeSim it is one with the ride, call for call, on the same inputs', () => {
    const faults: string[] = [];
    const held: unknown[][] = [];
    const wanted: unknown[][] = [];
    let compared = NONE;
    for (const side of SIDES) {
      const pair = twins(side);
      held.push(pair.held);
      wanted.push([other(side), other(side), side, true]);
      compared += ONCE;
      if (pair.ride.sim.hash() !== pair.twin.sim.hash()) faults.push(`his way ${name(side)}: the two differ at the take-up`);
      const script: (readonly InputBody[])[] = [[], [CLEAR]];
      for (let i = NONE; i < LONG; i++) script.push([]);
      script.forEach((inputs, at) => {
        const ran = [call(pair.ride, inputs), call(pair.twin, inputs)];
        compared += ONCE;
        if (ran[NONE] !== ran[ONCE] || pair.ride.sim.hash() !== pair.twin.sim.hash()) faults.push(`his way ${name(side)}, call ${at}: the two differ (whole steps ${ran.join(' and ')})`);
      });
    }
    expect(compared).toBe(SIDES.length * (ONCE + TWO + LONG));
    expect(compared).toBeGreaterThan(NONE);
    expect(held).toEqual(wanted);
    expect(faults).toEqual([]);
  });

  it('RED before the cure, (f) behind the clear: the ride and its twin of resumeSim both show the side of his way on the first whole step behind the clear, each turned once', () => {
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    for (const side of SIDES) {
      const pair = twins(side);
      const before = pair.ride.turns;
      whole(pair.ride, [CLEAR]);
      whole(pair.twin, [CLEAR]);
      seen.push([rider(pair.ride).facing, rider(pair.twin).facing, pair.ride.turns - before, pair.twin.turns]);
      wanted.push([side, side, ONCE, ONCE]);
    }
    expect(seen.length).toBe(SIDES.length);
    expect(seen).toEqual(wanted);
  });

  it('GREEN, (g) BEFORE: a warning of the Giant Boar Raider made while the telling stood keeps the told side when the telling goes and on', () => {
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    for (const side of SIDES) {
      const ride = told(side, LONG, STOP);
      dueNow(ride);
      whole(ride);
      const made = marked(ride);
      whole(ride, [CLEAR]);
      const behind = [marked(ride)];
      for (let i = NONE; i < LONG; i++) {
        whole(ride);
        behind.push(marked(ride));
      }
      seen.push([ride.warned, made, behind.every((mark) => mark === other(side)), behind.length]);
      wanted.push([ONCE, other(side), true, ONCE + LONG]);
    }
    expect(seen.length).toBe(SIDES.length);
    expect(seen).toEqual(wanted);
  });

  it('RED before the cure, (g) ON: a warning of the Giant Boar Raider made on the very step the telling goes reads the side of his way', () => {
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    for (const side of SIDES) {
      const ride = told(side, LONG, STOP);
      dueNow(ride);
      whole(ride, [CLEAR]);
      seen.push([ride.warned, marked(ride)]);
      wanted.push([ONCE, side]);
    }
    expect(seen.length).toBe(SIDES.length);
    expect(seen).toEqual(wanted);
  });

  it('RED before the cure, (g) AFTER: a warning of the Giant Boar Raider made on the step behind the one the telling went reads the side of his way', () => {
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    for (const side of SIDES) {
      const ride = told(side, LONG, STOP);
      whole(ride, [CLEAR]);
      dueNow(ride);
      whole(ride);
      seen.push([ride.warned, marked(ride)]);
      wanted.push([ONCE, side]);
    }
    expect(seen.length).toBe(SIDES.length);
    expect(seen).toEqual(wanted);
  });

  it('GREEN, the control of (g): at the same three moments with the telling standing, the warning reads the told side', () => {
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    const moments = [NONE, ONCE, TWO];
    for (const side of SIDES) {
      for (const moment of moments) {
        const ride = told(side, LONG, STOP);
        for (let i = NONE; i < moment; i++) whole(ride);
        dueNow(ride);
        whole(ride);
        seen.push([ride.warned, marked(ride)]);
        wanted.push([ONCE, other(side)]);
      }
    }
    expect(seen.length).toBe(SIDES.length * moments.length);
    expect(seen).toEqual(wanted);
  });

  it('GREEN, (h) the take-ups: a state saved inside a warning, a side told since: resumeSim keeps the warning as recorded, its side and its end; resumeRide makes one anew at the saved facing, ending later, told once', () => {
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    for (const side of SIDES) {
      const { held, end, pure, anew } = taken(side);
      const first = [marked(pure), until(pure) === end, marked(anew), until(anew) > end];
      whole(pure);
      whole(anew);
      seen.push([...held, ...first, pure.warned, anew.warned]);
      wanted.push([ONCE, side, side, other(side), other(side), side, true, other(side), true, NONE, ONCE]);
    }
    expect(seen.length).toBe(SIDES.length);
    expect(seen).toEqual(wanted);
  });

  it('GREEN, (h) through the clear: on like inputs each warning stands where the take-up left it, the recorded one at its side and the new one at the saved facing', () => {
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    for (const side of SIDES) {
      const { pure, anew } = taken(side);
      whole(pure, [CLEAR]);
      whole(anew, [CLEAR]);
      const marks = [[marked(pure)], [marked(anew)]];
      for (let i = NONE; i < LONG; i++) {
        whole(pure);
        whole(anew);
        marks[NONE]!.push(marked(pure));
        marks[ONCE]!.push(marked(anew));
      }
      seen.push([marks[NONE]!.every((mark) => mark === side), marks[ONCE]!.every((mark) => mark === other(side)), marks[NONE]!.length + marks[ONCE]!.length]);
      wanted.push([true, true, TWO * (ONCE + LONG)]);
    }
    expect(seen.length).toBe(SIDES.length);
    expect(seen).toEqual(wanted);
  });

  it('RED before the cure, (h) behind the clear: on like inputs the take-up of resumeSim and the take-up of resumeRide both show the side of his way on the first whole step behind the clear, each turned once', () => {
    const seen: unknown[][] = [];
    const wanted: unknown[][] = [];
    for (const side of SIDES) {
      const { pure, anew } = taken(side);
      whole(pure, [CLEAR]);
      whole(anew, [CLEAR]);
      seen.push([rider(pure).facing, rider(anew).facing, pure.turns, anew.turns]);
      wanted.push([side, side, ONCE, ONCE]);
    }
    expect(seen.length).toBe(SIDES.length);
    expect(seen).toEqual(wanted);
  });
});
