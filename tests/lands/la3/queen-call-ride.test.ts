// LAND 3: THE MOSQUITO QUEEN'S CALL, RIDDEN BY A KNIGHT WHO KEEPS OFF HER.
// WHY THIS RIDE: the bed's fighter (ride.ts) stands in her touch, and there the role's way-out check
// (game-plan/ENEMIES-bosses.md l.144: no way out of a mark in the tell, and the plain attack is played in
// its place) plays Block Drop in the place of her Rookery Call on every loop but the first loop of a run's
// first fight. So the fighter's rides of the levels where she is not the first fight never meet her call,
// its helpers or the signature that follows it (the lead's mail of Dec 9, 2026, 5:14 PM MT: "the call of the
// Mosquito Queen on LA3.2, 5 and 9 if a kept-alive ride can reach it"). A knight who keeps off her meets
// all three, and this file holds the plan's lines of them on his ride.
// THE RIDE: ride.ts's whole, watched, kept-alive ride (the bed's first seed, a view of 1 by name, the
// level's loan) of the first level of the land whose row holds a fight of hers, by ride.ts's KeepsOff: the
// fighter everywhere but in her fight, where he keeps the shriek's reach and his own body off her middle
// (card S3, l.457: "be outside 3 L when it shrieks"), about the ring's middle. One ride, on the real loop.
// THE PLAN'S LINES HELD (files under game-plan/):
// - THE CALL'S HELPERS (ENEMIES-bosses.md l.453 "Edge markers show where the helpers will enter"; l.455
//   "Strike, 0.6 s: ... Up to three Fliers enter at the edges (up to the cap of 4)"; l.105 to l.108;
//   boss-cards/LA3-blighted-mire.md l.96 "S3 admits Plague Mosquitoes as regular Fliers"): level.ts's
//   clause of the helpers of a fight, whole, and of her fight besides: each helper is a Flier, is first
//   seen in the strike of a call, and no call brings more than the card's count.
// - THE LOOP (LA3-blighted-mire.md l.116: "Insert Feeding Reach after S3 recovery and before the next S1";
//   "If the outward route fails the check, omit the signature and run the next regular kit slot"): every
//   Feeding Reach is first told no sooner than the card's recovery after the end of a Rookery Call's strike,
//   with no mark of hers between the two, and what she tells next is a Swoop. A call with no Feeding Reach
//   after it is no fault here (the check may leave it out); how many there were is written in the line.
// - THE HELPERS KEEP OUT OF THE FEEDING REACH (LA3-blighted-mire.md l.96: "They never take part in the Feeding
//   Reach beat and may not attack during it"; l.116: "no Plague Mosquito attack tells or other attacks may
//   overlap it"): no mark of a called helper that can hurt is told or stands on a tick of a Feeding Reach.
//   THIS WAS THE DIFFERENCE D4 (the keeper's row O2447), carried as an expected fail by the lead's rule R47
//   from Land 3 r5: on main 988badfc the role held its helpers back from nothing, and on this ride the Plague
//   Mosquitoes of a call began their Dives' tells while the cone was told. CURED (Dec 10, 2026, the boss
//   roles' builder, in the sha of the cure): src/sim/boss/skylord.ts, SkylordSeams.quiet and `hush`, answered
//   by src/sim/boss/skylord-la3.ts from the first tick of her call; on the roles' fixture it is held in
//   tests/sim/boss/skylord-quiet.test.ts. By the same rule the mark is off the clause and its row is out of
//   tests/tools/skips.list.ts in that sha.
//   WHAT THE CURE CHANGED ON THIS RIDE, AND WHY THE FIRST TEST ASKS ANOTHER THING THAN IT DID: before the
//   cure the first test asked that her helpers made a mark in her fight, so that the clause had marks to
//   judge. With the cure they make none on this ride: each helper of a call that a Feeding Reach follows is
//   held back from its arrival to the beat's end, and this knight fells every one of them inside that hold
//   (the line of the last test says how many lived a tick free of it). A clause that judged no mark would
//   hold nothing, so the ride is now watched tick by tick (Watches, below): the first test asks that living
//   helpers stood on ticks a Feeding Reach was told or live, and the last test holds besides that each of
//   them was held back on each such tick (the contract's Enemy.holdAttackUntil past the clock's tick), which
//   is the cure itself seen on the real loop. NOT SHOWN ON THIS RIDE: a helper that begins a Dive after the
//   hold; the roles' fixture holds that (tests/sim/boss/skylord-quiet.test.ts).
// No number of the game is typed: every one is read by its name from the data. Nothing of
// src/sim/enemies/landrule.ts is read.
import { beforeAll, describe, expect, it } from 'vitest';
import { BODY_L } from '../../sim/integration/bed';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { kitCard, kitCardDurationS, kitCardNumber, kitNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/index';
import { helpersHeld } from './level';
import type { InputBody, State } from '../../../src/sim/contract/index';
import { KeepsOff, land, landRide, levelAt } from './ride';
import type { LandRide, SeenHazard } from './ride';

rideLimit();

/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;

/** Her role, as a level's row names it; the forms of a boss's own body and of a called helper; the helpers' role (l.455, l.96). */
const ROLE = 'Skylord';
const BOSS = 'boss';
const HELPER = 'helper';
const FLIER = 'Flier';
/** The kit's cards of the call and of the dive, by their codes (ENEMIES-bosses.md l.429, l.450), as their hazards are named. */
const CALL_CARD = 'S3';
const CALL = kitCard(CALL_CARD).name;
const SWOOP = kitCard('S1').name;
/** The signature's name on the land's card (LA3-blighted-mire.md l.111), as its hazard is named. */
const MEAL = 'Feeding Reach';
/** A hazard that hurts nobody carries this effect (the contract's word). */
const HARMLESS = 'none';

/** The place in the land's list of the first level whose row holds a fight of hers, and that fight's place in the row. */
const PLACE = land.levels.findIndex((row) => row.fights.some((f) => f.role === ROLE));
if (PLACE < NONE) throw new Error(`no level of the land holds a fight of a ${ROLE}`);
const level = levelAt(PLACE);
const FIGHT = level.fights.findIndex((f) => f.row.role === ROLE);

/** How far he keeps off her middle, in L: the shriek's reach (card S3, Strike) and his own body. */
const OFF = kitCardNumber(CALL_CARD, 'Strike', 'to_L') + BODY_L;

/** A hazard that is over (the contract's word of its phase). */
const SPENT = 'spent';

/**
 * The knight who keeps off her, watched: on each asking of her fight he reads the state the loop gives him
 * (read, never written) and counts the living helpers, those that stood while a Feeding Reach of hers was
 * told or live, and of those the ones no hold of hers held back (the contract's Enemy.holdAttackUntil:
 * a body is held from a new card while the clock's tick is under it). His ride is KeepsOff's own.
 */
class Watches extends KeepsOff {
  /** Askings a living helper stood on while a Feeding Reach was told or live, a helper an asking. */
  under = NONE;
  /** Of those, each one that no hold held back, in words. */
  readonly loose: string[] = [];
  /** The helpers seen living in her fight, and those of them seen on a tick no hold held them back. */
  readonly lived = new Set<number>();
  readonly free = new Set<number>();

  override inputs(state: State): InputBody[] {
    const fight = state.boss;
    if (fight !== null && fight.fight === FIGHT && fight.stage === 'fight') {
      const tick = state.clock.tick;
      const meal = state.hazards.find((h) => h.attack === MEAL && h.ownerId === fight.enemyId && h.phase !== SPENT);
      for (const e of state.enemies) {
        if (e.form !== HELPER || e.gone) continue;
        this.lived.add(e.id);
        const held = e.holdAttackUntil !== undefined && tick < e.holdAttackUntil;
        if (!held) this.free.add(e.id);
        if (meal === undefined) continue;
        this.under += ONE;
        if (!held) this.loose.push(`the helper ${e.id} (${e.body}) on tick ${tick}, the ${MEAL} ${meal.phase}, its hold ${e.holdAttackUntil ?? 'none'}`);
      }
    }
    return super.inputs(state);
  }
}

describe(`the Mosquito Queen's call on ${level.id}, ridden by a knight who keeps off her: the whole level on the real modules, kept alive, a view of 1`, () => {
  let ride: LandRide;
  let rider: Watches;
  /** Her own marks in her fight, in the order told; the marks her helpers made there that can hurt. */
  let hers: SeenHazard[];
  let theirs: SeenHazard[];

  beforeAll(() => {
    rider = new Watches([FIGHT], OFF);
    ride = landRide(PLACE, rider, 'the knight who keeps off her');
    hers = ride.seen.hazards.filter((h) => h.fight === FIGHT && h.makerForm === BOSS).sort((a, b) => a.tick - b.tick || a.id - b.id);
    theirs = ride.seen.hazards.filter((h) => h.fight === FIGHT && h.makerForm === HELPER && h.effect !== HARMLESS);
    const calls = hers.filter((h) => h.attack === CALL);
    const meals = hers.filter((h) => h.attack === MEAL);
    const born = ride.seen.bodies.filter((b) => b.form === HELPER && b.fight === FIGHT);
    console.log(`  the knight who keeps off her on ${level.id}: ${ride.run.steps} steps of a cap of ${ride.cap}, the end ${ride.run.file.end?.route ?? 'none'}; he kept ${OFF} L off her on ${rider.kept} askings, the nearest ${rider.nearest} L; ${calls.length} of the ${CALL}, ${meals.length} of the ${MEAL}, ${born.length} helpers, ${theirs.length} marks of theirs`);
  }, BED_MS);

  it('the ride is the case: it ends by a Clear before the cap with no fault of the bed\'s guards, her fight was won, and in it a call brought helpers, a Feeding Reach was told and living helpers stood on ticks of it', () => {
    const { run, cap } = ride;
    expect(run.capped, run.faults.join('\n')).toBe(false);
    expect(run.steps).toBeLessThan(cap);
    expect(run.file.end?.route).toBe('clear');
    expect(run.faults, `${level.id}: ${run.faultCount} faults`).toEqual([]);
    expect(run.faultCount).toBe(NONE);
    expect(FIGHT).toBeGreaterThanOrEqual(NONE);
    expect(run.facts.boss.killed + run.facts.boss.escapes.length).toBe(level.fights.length);
    expect(rider.kept, 'the askings he kept off her on').toBeGreaterThan(NONE);
    expect(hers.filter((h) => h.attack === CALL).length, `the ${CALL} told in her fight`).toBeGreaterThan(NONE);
    expect(hers.filter((h) => h.attack === MEAL).length, `the ${MEAL} told in her fight`).toBeGreaterThan(NONE);
    expect(ride.seen.bodies.filter((b) => b.form === HELPER && b.fight === FIGHT).length, 'helpers first seen in her fight').toBeGreaterThan(NONE);
    expect(rider.under, `askings a living helper stood on while a ${MEAL} was told or live`).toBeGreaterThan(NONE);
  }, BED_MS);

  it('the call\'s helpers: level.ts\'s clause of the helpers of a fight holds on this ride, and each helper of her fight is a Flier, first seen in the strike of a call, no more of them a call than the card\'s count', () => {
    const held = helpersHeld(ride);
    console.log(`  ${level.id}, the knight who keeps off her: ${held.said.join('; ')}`);
    expect(held.wrong).toEqual([]);
    const count = kitNumber(CALL_CARD, 'Strike', 'count');
    const calls = hers.filter((h) => h.attack === CALL);
    const of = new Map<number, number>();
    const wrong: string[] = [];
    for (const b of ride.seen.bodies) {
      if (b.form !== HELPER || b.fight !== FIGHT) continue;
      const who = `${b.body} first seen on tick ${b.tick}`;
      if (b.role !== FLIER) wrong.push(`${who} is a ${b.role}, no ${FLIER}`);
      const call = calls.find((c) => c.liveAt <= b.tick && b.tick <= c.endAt);
      if (call === undefined) wrong.push(`${who} is seen in the strike of no ${CALL}`);
      else of.set(call.id, (of.get(call.id) ?? NONE) + ONE);
    }
    for (const [id, n] of of) if (n > count) wrong.push(`the ${CALL} of the mark ${id} brought ${n} helpers, the card's count ${count}`);
    expect(wrong).toEqual([]);
  }, BED_MS);

  it('the loop: every Feeding Reach is first told no sooner than the card\'s recovery after the strike of a Rookery Call, with no mark of hers between the two, and what she tells next is a Swoop', () => {
    const recovery = ticksOf(kitCardDurationS(CALL_CARD, 'Recovery'));
    const wrong: string[] = [];
    let after = NONE;
    hers.forEach((h, i) => {
      if (h.attack === CALL && hers[i + ONE]?.attack === MEAL) after += ONE;
      if (h.attack !== MEAL) return;
      const who = `the ${MEAL} told on tick ${h.tick}`;
      const before = hers[i - ONE];
      const next = hers[i + ONE];
      if (before === undefined || before.attack !== CALL) wrong.push(`${who} follows ${before === undefined ? 'no mark of hers' : `a ${before.attack}`}, no ${CALL}`);
      else if (h.tick - before.endAt < recovery) wrong.push(`${who} comes ${h.tick - before.endAt} ticks after the strike of the ${CALL}, the recovery ${recovery}`);
      if (next !== undefined && next.attack !== SWOOP) wrong.push(`${who} is followed by a ${next.attack}, no ${SWOOP}`);
    });
    const calls = hers.filter((h) => h.attack === CALL).length;
    console.log(`  ${level.id}, the knight who keeps off her: ${calls} of the ${CALL}, ${after} of them followed by a ${MEAL}; her marks in the order told: ${hers.map((h) => h.attack).join(', ')}`);
    expect(wrong).toEqual([]);
  }, BED_MS);

  it('the helpers keep out of it (LA3-blighted-mire.md l.96, l.116): no attack of a called helper is told or stands on a tick of a Feeding Reach, and each living helper is held back on each such tick', () => {
    const meals = hers.filter((h) => h.attack === MEAL);
    const over: string[] = [];
    for (const m of meals) {
      for (const h of theirs) {
        // Both stood, told or live, on one tick at least: from the tick each was first seen to the last it was seen not spent.
        if (h.tick <= m.lastStood && h.lastStood >= m.tick) over.push(`a ${h.attack} of a ${h.makerBody ?? 'helper'} stood from tick ${h.tick} to ${h.lastStood}, the ${MEAL} from ${m.tick} to ${m.lastStood}`);
      }
    }
    console.log(`  ${level.id}, the knight who keeps off her: ${over.length} times a mark of a helper stood on a tick of a ${MEAL} (${meals.length} of the ${MEAL}, ${theirs.length} marks of her helpers)`);
    console.log(`  ${level.id}, the knight who keeps off her: ${rider.under} askings a living helper stood on while a ${MEAL} was told or live, ${rider.loose.length} of them held back by no hold; of ${rider.lived.size} helpers seen living in her fight ${rider.free.size} lived a tick free of the hold`);
    expect(over, `${meals.length} of the ${MEAL}, ${theirs.length} marks of her helpers`).toEqual([]);
    expect(rider.loose).toEqual([]);
  }, BED_MS);
});
