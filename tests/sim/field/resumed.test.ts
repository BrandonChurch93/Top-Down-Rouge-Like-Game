// ROW O158, THE SEVENTH CLAUSE, THE FIELD'S PART: THE STILLWATER PHIAL'S THAW AT A TAKE-UP FROM THE STORE
// (the lead's ruling ct131 of Dec 12, 2026, 6:28 PM MT, as the contract builder gave it at 6:48 PM MT: "Your
// doors are `rider.resumed` and `field.resumed`, called first and second"; work/INTEGRATION.md, "O158, the
// row for the mapper", clause 2: of every body "its strike in progress, a status on it and a knock on it are
// dropped").
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.125, H4 ("Resume restores the saved wave clock, health,
// build, position, facing, XP and gold"), l.119, H1 ("Do not attempt to save moving attack shots or tell
// progress for resuming combat"); game-plan/GAME-PLAN-systems.md l.127 (the Phial "Freezes ordinary enemies on
// screen"); SOUND.md, P011 ("The 2.0 s freeze from the Phial ends and the enemies move again").
// THE FIELD'S ONE KEY OF A STATUS: `field.own.thawAt`, the tick at which the Phial's freeze is over and the
// field sends `freezeEnded` (Contract 3, R7), the cue of P011. At a take-up from the store every body is laid
// anew at the screen's edge with no status on it, so nothing is frozen and nothing moves again: the time is
// dropped, and no event is sent for it, at the door or after (the field's reading, marked as a PICK in
// src/sim/field/index.ts; the same reading as at a level's clearing and at a run's end, contract3.test.ts).
// EVERYTHING ELSE OF THE FIELD STANDS AS SAVED: what lies on the ground, what flies to him, the chests, the
// solids and their barriers (a raiser lowers its own at its own door), the gold and the XP.
// `resumeSim`, the take-up of one sitting, calls no door: it is the witness.
// One clause a test, each at the data's own start of the view and at a view of 1 BY NAME (ZOOM_NONE): none is
// a clause of the view.
//   W.  the witness: in one sitting the time stands, and `freezeEnded` is sent once, on its tick;
//   1.  at a take-up from the store the time is gone at once;
//   2.  and `freezeEnded` is sent on no step after, through the freeze's whole time and as long again;
//   3.  the field's own key alone: the state taken up is the save without the time, to the word;
//   4.  a field with no thaw under way is taken up as saved, to the word and to the hash;
//   5.  the same save taken up twice gives the same state, and the door sends no event.
// No number of the game is typed: every span is a setting of the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, createSim, firstRideStart, hashState, resumeRide, resumeSim, stubModules, ticksOf } from '../../../src/sim/index';
import type { Modules, RunStart, Sim, SimEvent, State } from '../../../src/sim/index';
import { PICKUP, field } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const SEED = 1;
const TWO = 1 + 1;
/** The Phial's freeze, in steps. */
const FREEZE = ticksOf(settingNumber('phial_freeze_s'));
/** Long enough to come to speed and to stand again. */
const RUN_UP = ticksOf(settingNumber('rider_accel_s')) + ticksOf(settingNumber('rider_stop_s'));

/** The two rows of the view these clauses are ridden at: none of them is a clause of the view. */
const VIEWS: readonly (readonly [string, Partial<RunStart>])[] = [
  ['the data\'s own start of the view', {}],
  ['a view of 1, by name (ZOOM_NONE)', { fieldZoomStart: ZOOM_NONE }],
];

/** The registry: the real rider and field; every other module the contract's stub (none has a door `resumed`). */
function modules(): Modules {
  return { ...stubModules(), rider, field };
}
const start = (view: Partial<RunStart>): RunStart => ({ ...firstRideStart(), ...view });
const own = (state: State): { thawAt?: number } => state.field.own as unknown as { thawAt?: number };
const types = (events: readonly SimEvent[]): SimEvent['type'][] => events.map((e) => e.type);

/** A ride some steps in: he rode to the right, let go and stands; no decision open. */
function standing(view: Partial<RunStart>): Sim {
  const sim = createSim(start(view), SEED, 'computer', modules());
  sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
  for (let i = 0; i < RUN_UP; i++) sim.step();
  sim.step([{ type: 'steer', x: 0, y: 0 }]);
  for (let i = 0; i < RUN_UP; i++) sim.step();
  expect(sim.state.run.overlay).toBeNull();
  expect(sim.state.run.end).toBeNull();
  expect(own(sim.state).thawAt).toBeUndefined();
  return sim;
}

/** The save of a ride in which he touched a Phial one step ago: the thaw's time stands, the freeze's whole time ahead less that step. */
function frozen(view: Partial<RunStart>): State {
  const sim = standing(view);
  field.place(sim.state, sim.ctx, { kind: 'pickup', pos: { ...sim.state.rider.pos }, pickup: PICKUP.phial, amount: 0 });
  const taken = sim.step().events;
  expect(taken.some((e) => e.type === 'pickupCollected' && e.kind === PICKUP.phial)).toBe(true);
  expect(own(sim.state).thawAt).toBe(sim.state.clock.tick + FREEZE);
  return structuredClone(sim.state);
}

/** `steps` steps; the ticks on which `freezeEnded` was sent. */
function thaws(sim: Sim, steps: number): number[] {
  const at: number[] = [];
  for (let i = 0; i < steps; i++) {
    if (sim.step().events.some((e) => e.type === 'freezeEnded')) at.push(sim.state.clock.tick);
  }
  return at;
}

/** The save as the field's clause leaves it: without the thaw's time. */
function without(saved: State): State {
  const out = structuredClone(saved);
  delete own(out).thawAt;
  return out;
}

describe.each(VIEWS)('O158, the seventh clause, the field\'s part: the Phial\'s thaw at a take-up from the store; %s', (_name, view) => {
  it('W, the witness (one sitting, resumeSim): the time stands, and freezeEnded is sent once, on its tick', () => {
    const saved = frozen(view);
    const sim = resumeSim(structuredClone(saved), modules());
    expect(own(sim.state).thawAt).toBe(own(saved).thawAt);
    expect(thaws(sim, FREEZE * TWO)).toEqual([own(saved).thawAt]);
    expect(own(sim.state).thawAt).toBeUndefined();
  });

  it('1. "a status ... dropped": at a take-up from the store the thaw\'s time is gone at once', () => {
    const saved = frozen(view);
    const sim = resumeRide(structuredClone(saved), modules());
    expect(own(sim.state).thawAt).toBeUndefined();
  });

  it('2. P011, "the enemies move again", with no body frozen: freezeEnded is sent on no step after the take-up, through the freeze\'s whole time and as long again', () => {
    const saved = frozen(view);
    const sim = resumeRide(structuredClone(saved), modules());
    expect(thaws(sim, FREEZE * TWO)).toEqual([]);
    expect(sim.state.clock.tick).toBeGreaterThan(own(saved).thawAt!);
  });

  it('3. the door\'s rule, "in its own keys alone": the state taken up is the save without the thaw\'s time, to the word', () => {
    const saved = frozen(view);
    const sim = resumeRide(structuredClone(saved), modules());
    expect(sim.state).toEqual(without(saved));
    expect(sim.state).not.toEqual(saved);
    expect(sim.saved()).toEqual(without(saved));
  });

  it('4. H4: a field with no thaw under way is taken up as saved, to the word and to the hash', () => {
    const saved = structuredClone(standing(view).state);
    const sim = resumeRide(structuredClone(saved), modules());
    expect(sim.state).toEqual(saved);
    expect(sim.state.field).toEqual(saved.field);
    expect(hashState(sim.state)).toBe(hashState(saved));
  });

  it('5. the door\'s rules: the same save taken up twice gives the same state, and the door sends no event: the first step tells what a ride with no thaw tells', () => {
    const saved = frozen(view);
    const first = resumeRide(structuredClone(saved), modules());
    const second = resumeRide(structuredClone(saved), modules());
    expect(second.state).toEqual(first.state);
    expect(hashState(second.state)).toBe(hashState(first.state));
    const plain = resumeSim(without(saved), modules());
    expect(types(first.step().events)).toEqual(types(plain.step().events));
    expect(hashState(first.state)).toBe(hashState(plain.state));
  });
});
