// The kiter's ride of the seventh level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down; level-1-kiter.test.ts says why a second rider).
// Eight rides, on the real loop.
//
// RESTATED ON EIGHT SEEDS, Dec 12, 2026 (the enemies' builder, by the lead's rulings en80 and en82; kiter-seeds.ts
// says which seeds and why). Until then this file rode the bed's first seed alone and asked of that one ride
// a Clear and the Owl's volley. MEASURED by this file's own rides, Dec 12, 2026: of the eight, 1 ends by
// a Clear on main e6621f0f's src (the bed's first seed, in 71142 steps of a cap of 72000) and none on the
// enemies' line 71473e18; the Owl draws its volley on 1 of the eight on main's src (the bed's first seed) and
// on 2 on the line's (seeds 5 and 6). So what one ride showed of them was its seed's.
// WHAT IS ASKED NOW:
// - OF EACH OF THE EIGHT RIDES, what every ride shows: the bed's guards find no fault, the waves and the gold
//   runner keep the table, the land's rule holds (level.ts), the level's first fight begins and the Hollow
//   Sentinel's Crossed Graft is the card's.
// - OF EACH RIDE ON WHICH THE OWL'S FIGHT IS REACHED AND IT DRAWS ITS VOLLEY, everything the card says of the
//   Bare-Wing Volley; a ride on which it draws none says so and asks nothing of it. THE FLOOR: it draws its
//   volley on one ride at least of the eight.
// - THE FLOOR OF THE SITE'S REST: a slowing patch is laid on one ride at least of the eight (level.ts asks it of
//   a ride on the bed's first seed alone).
// - NOT THE LEVEL'S END (the lead's en82 (3): "in the house's own form of level-6-kiter, ends false"; below).
//
// THE PLAN AGAINST THIS RIDE (game-plan/boss-cards/LA2-blackwood-weald.md):
// - BARE-WING VOLLEY, the Hollowmoon Owl's signature (l.112 to l.117). Sees (l.113): "Only at the second S1
//   perch ... Six FX6-1 Bolt lines open to the sides, three from each wing at 67, 90 and 113 degrees from the
//   way it faces (`owl.feather.bank_step_deg` = 23), with a clear approach from the front, a wedge 134 degrees
//   wide ... `owl.feather.tell_s` = 0.9 s plus the first-loop extension". Happens (l.114):
//   "`owl.feather.count` = 6, three a side, `owl.feather.width_L` = 0.25 L each to wall,
//   `owl.feather.travel_s` = 0.3 s. One hit beat, Hit with shared grace".
//   Held on the marks the watcher saw in its fight, each number read from the data by its name: a volley is
//   the count of lines laid on one tick, each a Hit, each as wide as the card's, told the card's time or that
//   and the first loop's extra (none with the extra after one without), live the card's travel; round the
//   body the six ways lie the card's step apart on each side with the two open wedges between the sides, the
//   front one and the one behind, each a half turn less two steps; since the volley before it (or the
//   fight's start) the Owl laid two Swoops at least, and the last mark it laid before a volley is a Swoop.
//   NOT HELD HERE (the watcher writes down marks, not hits, the ring or the body's facing): "each to wall",
//   which wedge is the front one, "shared grace", and the whole of Can do (l.115: the stripped wing, the
//   opening): NOT RIDDEN by this rider as far as the watcher sees.
// - CROSSED GRAFT, the Hollow Sentinel's signature (l.31 to l.36). Sees (l.32): "A dashed seam
//   `sentinel.graft.seam_L` = 1.6 L long ... `sentinel.graft.tell_s` = 1.4 s, with the shared first-loop
//   extension". Happens (l.33): "No damage, solid wall or slow. At the first crossing through the seam ... If
//   the horse crosses the same seam back before the fill ends ...". The seam is a neutral ground of the fight
//   (the contract's BossFight.grounds; src/sim/boss/breaker-la2.ts, SEAM_KIND and SEAM_STATES).
//   Held on the grounds the watcher saw in its fight: each is a seam, a line of the card's length with no
//   width, that stands the card's tell or that and the first loop's extra (none with the extra after one
//   without) and is not seen past its end; no seam while another stands; a seam says no state but the two of
//   the signature, 'returned' never before 'crossed'; no mark of the fight carries the signature's name and
//   the boss raises no solid in the fight ("No damage, solid wall or slow").
//   NOT HELD HERE: "within `sentinel.graft.reach_L` = 1.5 L of the rider" (the watcher does not write down
//   the rider's place); the opening of the crossed roots (l.34) is held only where a seam is seen 'returned',
//   and the test's line says how many were: with none it is NOT RIDDEN.
import { describe, expect, it } from 'vitest';
import { NO_TICK, ticksOf } from '../../../src/sim/index';
import { kitOf, rad } from '../../../src/sim/boss/kit';
import { SEAM_KIND, SEAM_STATES, crossedGraft } from '../../../src/sim/boss/breaker-la2';
import { skylordKit } from '../../../src/sim/boss/skylord';
import { BARE_WING_VOLLEY } from '../../../src/sim/boss/skylord-la2';
import { data } from '../../sim/integration/bed';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { KITER_RIDES, KITER_SEEDS } from './kiter-seeds';
import { landLevel, patchesOf, rideOf } from './level';
import { land } from './ride';
import { EPS, NONE, ONE, TWICE, fightOf, isLane, sets, spine, tellsInOrder } from './signs';
import type { Capsule } from './signs';

