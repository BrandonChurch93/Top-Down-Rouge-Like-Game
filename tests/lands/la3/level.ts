// THE FIGHTER'S RIDE OF A LEVEL OF LAND 3, HELD AS THE FIRST LAND'S ARE, AND THE PLAN'S LINES OF THE LAND
// HELD ON IT. The clauses of tests/sim/integration/level-ride.ts (the ride ends by a Clear before the cap;
// every fight of the level's own row began and ended by a kill or by the escape of a Runner; every chest
// opened was collected and every recipe chosen made; the bed's guards find no fault at any tick), on a
// level of the data's third land. Each level has a test file of its own, so that the rides are ridden side
// by side and a red names its level. The ride is ride.ts's (the bed's first seed, kept alive, a view of 1
// by name, watched), in the form the team of Land 2 wrote theirs (tests/lands/la2/level.ts).
// WRITTEN OUT, never read by a test: when the machine's environment names LA3_SEEN, what the watcher saw
// is written as JSON into that folder (a path from the repo's root; out/work/ is git-ignored), for the team's
// reading of the plan against the ride. Nothing is written when it is not named.
// THE PLAN'S LINES HELD ON EVERY LEVEL'S RIDE (files under game-plan/):
// - THE POOL OF THE LAND'S RULE (ENEMIES-behaviours.md l.548 to l.557, "Lingering Bile, LA3 Flanker,
//   Skirmisher and Sapper"): l.551 "0.60 s separate inward fill ... fixed Landing ring 1.00 L across";
//   l.553 "Live for 2.50 s, marked disk, Graze once on the first eligible overlap"; the heading's three
//   carriers. A pool is known by the name its hazard carries (the word `rule` of its own bag) and by its
//   harm: a claim, a reservation and a site's rest hurt nobody and are no pool.
// - THE CAP (l.523: "Levels 1 to 3 use a cap of one across the land ... The table gives starting settings
//   for levels 4 to 10"; l.550 "under `LandRule.LingeringBileCap`"). Held on what a player sees: the pools
//   that wait or stand at once. The cap of the first levels and the level the setting begins at are read
//   from the data under the names it keeps them by (the card that shares them, SHARED below).
// - NO POOL OVER ANOTHER (l.519: "Newly placed rule effects may not overlap another pending or live rule
//   footprint, or obscure another mark"). Two pools are over one another when their circles meet while the
//   first laid still waits or stands.
// - THE SITE'S REST (l.523: "use `LandRule.SiteRest` 1.50 s from the end of the live phase before the same
//   footprint may host another instance (any intersection of shapes counts as the same site)").
// - THE LAND'S EFFECTS ARE DROPPED AT AN ARENA'S BOUNDARY (l.517: "Drop pending or live land effects on an
//   arena boundary or stage end"; ENEMIES-bosses.md l.60, "At 1.0 s: the field clears"): no pool laid before
//   the field's clearing of a fight's warning is seen waiting or standing after it, in any stage of that
//   fight. A pool laid AFTER the clearing is the fight's own and is the plan's only where a giant laid it
//   (ENEMIES-bosses.md l.612, LR74: a giant "also carries its land's rule wherever its regular carries it
//   ... Giant Marsh Leech (Lingering Bile)"; boss-cards/LA3-blighted-mire.md l.200: "A completed Giant
//   Cut-in can leave the regular's pool at its actual landing point"): any other pool seen past a clearing
//   is a fault still (l.517: "arena helpers keep the plain attack").
// - THE FIRST MEETINGS (l.701 to l.714; the land's row l.709): no regular of a role is met on a level
//   before the level its cell names (cells.ts). The ORDER inside a level is the difference D3's own test
//   (first-meetings.test.ts) and is not held here.
// - THE TIERS (l.703: "Starting tier is the only regular tier until level 6"; the level is read from the
//   data by its name): no tougher body before it.
// - THE SPLITTER'S BROOD (l.340: "Two children unless the roster names three"; ENEMIES-rosters.md, the
//   Leech Broodmother's own lines): no brood larger than the roster's count, and where a Splitter of the
//   wave fell, a brood of the whole count is seen (a brood may be cut, l.340 "If capped, reduce the new
//   brood").
// - THE NAMED ELITES (ENEMIES-elites.md l.164 to l.222): every hazard a named elite makes carries the name
//   of an attack the catalogue lists under that body, and stands by that card's own numbers (elites.ts).
// - THE HELPERS OF A FIGHT (ENEMIES-bosses.md l.105 to l.108): l.107 the most alive at once ("Breaker 0;
//   Marksman 0; Bombardier 3; Skylord 4; Warlord 6; Runner 2. A giant calls only if its card says so (the
//   Giant Swarmer, cap 6)"); l.108 "Helpers enter at least 2 L from the rider through the ring wall or on
//   an entry mark"; l.105 "All helpers are the land's own regulars". Held on every helper first seen in a
//   fight: it is a body of this land, it stands the clearance from the rider, and it stands on a point of
//   an entry mark the fight told on an earlier tick, or, where no mark was told, on the ring's wall in a
//   fight whose kit's line says the wall by name (l.362 the Bombardier, "called at the start of each loop
//   in through the ring wall"; l.546 with l.85 the Runner, "let loose at 15 s" and "Called helpers enter
//   through the wall"; the lead's rule: on a told mark unless the card says by name that it does not).
//   A helper whose told mark the rider stood nearer than the clearance comes through the wall instead,
//   the clearance from him (the frame's reading of l.108 with l.630, the lead's word of Dec 2, 2026,
//   7:58 PM MT, written at entryOf of src/sim/boss/index.ts): held as that, a told mark of its call left
//   empty that the rider stood so near, and counted apart in the ride's line.
//   A FOURTH PLACE, the enemies builder's by the owner's yes (asked by his mail of Dec 10, 2026, 2:08 AM
//   MT; lent by name at 2:10 AM MT): a helper of a wall fight whose wall point is not free comes the
//   nearest free place to it (game-plan/ENEMIES-behaviours.md l.29, "Skip blocked or unsafe points":
//   src/sim/enemies/index.ts, spawn, bears every ground body at the field's freePlace of the place asked,
//   contract 2, FieldModule.freePlace). It is taken only where both hold: the body's own place is free
//   (the field's freePlace of it is itself) and its radial wall point, the point of the wall on the line
//   from the ring's middle through the body, is not free. A body moved inward with a free wall point
//   behind it stays wrong. Counted apart in the ride's line ("N moved off a solid of the field on the
//   wall"). The field is asked on the ride's last state: the level's solids are made from the place alone
//   (src/sim/field/solids.ts, solidsWindow), so the end's ground is the birth's; where it is not (a live
//   barrier, a solid a lord's ring cleared) the wall point reads free and the helper stays wrong: the
//   reading on the ride's last state errs only to red.
// A clause that the ride shows broken is a DIFFERENCE: it is carried as an expected fail named in the form
// of RULE R47 with its row in tests/tools/skips.list.ts, and its owner takes mark and row out in the sha
// of the cure.
// EXPECTED FAIL D6, CARRIED (Dec 10, 2026, on the join of trial t64, 932aadc7, by the lead's ruling lb66 as
// the landing builder's mail of 11:06 AM MT says it): THE HELPERS OF A FIGHT, on the levels of HELPERS_OWED
// below. What the ride shows there: a Warlord's call tells an entry mark on the ring's wall where a solid
// of the field stands, and the guard of that mark is born at the field's nearest free place beside it, so
// he is first seen on no told mark (ENEMIES-bosses.md l.108, "on an entry mark"; ENEMIES-behaviours.md
// l.29, "Skip blocked or unsafe points"). A fault that lay asleep on main: the weapons' head ecc733f9 of
// that trial moved the ride onto it and changes no line of the call. The cure is the boss roles
// builder's (src/sim/boss/warlord.ts, entryMarks: no mark where the guard's body is not free). On those
// levels the clause whole is the expected fail, and a plain test beside it holds every other word of the
// clause: nothing is wrong there but helpers of that one kind (besideCoveredMark). Its row stands in
// tests/tools/skips.list.ts. TO FLIP IT: empty HELPERS_OWED, take the two tests of the `owed` arm and
// the row out; once the cure makes the clause pass on a level, vitest reds its expected fail until then.
// No number of the game is typed. Nothing of src/sim/enemies/landrule.ts is read.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { data } from '../../sim/integration/bed';
import { chestEnds, fightEnds } from '../../sim/integration/level-ride';
import { BED_MS } from '../../sim/integration/limits';
import { bossHelperCap, eliteAttackNumber, enemyCardNumber, enemyCards, kitCardNumber, rosterChild } from '../../../src/data/index';
import { NO_TICK, buildModules, makeFixture, ticksOf } from '../../../src/sim/index';
import type { State, Vec } from '../../../src/sim/index';
import { cellsOf } from './cells';
import { elitesHeld } from './elites';
import { LAND_CODE, SEED, land, landRide, levelAt } from './ride';
import type { LandRide, SeenBody, SeenHazard } from './ride';

