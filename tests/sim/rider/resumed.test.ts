// ROW O158, THE SEVENTH CLAUSE: THE KNIGHT AT A TAKE-UP FROM THE STORE (the lead's ruling ct131 of Dec 12,
// 2026, 6:28 PM MT, as the contract builder gave it at 6:48 PM MT; work/INTEGRATION.md, "O158, the row for
// the mapper": "THE KNIGHT: keeps what H1 and H4 name (health, build, position, facing, XP, gold, remaining
// safety time, charges); a status on him is dropped.").
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md:
//   l.125, H4: "Resume restores the saved wave clock, health, build, position, facing, XP and gold; no
//     offline simulation." And of a fight: "replay its full warning and start the same boss at full health
//     and the opening phase, not its recorded tell or old helper positions."
//   l.119, H1: "Also keep remaining live safety time ... Do not attempt to save moving attack shots or tell
//     progress for resuming combat."
//   l.265: a call or refresh does not "let a half-resumed strike hit immediately".
// THE DOOR: `resumed?(state, ctx)` of the contract (src/sim/contract/modules.ts, `Resumable`), called by the
// loop's `resumeRide` alone, the rider's first of all (MODULE_NAMES). `resumeSim`, the take-up of one sitting,
// calls no door: it is the witness of each clause here.
// WHAT A STATUS ON HIM IS (my reading, marked as a PICK in src/sim/rider/resumed.ts): what an attack laid on
// him and no line of H1 or H4 names:
//   - a carry that stands (rider.carry: a boss's arch took him and puts him out at another place at a later
//     tick). The fight is made anew at its full warning, so the arch that would put him out is no more;
//   - what he remembers of the hazards (rider.own.words: a cast that is spent, an overlap he is in, the clock
//     of a hazard that lands again). H1 saves no hazard, and a fight made anew counts its casts from the
//     start, so a cast of the new fight would meet the memory of an old one under its number and land no hit.
// WHAT HE KEEPS: his health, place, facing and way, his charges, and every clock of safety that runs: the
// safety after a hit or a rise (rider.safetyUntil, rider.reviveSafetyUntil), the grace of his motion that
// runs with it, the touch's interval (rider.contactUntil) and the start's safety.
// One clause a test, each at the data's own start of the view and at a view of 1 BY NAME (ZOOM_NONE): none is
// a clause of the view.
//   W1. the witness of the carry: in one sitting the carry stands and puts him out at its place on its tick;
//   1.  at a take-up from the store the carry is gone at once, and he stands where he was taken from;
//   2.  and he is never put out at the carry's place: he stands where he stood through its tick and after;
//   3.  the safety the carry held stands to its tick: no hit lands before it, and one lands on it;
//   4.  what he remembers of the hazards is gone whole: a spent cast, an overlap and a clock;
//   W2. the witness of the memory: in one sitting a piece laid under a spent cast's number lands no hit;
//   5.  at a take-up from the store a piece laid under that number lands its hit, once his safety is over;
//   6.  his own keys alone: the state taken up is the save without the two, to the word;
//   7.  a knight with no status is taken up as saved, to the word: health, place, facing, way, charges, the
//       safety after a hit, the grace with it and the touch's interval, all under way;
//   8.  the start's safety, saved while it stands, stands after the take-up;
//   9.  the same save taken up twice gives the same state, and the door sends no event.
// NOT HELD HERE: the other six clauses of the row and the guard of the bed over the real registry (their
// owners'); the app's road (tests/app/resume-from-store-field.test.ts); the field's own clause
// (tests/sim/field/resumed.test.ts); the camera at a fight made anew (the boss's door runs after the
// rider's; the camera follows the fight as it finds it on the first step).
// No number of the game is typed: every span is a setting of the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, createSim, firstRideStart, hashState, resumeRide, resumeSim, stubModules, ticksOf } from '../../../src/sim/index';
import type { Fixture, Hazard, Modules, RiderCarry, RunStart, Sim, SimEvent, State } from '../../../src/sim/index';
import { field } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import { hazard } from './helpers';
import { RIDE_LIMIT_MS } from './ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const SEED = 1;
const TWO = 1 + 1;
const HURT = settingNumber('rider_hurt_radius_L');
const RING_R = settingNumber('boss_arena_radius_L');
/** The safety after a hit, in steps. */
const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
/** Long enough to come to speed and to stand again. */
const RUN_UP = ticksOf(settingNumber('rider_accel_s')) + ticksOf(settingNumber('rider_stop_s'));
/** The safety after he comes out of a carry, as the card names it. */
const GRACE = ticksOf(settingNumber('courtier.arch_arrival_grace_s'));
/** The wait of the carry: a span of the data that is not the grace (the card's own has no setting yet). */
const WAIT = ticksOf(settingNumber('route_probe_step_s'));
/** How far the carry takes him: half a ring's radius. */
const LEAP = RING_R / TWO;
/** The time of the start's safety, in steps. */
const START_SAFE = ticksOf(settingNumber('teach_ride_caption_s'));

