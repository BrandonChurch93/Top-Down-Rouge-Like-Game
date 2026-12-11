// THE REAL READER TURNS A LOCK (the lead's order of Dec 7, 2026, 11:19 PM MT: "ONE test fight in which the
// real reader TURNS a lock (a guard in its warning at the lock, the contracts toldBlows read, no stand-in),
// and a mutant that takes the reader out goes red on it").
//
// The plan: game-plan/ENEMIES-bosses.md l.144 ("Every tell leaves a way out the player can see ... by a path
// clear of the ring wall, map walls, solid blocks and every mark live then"), l.145 (the plain attack where
// the check finds no way), l.485 (of the Warlord's guards, "none may cut off the rider's way out") and
// game-plan/ENEMIES-behaviours.md l.37 ("on its first frame a tell locks its origin, facing vector and
// endpoint"). The lead's ruling of Dec 7, 2026, 7:14 PM MT, Q1: "a guard's blow to come counts in the boss's
// way-out check from the first frame of that blow's tell, by its locked shape with liveAt and endAt".
//
// WHAT IS RIDDEN. The first plain Warlord of the data, in the real loop with the registry's own modules
// (buildModules: the real enemies, whose toldBlows is the contract's reader; nothing is laid on it and
// nothing answers for it), by the bed's own rider (EveryTickRider), as the roles' builder's bed rides it.
// Beside it rides a TWIN: the same fight, the same seed, the same rider, with the one call taken off its
// enemies' module, which the contract lets a module leave out (src/sim/contract/modules.ts, `toldBlows?`;
// src/sim/boss/index.ts, blowsOf: "an enemies' module that has none says no blow to come"). The twin is the
// fight as it was before the reader.
//
// WHAT IS HELD. The two fights are the same, step by step, up to one tick. On that tick a guard of the
// Warlord's stands in the warning of a card that lays no mark: the reader says its blow, yet to hurt. The
// twin's Warlord, who is told of no such blow, tells its Scimitar Reave at the knight; the Warlord of the
// real fight finds no way out for him beside that blow and plays its plain attack in the Reave's place
// (l.145; warlord.ts, startReave and plainInstead). A boss that does not read the reader plays the twin's
// fight to the end of the ride: no tick turns, and the clause is red.
//
// THE COMMONER CASE (the lead's order of Dec 7, 2026, 11:56 PM MT: "one clause more in the same test
// for the commoner case, a Muster Line whose first aisle the reader refuses and another aisle is taken"):
// the first stronger Warlord of the data, ridden the same way on another seed, beside its twin. On the tick
// the two first differ both tell the Muster Line; the first aisle asked for is the same in both; the twin
// takes it, the real fight is refused it and takes a later one (warlord.ts, startMuster: the aisles tried
// in turn, ENEMIES-bosses.md l.522). The askings are watched at the frame's own hand (FRAME.wayOut, which
// every role asks through): the watch hands each asking on and answers nothing itself.
//
// WHAT IS COMPARED, step by step: the knight, every body, every hazard and the role's own bag. Not the
// frame's bag: it keeps the place the last check found (bossOwn(fight).way), which a blow to come may move
// with no lock turned (the report of J 92 with the real reader: the kept place alone).
//
// THE SEEDS were found by a search (work/reports/boss_builder.md), and found anew on Dec 10, 2026 (J 131) over
// the enemies' builder's f6d80445, whose movers moved both rides off their locks: the first plain and the
// first stronger Warlord of the data, ridden, each seed on from the bed's first in turn until the clause
// held whole (the Muster Line at the seventh seed tried, the Reave at the 125th). Each is a ride that was met,
// not one that was laid: a change of the enemies, the rider or the role that moves this ride may leave it
// without such a lock, and the clause then says so in its first line; the mend is a new search, never a
// softer clause. The tick of the lock is found by the test, never typed. Every number of the game is read
// by name.
import { describe, expect, it, vi } from 'vitest';
import { kitCard } from '../../../src/data/index';
import { FRAME, bossOwn } from '../../../src/sim/boss/index';
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Modules, State, ToldBlow } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { fightOf } from './role-helpers';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module, twice (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A
 * named number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The seeds of the two rides: so many on from the bed's first. Seeds of the test, no number of the game. */
const REAVE_SEEDS_ON = 124;
const MUSTER_SEEDS_ON = 6;

/** An asking of the way out, as the watch saw it: whose fight, the shapes handed, the answer. */
interface Asking {
  state: State;
  laid: string;
  open: boolean;
}

/** The fight of this file's Warlord under way in the state, or null. */
function fightIn(state: State, who: number): BossFight | null {
  const fight = state.boss;
  return fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[WARLORD_KEY] === undefined ? null : fight;
}

/** The registry's modules with the one call `toldBlows` taken off the enemies': the fight before the reader. */
function withoutReader(): Modules {
  const real = buildModules();
  const bare: Modules = { ...real, enemies: { ...real.enemies } };
  delete bare.enemies.toldBlows;
  return bare;
}

/** What of a fight is compared: the knight, the bodies, the hazards and the role's bag (the header says why not the frame's). */
function seen(state: State, who: number): string {
  const fight = fightIn(state, who);
  return JSON.stringify([state.clock.tick, state.rider, state.enemies, state.hazards, fight === null ? null : fight.own[WARLORD_KEY]]);
}

interface Turned {
  tick: number;
  /** The real fight and its twin after the step of that tick. */
  real: Sim;
  twin: Sim;
  /** The steps the two were the same before it, of them those of the fight. */
  same: number;
  fought: number;
}

/** Rides the real fight and its twin side by side, as the bed rides a Warlord, to the first step they differ at; null where none does. */
function ride(strong: boolean, seedsOn: number, askings: Asking[] = []): { turned: Turned | null; fought: number; level: string } {
  const seed = BED_SEEDS[[].length]! + seedsOn;
  const where = fightOf('Warlord', strong);
  const row = data.level(where.level);
  const who = where.fight;
  const sims = [buildModules(), withoutReader()].map((modules) => {
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', modules);
    sim.state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
    sim.state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
    return { sim, rider: new EveryTickRider(seed) };
  });
  const [real, twin] = [sims[[].length]!, sims[sims.length - 1]!];
  // The guard of the ride: half as long as the level's waves last, a length of the data (the bed's own).
  const cap = ticksOf(row.lengthS) / 2;
  let fought = [].length;
  // The steps of the gate (a reward's pause is a step and no tick), as the bed has it.
  for (let steps = [].length; real.sim.state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    let over = false;
    // The askings kept are those of the last step alone.
    askings.length = [].length;
    for (const one of sims) {
      const state = one.sim.state;
      state.rider.hp = state.rider.maxHp;
      const events = one.sim.step(one.rider.inputs(state)).events;
      if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) over = true;
    }
    if (seen(real.sim.state, who) !== seen(twin.sim.state, who)) {
      return { turned: { tick: real.sim.state.clock.tick, real: real.sim, twin: twin.sim, same: steps, fought }, fought, level: where.level };
    }
    if (over) break;
    if (fightIn(real.sim.state, who) !== null) fought += 1;
  }
  return { turned: null, fought, level: where.level };
}

