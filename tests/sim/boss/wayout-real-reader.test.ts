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
// WHAT IS RIDDEN. A Warlord of the data, in the real loop with the registry's own modules (buildModules: the
// real enemies, whose toldBlows is the contract's reader; nothing is laid on it and nothing answers for it),
// by the bed's own rider (EveryTickRider), as the roles' builder's bed rides it. Beside it rides a TWIN: the
// same fight, the same seed, the same rider, with the one call taken off its enemies' module, which the
// contract lets a module leave out (src/sim/contract/modules.ts, `toldBlows?`; src/sim/boss/index.ts,
// blowsOf: "an enemies' module that has none says no blow to come"). The twin is the fight as it was before
// the reader.
//
// THE REAVE, ON A BED THAT SETS THE STATE UP (the lead's ruling bb73 of Dec 11, 2026, 7:54 AM MT: "the Reave
// clause moves to a bed that sets the state up and says so in its name ... the bed sets the state alone ...
// taken from one the real fight reached ... from that state on the REAL loop and the real reader run and the
// clause reads what they tell; no outcome is set by hand").
// WHY: this clause was a ride, the first plain Warlord on the seed 20 on, whose lock turned on tick 3,168.
// The mover of row O2935 (85222ae1) moved where a Warlord's guards enter; it changed no rule of the Reave,
// and the ride met the turn no more. NO RIDE OF 75 MEETS THE REAVE'S TURN AFTER O2935 (the seeds 0 to 74 on
// from the bed's first, each ridden beside its twin, J 143; before it, 1 of 75): a later mover that makes
// the turn common is seen by a new search, and the clause can then go back to a ride.
// THE BED: wayout-real-reader.reave-bed.json, written by a probe, no value typed by hand: the whole state of
// that old ride's real fight one step before its lock (the ride of this file as it stood at a672ab73d7),
// and the inputs its rider gave on that step. The test lays that one state on the real fight and on the
// twin and sets nothing else: no body is moved, nothing is told and no answer is given by it. Then ONE step
// of the real loop is taken by each, with those inputs.
// WHAT IS HELD: as laid, the two are the same. After the step, a guard of the Warlord's stands in the
// warning of a card that lays no mark: the reader says its blow, yet to hurt. The twin's Warlord, who is
// told of no such blow, tells its Scimitar Reave at the knight; the Warlord of the real fight finds no way
// out for him beside that blow and plays its plain attack in the Reave's place (l.145; warlord.ts,
// startReave and plainInstead). A boss that does not read the reader plays the twin's step: the clause is
// red.
//
// THE COMMONER CASE, A RIDE (the lead's order of Dec 7, 2026, 11:56 PM MT: "one clause more in the same test
// for the commoner case, a Muster Line whose first aisle the reader refuses and another aisle is taken"):
// the first stronger Warlord of the data, ridden beside its twin from the fight's first step. The two fights
// are the same, step by step, up to one tick. On the tick the two first differ both tell the Muster Line; the first aisle asked for is the same in both; the twin
// takes it, the real fight is refused it and takes a later one (warlord.ts, startMuster: the aisles tried
// in turn, ENEMIES-bosses.md l.522). The askings are watched at the frame's own hand (FRAME.wayOut, which
// every role asks through): the watch hands each asking on and answers nothing itself.
//
// WHAT IS COMPARED, step by step: the knight, every body, every hazard and the role's own bag. Not the
// frame's bag: it keeps the place the last check found (bossOwn(fight).way), which a blow to come may move
// with no lock turned (the report of J 92 with the real reader: the kept place alone).
//
// THE MUSTER'S SEED was found by a search (work/reports/boss_builder.md): the bed's Warlords, lands 1 and 3,
// plain and stronger, ridden and stood still, over thirty seeds after the bed's own. It is a ride that was
// met, not one that was laid: a change of the enemies, the rider or the role that moves this ride may leave
// it without such a lock, and the clause then says so in its first line; the mend is a new search, never a
// softer clause. The tick of the lock is found by the test, never typed. Every number of the game is read
// by name; the bed's file holds a state of the game as a stored ride does, read whole and typed nowhere.
//
// THE SEARCH IS THE TEST'S OWN (Dec 12, 2026; the bosses' builder's pick by rule 24, said to the lead): three
// movers in two days each moved the ride of the one seed off its lock (O2935; the cut of the eighth round;
// the enemies' builder's f80c9c4a) and left this clause red on a tree with no fault. So the clause now
// rides the seeds of that same search itself, from MUSTER_SEEDS_ON on and round again, MUSTER_SEEK at most,
// to the first one whose ride is the ride this clause is of: the two first differ on a tick on which both
// tell the Muster Line. On that seed EVERY line of the clause is held as before, not one moved or softened;
// where no seed of the search is such a ride the clause is red and prints each seed tried with what its
// ride met. On a tree where the seed MUSTER_SEEDS_ON still meets its lock it rides that one seed, the same
// ride as before, in the same time. To undo: MUSTER_SEEK of one seed.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { kitCard } from '../../../src/data/index';
import { FRAME, bossOwn } from '../../../src/sim/boss/index';
import { WARLORD_KEY, warlordOwn } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, InputBody, LevelId, Modules, State, ToldBlow } from '../../../src/sim/contract/index';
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

