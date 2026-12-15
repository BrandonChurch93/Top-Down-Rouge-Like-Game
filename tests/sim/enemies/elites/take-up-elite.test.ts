// H4, THE ELITES AT A TAKE-UP: NO DEAD ELITE COMES BACK, AND A LIVING ONE COMES BACK ONCE WITH HIS HEALTH.
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md l.125, H4: "Respawn them with their matching saved type and
//   current health, and keep the encounter cursor so no dead elite comes back."
//   l.121, H2 (what a save is): the loop keeps the state of its last checkpoint (`saved()` of the sim), and a
//   checkpoint of live play is made every run_checkpoint_s where no other falls.
// THE ROW: O158 (work/OWED.md l.2882, by the lead's word) builds H4; the lead's order idle23 of Dec 12, 2026,
//   11:36 PM MT asks for this sentence by name: "a ride saved after an elite is dead, taken up by the new door, and he does not come
//   again; and one saved while an elite lives, and he comes back once with his health."
// THE DOOR: `resumeRide` of the loop (src/sim/loop/sim.ts), which takes the state up and calls `resumed` of
//   each module once. The cursor is the state's own: `state.director.eliteSlot` ("The index of the next elite
//   slot", src/sim/contract/types.ts), beside the wave clock and the director's own list of who lives.
// HOW IT RIDES: the real loop and the real modules whole (createSim, buildModules), the first level as the
//   data starts it, ridden by the bed's own kiter (EveryTickRider of ../../integration/bed), the knight kept
//   alive by the start's own switch (`keptAlive`). The first elite comes by the level's own hour, by the
//   director's own hand; nothing is named due by the test, but in the control. A SAVE IS THE LOOP'S OWN: the
//   state of a checkpoint, as `saved()` gives it on the step that made one; it is taken up by `resumeRide` on
//   modules built anew, as the app takes a ride from the store.
// One clause a test, each at the data's own view and at a view of 1 by name:
//   1. saved after the first elite is dead (killed by the enemies' own door `kill`, with the knight's starter
//      weapon, and the next checkpoint taken once he is off the list): at the take-up no elite stands and the
//      cursor is as saved; the ride goes on to the next elite's own hour: the dead one's slot never arrives
//      again, no body of his number stands on any tick, nobody is said to return, never more elites stand
//      than have arrived since, and the one arrival is the next slot's, after which the cursor has moved on;
//   2. saved while he lives (hurt by the enemies' own door `damage` on the tick he arrives, so that his
//      health is not his whole health, and the next checkpoint taken): at the take-up ONE elite stands, he,
//      with his number, his kind and the health of the save; and the ride goes on as in clause 1: his slot
//      does not arrive again, never more elites stand than he and those arrived since.
//   3. THE CONTROL, at a view of 1: the save of clause 1 taken up by modules whose director names the dead
//      elite's slot due once more on its first step (as ./real-loop.ts names a slot due): the same watch
//      says that his slot arrived again. It shows that the watch of clauses 1 and 2 can see a dead elite
//      come back; it holds nothing of the game.
//   4. THE SECOND CONTROL, at a view of 1 (floor reader 9's remark of Dec 12, 2026, 11:57 PM MT: clause 2
//      had none and was seen red by no ride): the save of clause 2 taken up by modules whose enemies heal
//      every elite whole after their own door `resumed`: the same compare tells him from the save, by his
//      health alone. It shows that the compare of clause 2 can see a health that is not the save's; it
//      holds nothing of the game.
// NOT HELD HERE: where a body stands after a take-up (tests/sim/director/resumed.test.ts); what the enemies
//   drop of a body (tests/sim/enemies/resumed.test.ts); an elite withdrawn at a boss's warning and held in
//   `state.director.heldElites` at the save; a slot due and not yet arrived at the save; the app's road.
// A loop here has a bound: every step is counted against the bed's own cap (CAP_STEPS), and a wait for an
// elite ends at the next slot's hour on the wave clock. No number of the game is typed: each is read by name.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildData, buildModules, createSim, firstRideStart, resumeRide, ticksOf } from '../../../../src/sim/index';
import type { Enemy, Modules, RunStart, Sim, State } from '../../../../src/sim/index';
import { BED_SEEDS, CAP_STEPS, EveryTickRider } from '../../integration/bed';

/** The time a test of this file may take: a test's own clock, no number of the game. Each rides the real loop. */
const LIMIT_MS = 240_000;

const data = buildData();
const start = firstRideStart(data);
const level = data.level(start.level);
/** The seed of the rides and of their riders: a seed of the bed, no number of the game. */
const SEED = BED_SEEDS[0];
/** Places in the level's list of elite slots: the first, the one after it, the one after that. */
const FIRST = 0;
const NEXT = FIRST + 1;
const AFTER_NEXT = NEXT + 1;
/** A share of the test's own: how much of his whole health the living elite is hurt by before the save. */
const HURT = 1 / 2;

/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];