describe("the real reader turns a lock (the lead's order of Dec 7, 2026, 11:19 PM MT; ENEMIES-bosses.md l.144, l.145, l.485)", () => {
  it("a Warlord's guard in the warning of its blow as the Scimitar Reave would lock: the real fight plays the plain attack, its twin with no reader tells the Reave, and the two are the same up to that tick", () => {
    const { turned, fought } = ride(false, REAVE_SEEDS_ON);
    expect(turned, `the real fight and its twin never differed in ${fought} ticks of the fight: the reader turned no lock`).not.toBeNull();
    const { tick, real, twin, same } = turned!;
    const who = real.state.boss!.fight;
    const fight = fightIn(real.state, who)!;
    const fightTwin = fightIn(twin.state, who)!;
    expect(fight, 'the fight is under way').not.toBeNull();
    expect(fightTwin, "the twin's fight is under way").not.toBeNull();
    expect(same, 'steps the two fights were the same before it').toBeGreaterThan([].length);
    expect(twin.state.clock.tick).toBe(tick);

    // THE TWIN, told of no blow to come: the Reave is told on this tick, its cone on the field in its tell.
    const reave = kitCard('W3').name;
    const told = (state: State): number => state.hazards.filter((h) => h.owner === 'boss' && h.attack === reave && h.phase === 'tell').length;
    expect(warlordOwn(fightTwin).attack, "the twin's attack").toBe('reave');
    expect(warlordOwn(fightTwin).phase, "the twin's phase").toBe('tell');
    expect(told(twin.state), "the twin's cones in their tell").toBe([reave].length);
    expect(bossOwn(fightTwin).way, 'the way out the twin found').not.toBeNull();

    // THE REAL FIGHT: no way out was found, and the plain attack is told in the Reave's place (l.145).
    expect(bossOwn(fight).way, 'the way out the real fight found').toBeNull();
    expect(warlordOwn(fight).attack, "the real fight's attack").toBe('call');
    expect(warlordOwn(fight).phase, "the real fight's phase").toBe('tell');
    expect(told(real.state), "the real fight's cones").toBe([].length);

    warned(real, twin, fight, tick);
  });

  it("a Warlord's guard in the warning of its blow as the Muster Line locks: the first aisle asked for is the same in both, the twin with no reader takes it, the real fight is refused it and takes another, and the two are the same up to that tick", () => {
    const askings: Asking[] = [];
    const hand = FRAME.wayOut;
    const watch = vi.spyOn(FRAME, 'wayOut').mockImplementation((state, ctx, fight, rider, tellS, marks, raised) => {
      const open = hand(state, ctx, fight, rider, tellS, marks, raised);
      askings.push({ state, laid: JSON.stringify(marks), open });
      return open;
    });
    let got: ReturnType<typeof ride>;
    try {
      got = ride(true, MUSTER_SEEDS_ON, askings);
    } finally {
      watch.mockRestore();
    }
    const { turned, fought } = got;
    expect(turned, `the real fight and its twin never differed in ${fought} ticks of the fight: the reader turned no lock`).not.toBeNull();
    const { tick, real, twin, same } = turned!;
    const who = real.state.boss!.fight;
    const fight = fightIn(real.state, who)!;
    const fightTwin = fightIn(twin.state, who)!;
    expect(fight, 'the fight is under way').not.toBeNull();
    expect(fightTwin, "the twin's fight is under way").not.toBeNull();
    expect(same, 'steps the two fights were the same before it').toBeGreaterThan([].length);
    expect(twin.state.clock.tick).toBe(tick);

    // BOTH tell the Muster Line on this tick, a way out found for each, the row's sides on the field in their tell.
    const muster = kitCard('W4').name;
    const sides = (state: State): string => JSON.stringify(state.hazards.filter((h) => h.owner === 'boss' && h.attack === muster && h.phase === 'tell').map((h) => h.shape));
    for (const [what, f, sim] of [['the real fight', fight, real], ['the twin', fightTwin, twin]] as const) {
      expect(warlordOwn(f).attack, `${what}: its attack`).toBe('muster');
      expect(warlordOwn(f).phase, `${what}: its phase`).toBe('tell');
      expect(bossOwn(f).way, `${what}: the way out found`).not.toBeNull();
      expect(sim.state.hazards.filter((h) => h.owner === 'boss' && h.attack === muster && h.phase === 'tell').length, `${what}: the sides of its row`).toBeGreaterThan([].length);
    }

    // THE ASKINGS OF THAT TICK (the watch): the first aisle asked for is the same in both. The twin takes it
    // at once; the real fight is refused it, asks on, and takes a later one.
    const ofReal = askings.filter((a) => a.state === real.state);
    const ofTwin = askings.filter((a) => a.state === twin.state);
    expect(ofTwin.map((a) => a.open), "the twin's askings").toEqual([true]);
    expect(ofReal.length, "the real fight's askings").toBeGreaterThan(ofTwin.length);
    expect(ofReal[[].length]!.laid, 'the first aisle asked for').toBe(ofTwin[[].length]!.laid);
    expect(ofReal[[].length]!.open, 'the real fight is refused the first aisle').toBe(false);
    expect(ofReal.filter((a) => a.open).length, 'the aisles the real fight was given').toBe(ofTwin.length);
    expect(ofReal[ofReal.length - 1]!.open, 'the last aisle it asked for is the one it took').toBe(true);
    expect(ofReal[ofReal.length - 1]!.laid, 'the aisle taken is another').not.toBe(ofTwin[[].length]!.laid);

    // THE AISLE LAID IS ANOTHER: the gap of the role's bag, and the sides on the field.
    expect(warlordOwn(fight).gap, "the real fight's aisle against the twin's").not.toBe(warlordOwn(fightTwin).gap);
    expect(sides(real.state), "the real fight's sides against the twin's").not.toBe(sides(twin.state));

    warned(real, twin, fight, tick);
  });
});