const NONE = 0;
const ONE = 1;
const HALF = 2;

/** The land rule's name, as its hazards carry it and as the plan's card is headed. */
export const RULE = 'Lingering Bile';
/** The heading of the rule's card in the data, and the roles its heading names as carriers (l.548). */
export const RULE_CARD = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
export const CARRIERS: readonly string[] = ['Pack Flanker', 'Skirmisher', 'Sapper'];
/**
 * The card of the data that carries what every land's rule shares (ENEMIES-behaviours.md l.523): the cap
 * of the first levels, the level the land's own setting begins at, and the rest of a site.
 */
const SHARED = 'Triple Briar Lunge, Alpha Dire Wolf';
/** The land's own setting of the cap, from that level on. */
const CAP_SETTING = 'LandRule.LingeringBileCap';
/** The Splitter of the land, as the rosters name it, and the role its bodies carry. */
const SPLITTER = 'Leech Broodmother';
const SPLITTER_ROLE = 'Splitter';
/** The form of a body of the wave, and the class a damage of the pool carries (l.553). */
const REGULAR = 'regular';
const GRAZE = 'Graze';

/** The form of a giant's body (the contract's EnemyForm). */
const GIANT = 'giant';
/** The form of a called helper. */
const HELPER = 'helper';
/** The roles whose kit's own line sends its helpers in through the ring's wall with no mark (l.362; l.546 with l.85). */
const THROUGH_THE_WALL: readonly string[] = ['Bombardier', 'Runner'];
/** The one giant whose card calls helpers (l.107), as a level's row names what it is the giant of, and its card's code. */
const CALLING_GIANT = 'Swarmer';
const CALLING_GIANT_CARD = 'G1';
/** The clearance of a helper's entry from the rider, by the data's name (l.108). */
const CLEARANCE = 'boss_helper_clearance_L';
/**
 * The levels whose ride shows the helpers' clause broken, EXPECTED FAIL D6 (the head words above), by their
 * place in the land's list, counted from nought: the fourth, the sixth and the tenth. No number of the game.
 */
