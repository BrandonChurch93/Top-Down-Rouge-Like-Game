// THE FIGHTER'S RIDE OF A LEVEL OF LAND 2, HELD AS THE FIRST LAND'S ARE: the clauses of
// tests/sim/integration/level-ride.ts (the ride ends by a Clear before the cap; every fight of the level's
// own row began and ended by a kill or by the escape of a Runner; every chest opened was collected and
// every recipe chosen made; the bed's guards find no fault at any tick), on a level of the data's second
// land. Each level has a test file of its own, so that the rides are ridden side by side and a red names
// its level. The ride is ride.ts's (the bed's first seed, kept alive, a view of 1 by name, watched).
// WRITTEN OUT, never read by a test: when the machine's environment names LA2_SEEN, what the watcher saw
// is written as JSON into that folder (a path from the repo's root; out/work/ is git-ignored), for the
// team's reading of the plan against the ride. Nothing is written when it is not named.
// TWO CLAUSES OF THE LAND'S RULE ARE HELD ON EVERY LEVEL'S RIDE (the land team's reading of the plan against
// the rides), on the slowing patches the watcher saw (the land's Briar Snags and the Elder Briar Witch's
// Hex-Cross Root Glyph; a patch that slows is the land's own thing, no other body of the land lays one):
// - THE SITE'S REST (game-plan/ENEMIES-behaviours.md l.523: "use `LandRule.SiteRest` 1.50 s from the end of
//   the live phase before the same footprint may host another instance (any intersection of shapes counts
//   as the same site)"; game-plan/ENEMIES-elites.md l.143, the glyph: "obeying `LandRule.SiteRest` 1.50 s").
//   The rest is read from the data by its name.
// - D3, NO SLOWING PATCH IS LAID OVER ANOTHER (ENEMIES-behaviours.md l.519: "Newly placed rule effects may
//   not overlap another pending or live rule footprint, or obscure another mark"; ENEMIES-elites.md l.143,
//   the glyph: "obeying `LandRule.SiteRest` 1.50 s, no overlap ... 1.16 L to a solid or another patch").
//   Two patches are over one another when their two circles meet while the first laid still waits or
//   stands. Only the meeting is held here, not the 1.16 L between a glyph and another patch.
// - D4, THE LAND'S EFFECTS ARE DROPPED AT THE ARENA'S BOUNDARY (ENEMIES-behaviours.md l.517: "Drop pending or
//   live land effects on an arena boundary or stage end, not merely because their source gets hit"; l.544,
//   the snag's card: "No effect on Split children, helpers or arena clears"; ENEMIES-bosses.md l.60, "At
//   1.0 s: the field clears"). Held: no slowing patch is seen waiting or standing after the field's
//   clearing of a fight's warning, in any stage of that fight (the watcher's clearedSeen, ride.ts).
// No number of the game is typed.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { chestEnds, fightEnds } from '../../sim/integration/level-ride';
import { BED_MS } from '../../sim/integration/limits';
import { eliteAttackNumber } from '../../../src/data/index';
import { NO_TICK, ticksOf } from '../../../src/sim/index';
import { SEED, landRide, levelAt } from './ride';
import type { LandRide, SeenHazard } from './ride';

const NONE = 0;
const ONE = 1;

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

/** The rides of this process by the level's place, so that a file with more describes rides once. */
const rides = new Map<number, LandRide>();

/** The watched ride of the level at a place of the land's list; ridden once a process. */
export function rideOf(place: number): LandRide {
  let ride = rides.get(place);
  if (ride === undefined) {
    ride = landRide(place);
    rides.set(place, ride);
    const { level, run, seen, cap } = ride;
    const boss = run.facts.boss;
    console.log(`  the fighter on ${level.id}: ${run.steps} steps of a cap of ${cap}, the end ${run.file.end?.route ?? 'none'} on the world's tick ${run.file.end?.tick ?? 'none'}; ${level.fights.length} fights of the level's row, ${boss.startTicks.length} begun on ${boss.startTicks.join(', ')}, ${boss.killed} killed on ${boss.killTicks.join(', ')}; got away: ${boss.escapes.length === NONE ? 'none' : boss.escapes.map((e) => `fight ${e.fight} (${e.card}) on ${e.tick}, its health ${String(e.hp)} of ${String(e.maxHp)} as last seen`).join('; ')}; ${run.facts.enemies.kills} kills, ${run.facts.cards.hands} hands; chests ${run.facts.chests.dropped} dropped, ${run.facts.chests.opened} opened, ${run.facts.chests.collected} collected; ${seen.bodies.length} bodies and ${seen.hazards.length} hazards seen; faults ${run.faultCount}`);
    const out = process.env['LA2_SEEN'];
    if (out !== undefined && out !== '') {
      mkdirSync(out, { recursive: true });
      writeFileSync(join(out, `${level.id}.json`), JSON.stringify({
        level: level.id, seed: SEED, steps: run.steps, cap, end: run.file.end ?? null, boss, events: run.facts.events,
        kills: run.facts.enemies.kills, faults: run.faults, faultCount: run.faultCount, seen,
      }));
    }
  }
  return ride;
}

