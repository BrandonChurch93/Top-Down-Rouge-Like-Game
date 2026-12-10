// What of the second hand stands at a middle boss's warning and at its clearing of the field (the mapper's
// rows O958 and O1088, as one test: the lead's order of Dec 4, 2026, 9:30 PM MT: "a Sand Ridge standing when
// the field is cleared: its crest falls with its mark; and a cleared shot of an elite is told as ended").
//
// THE PLAN'S LINES.
//  - game-plan/ENEMIES-elites.md l.19, Boss withdrawal (LR4): "The instant a boss or lord `boss_warning_s`
//    3.00 s warning begins ... every living elite halts, cancels any in-progress attack tell, active ground
//    hazard, rally link or pending summon, and withdraws".
//  - Each elite's own line of it: l.235, the Obsidian Scarab-Guard, "cancels charge, fissure and any active
//    Sand Ridge"; l.169, the Bile-Belly Troll, "cancels stampede, belch and active trail puddles"; l.103, the
//    Alpha Dire Wolf, "halts any lunge chain, clears marks"; l.135, the Elder Briar Witch, "cancels pending
//    hexes or summons"; l.267, the Sun-Priestess, "clears all rally links and active orbs".
//  - game-plan/ENEMIES-bosses.md l.60, "At 1.0 s: the field clears"; l.72, "Enemy shots and harmful ground
//    marks still on screen vanish, and marks not yet released are dropped. Only ordinary enemies die."
//  - game-plan/ENEMIES-behaviours.md l.517, "Drop pending or live land effects on an arena boundary or stage
//    end, not merely because their source gets hit"; l.565, "At solid expiry collision drops immediately".
//
// THE FAULT THIS FILE WAS WRITTEN RED FOR (MEASURED on 495ca0f2, Dec 4, 2026, 10:15 PM MT, before the mend:
// 7 tests, 5 failed, 2 passed; the two green were the Sun-Priestess's orb and the dead Scarab-Guard's ridge):
// what a card leaves to the ground to outlive its body (`own.stays`: a Sand Ridge, a Troll's pool, a snag, the
// glyph warned where two hex bolts cross) was not let go by the hand when its elite withdrew: the ridge stood
// on with its crest, live or still a bracket, the pool lay live after him, the snag and the glyph too.
//
// WHAT IT DOES NOT HOLD. No shot of an elite is on the field at the clearing in the game: a living elite's
// are cancelled on the warning's first tick, a second before it, and a dead elite's went with him. So "a
// cleared shot of an elite" has no ride to stand on; the two cases of a shot here hold that it is gone on
// the first tick and that no end is told of it, then or on any tick to the lock.
//
// HOW IT RIDES. The real loop and the real modules (createSim, buildModules). Four things are the test's:
//  - the level's first elite is made due on the ride's first tick, by the loop's own word of it
//    (State.due.elites, written before the director's step), so that he arrives by the director's own hand on
//    a field that is still thin, and the director holds him as its own for the withdrawal;
//  - the knight waits where he stands, so that the elite comes into his card's range (the bed's every-tick
//    rider keeps away from every body and no card of the elite ever begins), and answers what is asked of him
//    (a reward's choice) as that rider does; while a Sand Ridge's bracket shows he rides straight away from
//    it, so that nothing stands on it when it packs ("recheck no rider or ground body overlaps",
//    ENEMIES-behaviours.md l.564);
//  - his health is kept whole on every tick, so that no ride ends before its state is reached;
//  - where a ridge is to stand (the first case and the last), the director brings nobody after the elite: a
//    regular that follows the knight stands on the bracket at its pack and the ridge crumbles (MEASURED on
//    this ride with the regulars: a Sand Skitterer on it at tick 306, no crest). The Dire Wolf's snag rides so
//    too, and holds that no way out was denied on the way to it: with the regulars about him his follow-up
//    Briar Snags came to the land's free place only because another body's card had been DENIED its way out
//    two ticks before (the Wolf's circle over the standing knight; the rider field's trace of Dec 5, 2026,
//    11:11 AM MT), and under the way out that answers a way there (agent/rider-field-heavy ce278665, ruled in
//    by the lead, 11:15 AM MT) that card began, held the place and no snag was laid before he left. Alone, no
//    card but his own asks. The other cases ride with the level's regulars about them.
// The warning is the first fight's of the level, a middle boss's, made due as tests/sim/boss/elites-t0.test.ts
// makes it due.
// No number of the game is typed: each is read by its name.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../../src/core/math';
import { STEER_GRID, buildData, firstRideStart } from '../../../../src/sim/contract/index';
import type { Barrier, DataId, Hazard, InputBody, LevelId, Modules, RunStart, State } from '../../../../src/sim/contract/index';
import { buildModules, createSim, enemyById } from '../../../../src/sim/index';
import type { Sim, SimEvent } from '../../../../src/sim/index';
import { planNumber, TEST_WEAPON } from '../../boss/helpers';
import { BED_SEEDS, EveryTickRider } from '../../integration/bed';
import { isWallOf } from '../../integration/solid-to-be';
import { idByName } from './bed';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. Each rides the real loop
 * (createSim), so it has the long limit of the lead's rule of Dec 4, 2026, 1:22 AM MT.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