/**
 * The seed of the Muster's ride: so many on from the bed's first. A seed of the test, no number of the game.
 * IT IS A NEW ONE, taken because a scan shows it turns (Dec 11, 2026, 7:04 to 7:16 AM MT; the
 * bosses' builder's record J 143): O2935 moved where a Warlord's guards enter, the ride of the seed 15 on
 * moved with it and met no such lock any more; of the 30 seeds from the bed's first, each ridden beside its
 * twin, the stronger Warlord's lock is turned at 4, 18 and 23 on, a Muster Line each. The step is found by
 * the test as before; no clause is moved.
 * NEW AGAIN (Dec 12, 2026, 12:40 to 12:48 AM MT; the bosses' builder's record J 169; the lead's bb93 and
 * bb94): on the cut of the eighth round (13e37adf) a mover joined after this file's head moved the ride of
 * the seed 18 on, which met no such lock any more. The same scan on the cut's own files, the 30 seeds from
 * the bed's first, each ridden beside its twin with every line of the clause asked: the lock is turned at
 * 0, 4, 23 and 29 on. Taken: 4 on, which turns before those movers and after them. No clause is moved.
 * FOUND ANEW ON THE JOIN with the enemies' builder's f80c9c4a (Dec 12, 2026, 6:20 to 6:29 AM MT; the bosses'
 * builder's record J 179; the lead's bb97 (a): "the Musters number found anew by one scan"): the enemies'
 * movers moved the ride of 18 on off its lock, as they moved the enemies' own seed of this file (6 on, taken
 * over f6d80445, which turns no lock on the join either). Of the 30 seeds from the bed's first, each ridden
 * beside its twin on the joined tree, every line of the clause asked: it holds whole at 0, 5, 8, 10, 14, 16,
 * 19 and 25 on. Taken: the first of them after the bed's own seed. No clause is moved.
 * FOUND ANEW ON THE JOIN INTO THE CUT OF THE TENTH ROUND (the bosses' builder's da284e69 joined into the cut
 * 0b5a593f, not committed yet; Dec 13, 2026, 7:03 to 7:11 AM MT; the lead's lb240s (3): "the scan asks only at
 * which seeds the Muster comes about on the joined tree, never at which the test is green; the lowest such
 * seed is taken"): the two numbers above were each found on its own tree, 4 on the cut and 5 on this file's
 * head, and neither was known to hold on the join. The same scan on the joined tree, by the bosses' builder's
 * script on the landing builder's seat, the 30 seeds from the bed's first, each ridden beside its twin: the
 * Muster Line comes about at 0, 5, 8, 14, 16, 19 and 25 on (at 1 and 3 on the lock is turned at a Call to Arms
 * and not at a Muster Line; at the other 21 no lock is turned; 10 on, which held on this file's head, holds no
 * more). Taken: the lowest of them. No clause is moved.
 * FOUND ANEW ON THE JOIN OF THE CONTRACT LINE INTO THE CUT OF THE TENTH ROUND (4d9badb3 joined into 14919fef, the
 * cut that holds the bosses' builder's da284e69; not committed yet; Dec 13, 2026, 7:52 to 7:54 AM MT; the
 * lead's lb240s (3), as above): the contract line brought this file's own search (the header, THE SEARCH IS
 * THE TEST'S OWN), and 0 on, found on the join before it, was not known to hold on this one. Not by the
 * scan's script this time: with the search in the file a ride begun at any seed rides on to the next that
 * holds, so the script would tell nothing. ONE ride of this file alone, begun at 0 on, by the landing builder
 * on his seat: the search rode the seeds upward and printed what each met. At 0, 1, 2, 3, 4 and 5 on the two
 * fights never differed in the 18000 ticks of the fight: no lock is turned there (what of the contract line
 * moved the ride of 0 on off its lock was not read). At 6 on both tell the Muster Line on the tick the two
 * first differ. The seeds after 6 on were not ridden. Taken: 6 on, the lowest seed at which the Muster comes
 * about on this tree. No clause is moved.
 * FROM THE ROLES' BUILDER'S LINE (39db74ac), laid here at the join of that line into the cut, after the
 * paragraphs above though it is older than the last two; his own words, whole:
 * NEW AGAIN (Dec 12, 2026, 9:31 to 9:36 PM MT; the roles' builder, on the bosses' builder's loan of this one
 * constant and its comment by name, his yes of 9:27 PM MT; the keeper's row O3453): the cure of O3453
 * (5bc856a0: the Warlord's guards keep off the knight from the Muster Line's tell until its row has passed
 * him, ENEMIES-bosses.md l.485) moves the ride of every stronger Warlord from its first marched Muster Line
 * with living guards; the ride of the seed 4 on met no such lock any more. The same scan on that head, the
 * 30 seeds from the bed's first, each ridden beside its twin with every line of the clause asked: the lock
 * is turned at 3, 15, 19, 24, 27 and 29 on; 23 seeds meet no lock, and one (28 on) differs first where the
 * real fight tells no Muster Line. Taken: 29 on, which turned on the cut of the eighth round and turns after
 * this mover. No clause is moved. THE OWNER'S OWN LINE holds a newer text of this file with another seed
 * (his word of 9:27 PM MT): where the two lines meet, this constant is not picked by hand; the scan is
 * ridden once more on the joined tree and its seed written there.
 * RIDDEN ONCE MORE ON THE JOINED TREE, AS THAT LINE ASKS (the cut of the tenth round at 48c610d2, which holds
 * the bosses' builder's b232b997 and the roles' builder's 5084c267 by one merge; Dec 13, 2026, 10:25 to
 * 10:26 AM MT; the lead's lb240s (3), as above). Not by the scan's script, for the reason given above: ONE
 * ride of this file alone, begun at 0 on, by the landing builder on his seat; the search rode the seeds
 * upward and printed what each met. At 0, 1, 2, 3, 4 and 5 on the two fights never differed in the 18000
 * ticks of the fight: no lock is turned there. At 6 on both tell the Muster Line on the tick the two first
 * differ. The seeds after 6 on were not ridden. Taken: 6 on, the lowest seed at which the Muster comes about
 * on this tree; it is the number found on the join of the contract line, found anew here and not carried
 * over. No clause is moved.
 */
