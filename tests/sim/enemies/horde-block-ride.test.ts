/**
 * O1344, A MEASURE ON THE REAL LOOP: THE HORDE IS NOT ONE TIGHT BLOCK IN SECONDS 40 TO 60 OF THE FIRST RIDE'S
 * LEVEL (the keeper's row O1344: the lead's question of Dec 4, 2026, 11:03 PM MT, "the horde as one tight
 * block by 40 to 60 s: a question to the enemies builder", from the prober's ride of that night; read as met
 * on main by floor reader 4 on tests/sim/enemies/pack.test.ts, and kept open for one thing held back: "no
 * figure of the same ride (seconds 40-60) after the rule is measured, a measure of rides not made"). This
 * file is that measure, and one clause of the rule asked of every ride. Nothing of src/ is touched.
 *
 * THE PLAN'S LINE:
 *   game-plan/BALANCE-feel.md l.248: "Enemy-to-enemy separation: soft repulsion keeps enemy centres at least
 *     `enemy_sep_factor` ... times `(body_rA + body_rB)` apart, capped at `enemy_sep_push_L_s`".
 *
 * WHAT STANDS ON MAIN BESIDE THIS FILE: the pack's rule on the enemies' driver bed, a block set down by hand
 * (tests/sim/enemies/pack.test.ts). It rides no level: this file does.
 *
 * WHAT IS RIDDEN: the first Ride's level from its first step on the real loop and every real module
 * (createSim, buildModules), the cap row `computer`, to the end of the window, beside three riders of the
 * integration bed's own (tests/sim/integration/bed.ts, read and not changed): the knight who stands, the
 * bed's fighter and the bed's kiter, each on the bed's two seeds. THE ONE SWITCH OF A TEST: RunStart.keptAlive,
 * so that every ride outlasts the window.
 * THE WINDOW is the row's own words, seconds 40 to 60 of the level: a bound of this test, no figure of the game.
 * THE VIEW: the separation reads no view, but where a body is born does (the window's edge), and a body born
 * on another stands closer than the rule keeps them until it is parted. So the rides stand at the view of 1
 * BY NAME (./driver VIEW_OF_ONE) and at every closer view the data names (./driver closerViews): the file
 * holds whatever the setting `field_zoom_start` is.
 *
 * WHAT IS HELD, each ride:
 * 1. the ride is whole: it came to the window's end with no end of the run, and bodies stood on the field on
 *    every step of the window, two and more on some;
 * 2. NO PAIR STAYS CLOSER THAN THE RULE KEEPS IT LONGER THAN THE CAP NEEDS: of two bodies that both walk (in
 *    no part of a card, not held), a pair that stands closer than enemy_sep_factor times its radii at the end
 *    of a step is apart again within the steps the cap needs to part two bodies that stand on one spot
 *    (their whole distance at enemy_sep_push_L_s). A block that drew tight would hold its pairs so for the
 *    window's length.
 *    PICK (BALANCE-feel.md l.248 names the distance and the cap and no time; "soft" allows a pair closer for
 *    a while, as two bodies born on one place are): the longest time the cap alone can need. To undo: RUN_MOST.
 * PRINTED and not held: the most bodies alive, the pairs counted, the pair-steps closer than the rule keeps
 * them and the longest run of one pair, the least share of the radii any pair stood at, and the mean share
 * of its radii at which a body's nearest neighbour stood.
 * TWO HANDS KEEP THE DISTANCE: the walk of the pack (src/sim/enemies/pack.ts, packStep: a stride that would
 * bring a body under its distance to a body of the crowd is turned or not taken), and the separation
 * (src/sim/enemies/index.ts, separate: two bodies that stand closer are parted, no faster than the cap).
 * SHOWN RED, each by a throwaway change restored at once (Dec 11, 2026, 8:41 to 8:44 AM MT):
 *   packStep made to hand the stride back as laid: 12 of the 24 red (all eight rides of the kiter among
 *     them: 40,120 to 50,373 pair-steps closer than the rule keeps them, one pair for 263 to 915 steps);
 *   separate made to return at once: 8 of the 24 red (one pair for up to 98 steps).
 * No number of the game is typed: the factor and the cap are the settings', the level is the first Ride's,
 * the seeds are the bed's.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import type { Enemy, RunStart } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, FightRider, StandRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, closerViews } from './driver';

const data = buildData();
const FACTOR = data.number('enemy_sep_factor');
const CAP_STEP = data.number('enemy_sep_push_L_s') / data.stepHz;
const ROUND = 1e-9; // a rounding of the sums, as pack.test.ts has it: no figure of the game
const WINDOW_FROM_S = 40; // the row's words, "by 40 to 60 s": the bounds of this test
const WINDOW_TO_S = 60;
const FROM = Math.ceil(WINDOW_FROM_S * data.stepHz);
const TO = Math.ceil(WINDOW_TO_S * data.stepHz);
const PLACES = 3; // the digits a figure is printed to: the print's, not the game's

const RIDERS: readonly { who: string; rider: (seed: number) => BedRider }[] = [
  { who: 'stands', rider: () => new StandRider() },
  { who: 'fights as the bed\'s fighter', rider: () => new FightRider() },
  { who: 'steers as the bed\'s kiter', rider: (seed) => new EveryTickRider(seed) },
];
const VIEWS: readonly number[] = [VIEW_OF_ONE, ...closerViews(data)];

interface Found {
  end: unknown; last: number; steps: number; empty: number; most: number; pairs: number; under: number;
  longest: number; longestOf: string; over: string[]; least: number; nearest: number;
}

/** A body that walks: in no part of a card and not held on this step. */
const walks = (e: Enemy, tick: number): boolean => e.ai['st'] === 'move' && !(tick < e.stunUntil);