const data = buildData();
const SEED = BED_SEEDS[0];

interface Ride {
  sim: Sim;
  state: State;
  /** The elite: his number and his body. */
  id: number;
  body: DataId;
  /** The ticks on which a way out was asked of the rider and denied (null), by whichever body's card. */
  denied: number[];
  /** The count of ways out asked in the ride, denied or not. */
  asked: number;
  step(): SimEvent[];
}

/** The levels of a land ("LA4"), in the plan's order: each id the data holds, from the land's first on. */
function levelsOf(land: string): LevelId[] {
  const out: LevelId[] = [];
  // The loop's bound: no land holds more levels than the longest land of the data's own table.
  const most = Math.max(...data.tables.levels.map((l) => l.levels.length));
  for (let n = 1; n <= most; n++) {
    const id = `${land}.${n}` as LevelId;
    try { data.level(id); } catch { return out; }
    out.push(id);
  }
  return out;
}

/**
 * A ride of a level whose first elite arrives on its first ticks: the slot is named due once, before the
 * director's first step, and the director brings him as it brings every elite. Null when no elite arrived
 * within a second. `alone`: the director's step is not called again after the tick he arrived on, so that
 * nobody else comes onto the field.
 */
function rideOf(level: LevelId, alone: boolean): Ride | null {
  const start: RunStart = { ...firstRideStart(data), level, firstRun: false };
  // The modules are the game's own, one set for every ride: the director is wrapped in a copy of its own.
  const built = buildModules();
  let told = false;
  const denied: number[] = [];
  let asked = 0;
  const wayOut = built.rider.wayOut;
  const modules: Modules = {
    ...built,
    // The rider's own answer, passed on untouched: the ride only keeps which asks were denied.
    rider: wayOut === undefined ? built.rider : {
      ...built.rider,
      wayOut(state, ctx, laid) {
        const way = wayOut(state, ctx, laid);
        asked++;
        if (way === null) denied.push(state.clock.tick);
        return way;
      },
    },
    director: {
      ...built.director,
      spawn(state, ctx) {
        if (!told) {
          told = true;
          state.due.elites.push(0);
        } else if (alone) return;
        built.director.spawn(state, ctx);
      },
    },
  };
  const sim = createSim(start, SEED, 'computer', modules);
  const state = sim.state;
  const answers = new EveryTickRider(SEED);
  /** The knight's hand (the header says each line). */
  const inputs = (): InputBody[] => {
    if (state.run.overlay !== null) return answers.inputs(state);
    const bracket = state.hazards.find((h) => h.own['elite'] === true && h.own['form'] === 'ridge' && h.phase === 'tell');
    if (!bracket || bracket.shape.kind !== 'capsule') return [];
    const x = state.rider.pos.x - (bracket.shape.x0 + bracket.shape.x1) / 2;
    const y = state.rider.pos.y - (bracket.shape.y0 + bracket.shape.y1) / 2;
    const d = hypot(x, y);
    return d > 0 ? [{ type: 'steer', x: Math.round((x / d) * STEER_GRID) + 0, y: Math.round((y / d) * STEER_GRID) + 0 }] : [];
  };
  const ride: Ride = {
    sim,
    state,
    id: -1,
    body: '' as DataId,
    denied,
    get asked() { return asked; },
    step() {
      state.rider.hp = state.rider.maxHp;
      return sim.step(inputs()).events;
    },
  };
  for (let i = 0; i < sim.ctx.ticks(1) && ride.id < 0; i++) {
    for (const e of ride.step()) if (e.type === 'eliteArrived') { ride.id = e.id; ride.body = e.body; }
  }
  return ride.id < 0 ? null : ride;
}