/** The tests of the fighter's ride of one level of the data's second land, by its place in the land's list. */
export function landLevel(place: number): void {
  const level = levelAt(place);

  describe(`the fighter's ride of ${level.id}: the whole level on the real modules, kept alive, a view of 1`, () => {
    let ride: LandRide;

    beforeAll(() => {
      ride = rideOf(place);
    }, BED_MS);

    it('the ride ends by a Clear before the cap', () => {
      const { run, cap } = ride;
      expect(run.capped, run.faults.join('\n')).toBe(false);
      expect(run.steps).toBeLessThan(cap);
      expect(run.file.end?.route).toBe('clear');
      expect(run.file.steps).toBe(run.steps);
    }, BED_MS);

    it('every fight of the level\'s own row began, and each ended by a kill or by the escape of a boss whose card is a Runner\'s: each end after its start, each start after the end before it', () => {
      const boss = ride.run.facts.boss;
      expect(level.fights.length).toBeGreaterThan(NONE);
      expect(fightEnds(level.fights.map((f) => f.row), boss)).toEqual([]);
      expect(boss.killed + boss.escapes.length).toBe(level.fights.length);
      expect(boss.killTicks.length).toBe(level.fights.length);
      expect(boss.escapes.length).toBe(ride.run.facts.events['bossEscaped'] ?? NONE);
    }, BED_MS);

    it('every chest the ride opened it collected, and every recipe chosen at a chest was made, one for one', () => {
      const facts = ride.run.facts;
      const made = (facts.events['evolved'] ?? NONE) + (facts.events['fused'] ?? NONE);
      expect(chestEnds(facts.chests, made)).toEqual([]);
      expect(facts.chests.chosen + facts.chests.notNow).toBe(facts.events['chestChoice'] ?? NONE);
    }, BED_MS);

    it('the bed\'s guards find no fault at any tick of the ride', () => {
      expect(ride.run.faults, `${level.id}: ${ride.run.faultCount} faults`).toEqual([]);
      expect(ride.run.faultCount).toBe(NONE);
    }, BED_MS);

    it('the land\'s rule, the site\'s rest: a slowing patch laid on the site of one that stood before it is laid no sooner than the site\'s rest after the first one\'s end', () => {
      const all = ride.seen.hazards.filter((h) => h.effect === 'slow');
      const patches = patchesOf(ride);
      expect(patches.length, 'every slowing patch is a circle').toBe(all.length);
      expect(patches.length).toBeGreaterThan(NONE);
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
    }, BED_MS);

    it('the land\'s rule, D3: no slowing patch is laid where another slowing patch still waits or stands', () => {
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
    }, BED_MS);

    it('the land\'s rule, D4: no slowing patch waits or stands after the field\'s clearing of a fight\'s warning', () => {
      const stood = ride.seen.hazards.filter((h) => h.effect === 'slow' && h.clearedSeen !== NO_TICK);
      const said = stood.map((h) => `${h.attack} of ${String(h.makerBody)} (${String(h.makerForm)}) laid on tick ${h.tick}, first seen past the clearing on tick ${h.clearedSeen} (${h.clearedBy} past it) in the fight's ${String(h.clearedStage)}, last seen ${h.lastPhase} on tick ${h.lastTick}`);
      console.log(`  ${level.id}: ${stood.length} slowing patches seen past a fight's clearing${stood.length > NONE ? `: ${said.join('; ')}` : ''}`);
      expect(said).toEqual([]);
    }, BED_MS);
  });
}