export const HELPERS_OWED: readonly number[] = [3, 5, 9];

/** The most helpers a fight of a level's row may have alive at once (l.107): its role's, the calling giant's card's, or none. */
export function helperCapOf(row: { role?: string; giantOf?: readonly string[]; lord?: boolean }): number {
  if (row.role !== undefined) return bossHelperCap(row.role);
  if (row.giantOf !== undefined && row.giantOf.length === ONE && row.giantOf[NONE] === CALLING_GIANT) return kitCardNumber(CALLING_GIANT_CARD, 'When', 'cap');
  return NONE;
}

/** A pool of the land's rule the watcher saw, with the circle it stands in. */
export type Pool = SeenHazard & { shape: { kind: 'circle'; x: number; y: number; r: number } };

/** The pools of the land's rule in a ride, in the order they were laid: every hazard of the rule that can hurt. */
export function poolsOf(ride: LandRide): Pool[] {
  return ride.seen.hazards
    .filter((h): h is Pool => h.words['rule'] === RULE && h.effect !== 'none' && (h.shape as { kind?: string }).kind === 'circle')
    .sort((a, b) => a.tick - b.tick);
}

/** True when the circles of two pools meet: the same site (l.523, "any intersection of shapes"). */
const meet = (a: Pool, b: Pool): boolean => Math.sqrt((a.shape.x - b.shape.x) ** 2 + (a.shape.y - b.shape.y) ** 2) < a.shape.r + b.shape.r;