const MUSTER_SEEDS_ON = 6;
/**
 * The seeds the Muster's clause may try: the size of the search that found its seed (the 30 seeds from the
 * bed's first), tried from MUSTER_SEEDS_ON on and round again. A size of the test, no number of the game.
 */
const MUSTER_SEEK = 30;
/** The limit of the Muster's clause, in the machine's milliseconds: a real ride's for each seed it may try. */
const MUSTER_SEEK_MS = MUSTER_SEEK * REAL_RIDE_MS;

/** The bed of the Reave's clause: the state of a ride the real fight reached, and the inputs of its next step (the header says whose). */
interface ReaveBed { level: LevelId; fight: number; seed: number; inputs: InputBody[]; state: State }
const REAVE_BED = new URL('./wayout-real-reader.reave-bed.json', import.meta.url);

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

/**
 * Whether a ride is the ride the Muster's clause is of: the real fight and its twin first differ on a tick
 * on which both, under way, tell the Muster Line. What the reader then did is the clause's to hold.
 */
function atMuster(turned: Turned | null): turned is Turned {
  if (turned === null) return false;
  const who = turned.real.state.boss?.fight;
  if (who === undefined) return false;
  return [turned.real, turned.twin].every((sim) => {
    const fight = fightIn(sim.state, who);
    return fight !== null && warlordOwn(fight).attack === 'muster' && warlordOwn(fight).phase === 'tell';
  });
}