/** The ride of the first level of the elite's own land whose first elite he is. */
function rideTo(name: string, alone = false): Ride {
  const who = idByName(name);
  for (const level of levelsOf(who.land)) {
    const ride = rideOf(level, alone);
    if (ride && ride.body === who.id) return ride;
  }
  throw new Error(`No level of ${who.land} brings "${name}" as its first elite`);
}

/** What the elite has on the list that is not spent: the hand's own marks, by its own keys. */
const marks = (ride: Ride, form?: string): Hazard[] => ride.state.hazards.filter((h) => h.owner === 'enemies' && h.ownerId === ride.id && h.own['elite'] === true && h.phase !== 'spent' && (form === undefined || h.own['form'] === form));
const crests = (ride: Ride): Barrier[] => (ride.state.field.barriers ?? []).filter((b) => b.owner === 'enemies' && b.ownerId === ride.id);
const said = (hs: Hazard[]): string[] => hs.map((h) => `${String(h.own['form'])} ${h.phase} of "${h.attack}"`);

/** On until the elite has a mark of that form in that phase (and, of a ridge that is live, its crest), within the time his slot would have taken to fall due. */
function until(ride: Ride, form: string, phase: 'tell' | 'live', what: string): Hazard {
  const level = ride.sim.data.level(ride.state.meta.start.level);
  const cap = ride.sim.ctx.ticks(level.eliteTimesS[0]!) - ride.state.clock.tick;
  for (let i = 0; i < cap; i++) {
    const h = marks(ride, form).find((m) => m.phase === phase);
    if (h && (form !== 'ridge' || phase !== 'live' || crests(ride).length > 0)) return h;
    const elite = enemyById(ride.state, ride.id);
    if (!elite || elite.gone) throw new Error(`The elite left the field before ${what}`);
    ride.step();
  }
  throw new Error(`The ride did not reach ${what} before the slot's own time`);
}

interface Warning {
  /** The tick the warning started on, and the events of that step. */
  tick0: number;
  first: SimEvent[];
  /** Ticks from the start to the clearing and to the lock, by the fight's own events. */
  cleared: number;
  locked: number;
}

/** The first fight's warning, a middle boss's, made due now; the steps to its start (a reward may hold it, exact-rules F1). */
function warn(ride: Ride): Warning {
  const { sim, state } = ride;
  expect(sim.data.level(state.meta.start.level).fights[0]!.last, 'the first fight is a middle boss\'s').toBe(false);
  expect(state.boss).toBeNull();
  state.due.bossWarning = 0;
  let first: SimEvent[] = [];
  for (let i = 0; i < sim.ctx.ticks(1) && !first.some((e) => e.type === 'bossWarning'); i++) first = ride.step();
  expect(first.some((e) => e.type === 'bossWarning'), 'the warning started').toBe(true);
  return { tick0: state.clock.tick, first, cleared: -1, locked: -1 };
}