/** One pool in words. */
const poolOf = (h: SeenHazard): string => `${h.attack} of ${String(h.makerBody)} (${String(h.makerForm)}) laid on tick ${h.tick}`;
/** One pair of pools on one site, the first laid first, in words. */
const pairOf = (a: Pool, b: Pool): string => `${poolOf(b)} over ${poolOf(a)}, live to tick ${a.endAt}`;

/** The measures of the rule's pool as its card in the data writes them: the ring's radius in L, the tell and the live time in ticks. */
export function poolMeasures(): { radius: number; tell: number; live: number } {
  const card = enemyCards.find((c) => c.heading === RULE_CARD);
  const across = card?.fields['Tell']?.measures.find((m) => m.unit === 'L');
  if (across === undefined) throw new Error(`the card "${RULE_CARD}" names no length in its Tell`);
  return { radius: across.value / HALF, tell: ticksOf(enemyCardNumber(RULE_CARD, 'Tell', 'time_s')), live: ticksOf(enemyCardNumber(RULE_CARD, 'Strike', 'time_s')) };
}

/** The most pools of the rule that may wait or stand at once on a level, by its number in the land (l.523). */
export function capOf(level: number): number {
  return level < eliteAttackNumber(SHARED, 'snagCapLaterFromLevel') ? eliteAttackNumber(SHARED, 'snagCap') : data.number(CAP_SETTING);
}

/**
 * Whether a helper first seen off the wall of a wall fight was moved off a solid of the field that stands on
 * the wall (ENEMIES-behaviours.md l.29; the head words above, the fourth place): its own place is free and
 * its radial wall point is not, by the field's own freePlace on the ride's last state. False where the ride
 * kept no ring for it, where it stood at the ring's middle, or where the ride left no state: such a helper
 * stays wrong.
 */
export function movedOffSolid(b: Pick<SeenBody, 'x' | 'y' | 'radius' | 'ringX' | 'ringY' | 'ringR'>, ended: State | null): boolean {
  if (ended === null || b.ringX === null || b.ringY === null || b.ringR === null) return false;
  const fromMid = Math.sqrt((b.x - b.ringX) ** 2 + (b.y - b.ringY) ** 2);
  if (fromMid === NONE) return false;
  const fixture = makeFixture({ modules: buildModules(), init: false });
  const freeAt = (p: Vec): boolean => {
    const to = fixture.modules.field.freePlace?.(ended, fixture.ctx, p, b.radius);
    return to !== undefined && to.x === p.x && to.y === p.y;
  };
  const wall = { x: b.ringX + ((b.x - b.ringX) / fromMid) * b.ringR, y: b.ringY + ((b.y - b.ringY) / fromMid) * b.ringR };
  return freeAt({ x: b.x, y: b.y }) && !freeAt(wall);
}

/**
 * Whether a helper stands where EXPECTED FAIL D6 says (the head words above): a mark of its call is no free
 * place for its body, and it stands at the field's free place of that mark (the room a body's own radius,
 * as the clause gives it), by the field's own freePlace on the ride's last state. False where the ride left
 * no state: such a helper stays wrong in every reading.
 */
