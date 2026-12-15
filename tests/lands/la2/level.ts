// THE FIGHTER'S RIDE OF A LEVEL OF LAND 2, HELD AS THE FIRST LAND'S ARE: the clauses of
// tests/sim/integration/level-ride.ts (the ride ends by a Clear before the cap; every fight of the level's
// own row began and ended by a kill or by the escape of a Runner; every chest opened was collected and
// every recipe chosen made; the bed's guards find no fault at any tick), on a level of the data's second
// land. Each level has a test file of its own, so that the rides are ridden side by side and a red names
// its level. The ride is ride.ts's (the bed's first seed, kept alive, a view of 1 by name, watched).
// WRITTEN OUT, never read by a test: when the machine's environment names LA2_SEEN, what the watcher saw
// is written as JSON into that folder (a path from the repo's root; out/work/ is git-ignored), for the
// team's reading of the plan against the ride. Nothing is written when it is not named.
// THE WAVES AND THE GOLD RUNNER ARE HELD ON EVERY LEVEL'S RIDE (the keeper's row O2397; waves.ts says what
// each clause reads and of which plan lines): the bodies that came are the table's, minute by minute, and
// the land's gold runner (the Relic Stag) keeps its times, its lesson, its slot and its burst.
// TWO CLAUSES OF THE LAND'S RULE ARE HELD ON EVERY LEVEL'S RIDE (the land team's reading of the plan against
// the rides), on the slowing patches the watcher saw (the land's Briar Snags and the Elder Briar Witch's
// Hex-Cross Root Glyph; a patch that slows is the land's own thing, no other body of the land lays one):
// - THE SITE'S REST (game-plan/ENEMIES-behaviours.md l.523: "use `LandRule.SiteRest` 1.50 s from the end of
//   the live phase before the same footprint may host another instance (any intersection of shapes counts
//   as the same site)"; game-plan/ENEMIES-elites.md l.143, the glyph: "obeying `LandRule.SiteRest` 1.50 s").
//   The rest is read from the data by its name.
//   D6: the kiter's ride of the sixth level showed a snag laid on the site of the Witch's glyph sooner than
//   the rest after the glyph's end; it was carried there as an expected fail, and is a plain test today.
// - D3, NO SLOWING PATCH IS LAID OVER ANOTHER (ENEMIES-behaviours.md l.519: "Newly placed rule effects may
//   not overlap another pending or live rule footprint, or obscure another mark"; ENEMIES-elites.md l.143,
//   the glyph: "obeying `LandRule.SiteRest` 1.50 s, no overlap ... 1.16 L to a solid or another patch").
//   Two patches are over one another when their two circles meet while the first laid still waits or
//   stands. Only the meeting is held here, not the 1.16 L between a glyph and another patch.
// - D4, THE LAND'S EFFECTS ARE DROPPED AT THE ARENA'S BOUNDARY (ENEMIES-behaviours.md l.517: "Drop pending or
//   live land effects on an arena boundary or stage end, not merely because their source gets hit"; l.544,
//   the snag's card: "No effect on Split children, helpers or arena clears"; ENEMIES-bosses.md l.60, "At
//   1.0 s: the field clears"). Held: no slowing patch laid at or before the field's clearing of a fight's
//   warning is seen waiting or standing after it, in any stage of that fight (the watcher's clearedSeen,
//   ride.ts). A patch laid in the fight after the clearing is the fight's own (the giant's snag at its
//   completed Giant Hook, boss-cards/LA2-blackwood-weald.md l.190) and is not this clause's.
// THE DIFFERENCES ARE CARRIED AS EXPECTED FAILS (the lead's ruling ld2a of 3:23 PM MT, Dec 9, 2026: "a head
// with failing tests rides no landing. Carry each of the 11 as an expected fail that names its difference
// (D1 to D4), its plan line and its owner"; the owner "flips each to a plain test in the sha that cures
// it"). EACH IS A PLACE OF ITS OWN IN ITS LEVEL'S FILE, with its title written out there (rule R47, the
// lead's ld2b of 3:42 PM MT: "each place has its row in tests/tools/skips.list.ts in the same sha (owner:
// the owner of the cure; lifts: the row of the keeper)"; tools/skips.mjs knows a place by its file, its call
// and its written title, so a title made here by a name would be one place for every level). A level's file
// hands landLevel the `it.fails` of the differences of the land's rule its own ride shows today (`carried`,
// for D3, D4 and D6) and writes its own `it.fails` for a difference of its own (D1, D2; D5, the stake's word,
// was cured by the land's team in src/sim/boss/marksman-la2.ts and is a plain test of level-1-kiter); on a level whose
// ride does not show one of them that clause is a plain test, made here. An expected fail fails FOR ITS OWN
// REASON: it asserts what the plan asks.
// TO FLIP ONE (the owner of the cure, in the sha of the cure): take the difference's entry out of the level
// file's `carried`, or write `it` for its `it.fails` and take EXPECTED FAIL and its bracket off the title;
// and take its row out of tests/tools/skips.list.ts. Until then vitest reds the expected fail that passes.
// TODAY (read Dec 13, 2026; the keeper's row O3632): no file of this folder writes an `it.fails` and none
// hands landLevel a `carried`: each of D1 to D6 is flipped, and every clause here is a plain test. The words
// above and the making below stand for a difference a later ride may find.
// No number of the game is typed.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { chestEnds, fightEnds } from '../../sim/integration/level-ride';
import { BED_MS } from '../../sim/integration/limits';
import { eliteAttackNumber } from '../../../src/data/index';
import { NO_TICK, ticksOf } from '../../../src/sim/index';
import { SEED, landRide, levelAt } from './ride';
import type { LandRide, LandRider, SeenHazard } from './ride';
import { burstFaults, goldMinutes, goldSlotKept, lastWaveOf, lessonCompany, minuteOf, offTheRow, ordinaryOf, runnerTimes, runnersAtOnce, runnersOwed, slotsUnsent, strangersOf } from './waves';