/** The warning's ticks after its first, to the lock: each step's events and the state as the step leaves it. */
function through(ride: Ride, w: Warning, each: (events: SimEvent[], at: number) => void): void {
  const { sim, state } = ride;
  const lockAt = sim.ctx.ticks(sim.data.number('boss_warning_s'));
  // A step under a reward's choice moves no clock (exact-rules F1): the ride goes by the clock's ticks, within
  // the steps the level's first slot would have taken.
  const steps = sim.ctx.ticks(sim.data.level(state.meta.start.level).eliteTimesS[0]!);
  for (let i = 0; i < steps && state.clock.tick - w.tick0 < lockAt && state.run.end === null; i++) {
    const events = ride.step();
    for (const e of events) {
      if (e.type === 'fieldCleared') w.cleared = state.clock.tick - w.tick0;
      if (e.type === 'ringLocked') w.locked = state.clock.tick - w.tick0;
    }
    each(events, state.clock.tick - w.tick0);
  }
  expect(w.cleared, 'the field cleared on the plan\'s tick').toBe(sim.ctx.ticks(planNumber('warning.clear_at_s')));
  expect(w.locked, 'the ring locked on the plan\'s tick').toBe(lockAt);
  expect(state.run.end).toBeNull();
}

/** The events of a step that speak in the elite's name: a beat of an attack, a hazard's end, a hit on the knight. */
const spoken = (ride: Ride, events: SimEvent[]): string[] => events.flatMap((e) => {
  if (e.type === 'attackBeat' && e.id === ride.id) return [`attackBeat ${e.attack} ${e.beat}`];
  if (e.type === 'hazardEnded' && e.id === ride.id) return [`hazardEnded ${e.attack}`];
  if (e.type === 'riderHit' && e.from === ride.id) return [`riderHit ${e.attack}`];
  if (e.type === 'eliteArrived' || e.type === 'eliteReturned') return [e.type];
  return [];
});

/**
 * An elite who withdraws at the warning with a thing of his on the ground: on the warning's first tick he is
 * off the field and nothing of his is left on it, pending or live, with no crest of his; and so on every tick
 * to the lock: nothing of his is laid, nothing is said in his name, nothing of his hurts. `noDenial`: the ride
 * came to that thing with no way out denied to any card on the way, so the scene leans on no denial.
 */
function withdrawsClean(name: string, form: string, phase: 'tell' | 'live', alone = false, noDenial = false): void {
  const ride = rideTo(name, alone);
  const stood = until(ride, form, phase, `a ${form} of his in its ${phase}`);
  // A thing that lingers on the ground prints the contract's word 'patch' (types.ts, DANGER_MARK_KINDS), a pool
  // of the Troll's wake and a snag alike, on the real loop too, where the land's rule is laid by the module's
  // own follow-up: a copy of its own footprint, from the tick its tell began.
  if (form === 'pool' || form === 'patch') expect(stood.mark, `the ${form} prints its footprint's word`).toEqual({ kind: 'patch', shape: stood.shape, from: stood.tellAt });
  const before = said(marks(ride));
  if (noDenial) {
    expect(ride.asked, 'a way out was asked on the way to it: the rider answers in this ride').toBeGreaterThan(0);
    expect(ride.denied, 'no way out was denied on the way to it: the scene stands on no denial (the ticks of each denial)').toEqual([]);
  }
  expect(before, 'the state the warning starts over').toContain(`${form} ${phase} of "${stood.attack}"`);
  const crestsBefore = crests(ride).length;
  if (form === 'ridge') expect(crestsBefore, 'a crest stands under a live ridge and none under a pending one').toBe(phase === 'live' ? 1 : 0);
  const w = warn(ride);
  expect(w.first.filter((e) => e.type === 'eliteWithdrawn').map((e) => e.type === 'eliteWithdrawn' ? e.id : -1), 'he withdraws on the warning\'s first tick').toEqual([ride.id]);
  const off = enemyById(ride.state, ride.id);
  expect(off === undefined || off.gone).toBe(true);
  expect(w.first.filter((e) => e.type === 'hazardEnded' && e.id === ride.id), 'a thing that was cancelled did not end: no word of an end').toEqual([]);
  expect(said(marks(ride)), `nothing of his is on the field after the warning's first tick (before it: ${before.join(', ')})`).toEqual([]);
  expect(crests(ride).length, 'no crest of his stands after the warning\'s first tick').toBe(0);
  through(ride, w, (events, at) => {
    expect(said(marks(ride)), `nothing of his is on the field ${at} ticks into the warning`).toEqual([]);
    expect(crests(ride).length, `no crest of his stands ${at} ticks into the warning`).toBe(0);
    expect(spoken(ride, events), `nothing is said in his name ${at} ticks into the warning`).toEqual([]);
  });
}