/** The hour of a slot on the wave clock, in ticks. The bed's guard: the level has that slot. */
function hourOf(slot: number): number {
  const s = level.eliteTimesS[slot];
  if (s === undefined) throw new Error(`The level ${start.level} has no elite slot ${slot}: this test is not laid for it`);
  return ticksOf(s);
}

const isElite = (e: Enemy): boolean => e.owner === 'enemies' && !e.gone && (e.form === 'elite' || e.form === 'namedElite');
const elitesOf = (state: State): Enemy[] => state.enemies.filter(isElite);
/** What a body IS, as a save keeps it (H4: "their matching saved type and current health"). */
const kept = (e: Enemy) => ({ id: e.id, body: e.body, role: e.role, hpClass: e.hpClass, form: e.form, hp: e.hp, maxHp: e.maxHp });

/** A ride and what it showed of its elites. */
class Ride {
  readonly state: State;
  private readonly rider = new EveryTickRider(SEED);
  private steps = 0;
  /** The elites that arrived in this ride, in order. */
  readonly arrivals: { slot: number; id: number; tick: number }[] = [];
  /** What this ride showed against the sentence: nothing where it holds. */
  readonly against: string[] = [];

  /**
   * `met`: the slots whose elite had arrived before this ride began (none in a ride from its start);
   * `dead`: the numbers of the elites dead before it began; `standing`: how many elites stood when it began.
   */
  constructor(readonly sim: Sim, private readonly met: readonly number[] = [], private readonly dead: readonly number[] = [], private readonly standing = 0) {
    this.state = sim.state;
  }

  /** One step of the loop. True when it made a checkpoint. `why`: what the ride waits for, said if the cap is reached. */
  step(why: string): boolean {
    if (this.steps >= CAP_STEPS) throw new Error(`The ride reached the bed's cap of ${CAP_STEPS} steps while it waited for ${why}`);
    this.steps += 1;
    const { state } = this;
    const report = this.sim.step(this.rider.inputs(state));
    for (const ev of report.events) {
      if (ev.type === 'eliteArrived') {
        this.arrivals.push({ slot: ev.slot, id: ev.id, tick: state.clock.tick });
        if (this.met.includes(ev.slot)) this.against.push(`the elite of slot ${ev.slot} arrived again`);
      }
      if (ev.type === 'eliteReturned') this.against.push('an elite was said to return, and none was withdrawn');
    }
    if (state.enemies.some((e) => this.dead.includes(e.id))) this.against.push('a body with a dead elite\'s number stood on the list');
    if (elitesOf(state).length > this.standing + this.arrivals.length) this.against.push('more elites stood than those of the save and those arrived since');
    return report.checkpoints.length > 0;
  }

  /** Ride until the elite of that slot has arrived; the wait ends at the hour of the slot after it. */
  until(slot: number): { slot: number; id: number; tick: number } {
    const end = hourOf(slot + 1);
    for (;;) {
      const here = this.arrivals.find((a) => a.slot === slot);
      if (here !== undefined) return here;
      if (this.state.clock.wave >= end) throw new Error(`The elite of slot ${slot} had not arrived when the wave clock reached the hour of slot ${slot + 1}`);
      this.step(`the elite of slot ${slot}`);
    }
  }
}

interface Save {
  /** The state of the checkpoint. */
  state: State;
  /** The first elite: his number. */
  id: number;
}

/** A ride from its start to the first checkpoint after the first elite is dead and off the list. */
function savedDead(from: RunStart): Save {
  const ride = new Ride(createSim(from, SEED, 'computer', buildModules()));
  const first = ride.until(FIRST);
  ride.sim.modules.enemies.kill(ride.state, ride.sim.ctx, first.id, ride.state.meta.start.loadout.starter);
  for (;;) {
    const made = ride.step('a checkpoint after the first elite\'s death');
    if (made && !ride.state.enemies.some((e) => e.id === first.id)) break;
  }
  // The bed's guards: he alone has arrived, and the save lies before the next elite's hour.
  expect(ride.arrivals.map((a) => a.slot)).toEqual([FIRST]);
  expect(ride.state.clock.wave).toBeLessThan(hourOf(NEXT));
  return { state: ride.sim.saved(), id: first.id };
}

/** A ride from its start to the first checkpoint after the first elite has arrived and been hurt, he living. */
function savedLiving(from: RunStart): Save {
  const ride = new Ride(createSim(from, SEED, 'computer', buildModules()));
  const first = ride.until(FIRST);
  const he = (): Enemy | undefined => elitesOf(ride.state).find((e) => e.id === first.id);
  const body = he();
  if (body === undefined) throw new Error('The first elite did not stand on the list on the tick he arrived');
  ride.sim.modules.enemies.damage(ride.state, ride.sim.ctx, { enemyId: body.id, amount: body.maxHp * HURT, weapon: ride.state.meta.start.loadout.starter, crit: false });
  for (;;) {
    const made = ride.step('a checkpoint while the first elite lives');
    if (he() === undefined) throw new Error('The first elite died before a checkpoint was made: this ride is not the one the clause asks for');
    if (made) break;
  }
  expect(ride.arrivals.map((a) => a.slot)).toEqual([FIRST]);
  expect(ride.state.clock.wave).toBeLessThan(hourOf(NEXT));
  return { state: ride.sim.saved(), id: first.id };
}