const NONE = 0;
const ONE = 1;
/** The word of a ride whose Clear is counted over the seeds of its level's file (landLevel, `ends`). */
export const COUNTED = 'counted';

/** The card of the data that carries the rest of a site the land's patches share (ENEMIES-elites.md l.111). */
const SITE_REST_CARD = 'Triple Briar Lunge, Alpha Dire Wolf';
const SITE_REST = 'snagSiteRest_s';

/** A slowing patch the watcher saw, with the circle it slows in. */
type Patch = SeenHazard & { shape: { kind: 'circle'; x: number; y: number; r: number } };

/** The slowing patches of a ride in the order they were laid; each is a circle (held by the clause). */
export function patchesOf(ride: LandRide): Patch[] {
  return ride.seen.hazards.filter((h): h is Patch => h.effect === 'slow' && (h.shape as { kind?: string }).kind === 'circle').sort((a, b) => a.tick - b.tick);
}

/** True when the circles of two patches meet: the same site (l.523, "any intersection of shapes"). */
const meet = (a: Patch, b: Patch): boolean => Math.hypot(a.shape.x - b.shape.x, a.shape.y - b.shape.y) < a.shape.r + b.shape.r;

/** One pair of patches on one site, the first laid first, in words. */
const pairOf = (a: Patch, b: Patch): string =>
  `${b.attack} of ${String(b.makerBody)} (${String(b.makerForm)}) laid on tick ${b.tick} over ${a.attack} of ${String(a.makerBody)} (${String(a.makerForm)}) laid on tick ${a.tick}, live to tick ${a.endAt}`;

/** The differences of the plan and the game this land's rides found that a clause of this file may carry, by their codes in work/reports/land-2.md (none is carried today). */
export type Difference = 'D1' | 'D2' | 'D3' | 'D4' | 'D6';