rideLimit();

/** The level's place in the second land's list, counted from nought: the seventh. No number of the game. */
const SEVENTH = 6;

/**
 * TO ITS END OR TO THE CAP (level.ts, `ends` and `endHeld`). MEASURED Dec 13, 2026, this file alone: on main
 * 48c727d8 the ride ends by a Clear on step 71939 of a cap of 72000, 61 steps under it, the third fight
 * (the Skylord's stronger form) begun on tick 48541 and ended by a kill on tick 71767; with the elites' cure
 * of the keeper's row O3067 (e5b5370c, src/sim/enemies/elites/play.ts: "every living elite halts",
 * game-plan/ENEMIES-elites.md l.19, on the tick a fight's warning falls due) the same seed runs 72000 steps
 * of the cap of 72000, the same three fights begun on the same ticks and the third not ended, 1093 kills
 * against 1124. The fighter's ride of this level (level-7-ride.test.ts), of which the level's end is asked
 * always, ended by a Clear on step 46177 of the same cap on that head.
 * PICK (the lead's el172 of Dec 13, 2026, 2:20 AM MT, (3): "level-7-kiter in the form with ends false: YES ON
 * TERMS", "THE CAP IS NOT RAISED"; the kiter and the cap are the bed's own, no line of the plan is of them):
 * A CLAUSE TURNED. Until this head the three clauses of the level's end were asked of this ride always, and
 * two of them were red on the mover; now they are asked where the ride ends before the cap, and nothing is
 * asked of them where it runs to the cap. What stays asked of this ride either way: the bed's guards, the
 * waves, the gold runner, the land's rule (D6, D3, D4) and the two signatures below; and the three clauses of
 * the level's end on the fighter's ride. To undo: take the fourth word out of this call.
 * AT THE LAYING-IN OF MAIN (Dec 15, 2026; the lead's lb305). Both sides turned this call. Main rides the level
 * on each of the seeds of ./kiter-seeds and made no clause of the level's end for them (its words, kept below);
 * this name asked the three clauses of the one ride where it ends before the cap (the PICK above). Both stand:
 * each of the seeds is ridden, and each ride is asked the three clauses where it ends before the cap (level.ts,
 * `ends` false, `endHeld`). The measures above are of the bed's first seed, on the heads they name.
 * MAIN'S WORDS, of the rides over the seeds, as they stood: they were
 * NOT TO ITS END (MEASURED Dec 12, 2026 by this file's own rides: on the enemies' line 71473e18 each of the
 * eight is 72000 steps of a cap of 72000 with no end, the first fight begun on every one and the third on two;
 * on main e6621f0f's src seven of the eight likewise, the bed's first seed ending by a Clear in 71142 steps):
 * the clauses of the level's end are not asked of these rides (level.ts, `ends`; the lead's en82 (3)).
 */