/** The game's modules with the director naming that slot due once more, on its first step. */
function namedDueAgain(slot: number): Modules {
  const built = buildModules();
  let told = false;
  return {
    ...built,
    director: {
      ...built.director,
      spawn(state, ctx) {
        if (!told) {
          told = true;
          state.due.elites.push(slot);
        }
        built.director.spawn(state, ctx);
      },
    },
  };
}

/** The game's modules with the enemies healing every elite whole at a take-up, after their own door. */
function healedAtTakeUp(): Modules {
  const built = buildModules();
  return {
    ...built,
    enemies: {
      ...built.enemies,
      resumed(state, ctx) {
        built.enemies.resumed?.(state, ctx);
        for (const e of elitesOf(state)) e.hp = e.maxHp;
      },
    },
  };
}

describe.each(VIEWS)('H4, the elites at a take-up, at %s (game-plan/GAME-PLAN-exact-rules.md l.125)', (_view, from) => {
  it('a ride saved after its first elite is dead and taken up from the store: he does not come again, and the next elite is the next slot\'s', () => {
    const save = savedDead(from);
    expect(elitesOf(save.state), 'the save holds no elite').toEqual([]);
    expect(save.state.director.eliteSlot, 'the cursor of the save stands past his slot').toBe(NEXT);

    const after = new Ride(resumeRide(structuredClone(save.state), buildModules()), [FIRST], [save.id], 0);
    expect(elitesOf(after.state), 'no elite stands at the take-up').toEqual([]);
    expect(after.state.director.eliteSlot, 'the cursor is as saved').toBe(save.state.director.eliteSlot);

    const next = after.until(NEXT);
    expect(after.against).toEqual([]);
    expect(after.arrivals.map((a) => a.slot), 'one elite arrived after the take-up, the next slot\'s').toEqual([NEXT]);
    expect(next.id, 'he is a new body').not.toBe(save.id);
    expect(after.state.director.eliteSlot, 'the cursor moved on').toBe(AFTER_NEXT);
  }, LIMIT_MS);

  it('a ride saved while its first elite lives and taken up from the store: he comes back once, with his number, his kind and the health of the save', () => {
    const save = savedLiving(from);
    const was = elitesOf(save.state).map(kept);
    expect(was.map((e) => e.id), 'the save holds him and no other elite').toEqual([save.id]);
    const his = was[0]!;
    // The bed's guard: his health in the save is not his whole health, so that "current health" is told from it.
    expect(his.hp).toBeGreaterThan(0);
    expect(his.hp).toBeLessThan(his.maxHp);

    const after = new Ride(resumeRide(structuredClone(save.state), buildModules()), [FIRST], [], was.length);
    expect(elitesOf(after.state).map(kept), 'he stands at the take-up, once, as saved').toEqual(was);
    expect(after.state.enemies.filter((e) => e.id === save.id).length, 'one body bears his number').toBe(1);
    expect(after.state.director.eliteSlot, 'the cursor is as saved').toBe(save.state.director.eliteSlot);

    after.until(NEXT);
    expect(after.against).toEqual([]);
    expect(after.arrivals.map((a) => a.slot), 'one elite arrived after the take-up, the next slot\'s').toEqual([NEXT]);
    expect(after.state.director.eliteSlot, 'the cursor moved on').toBe(AFTER_NEXT);
  }, LIMIT_MS);
});

describe('H4, the elites at a take-up: the controls', () => {
  it('the save of a dead elite taken up by modules that name his slot due once more: the watch says that he arrived again', () => {
    const [, from] = VIEWS[VIEWS.length - 1]!;
    const save = savedDead(from);
    const after = new Ride(resumeRide(structuredClone(save.state), namedDueAgain(FIRST)), [FIRST], [save.id], 0);
    const end = hourOf(NEXT);
    while (after.against.length === 0 && after.state.clock.wave < end) after.step('the control\'s elite');
    expect(after.against[0]).toBe(`the elite of slot ${FIRST} arrived again`);
  }, LIMIT_MS);

  it('the save of a living elite taken up by modules that heal him whole: the compare says a health that is not the save\'s, and nothing else', () => {
    const [, from] = VIEWS[VIEWS.length - 1]!;
    const save = savedLiving(from);
    const was = elitesOf(save.state).map(kept);
    const after = resumeRide(structuredClone(save.state), healedAtTakeUp());
    const now = elitesOf(after.state).map(kept);
    expect(now, 'the compare of clause 2 is not blind to his health').not.toEqual(was);
    expect(now, 'his health alone differs').toEqual(was.map((e) => ({ ...e, hp: e.maxHp })));
  }, LIMIT_MS);
});