/** Each difference's lines of the plan (files under game-plan/) and the owner of the folder its cure is made in. */
export const DIFFERENCES: Record<Difference, { plan: string; owner: string }> = {
  D1: { plan: 'boss-cards/LA2-blackwood-weald.md l.190, ENEMIES-bosses.md l.612', owner: 'enemies_builder' },
  D2: { plan: 'ENEMIES-behaviours.md l.703, l.708, l.646', owner: 'enemies_builder (the director), on the data\'s view of pipeline_builder' },
  D3: { plan: 'ENEMIES-behaviours.md l.519, ENEMIES-elites.md l.143', owner: 'enemies_builder' },
  D4: { plan: 'ENEMIES-behaviours.md l.517, l.544', owner: 'enemies_builder' },
  D6: { plan: 'ENEMIES-behaviours.md l.523, ENEMIES-elites.md l.143', owner: 'elites_builder' },
};

/** The clauses of the land's rule a level's ride may carry as expected fails, each by its words. */
export const HOLDS = {
  D6: 'the land\'s rule, the site\'s rest: a slowing patch laid on the site of one that stood before it is laid no sooner than the site\'s rest after the first one\'s end',
  D3: 'the land\'s rule, D3: no slowing patch is laid where another slowing patch still waits or stands',
  D4: 'the land\'s rule, D4: no slowing patch laid before the field\'s clearing of a fight\'s warning waits or stands past it',
} as const;

/** The making of a carried clause's test: the level file's own `it.fails`, handed what the clause holds. */
export type Carry = (held: () => void) => void;
/** The differences of the land's rule a level's ride shows today, each with its `it.fails` (the level's file). */
export type Carried = { readonly [d in keyof typeof HOLDS]?: Carry };

/** The rides of this process by the rider and the level's place, so that a file with more describes rides once. */
const rides = new Map<string, LandRide>();

/**
 * The watched ride of the level at a place of the land's list, by the fighter unless the kiter is named, on
 * the bed's first seed unless another is named; ridden once a process.
 */
export function rideOf(place: number, rider: LandRider = 'fighter', seed: number = SEED): LandRide {
  const key = `${rider} ${place} ${seed}`;
  let ride = rides.get(key);
  if (ride === undefined) {
    ride = landRide(place, rider, seed);
    rides.set(key, ride);
    const { level, run, seen, cap } = ride;
    const boss = run.facts.boss;
    console.log(`  the ${rider} on ${level.id}${seed === SEED ? '' : `, seed ${seed}`}: ${run.steps} steps of a cap of ${cap}, the end ${run.file.end?.route ?? 'none'} on the world's tick ${run.file.end?.tick ?? 'none'}; ${level.fights.length} fights of the level's row, ${boss.startTicks.length} begun on ${boss.startTicks.join(', ')}, ${boss.killed} killed on ${boss.killTicks.join(', ')}; got away: ${boss.escapes.length === NONE ? 'none' : boss.escapes.map((e) => `fight ${e.fight} (${e.card}) on ${e.tick}, its health ${String(e.hp)} of ${String(e.maxHp)} as last seen`).join('; ')}; ${run.facts.enemies.kills} kills, ${run.facts.cards.hands} hands; chests ${run.facts.chests.dropped} dropped, ${run.facts.chests.opened} opened, ${run.facts.chests.collected} collected; ${seen.bodies.length} bodies and ${seen.hazards.length} hazards seen; faults ${run.faultCount}`);
    const out = process.env['LA2_SEEN'];
    if (out !== undefined && out !== '') {
      mkdirSync(out, { recursive: true });
      writeFileSync(join(out, `${level.id}${rider === 'fighter' ? '' : `-${rider}`}${seed === SEED ? '' : `-${seed}`}.json`), JSON.stringify({
        level: level.id, seed, steps: run.steps, cap, end: run.file.end ?? null, boss, events: run.facts.events,
        kills: run.facts.enemies.kills, faults: run.faults, faultCount: run.faultCount, seen,
      }));
    }
  }
  return ride;
}

