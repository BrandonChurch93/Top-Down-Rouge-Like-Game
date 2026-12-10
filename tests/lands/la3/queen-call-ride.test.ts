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
// - A DIFFERENCE, D4: THE CALLED MOSQUITOES ATTACK IN THE FEEDING REACH (LA3-blighted-mire.md l.96: "They
//   never take part in the Feeding Reach beat and may not attack during it"; l.116: "no Plague Mosquito
//   attack tells or other attacks may overlap it"). The build on main 988badfc: the role holds its helpers
//   back from nothing (src/sim/boss/skylord.ts writes no Enemy.holdAttackUntil; the signature's file names
//   the hold as waited for, src/sim/boss/skylord-la3.ts, WAITS), and on this ride the Plague Mosquitoes of
//   a call begin their Dives' tells while the cone of the Feeding Reach is told.
//   The cure is the owner's of the Skylord's role (boss_roles_builder: src/sim/boss/skylord.ts, with the
//   signature's file), in a sha of its own.
// THE DIFFERENCE IS CARRIED AS AN EXPECTED FAIL (the lead's rule R47 of 3:41 PM MT, Dec 9, 2026: "a land head
// rides a round only green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan
// lines; whose cure it is): what it holds"; "the owner of the cure takes mark and row out in the sha of the
// cure"). The clause asserts what the plan asks and fails today for that reason alone (the first test holds
// that the ride is the case: a Feeding Reach was told and helpers of a call stood in her fight); it has its
// row in tests/tools/skips.list.ts.
// TO FLIP IT: write `it` for `it.fails`, take "EXPECTED FAIL D4 (...): " off its name and its row out of the
// list; once the cure makes the clause pass, vitest reds its expected fail until that is done.
// No number of the game is typed: every one is read by its name from the data. Nothing of
// src/sim/enemies/landrule.ts is read.
import { beforeAll, describe, expect, it } from 'vitest';
import { BODY_L } from '../../sim/integration/bed';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { kitCard, kitCardDurationS, kitCardNumber, kitNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/index';
import { helpersHeld } from './level';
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

describe(`the Mosquito Queen's call on ${level.id}, ridden by a knight who keeps off her: the whole level on the real modules, kept alive, a view of 1`, () => {
  let ride: LandRide;
  let rider: KeepsOff;
  /** Her own marks in her fight, in the order told; the marks her helpers made there that can hurt. */
  let hers: SeenHazard[];
  let theirs: SeenHazard[];

  beforeAll(() => {
    rider = new KeepsOff([FIGHT], OFF);
    ride = landRide(PLACE, rider, 'the knight who keeps off her');
    hers = ride.seen.hazards.filter((h) => h.fight === FIGHT && h.makerForm === BOSS).sort((a, b) => a.tick - b.tick || a.id - b.id);
    theirs = ride.seen.hazards.filter((h) => h.fight === FIGHT && h.makerForm === HELPER && h.effect !== HARMLESS);
    const calls = hers.filter((h) => h.attack === CALL);
    const meals = hers.filter((h) => h.attack === MEAL);
    const born = ride.seen.bodies.filter((b) => b.form === HELPER && b.fight === FIGHT);
    console.log(`  the knight who keeps off her on ${level.id}: ${ride.run.steps} steps of a cap of ${ride.cap}, the end ${ride.run.file.end?.route ?? 'none'}; he kept ${OFF} L off her on ${rider.kept} askings, the nearest ${rider.nearest} L; ${calls.length} of the ${CALL}, ${meals.length} of the ${MEAL}, ${born.length} helpers, ${theirs.length} marks of theirs`);
  }, BED_MS);

  it('the ride is the case: it ends by a Clear before the cap with no fault of the bed\'s guards, her fight was won, and in it a call brought helpers and a Feeding Reach was told', () => {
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
    expect(theirs.length, 'marks her helpers made in her fight').toBeGreaterThan(NONE);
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

  it.fails("EXPECTED FAIL D4 (game-plan/boss-cards/LA3-blighted-mire.md l.96, l.116; the cure is boss_roles_builder's, the Skylord's role): no attack of a called helper is told or stands on a tick of a Feeding Reach", () => {
    const meals = hers.filter((h) => h.attack === MEAL);
    const over: string[] = [];
    for (const m of meals) {
      for (const h of theirs) {
        // Both stood, told or live, on one tick at least: from the tick each was first seen to the last it was seen not spent.
        if (h.tick <= m.lastStood && h.lastStood >= m.tick) over.push(`a ${h.attack} of a ${h.makerBody ?? 'helper'} stood from tick ${h.tick} to ${h.lastStood}, the ${MEAL} from ${m.tick} to ${m.lastStood}`);
      }
    }
    console.log(`  ${level.id}, the knight who keeps off her: ${over.length} times a mark of a helper stood on a tick of a ${MEAL} (${meals.length} of the ${MEAL}, ${theirs.length} marks of her helpers)`);
    expect(over, `${meals.length} of the ${MEAL}, ${theirs.length} marks of her helpers`).toEqual([]);
  }, BED_MS);
});