for (const seed of KITER_SEEDS) landLevel(SEVENTH, {}, 'kiter', false, seed);

/** The plan's words for the two roles (the level's rows), the volley's class (l.114), and the ride's rider. */
const SKYLORD = 'Skylord';
const BREAKER = 'Breaker';
const HIT = 'Hit';
const RIDER = 'kiter';
/** A half turn and a whole one, in the machine's angle: units, no number of the game. */
const HALF_TURN = Math.PI;
const TURN = TWICE * Math.PI;
/** The signature's name, as its own file gives it to the role. */
const CROSSED_GRAFT = crossedGraft().name;
/** The limit of a test that may ride every one of the eight: the bed's limit of a ride, for each. */
const EIGHT_MS = BED_MS * KITER_SEEDS.length;

/** The tick the fight of a role began on in the ride of a seed (NO_TICK: the ride did not reach it). */
function begunOf(seed: number, role: string): number {
  const { level, run } = rideOf(SEVENTH, RIDER, seed);
  const at = level.fights.findIndex((f) => f.row.role === role);
  expect(at, `the level's row names a ${role}`).toBeGreaterThanOrEqual(NONE);
  return run.facts.boss.startTicks[at] ?? NO_TICK;
}
/** How many lines of its Bare-Wing Volley the Owl laid on the ride of a seed: none where the ride did not reach its fight. */
const linesOf = (seed: number): number => (begunOf(seed, SKYLORD) === NO_TICK ? NONE : fightOf(SEVENTH, RIDER, SKYLORD, seed).marks.filter((h) => h.attack === BARE_WING_VOLLEY).length);

describe.each(KITER_RIDES)('the kiter\'s ride of the seventh level, $name: the level\'s first fight', ({ seed }) => {
  it('the first fight of the level\'s own row began on this ride', () => {
    const { level, run } = rideOf(SEVENTH, RIDER, seed);
    expect(level.fights.length, 'the fights of the level\'s row').toBeGreaterThan(NONE);
    expect(run.facts.boss.startTicks.length, `${level.id}, seed ${seed}: the fights begun in ${run.steps} steps`).toBeGreaterThan(NONE);
    expect(run.facts.boss.startTicks[NONE], `${level.id}, seed ${seed}: the tick the first fight began on`).not.toBe(NO_TICK);
  }, BED_MS);
});