/** The first words of the title of a clause of the level's end on a ride that may run to the cap (`ends` false). */
export const WHERE_IT_ENDS = 'where the ride ends before the cap: ';

/**
 * The body of the test of a clause of the level's end. Of a rider who ends his level (`ends`) the clause is
 * asked, always: a ride of his that ran to the cap is red by it. Of a rider who may not, the clause is asked
 * whole where his ride did end before the cap, and nothing is asked where it ran to the cap (`unasked` then
 * says so on the test's own line): the mark hides no clause on the day a ride so marked ends again, and no
 * ride flaps at the cap's edge.
 * PICK (the lead's el172 of Dec 13, 2026, 2:20 AM MT, (3) and (4): "A form that still asks the three clauses
 * wherever a ride so marked does end, and asks nothing where it ran to the cap, drops no check and cannot
 * flap at the caps edge"; the cap is the bed's own, ride.ts: "a bound, not a figure of a rule", and the
 * rider who turns from every body is the bed's own too, so no line of the plan is of his end before it):
 * until this head a ride marked `ends` false was asked none of the three, ended or not. To undo:
 * `if (ends) it(holds, held, BED_MS)` for the body of `ended` in landLevel, and this function, its title's
 * words and its test (ends-form.test.ts) go.
 */
export function endHeld(ends: boolean, capped: () => boolean, held: () => void, unasked: () => void): () => void {
  return () => {
    if (ends || !capped()) held();
    else unasked();
  };
}

/**
 * The tests of a ride of one level of the data's second land, by its place in the land's list.
 * `carried`: the differences of the land's rule (D3, D4, D6) this level's ride shows today, each with the
 * level file's own `it.fails` that carries it until its owner's cure. `rider`: the bed's fighter, or the
 * bed's kiter (ride.ts) for the ride that draws what a body keeps for a rider at a distance; the clauses are
 * the same for both. `ends`: false for a ride of the kiter that is MEASURED to run to the cap or to end
 * its level at the cap's edge (he turns from every body, so on some levels he kills too little): the three
 * clauses of the level's end are then asked whole where the ride did end before the cap and ask nothing
 * where it ran to the cap (`endHeld`; each such clause says so in its title, and the ride's own line says
 * which of the two was ridden), and the bed's guards and the land's rule are held on the ride either way.
 * The level's end is held on the fighter's ride of every level, always.
 * `ends`: COUNTED for a ride of the kiter that is one of many seeds of one level, of which some end the level
 * before the cap and some do not (the lead's rulings en80 and en82 of Dec 11 and 12, 2026: "of any one ride on
 * the eight seeds no less than all 16 of main's shown", "the Clear counted ... over the bed"): the three
 * clauses of the level's end are then asked of the ride where it ends before the cap, and ask nothing of a
 * ride to the cap, which says so; the level's file counts the Clears over its seeds and holds their floor.
 * `seed`: the ride's seed where the level's file rides more than the bed's first; the title then names it,
 * and the floor of the site's rest (that the ride lays a slowing patch at all) is the file's, over its seeds.
 * AT THE LAYING-IN OF MAIN (Dec 15, 2026; the lead's lb305). Main made no clause of the level's end for a ride
 * marked false (the lead's en82 (3)); this name asks them where such a ride ends before the cap (the lead's
 * el172 (3) and (4), `endHeld`). The later ruling stands for both words: false and COUNTED ask alike, by the one
 * form; COUNTED says besides that the level's file counts the Clears over its seeds. To undo: for the body of
 * `ended`, `if (ends === true) it(holds, held, BED_MS)` and the form of `endHeld` for COUNTED alone.
 */