/** The steps the cap needs to part two bodies that stand on one spot: their whole distance at the cap. */
const runMost = (a: Enemy, b: Enemy): number => Math.ceil((FACTOR * (a.radius + b.radius)) / CAP_STEP);

function ride(rider: BedRider, seed: number, view: number): Found {
  const start: RunStart = { ...firstRideStart(data), keptAlive: true, fieldZoomStart: view };
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const found: Found = { end: null, last: 0, steps: 0, empty: 0, most: 0, pairs: 0, under: 0, longest: 0, longestOf: '', over: [], least: Infinity, nearest: 0 };
  const runs = new Map<string, number>();
  let nearSum = 0;
  let nearCount = 0;
  let calls = 0;
  // The loop's bound: four calls a step of the window (a hand holds the clock, never so long).
  const most = 4 * TO;
  while (state.run.end === null && state.clock.tick < TO && calls < most) {
    const before = state.clock.tick;
    sim.step(rider.inputs(state));
    calls += 1;
    const tick = state.clock.tick;
    if (tick === before || tick < FROM) continue;
    found.steps += 1;
    const alive = state.enemies.filter((e) => !e.gone);
    if (alive.length === 0) found.empty += 1;
    found.most = Math.max(found.most, alive.length);
    const seen = new Set<string>();
    for (let i = 0; i < alive.length; i++) {
      const a = alive[i]!;
      let nearest = Infinity;
      for (let j = 0; j < alive.length; j++) {
        if (j === i) continue;
        const b = alive[j]!;
        const share = hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y) / (a.radius + b.radius);
        nearest = Math.min(nearest, share);
        if (j < i || !walks(a, tick) || !walks(b, tick)) continue;
        found.pairs += 1;
        found.least = Math.min(found.least, share);
        if (share >= FACTOR - ROUND) continue;
        found.under += 1;
        const key = `${a.id} and ${b.id}`;
        seen.add(key);
        const run = (runs.get(key) ?? 0) + 1;
        runs.set(key, run);
        if (run > found.longest) { found.longest = run; found.longestOf = `the bodies ${key} (${a.body}, ${b.body}) at tick ${tick}`; }
        if (run === runMost(a, b) + 1) found.over.push(`the bodies ${key} (${a.body}, ${b.body}) stand closer than the rule keeps them for more than ${runMost(a, b)} steps, at tick ${tick}`);
      }
      if (nearest < Infinity) { nearSum += nearest; nearCount += 1; }
    }
    for (const key of [...runs.keys()]) if (!seen.has(key)) runs.delete(key);
  }
  found.end = state.run.end;
  found.last = state.clock.tick;
  found.nearest = nearCount === 0 ? Infinity : nearSum / nearCount;
  return found;
}

describe(`O1344: the horde in seconds ${WINDOW_FROM_S} to ${WINDOW_TO_S} of the first Ride's level, the real loop: no tight block (BALANCE-feel.md l.248)`, () => {
  for (const view of VIEWS) {
    for (const { who, rider } of RIDERS) {
      for (const seed of BED_SEEDS) {
        it(`the knight who ${who}, seed ${seed}, the view of ${view}: the ride is whole, and no pair of walking bodies stays closer than the separation keeps it longer than the cap needs to part it`, { timeout: RIDE_LIMIT_MS }, () => {
          const f = ride(rider(seed), seed, view);
          console.log(`O1344  ${who}, seed ${seed}, view ${view}: ticks ${FROM} to ${f.last}; most alive ${f.most}; pairs of walking bodies counted ${f.pairs}; pair-steps closer than ${FACTOR} of the radii ${f.under}; the longest run ${f.longest} steps${f.longestOf === '' ? '' : ` (${f.longestOf})`}; the least share ${f.least.toFixed(PLACES)}; the mean share at which a body's nearest neighbour stood ${f.nearest.toFixed(PLACES)}`);
          // 1. the ride is whole.
          expect(f.end, 'no end of the run inside the window').toBe(null);
          expect(f.last, 'the ride came to the window\'s end').toBe(TO);
          expect(f.steps, 'every step of the window was read').toBe(TO - FROM + 1);
          expect(f.empty, 'steps of the window with no body on the field').toBe(0);
          expect(f.pairs, 'pairs of walking bodies were met').toBeGreaterThan(0);
          // 2. no pair stays closer than the rule keeps it longer than the cap needs.
          expect(f.over).toEqual([]);
        });
      }
    }
  }
});