/** The two rows of the view these clauses are ridden at: none of them is a clause of the view. */
const VIEWS: readonly (readonly [string, Partial<RunStart>])[] = [
  ['the data\'s own start of the view', {}],
  ['a view of 1, by name (ZOOM_NONE)', { fieldZoomStart: ZOOM_NONE }],
];

/** The registry: the real rider and field; every other module the contract's stub (none has a door `resumed`). */
function modules(): Modules {
  return { ...stubModules(), rider, field };
}
/** A knight who cannot fall (R11, the test's switch), so that a hit more is a hit and no end. */
const start = (view: Partial<RunStart>): RunStart => ({ ...firstRideStart(), keptAlive: true, ...view });

interface Words { spent?: Record<string, number>; over?: string[]; next?: Record<string, number> }
interface Own { words?: Words; graceUntil: number; startSafe?: true }
const own = (state: State): Own => state.rider.own as unknown as Own;
const place = (state: State): { x: number; y: number } => ({ x: state.rider.pos.x, y: state.rider.pos.y });
/** A sim is a fixture to the helpers: a state and its ctx. */
const bed = (sim: Sim): Fixture => sim as unknown as Fixture;
/** A circle over him, as wide as his own hurt circle. */
const over = (sim: Sim, more: Partial<Hazard> = {}): Hazard =>
  hazard(bed(sim), { kind: 'circle', x: sim.state.rider.pos.x, y: sim.state.rider.pos.y, r: HURT }, 'Hit', more);
const types = (events: readonly SimEvent[]): SimEvent['type'][] => events.map((e) => e.type);

/** A ride some steps in: he rode to the right, let go and stands; the start's safety is over; no decision open. */
function standing(view: Partial<RunStart>): Sim {
  const sim = createSim(start(view), SEED, 'computer', modules());
  sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
  for (let i = 0; i < RUN_UP; i++) sim.step();
  sim.step([{ type: 'steer', x: 0, y: 0 }]);
  for (let i = 0; i < RUN_UP; i++) sim.step();
  expect(sim.state.run.overlay).toBeNull();
  expect(sim.state.run.end).toBeNull();
  expect(sim.state.rider.vel).toEqual({ x: 0, y: 0 });
  expect(own(sim.state).startSafe).toBeUndefined();
  return sim;
}

/** The save of a ride in which a carry stands, one step into its wait; and the carry as asked. */
function carried(view: Partial<RunStart>): { saved: State; ask: RiderCarry } {
  const sim = standing(view);
  const now = sim.state.clock.tick;
  const { x, y } = sim.state.rider.pos;
  const ask: RiderCarry = { to: { x, y: y + LEAP }, at: now + WAIT, safeUntil: now + WAIT + GRACE, by: -1, source: 'test-carry' };
  expect(rider.carry(sim.state, sim.ctx, ask)).toBe(true);
  sim.step();
  expect(sim.state.rider.carry).toBeDefined();
  expect(sim.state.clock.tick).toBeLessThan(ask.at);
  return { saved: structuredClone(sim.state), ask };
}

/** Steps until `until` or `most` steps; the steps taken. */
function ride(sim: Sim, most: number, until: (sim: Sim) => boolean = () => false): number {
  let steps = 0;
  while (steps < most && !until(sim)) { sim.step(); steps++; }
  return steps;
}

/** One step; true where a hit landed on it (the count of the hits taken: his health has a floor here, keptAlive). */
function lands(sim: Sim): boolean {
  const before = sim.state.stats.hitsTaken;
  sim.step();
  return sim.state.stats.hitsTaken > before;
}

/**
 * The save of a ride in which he remembers all three: a cast that is spent (a piece of one hit under a number
 * of its own, spent to a tick far off), an overlap he is still in, and the clock of a hazard that lands again.
 * Each hit lands once the safety of the one before is over. `cast` is the spent cast's number.
 */