/**
 * THE GUARD IN ITS WARNING AT THE LOCK, by the reader itself (the contract's call, asked of the real enemies
 * on the real state): a blow of a living guard of this Warlord's, yet to hurt, and that guard in the tell of
 * its card. The twin's enemies have no such call.
 */
function warned(real: Sim, twin: Sim, fight: BossFight, tick: number): void {
  const guards = warlordOwn(fight).guards.map((g) => g.id);
  const blows: readonly ToldBlow[] = real.modules.enemies.toldBlows!(real.state, real.ctx);
  const ofGuards = blows.filter((b) => guards.includes(b.ownerId) && b.liveAt > tick);
  expect(ofGuards.length, 'blows to come of its guards at the lock').toBeGreaterThan([].length);
  for (const b of ofGuards) {
    const guard = real.state.enemies.find((e) => e.id === b.ownerId)!;
    expect(guard.gone, 'the guard lives').toBe(false);
    expect(guard.act?.state, 'the guard is in its warning').toBe('tell');
    expect(b.endAt, 'the blow hurts for a time').toBeGreaterThan(b.liveAt);
    // No shape of it stands on the field yet: the reader alone says it.
    expect(real.state.hazards.filter((h) => h.ownerId === b.ownerId && h.phase !== 'spent').length, "the guard's shapes on the field").toBe([].length);
  }
  expect(twin.modules.enemies.toldBlows, "the twin's reader").toBeUndefined();
}