export function besideCoveredMark(b: Pick<SeenBody, 'x' | 'y' | 'radius'>, marks: readonly Vec[], ended: State | null): boolean {
  if (ended === null) return false;
  const fixture = makeFixture({ modules: buildModules(), init: false });
  return marks.some((m) => {
    const to = fixture.modules.field.freePlace?.(ended, fixture.ctx, { x: m.x, y: m.y }, b.radius);
    return to !== undefined && (to.x !== m.x || to.y !== m.y) && Math.sqrt((to.x - b.x) ** 2 + (to.y - b.y) ** 2) <= b.radius;
  });
}

/**
 * THE HELPERS OF THE FIGHTS OF A RIDE, held (ENEMIES-bosses.md l.105 to l.108; the head of this file says the
 * clause whole): what is wrong, a line a fault, and what was seen, a line a fight. Asked by every level's
 * ride of the fighter and by a ride of another rider of this folder (queen-call-ride.test.ts).
 */
export function helpersHeld(ride: LandRide): { wrong: string[]; said: string[]; beside: string[] } {
  const level = ride.level;
  const clearance = data.number(CLEARANCE);
  const far = (ax: number, ay: number, bx: number, by: number): number => Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2);
  const wrong: string[] = [];
  const said: string[] = [];
  /** The lines of `wrong` that are EXPECTED FAIL D6's own: a helper born beside a told mark a solid covers. */
  const besideMark: string[] = [];
  level.fights.forEach((fight, i) => {
    const cap = helperCapOf(fight.row);
    const most = ride.seen.mostHelpers[i] ?? NONE;
    const born = ride.seen.bodies.filter((b) => b.form === HELPER && b.fight === i);
    let onMark = NONE;
    let onWall = NONE;
    let moved = NONE;
    let offSolid = NONE;
    if (most > cap) wrong.push(`${fight.card}: ${most} helpers alive at once, the cap ${cap}`);
    for (const b of born) {
      const who = `${fight.card}: ${b.body} first seen on tick ${b.tick}`;
      if (!b.body.includes(`_${LAND_CODE.toLowerCase()}_`)) wrong.push(`${who} is no body of ${LAND_CODE}`);
      // PICK (ENEMIES-bosses.md l.108 names no room for the step a body is born in): a body's own radius
      // is the room given to the clearance, to a mark and to the wall, since the watcher sees a body
      // after the step it was born in. To undo: the three uses of `b.radius` and `o.radius` below.
      if (b.riderOff + b.radius < clearance) wrong.push(`${who} stands ${b.riderOff} L from the rider, the clearance ${clearance} L`);
      const marked = b.markToldBefore > NONE && b.markOff <= b.radius;
      const walled = b.wallOff !== null && Math.abs(b.wallOff) <= b.radius;
      // The newest call of the fight told before it was seen, and the helpers seen with it on that tick.
      const call = ride.seen.calls.filter((c) => c.fight === i && c.tick < b.tick).sort((x, y) => y.tick - x.tick)[NONE];
      const beside = born.filter((o) => o.tick === b.tick);
      // A told mark of that call no helper stands on, that the rider stood nearer than the clearance.
      const tooNear = call !== undefined && call.marks.some((m) => far(m.x, m.y, b.rx, b.ry) < clearance + b.radius && !beside.some((o) => far(m.x, m.y, o.x, o.y) <= o.radius));
      if (marked) onMark += ONE;
      else if (walled && tooNear) moved += ONE;
      else if (walled && call === undefined && fight.row.role !== undefined && THROUGH_THE_WALL.includes(fight.row.role)) onWall += ONE;
      else if (!walled && call === undefined && fight.row.role !== undefined && THROUGH_THE_WALL.includes(fight.row.role) && movedOffSolid(b, ride.ended)) offSolid += ONE;
      else {
        const line = `${who} stands on no told mark (the nearest ${b.markOff} L off, told ${b.markToldBefore} ticks before)${walled ? ', on the wall, with no told mark of its call that the rider stood too near and no word of the wall in its kit' : ` and ${String(b.wallOff)} L off the wall`}`;
        wrong.push(line);
        if (call !== undefined && besideCoveredMark(b, call.marks, ride.ended)) besideMark.push(line);
      }
    }
    said.push(`${fight.card} ${born.length} helpers (${onMark} on a told mark, ${moved} moved to the wall from a mark the rider stood too near, ${onWall} through the wall by the kit's word, ${offSolid} moved off a solid of the field on the wall), the most at once ${most} of a cap of ${cap}`);
  });
  return { wrong, said, beside: besideMark };
}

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
    const out = process.env['LA3_SEEN'];
    if (out !== undefined && out !== '') {
      mkdirSync(out, { recursive: true });
      writeFileSync(join(out, `${level.id}.json`), JSON.stringify({
        level: level.id, seed: SEED, steps: run.steps, cap, end: run.file.end ?? null, boss, events: run.facts.events,
        kills: run.facts.enemies.kills, faults: run.faults, faultCount: run.faultCount, seen,
      }, (_key, value: unknown) => (value === Infinity ? 'Infinity' : value)));
    }
  }
  return ride;
}