describe('the second hand at a middle boss\'s warning and its clearing of the field, on the real loop', () => {
  it('a Scarab-Guard who withdraws under his standing Sand Ridge: the mark and its crest fall together on the warning\'s first tick (ENEMIES-elites.md l.235)', () => {
    withdrawsClean('Obsidian Scarab-Guard', 'ridge', 'live', true);
  });

  it('a Scarab-Guard who withdraws with his Sand Ridge still a bracket: it is gone on that tick and no crest ever rises', () => {
    withdrawsClean('Obsidian Scarab-Guard', 'ridge', 'tell');
  });

  it('a Troll who withdraws over a live pool of his wake: it is gone on that tick and hurts no more (l.169, "active trail puddles")', () => {
    withdrawsClean('Bile-Belly Troll', 'pool', 'live');
  });

  it('a Dire Wolf who withdraws over his live snag: it is gone on that tick (l.103, "clears marks")', () => {
    withdrawsClean('Alpha Dire Wolf', 'patch', 'live', true, true);
  });

  it('a Briar Witch who withdraws with her two bolts in flight: they are gone on that tick, no end is told of them and the glyph warned at their crossing goes with them (l.135; l.19)', () => {
    withdrawsClean('Elder Briar Witch', 'shot', 'live');
  });

  it('a Sun-Priestess who withdraws with her orb in flight: it is gone on that tick, no end is told of it and it never splits (l.267, "active orbs")', () => {
    withdrawsClean('Sun-Priestess', 'shot', 'live');
  });

  it('the Sand Ridge of a Scarab-Guard killed before the warning stands when the field is cleared: the clearing takes neither the mark nor the crest, no crest stands a tick without its live mark, and the two go on one tick', () => {
    const ride = rideTo('Obsidian Scarab-Guard', true);
    const { sim, state } = ride;
    const mark = until(ride, 'ridge', 'live', 'his ridge live under its crest');
    sim.modules.enemies.kill(state, sim.ctx, ride.id, TEST_WEAPON);
    // A ridge outlives its body ("not merely because their source gets hit", ENEMIES-behaviours.md l.517).
    expect(said(marks(ride))).toEqual([`ridge live of "${mark.attack}"`]);
    expect(crests(ride).length).toBe(1);
    const w = warn(ride);
    expect(w.first.filter((e) => e.type === 'eliteWithdrawn'), 'a dead elite does not withdraw').toEqual([]);
    /** What stood as each step left it: the live marks, the crests, and the crests with no live mark of their footprint and their end. */
    const tally = (): { live: number; crests: number; orphans: number } => {
      const live = marks(ride, 'ridge').filter((h) => h.phase === 'live');
      const up = crests(ride);
      return { live: live.length, crests: up.length, orphans: up.filter((b) => !live.some((h) => isWallOf(b, h))).length };
    };
    expect(tally()).toEqual({ live: 1, crests: 1, orphans: 0 });
    let atClearing: { live: number; crests: number; orphans: number } | null = null;
    let fell = -1;
    through(ride, w, (events, at) => {
      const now = tally();
      expect(now.orphans, `no crest without its live mark ${at} ticks into the warning`).toBe(0);
      expect(now.crests, `a crest under each live mark ${at} ticks into the warning`).toBe(now.live);
      if (events.some((e) => e.type === 'fieldCleared')) atClearing = now;
      if (fell < 0 && now.crests === 0) fell = state.clock.tick;
    });
    // The clearing took neither: the ridge is no harmful mark (l.72) and stands to its own end (l.565).
    expect(atClearing).toEqual({ live: 1, crests: 1, orphans: 0 });
    // Both went on the tick of the mark's own end, which lies before the lock.
    expect(fell).toBe(mark.endAt);
    expect(tally()).toEqual({ live: 0, crests: 0, orphans: 0 });
  });
});