export function landLevel(place: number, carried: Carried = {}, rider: LandRider = 'fighter', ends: boolean | typeof COUNTED = true, seed?: number): void {
  const level = levelAt(place);
  /** The level's ride, ridden once before its clauses. */
  let ride: LandRide;
  /** A clause of the level's end: asked always of a rider who ends the level; of one who may not (`ends` false or COUNTED), where his ride ended (`endHeld`). */
  const ended = (holds: string, held: () => void): void => {
    const unasked = (): void => console.log(`  ${level.id}${seed === undefined ? '' : `, seed ${seed}`}: the ${rider}'s ride ran to its cap of ${ride.cap} steps, so nothing is asked of it by: ${holds}`);
    it(ends === true ? holds : `${WHERE_IT_ENDS}${holds}`, endHeld(ends === true, () => ride.run.capped, held, unasked), BED_MS);
  };
  /** The test of a clause of the land's rule: the level file's expected fail where its ride shows the difference, else a plain test. */
  const clause = (d: keyof typeof HOLDS, held: () => void): void => {
    const carry = carried[d];
    if (carry === undefined) it(HOLDS[d], held, BED_MS);
    else carry(held);
  };

  const how = ends === COUNTED ? 'the level to its end or to the cap, its Clear counted over the seeds,' : ends ? 'the whole level' : 'the level to its end or to the cap,';
  describe(`the ${rider}'s ride of ${level.id}${seed === undefined ? '' : `, seed ${seed}`}: ${how} on the real modules, kept alive, a view of 1`, () => {
    beforeAll(() => {
      ride = rideOf(place, rider, seed);
    }, BED_MS);

    ended('the ride ends by a Clear before the cap', () => {
      const { run, cap } = ride;
      expect(run.capped, run.faults.join('\n')).toBe(false);
      expect(run.steps).toBeLessThan(cap);
      expect(run.file.end?.route).toBe('clear');
      expect(run.file.steps).toBe(run.steps);
    });

    ended('every fight of the level\'s own row began, and each ended by a kill or by the escape of a boss whose card is a Runner\'s: each end after its start, each start after the end before it', () => {
      const boss = ride.run.facts.boss;
      expect(level.fights.length).toBeGreaterThan(NONE);
      expect(fightEnds(level.fights.map((f) => f.row), boss)).toEqual([]);
      expect(boss.killed + boss.escapes.length).toBe(level.fights.length);
      expect(boss.killTicks.length).toBe(level.fights.length);
      expect(boss.escapes.length).toBe(ride.run.facts.events['bossEscaped'] ?? NONE);
    });

    ended('every chest the ride opened it collected, and every recipe chosen at a chest was made, one for one', () => {
      const facts = ride.run.facts;
      const made = (facts.events['evolved'] ?? NONE) + (facts.events['fused'] ?? NONE);
      expect(chestEnds(facts.chests, made)).toEqual([]);
      expect(facts.chests.chosen + facts.chests.notNow).toBe(facts.events['chestChoice'] ?? NONE);
    });

    it('the bed\'s guards find no fault at any tick of the ride', () => {
      expect(ride.run.faults, `${level.id}: ${ride.run.faultCount} faults`).toEqual([]);
      expect(ride.run.faultCount).toBe(NONE);
    }, BED_MS);

    it('the waves are the table\'s (ENEMIES-behaviours.md l.643 to l.668): every body of the waves is one the level has taught or its gold runner, every ordinary arrival is the body of a slot of its own minute\'s row, and every slot of every minute the arrivals ran through whole sent a body', () => {
      const w = { level, seen: ride.seen };
      const ordinary = ordinaryOf(w).length;
      console.log(`  ${level.id}: ${ordinary} ordinary arrivals of the waves, the last body seen in minute ${minuteOf(lastWaveOf(w))}`);
      expect(ordinary).toBeGreaterThan(NONE);
      expect(strangersOf(w)).toEqual([]);
      expect(offTheRow(w)).toEqual([]);
      expect(slotsUnsent(w)).toEqual([]);
    }, BED_MS);

    it('the gold runner keeps its place (ENEMIES-behaviours.md l.488, l.500, l.648, l.661; BALANCE.md l.328, l.330): none before the level that first meets it, each in the order of the level\'s times and not before its own, one at a time, alone with the companion in its lesson\'s beat, the slot its event takes sends no body while it stands, and each burst and its rest are the tier\'s', () => {
      const w = { level, seen: ride.seen };
      const runners = ride.seen.runners;
      console.log(`  ${level.id}: ${runners.length} gold runners, on the wave's ticks ${runners.map((r) => r.wave).join(', ') || 'none'}; ${runners.reduce((n, r) => n + r.bursts.length, NONE)} bursts seen; a runner stood in the minutes ${goldMinutes(w).join(', ') || 'none'} of a gold event's slot; the floor of the runners asks ${runnersOwed(w)}`);
      expect(runnerTimes(w)).toEqual([]);
      expect(runnersAtOnce(w)).toEqual([]);
      expect(lessonCompany(w)).toEqual([]);
      expect(goldSlotKept(w)).toEqual([]);
      expect(burstFaults(w)).toEqual([]);
    }, BED_MS);

    clause('D6', () => {
      const all = ride.seen.hazards.filter((h) => h.effect === 'slow');
      const patches = patchesOf(ride);
      expect(patches.length, 'every slowing patch is a circle').toBe(all.length);
      // A ride on a seed its level's file names (`seed`) may lay no patch at all; the file holds the floor over
      // its seeds. MEASURED Dec 12, 2026 by level-1-kiter.test.ts: the kiter's ride of LA2.1 lays none in its
      // 72000 steps on seed 5 on main e6621f0f's src, and none on seed 2 on the enemies' line 71473e18.
      if (seed === undefined) expect(patches.length).toBeGreaterThan(NONE);
      const rest = ticksOf(eliteAttackNumber(SITE_REST_CARD, SITE_REST));
      const early: string[] = [];
      let same = NONE;
      let least = Infinity;
      for (let i = NONE; i < patches.length; i += ONE) {
        for (let j = i + ONE; j < patches.length; j += ONE) {
          const a = patches[i]!;
          const b = patches[j]!;
          if (!meet(a, b) || b.tick < a.endAt) continue;
          same += ONE;
          least = Math.min(least, b.tick - a.endAt);
          if (b.tick - a.endAt < rest) early.push(pairOf(a, b));
        }
      }
      console.log(`  ${level.id}: ${patches.length} slowing patches; ${same} pairs on one site, one after the other's end; the least wait ${least} ticks, the site's rest ${rest} ticks`);
      expect(early).toEqual([]);
    });

    clause('D3', () => {
      const patches = patchesOf(ride);
      const over: string[] = [];
      for (let i = NONE; i < patches.length; i += ONE) {
        for (let j = i + ONE; j < patches.length; j += ONE) {
          const a = patches[i]!;
          const b = patches[j]!;
          if (meet(a, b) && b.tick < a.endAt) over.push(pairOf(a, b));
        }
      }
      console.log(`  ${level.id}: ${patches.length} slowing patches; ${over.length} laid over one that still waited or stood${over.length > NONE ? `: ${over.join('; ')}` : ''}`);
      expect(over).toEqual([]);
    });

    clause('D4', () => {
      const stood = ride.seen.hazards.filter((h) => h.effect === 'slow' && h.clearedSeen !== NO_TICK);
      const said = stood.map((h) => `${h.attack} of ${String(h.makerBody)} (${String(h.makerForm)}) laid on tick ${h.tick}, first seen past the clearing on tick ${h.clearedSeen} (${h.clearedBy} past it) in the fight's ${String(h.clearedStage)}, last seen ${h.lastPhase} on tick ${h.lastTick}`);
      console.log(`  ${level.id}: ${stood.length} slowing patches seen past a fight's clearing${stood.length > NONE ? `: ${said.join('; ')}` : ''}`);
      expect(said).toEqual([]);
    });
  });
}