function remembering(view: Partial<RunStart>): { saved: State; cast: number } {
  const sim = standing(view);
  const far = sim.state.clock.tick + SAFETY * SAFETY;
  const piece = over(sim, { groupUntil: far });
  piece.group = piece.id;
  expect(lands(sim)).toBe(true);
  ride(sim, SAFETY);
  over(sim, { once: false, again: 'overlap' });
  expect(lands(sim)).toBe(true);
  ride(sim, SAFETY);
  over(sim, { once: false, again: { every: SAFETY * SAFETY } });
  expect(lands(sim)).toBe(true);
  const words = own(sim.state).words!;
  expect(Object.keys(words.spent ?? {})).toEqual([String(piece.id)]);
  expect(words.over?.length).toBe(1);
  expect(Object.keys(words.next ?? {}).length).toBe(1);
  expect(sim.state.rider.safetyUntil).toBeLessThan(far);
  return { saved: structuredClone(sim.state), cast: piece.id };
}

/** After a take-up: his safety runs out, then a piece of one hit is laid over him under `cast`'s number; true where its hit lands. */
function pieceLands(sim: Sim, cast: number): boolean {
  // The hazards of before the take-up go, as H1 has it (the other owners' doors; here the test's hand).
  sim.state.hazards = [];
  ride(sim, SAFETY, (s) => s.state.clock.tick >= s.state.rider.safetyUntil);
  expect(sim.state.clock.tick).toBeGreaterThanOrEqual(sim.state.rider.safetyUntil);
  over(sim, { group: cast });
  return lands(sim);
}

/** The save as the rider's clause leaves it: without the carry and without the memory of the hazards. */
function without(saved: State): State {
  const out = structuredClone(saved);
  delete out.rider.carry;
  delete own(out).words;
  return out;
}