describe.each(KITER_RIDES)('the plan against the kiter\'s ride of the seventh level, $name: the Hollowmoon Owl\'s Bare-Wing Volley', ({ seed }) => {
  it('where it draws it: every volley is the card\'s count of lines on one tick, each a Hit as wide as the card\'s, told and live the card\'s times, three a side the card\'s step apart with the two wedges open, and only after a second Swoop', () => {
    const { level, run } = rideOf(SEVENTH, RIDER, seed);
    if (linesOf(seed) === NONE) {
      const begun = begunOf(seed, SKYLORD);
      console.log(`  ${level.id}, seed ${seed}: NO ${BARE_WING_VOLLEY} on this ride of ${run.steps} steps (${begun === NO_TICK ? 'the Owl\'s fight was not reached' : `the Owl's fight began on tick ${begun}`}); the ride asks nothing of it`);
      return;
    }
    const its = fightOf(SEVENTH, RIDER, SKYLORD, seed);
    const kit = skylordKit(data, land.number);
    const n = (name: Parameters<typeof data.number>[0]): number => data.number(name);
    const count = n('owl.feather.count');
    const step = rad(n('owl.feather.bank_step_deg'));
    const tell = ticksOf(n('owl.feather.tell_s'));
    const long = ticksOf(n('owl.feather.tell_s') + kitOf(data, land.number).firstLoopExtraTellS);
    const travel = Math.max(ONE, ticksOf(n('owl.feather.travel_s')));
    const lines = its.marks.filter((h) => h.attack === BARE_WING_VOLLEY);
    expect(lines.every(isLane), 'every line is told by a capsule').toBe(true);
    const volleys = sets(lines.filter(isLane), NONE);
    const others = its.marks.filter((h) => h.attack !== BARE_WING_VOLLEY).sort((a, b) => a.tick - b.tick);
    let since = its.begun;
    for (const volley of volleys) {
      const tick = volley[NONE]!.tick;
      expect(volley.length, `the volley laid on tick ${tick}: its lines`).toBe(count);
      for (const line of volley) {
        expect(line.class, `a line of the volley laid on tick ${tick}: its class`).toBe(HIT);
        expect(Math.abs(TWICE * line.shape.r - n('owl.feather.width_L')), `a line of the volley laid on tick ${tick}: its width against the card's`).toBeLessThanOrEqual(EPS);
        expect(line.liveAt - line.tick, `a line of the volley laid on tick ${tick}: told as the first of its volley`).toBe(volley[NONE]!.liveAt - tick);
        expect(line.endAt - line.liveAt, `a line of the volley laid on tick ${tick}: the ticks it is live`).toBe(travel);
      }
      // The six ways round the body, and the turns between neighbours: four of the card's step, and the two wedges.
      const ways = volley.map((l) => Math.atan2(l.shape.y1 - l.shape.y0, l.shape.x1 - l.shape.x0)).sort((a, b) => a - b);
      const gaps = ways.map((a, i) => (i + ONE < ways.length ? ways[i + ONE]! - a : ways[NONE]! + TURN - a)).sort((a, b) => a - b);
      const wedge = HALF_TURN - TWICE * step;
      const want = [...Array.from({ length: count - TWICE }, () => step), wedge, wedge].sort((a, b) => a - b);
      expect(gaps.length).toBe(want.length);
      gaps.forEach((g, i) => expect(Math.abs(g - want[i]!), `the volley laid on tick ${tick}: the turn between two neighbour lines, the ${i}th smallest, against the card's`).toBeLessThanOrEqual(EPS));
      // "Only at the second S1 perch": two Swoops at least since the volley before, and a Swoop the last mark before it.
      const before = others.filter((h) => h.tick >= since && h.tick < tick);
      expect(before.filter((h) => h.attack === kit.swoop.name).length, `the volley laid on tick ${tick}: the ${kit.swoop.name}s it laid since tick ${since}`).toBeGreaterThanOrEqual(TWICE);
      expect(before[before.length - ONE]?.attack, `the volley laid on tick ${tick}: the last mark it laid before it`).toBe(kit.swoop.name);
      since = tick;
    }
    const extra = tellsInOrder('the volley', volleys.map((v) => ({ tick: v[NONE]!.tick, told: v[NONE]!.liveAt - v[NONE]!.tick })), tell, long);
    console.log(`  ${level.id}, seed ${seed}, ${its.card} (${its.body}), ${BARE_WING_VOLLEY}: ${volleys.length} volleys of ${count} lines, ${extra} told with the first loop's extra (${long} ticks), the others ${tell}; live ${travel} ticks`);
  }, BED_MS);
});

describe(`the kiter's rides of the seventh level over the seeds: what one ride alone need not show is shown on one at least of the ${KITER_SEEDS.length}`, () => {
  it('THE FLOOR of the site\'s rest (level.ts, the land\'s rule): a slowing patch is laid on one ride at least', () => {
    const laid = KITER_SEEDS.map((seed) => ({ seed, patches: patchesOf(rideOf(SEVENTH, RIDER, seed)).length }));
    console.log(`  ${rideOf(SEVENTH, RIDER).level.id}, slowing patches: ${laid.map((r) => `seed ${r.seed}: ${r.patches}`).join('; ')}`);
    expect(laid.filter((r) => r.patches > NONE).length, `the rides of ${KITER_SEEDS.length} that laid a slowing patch`).toBeGreaterThan(NONE);
  }, EIGHT_MS);

  it('THE FLOOR of the Bare-Wing Volley: the Owl draws it on one ride at least', () => {
    const drew = KITER_SEEDS.map((seed) => ({ seed, lines: linesOf(seed) })).filter((r) => r.lines > NONE);
    console.log(`  ${rideOf(SEVENTH, RIDER).level.id}, ${BARE_WING_VOLLEY}: drawn on ${drew.length} of ${KITER_SEEDS.length} rides${drew.length > NONE ? ` (${drew.map((r) => `seed ${r.seed}: ${r.lines} lines`).join('; ')})` : ''}`);
    expect(drew.length, `the rides of ${KITER_SEEDS.length} on which the Owl drew its ${BARE_WING_VOLLEY}`).toBeGreaterThan(NONE);
  }, EIGHT_MS);
});

describe.each(KITER_RIDES)('the plan against the kiter\'s ride of the seventh level, $name: the Hollow Sentinel\'s Crossed Graft', ({ seed }) => {
  it('every seam is a line of the card\'s length with no width that stands the card\'s tell and no longer, one at a time, with no state but the signature\'s two in their order; no mark and no solid of the fight is the graft\'s', () => {
    const { level } = rideOf(SEVENTH, RIDER, seed);
    const its = fightOf(SEVENTH, RIDER, BREAKER, seed);
    const n = (name: Parameters<typeof data.number>[0]): number => data.number(name);
    const tell = ticksOf(n('sentinel.graft.tell_s'));
    const long = ticksOf(n('sentinel.graft.tell_s') + kitOf(data, land.number).firstLoopExtraTellS);
    const seams = [...its.grounds].sort((a, b) => a.since - b.since);
    expect(seams.length, `it drew its ${CROSSED_GRAFT} on this ride`).toBeGreaterThan(NONE);
    const [crossed, returned] = SEAM_STATES;
    let until = its.begun;
    let wereCrossed = NONE;
    let wereReturned = NONE;
    for (const seam of seams) {
      expect(seam.kind, `the ground laid on tick ${seam.since}: its kind`).toBe(SEAM_KIND);
      const shape = seam.shape as Capsule;
      expect(shape.kind, `the seam laid on tick ${seam.since}: its shape`).toBe('capsule');
      expect(shape.r, `the seam laid on tick ${seam.since}: its width`).toBe(NONE);
      expect(Math.abs(spine(shape) - n('sentinel.graft.seam_L')), `the seam laid on tick ${seam.since}: its length against the card's`).toBeLessThanOrEqual(EPS);
      expect(seam.since, `the seam laid on tick ${seam.since}: no sooner than the end of the seam before it`).toBeGreaterThanOrEqual(until);
      expect(seam.tick, `the seam laid on tick ${seam.since}: first seen on the tick it says it began`).toBe(seam.since);
      expect(seam.lastTick, `the seam laid on tick ${seam.since}: last seen before its end`).toBeLessThan(seam.until);
      until = seam.until;
      const said = seam.states.map((s) => s.state);
      for (const s of said) expect([crossed, returned], `the seam laid on tick ${seam.since}: a state it said`).toContain(s);
      if (said.includes(returned)) {
        expect(said.indexOf(crossed), `the seam laid on tick ${seam.since}: '${crossed}' said before '${returned}'`).toBe(NONE);
        wereReturned += ONE;
      }
      if (said.includes(crossed)) wereCrossed += ONE;
    }
    // A seam that was not crossed back stands its tell; one crossed back may end sooner or later by the opening, and is not held to it.
    const plainOnes = seams.filter((s) => !s.states.some((x) => x.state === returned));
    const extra = tellsInOrder('the seam', plainOnes.map((s) => ({ tick: s.since, told: s.until - s.since })), tell, long);
    // "No damage, solid wall or slow" (l.33).
    expect(its.inside.filter((h) => h.attack === CROSSED_GRAFT).map((h) => h.tick), `the ticks of marks named ${CROSSED_GRAFT}`).toEqual([]);
    expect(its.solids.map((b) => b.tick), 'the ticks of solids the boss raised in the fight').toEqual([]);
    console.log(`  ${level.id}, seed ${seed}, ${its.card} (${its.body}), ${CROSSED_GRAFT}: ${seams.length} seams, ${extra} with the first loop's extra (${long} ticks), the others ${tell}; ${wereCrossed} crossed, ${wereReturned} crossed back${wereReturned === NONE ? ' (the opening of the crossed roots: NOT RIDDEN)' : ''}`);
  }, BED_MS);
});