/** The tests of the fighter's ride of one level of the data's third land, by its place in the land's list. */
export function landLevel(place: number): void {
  const level = levelAt(place);
  /** The level's number in the land, as the land's list names it. */
  const number = land.levels[place]!.level;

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

    it('the land\'s rule, the pool: every pool of Lingering Bile is the card\'s ring, told for the card\'s tell, live for the card\'s time, a Graze that lands once, and laid by one of the heading\'s three carriers', () => {
      const all = ride.seen.hazards.filter((h) => h.words['rule'] === RULE && h.effect !== 'none');
      const pools = poolsOf(ride);
      expect(pools.length, 'every pool is a circle').toBe(all.length);
      expect(pools.length, 'the land\'s rule is met on the level').toBeGreaterThan(NONE);
      const { radius, tell, live } = poolMeasures();
      const wrong: string[] = [];
      const by: Record<string, number> = {};
      for (const h of pools) {
        const role = h.makerRole ?? 'a body gone before its pool';
        by[role] = (by[role] ?? NONE) + ONE;
        const said: string[] = [];
        if (h.shape.r !== radius) said.push(`a radius of ${h.shape.r} L for ${radius}`);
        // The tell is counted from the tick its maker says it began (a pool is laid at the parent's strike
        // and told "after parent damage ends", l.551), never from before the pool was laid.
        if (h.tellAt < h.tick) said.push(`its tell is said to begin on tick ${h.tellAt}, before it was laid`);
        if (h.liveAt - h.tellAt !== tell) said.push(`told ${h.liveAt - h.tellAt} ticks for ${tell}`);
        if (h.endAt - h.liveAt !== live) said.push(`live ${h.endAt - h.liveAt} ticks for ${live}`);
        if (h.class !== GRAZE) said.push(`a ${h.class} for a ${GRAZE}`);
        if (!h.once) said.push('lands more than once');
        if (h.makerRole !== null && !CARRIERS.includes(h.makerRole)) said.push(`laid by a ${h.makerRole}`);
        if (said.length > NONE) wrong.push(`${poolOf(h)}: ${said.join(', ')}`);
      }
      console.log(`  ${level.id}: ${pools.length} pools of ${RULE} (${Object.entries(by).map(([role, n]) => `${role} ${n}`).join(', ')}); a radius of ${radius} L, a tell of ${tell} ticks, live ${live} ticks`);
      expect(wrong).toEqual([]);
    }, BED_MS);

    it('the land\'s rule, the cap: no more pools of Lingering Bile wait or stand at once than the level\'s cap', () => {
      const most = ride.seen.mostOfRule[RULE] ?? { count: NONE, tick: NO_TICK };
      const cap = capOf(number);
      console.log(`  ${level.id}: the most pools of ${RULE} at once ${most.count} (on tick ${most.tick}), the level's cap ${cap}`);
      expect(most.count).toBeLessThanOrEqual(cap);
    }, BED_MS);

    it('the land\'s rule, no pool over another: no pool of Lingering Bile is laid where another still waits or stands', () => {
      const pools = poolsOf(ride);
      const over: string[] = [];
      for (let i = NONE; i < pools.length; i += ONE) {
        for (let j = i + ONE; j < pools.length; j += ONE) {
          const a = pools[i]!;
          const b = pools[j]!;
          if (meet(a, b) && b.tick < a.endAt) over.push(pairOf(a, b));
        }
      }
      console.log(`  ${level.id}: ${pools.length} pools; ${over.length} laid over one that still waited or stood${over.length > NONE ? `: ${over.join('; ')}` : ''}`);
      expect(over).toEqual([]);
    }, BED_MS);

    it('the land\'s rule, the site\'s rest: a pool laid on the site of one that stood before it is laid no sooner than the site\'s rest after the first one\'s end', () => {
      const pools = poolsOf(ride);
      const rest = ticksOf(eliteAttackNumber(SHARED, 'snagSiteRest_s'));
      const early: string[] = [];
      let same = NONE;
      let least = Infinity;
      for (let i = NONE; i < pools.length; i += ONE) {
        for (let j = i + ONE; j < pools.length; j += ONE) {
          const a = pools[i]!;
          const b = pools[j]!;
          if (!meet(a, b) || b.tick < a.endAt) continue;
          same += ONE;
          least = Math.min(least, b.tick - a.endAt);
          if (b.tick - a.endAt < rest) early.push(pairOf(a, b));
        }
      }
      console.log(`  ${level.id}: ${same} pairs of pools on one site, one after the other's end; the least wait ${least} ticks, the site's rest ${rest} ticks`);
      expect(early).toEqual([]);
    }, BED_MS);

    it('the land\'s rule, the arena\'s boundary: no pool of Lingering Bile waits or stands after the field\'s clearing of a fight\'s warning', () => {
      const past = poolsOf(ride).filter((h) => h.clearedSeen !== NO_TICK);
      // The giant's own (LR74; the land's card l.200): laid after the clearing (first seen past it) by a giant.
      const own = past.filter((h) => h.tick === h.clearedSeen && h.makerForm === GIANT);
      const stood = past.filter((h) => !own.includes(h));
      const said = stood.map((h) => `${poolOf(h)}, first seen past the clearing on tick ${h.clearedSeen} (${h.clearedBy} past it) in the fight's ${String(h.clearedStage)}, last seen ${h.lastPhase} on tick ${h.lastTick}`);
      console.log(`  ${level.id}: ${stood.length} pools seen past a fight's clearing that no giant laid after it${stood.length > NONE ? `: ${said.join('; ')}` : ''}; ${own.length} laid after a clearing by a giant in his own fight`);
      expect(said).toEqual([]);
    }, BED_MS);

    it('the first meetings: no regular of a role is met before the level the land\'s row of the plan\'s table names for it', () => {
      const cells = cellsOf(LAND_CODE);
      const from = new Map<string, number>();
      for (const cell of cells) for (const role of cell.roles) if (!from.has(role)) from.set(role, cell.level);
      const met = new Map<string, SeenBody>();
      for (const b of ride.seen.bodies) if (b.form === REGULAR && !met.has(b.role)) met.set(b.role, b);
      const early = [...met.values()]
        .filter((b) => (from.get(b.role) ?? Infinity) > number)
        .map((b) => `a ${b.role} (${b.body}) on the wave's tick ${b.wave}, its level ${String(from.get(b.role) ?? 'none of the row')}`);
      console.log(`  ${level.id}: the regular roles met, in the order of their first bodies: ${[...met.values()].map((b) => `${b.role} at ${b.wave}`).join(', ')}`);
      expect(met.size).toBeGreaterThan(NONE);
      expect(early).toEqual([]);
    }, BED_MS);

    it('the tiers: no tougher body is met before the level the data names for the tougher tier', () => {
      const tougher = ride.seen.bodies.filter((b) => b.tougher);
      const first = tougher[NONE];
      console.log(`  ${level.id}: ${tougher.length} tougher bodies${first === undefined ? '' : `, the first a ${first.role} (${first.body}, ${first.form}) on the wave's tick ${first.wave}`}; the tougher tier from level ${data.number('tier2_from_level')}`);
      if (number < data.number('tier2_from_level')) expect(tougher.map((b) => `${b.body} (${b.form}) on tick ${b.tick}`)).toEqual([]);
    }, BED_MS);

    it('the Splitter\'s brood: no brood is larger than the roster\'s count, and where a Splitter of the wave is met a brood of the whole count is seen', () => {
      const count = rosterChild(SPLITTER)?.count;
      expect(count, `the rosters name the brood of the ${SPLITTER}`).toBeDefined();
      const broods = new Map<number, number>();
      for (const b of ride.seen.bodies) if (b.role === SPLITTER_ROLE && b.parent !== null) broods.set(b.parent, (broods.get(b.parent) ?? NONE) + ONE);
      const sizes: Record<number, number> = {};
      for (const n of broods.values()) sizes[n] = (sizes[n] ?? NONE) + ONE;
      const splitters = ride.seen.bodies.filter((b) => b.role === SPLITTER_ROLE && b.parent === null && b.form === REGULAR).length;
      console.log(`  ${level.id}: ${splitters} Splitters of the wave, ${broods.size} broods (${Object.entries(sizes).map(([n, of]) => `${of} of ${n}`).join(', ')}); the roster's count ${String(count)}`);
      expect([...broods.values()].filter((n) => n > count!)).toEqual([]);
      if (broods.size > NONE) expect(Math.max(...broods.values())).toBe(count);
    }, BED_MS);

    if (!HELPERS_OWED.includes(place)) {
      it('the helpers of a fight: never more alive at once than the fight\'s cap, each a body of this land, each first seen the clearance from the rider, on a point of an entry mark told before or, in a fight whose kit says the wall or where the rider stood too near its mark, on the ring\'s wall', () => {
        const { wrong, said } = helpersHeld(ride);
        console.log(`  ${level.id}: ${said.join('; ')}`);
        expect(wrong).toEqual([]);
      }, BED_MS);
    } else {
      it.fails('EXPECTED FAIL D6 (game-plan/ENEMIES-bosses.md l.108 with ENEMIES-behaviours.md l.29; the cure is the boss roles builder, src/sim/boss/warlord.ts, entryMarks): the helpers of a fight: never more alive at once than the cap of the fight, each a body of this land, each first seen the clearance from the rider, on a point of an entry mark told before or, in a fight whose kit says the wall or where the rider stood too near its mark, on the wall of the ring', () => {
        const { wrong, said } = helpersHeld(ride);
        console.log(`  ${level.id}: ${said.join('; ')}`);
        expect(wrong).toEqual([]);
      }, BED_MS);

      it('the helpers of a fight, what stands beside EXPECTED FAIL D6: nothing of the clause is wrong but a helper born at the free place of the field beside a told mark of its call where its body is not free', () => {
        const { wrong, beside } = helpersHeld(ride);
        console.log(`  ${level.id}: ${beside.length} of ${wrong.length} wrong helpers born beside a told mark a solid covers`);
        expect(wrong.filter((w) => !beside.includes(w))).toEqual([]);
      }, BED_MS);
    }

    it('the named elites: every hazard a named elite makes carries the name of an attack the catalogue lists under its body, and stands by that card\'s numbers', () => {
      const held = elitesHeld(ride, number);
      console.log(`  ${level.id}: ${held.said}`);
      expect(held.wrong).toEqual([]);
    }, BED_MS);
  });
}