describe.each(VIEWS)('O158, the seventh clause: the knight at a take-up from the store; %s', (_name, view) => {
  it('W1, the witness (one sitting, resumeSim): the carry stands and puts him out at its place on its tick', () => {
    const { saved, ask } = carried(view);
    const sim = resumeSim(structuredClone(saved), modules());
    expect(sim.state.rider.carry).toEqual(saved.rider.carry);
    ride(sim, WAIT, (s) => s.state.clock.tick >= ask.at);
    expect(sim.state.clock.tick).toBe(ask.at);
    expect(sim.state.rider.carry).toBeUndefined();
    expect(place(sim.state)).toEqual(ask.to);
  });

  it('1. "a status on him is dropped": at a take-up from the store the carry is gone at once, and he stands where he was taken from', () => {
    const { saved } = carried(view);
    const sim = resumeRide(structuredClone(saved), modules());
    expect(sim.state.rider.carry).toBeUndefined();
    expect(place(sim.state)).toEqual(saved.rider.carry!.from);
    expect(sim.state.rider.prev).toEqual(saved.rider.carry!.from);
    expect(place(sim.state)).toEqual(place(saved));
  });

  it('2. H4, "position": he is never put out at the carry\'s place: he stands where he stood through its tick and the grace after it', () => {
    const { saved, ask } = carried(view);
    const sim = resumeRide(structuredClone(saved), modules());
    const stood = place(saved);
    const away: number[] = [];
    for (let i = 0; i < WAIT + GRACE + RUN_UP; i++) {
      sim.step();
      const at = place(sim.state);
      if (at.x !== stood.x || at.y !== stood.y) away.push(sim.state.clock.tick);
    }
    expect(sim.state.clock.tick).toBeGreaterThan(ask.safeUntil);
    expect(away).toEqual([]);
    expect(place(sim.state)).not.toEqual(ask.to);
  });

  it('3. H1, "remaining live safety time": the safety the carry held stands to its tick: no hit lands before it, and one lands on it', () => {
    const { saved, ask } = carried(view);
    const sim = resumeRide(structuredClone(saved), modules());
    expect(sim.state.rider.safetyUntil).toBe(saved.rider.safetyUntil);
    expect(sim.state.rider.safetyUntil).toBeGreaterThanOrEqual(ask.safeUntil);
    over(sim, { once: false });
    let landedAt = -1;
    for (let i = 0; i < WAIT + GRACE + SAFETY && landedAt < 0; i++) {
      if (lands(sim)) landedAt = sim.state.clock.tick;
    }
    expect(landedAt).toBe(saved.rider.safetyUntil);
  });

  it('4. "a status on him is dropped": what he remembers of the hazards is gone whole: a spent cast, an overlap he was in, the clock of a hazard that lands again', () => {
    const { saved } = remembering(view);
    const sim = resumeRide(structuredClone(saved), modules());
    expect(own(sim.state).words).toBeUndefined();
  });

  it('W2, the witness (one sitting, resumeSim): a piece laid under a spent cast\'s number lands no hit, his safety over', () => {
    const { saved, cast } = remembering(view);
    const sim = resumeSim(structuredClone(saved), modules());
    expect(own(sim.state).words).toEqual(own(saved).words);
    expect(pieceLands(sim, cast)).toBe(false);
  });

  it('5. H4, "start the same boss at full health and the opening phase"; l.265: a piece laid under that number after the take-up lands its hit, once his safety is over', () => {
    const { saved, cast } = remembering(view);
    const sim = resumeRide(structuredClone(saved), modules());
    expect(sim.state.rider.safetyUntil).toBe(saved.rider.safetyUntil);
    expect(pieceLands(sim, cast)).toBe(true);
  });

  it('6. the door\'s rule, "in its own keys alone": the state taken up is the save without the carry and without the memory, to the word', () => {
    for (const saved of [carried(view).saved, remembering(view).saved]) {
      const sim = resumeRide(structuredClone(saved), modules());
      expect(sim.state).toEqual(without(saved));
      expect(sim.state).not.toEqual(saved);
      expect(sim.saved()).toEqual(without(saved));
    }
  });

  it('7. "THE KNIGHT keeps": a knight with no status is taken up as saved, to the word: health, place, facing, way, charges, the safety after a hit, the grace with it, the touch\'s interval', () => {
    const before = standing(view);
    over(before);
    expect(lands(before)).toBe(true);
    const saved = structuredClone(before.state);
    expect(saved.rider.carry).toBeUndefined();
    expect(own(saved).words).toBeUndefined();
    expect(saved.rider.safetyUntil).toBeGreaterThan(saved.clock.tick);
    expect(own(saved).graceUntil).toBe(saved.rider.safetyUntil);
    const sim = resumeRide(structuredClone(saved), modules());
    const r = sim.state.rider;
    expect({ hp: r.hp, maxHp: r.maxHp, pos: r.pos, facing: r.facing, dir: r.dir, reviveLeft: r.reviveLeft })
      .toEqual({ hp: saved.rider.hp, maxHp: saved.rider.maxHp, pos: saved.rider.pos, facing: saved.rider.facing, dir: saved.rider.dir, reviveLeft: saved.rider.reviveLeft });
    expect({ safetyUntil: r.safetyUntil, reviveSafetyUntil: r.reviveSafetyUntil, contactUntil: r.contactUntil, graceUntil: own(sim.state).graceUntil })
      .toEqual({ safetyUntil: saved.rider.safetyUntil, reviveSafetyUntil: saved.rider.reviveSafetyUntil, contactUntil: saved.rider.contactUntil, graceUntil: own(saved).graceUntil });
    expect(sim.state).toEqual(saved);
    expect(hashState(sim.state)).toBe(hashState(saved));
  });

  it('8. H1, "remaining live safety time": the start\'s safety, saved while it stands, stands after the take-up and ends at its own time', () => {
    const before = createSim(start(view), SEED, 'computer', modules());
    before.step();
    expect(own(before.state).startSafe).toBe(true);
    const saved = structuredClone(before.state);
    const sim = resumeRide(structuredClone(saved), modules());
    expect(own(sim.state).startSafe).toBe(true);
    expect(sim.state).toEqual(saved);
    ride(sim, START_SAFE, (s) => own(s.state).startSafe === undefined);
    expect(sim.state.clock.tick).toBe(START_SAFE);
  });

  it('9. the door\'s rules: the same save taken up twice gives the same state, and the door sends no event: the first step tells what a ride with no status tells', () => {
    for (const saved of [carried(view).saved, remembering(view).saved]) {
      const first = resumeRide(structuredClone(saved), modules());
      const second = resumeRide(structuredClone(saved), modules());
      expect(second.state).toEqual(first.state);
      expect(hashState(second.state)).toBe(hashState(first.state));
      const plain = resumeSim(without(saved), modules());
      expect(types(first.step().events)).toEqual(types(plain.step().events));
      expect(hashState(first.state)).toBe(hashState(plain.state));
    }
  });
});