/**
 * THE BED THAT SETS THE STATE UP: the real fight and its twin, each a sim of the real loop on the bed's level
 * and seed, the bed's one state laid on both (each its own copy, over the state the sim began with). It sets
 * the state alone; every step after is the loop's.
 */
function laid(): { bed: ReaveBed; real: Sim; twin: Sim } {
  const read = (): ReaveBed => JSON.parse(readFileSync(REAVE_BED, 'utf8')) as ReaveBed;
  const bed = read();
  const [real, twin] = [buildModules(), withoutReader()].map((modules) => {
    const sim = createSim({ ...start, level: bed.level, firstRun: false }, bed.seed, 'computer', modules);
    Object.assign(sim.state, read().state);
    return sim;
  });
  return { bed, real: real!, twin: twin! };
}

describe("the real reader turns a lock (the lead's order of Dec 7, 2026, 11:19 PM MT; ENEMIES-bosses.md l.144, l.145, l.485)", () => {
  it("ON A BED THAT SETS THE STATE UP (a state the real fight reached, laid on both; one step of the real loop from it): a Warlord's guard in the warning of its blow as the Scimitar Reave would lock: the real fight plays the plain attack, its twin with no reader tells the Reave, and the two were the same as laid", () => {
    const { bed, real, twin } = laid();
    // The bed's fight is the first plain Warlord of the data, under way, and the two are the same as laid.
    const where = fightOf('Warlord', false);
    expect([bed.level, bed.fight], "the bed's fight").toEqual([where.level, where.fight]);
    const who = bed.fight;
    expect(fightIn(real.state, who), 'the fight is under way as laid').not.toBeNull();
    expect(warlordOwn(fightIn(real.state, who)!).phase, 'the Warlord as laid is in no tell').not.toBe('tell');
    expect(real.state.hazards.filter((h) => h.owner === 'boss').length, "the Warlord's marks as laid").toBe([].length);
    expect(seen(real.state, who), 'the two as laid').toBe(seen(twin.state, who));
    const before = real.state.clock.tick;

    // ONE STEP OF THE REAL LOOP, each with the inputs the old ride's rider gave: nothing more is set.
    for (const sim of [real, twin]) sim.step(bed.inputs);
    const tick = real.state.clock.tick;
    expect(tick, 'the step is one tick').toBe(before + [bed].length);
    expect(twin.state.clock.tick).toBe(tick);
    expect(seen(real.state, who), 'the two after the step').not.toBe(seen(twin.state, who));
    const fight = fightIn(real.state, who)!;
    const fightTwin = fightIn(twin.state, who)!;
    expect(fight, 'the fight is under way').not.toBeNull();
    expect(fightTwin, "the twin's fight is under way").not.toBeNull();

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
    // THE SEARCH (the header): the seeds from MUSTER_SEEDS_ON on and round again, to the first whose ride
    // is this clause's. The askings kept are those of the last step of the last ride.
    let turned: Turned | null = null;
    const tried: string[] = [];
    try {
      for (let on = [].length; on < MUSTER_SEEK && turned === null; on++) {
        const seedsOn = (MUSTER_SEEDS_ON + on) % MUSTER_SEEK;
        const one = ride(true, seedsOn, askings);
        if (atMuster(one.turned)) turned = one.turned;
        tried.push(`${seedsOn} on: ${one.turned === null ? `the two never differed in ${one.fought} ticks of the fight` : turned === null ? `the two first differ on tick ${one.turned.tick}, not both in the tell of the Muster Line` : `both tell the Muster Line on tick ${one.turned.tick}`}`);
      }
    } finally {
      watch.mockRestore();
    }
    console.info(`[the Muster's ride] ${tried.length} of ${MUSTER_SEEK} seeds tried: ${tried.join('; ')}`);
    expect(turned, `the reader turned the lock of no Muster Line in the ${tried.length} seeds tried: ${tried.join('; ')}`).not.toBeNull();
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
  }, MUSTER_SEEK_MS);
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
