/**
 * THE ELITE BOAR RAIDER'S TELL ON THE FIRST RIDE'S LEVEL, ON THE REAL LOOP (the keeper's row O645: "the elite
 * Boar Raider lays no tell in LA1.1", measured by the elites' builder on a stored ride with a wide window and a
 * kept-alive rider; the enemies' builder's pick on the row: "the card as written: it does not close on a
 * steered rider"). Lent by the enemies' builder by name (his YES of Dec 10, 2026, 7:33 AM MT: "green if it
 * holds the card as written, RED and unmarked if you find it lays no tell at all where the card says it
 * must"). Nothing of src/ is touched.
 *
 * THE PLAN'S LINES:
 *   game-plan/ENEMIES-behaviours.md l.76, the Swarmer: "Fodder, Walk, straight to the rider with soft
 *     separation."
 *   game-plan/ENEMIES-behaviours.md l.92, Raking Pair, elite Swarmer, When: "Hook's front-facing range at most
 *     0.85 L, clear feet and same cap. One reserved place for both cuts".
 *   game-plan/ENEMIES-behaviours.md l.36: "Every attack of an elite (scheduled or named), a giant, a boss or a
 *     lord keeps the mark its card names".
 *   game-plan/ENEMIES-behaviours.md l.38: "Reserve one global place and one of that behaviour's places from
 *     first tell through last possible damage" (so a body in range may wait for a place: the wait is printed
 *     and not held).
 *
 * WHAT STANDS ON MAIN BESIDE THIS FILE: the card is held on the enemies' driver bed, a body set down beside the
 * rider (tests/sim/enemies/told-blows.test.ts, "toldBlows and the elites", the slot's row of the land's
 * Boar Raider; tests/sim/enemies/mark-none.test.ts; tests/sim/enemies/build26.test.ts, point 7). None of them
 * rides the level: this file does.
 *
 * WHAT IS RIDDEN: the first Ride's level from its first step on the real loop and every real module
 * (createSim, buildModules), the cap row `computer`, to the tick the level's first elite of the name is gone
 * (the director brings him by the level's own slot; nothing is made due by hand). Beside it THE ONE SWITCH OF A
 * TEST, RunStart.keptAlive, so that a ride reaches him and outlasts him.
 * THE VIEW: the card's When reads no view; the rides stand at a view of 1 BY NAME (./driver VIEW_OF_ONE).
 *
 * THE TWO RIDERS, each of the integration bed's own (tests/sim/integration/bed.ts), read and not changed:
 * - `stands`: StandRider, who answers a hand, a chest and the prompt and sends nothing else. The elite walks
 *   "straight to the rider", so the card's range comes true: WHERE THE CARD SAYS HE MUST, HE TELLS.
 * - `steers`: EveryTickRider, a new steering every tick, who turns away from the bodies that come near.
 * PICK (the row names "a steered rider" and no rider): the bed's kiter, on the bed's first seed alone (his
 * ride is the long one, to the elites' clearing); the stander on both. To undo: RIDES below.
 * THE SEEDS are the integration bed's own (BED_SEEDS), names of rides and no numbers of the game.
 *
 * WHAT IS HELD, each ride:
 * 1. an elite of the name came, by the level's own slot;
 * 2. EVERY TELL HE BEGAN WAS BEGUN WITHIN HIS CARD'S RANGE: the two centres stood no farther apart than the
 *    card's range (and no nearer than its least) at the end of the tick it began or of the tick before
 *    (the rule reads the places in the tick; which of the two ends it read is not a thing of this file);
 * 3. EVERY TELL LAID ITS MARK ON ITS FIRST TICK: a hazard of his own in its tell stands in state.hazards, and
 *    it does not say `none` (l.36);
 * 4. the knight who stands: he came into the card's range and began a tell (RED here, and unmarked, is the
 *    row's fault: no tell at all where the card says he must);
 * 5. the knight who steers: on a ride on which he was never within the range he began no tell (the card as
 *    written, the enemies' builder's pick: it does not close on a steered rider).
 * PRINTED and not held: the least distance, the ticks in range, the first tick in range and the first tell's
 * tick, the tells.
 * No number of the game is typed: the name's body, his card's range and least are read from the data.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import type { RunStart } from '../../../src/sim/contract/index';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, StandRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE } from './driver';

const NAME = 'Boar Raider';
const FORM = 'elite';
const data = buildData();
const RIDES: readonly { who: 'stands' | 'steers'; seed: number; rider: (seed: number) => BedRider }[] = [
  ...BED_SEEDS.map((seed) => ({ who: 'stands' as const, seed, rider: () => new StandRider() })),
  { who: 'steers', seed: BED_SEEDS[0], rider: (seed) => new EveryTickRider(seed) },
];

interface Tell { tick: number; before: number; after: number; marks: number; none: number }
interface Row { id: number; came: number; gone: number; range: number; least: number; nearest: number; inRange: number; firstIn: number; tells: Tell[] }

/** One ride to the tick the level's first elite of the name is gone (or the level's end): a row for each elite of the name it saw. */
function ride(rider: BedRider, seed: number): Row[] {
  const start: RunStart = { ...firstRideStart(data), keptAlive: true, fieldZoomStart: VIEW_OF_ONE };
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const rows = new Map<number, Row & { was: unknown; dWas: number }>();
  let steps = 0;
  // The loop's bound: twice the level's own length in steps (a hand holds the clock, never so long).
  const most = 2 * Math.ceil(data.level(start.level).lengthS * data.stepHz);
  let firstGone = false;
  while (state.run.end === null && steps < most && !firstGone) {
    const tickBefore = state.clock.tick;
    sim.step(rider.inputs(state));
    steps += 1;
    if (state.clock.tick === tickBefore) continue;
    const live = new Set<number>();
    for (const e of state.enemies) {
      if (e.form !== FORM || e.gone) continue;
      const def = bodyDef(data, e.body, e.form);
      if (def.name !== NAME) continue;
      live.add(e.id);
      const d = hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y);
      let row = rows.get(e.id);
      if (row === undefined) {
        const card = def.cards[0]!;
        row = { id: e.id, came: state.clock.tick, gone: -1, range: card.rangeL, least: card.minL, nearest: Infinity, inRange: 0, firstIn: -1, tells: [], was: 'move', dWas: d };
        rows.set(e.id, row);
      }
      const st = e.ai['st'];
      if (d < row.nearest) row.nearest = d;
      if (d <= row.range && d >= row.least) { row.inRange += 1; if (row.firstIn < 0) row.firstIn = state.clock.tick; }
      if (st === 'tell' && row.was !== 'tell') {
        const own = state.hazards.filter((h) => h.ownerId === e.id && h.owner === 'enemies' && h.phase === 'tell');
        row.tells.push({ tick: state.clock.tick, before: row.dWas, after: d, marks: own.length, none: own.filter((h) => h.mark?.kind === 'none').length });
      }
      row.was = st;
      row.dWas = d;
    }
    for (const row of rows.values()) {
      if (row.gone < 0 && !live.has(row.id)) { row.gone = state.clock.tick; firstGone = true; }
    }
  }
  return [...rows.values()].map(({ was: _was, dWas: _dWas, ...row }) => row);
}

const PLACES = 3; // the digits a figure is printed to: the print's, not the game's

describe(`O645: the elite ${NAME} on the first Ride's level, the real loop, the level's own slot: the card as written`, () => {
  for (const { who, seed, rider } of RIDES) {
    it(`the knight who ${who}, seed ${seed}: every tell is begun within the card's range and lays its mark${who === 'stands' ? '; he comes into the range and tells' : '; never in range, he begins no tell'}`, { timeout: RIDE_LIMIT_MS }, () => {
      const rows = ride(rider(seed), seed);
      expect(rows.length, 'an elite of the name came').toBeGreaterThan(0);
      for (const row of rows) {
        console.log(`O645  ${who}, seed ${seed}, view ${VIEW_OF_ONE}: elite ${NAME} id ${row.id}, came ${row.came}, gone ${row.gone}; range ${row.range} L; nearest ${row.nearest.toFixed(PLACES)} L; in range ${row.inRange} ticks, first ${row.firstIn}; tells ${row.tells.length}${row.tells.length > 0 ? `, at ${row.tells.map((t) => `${t.tick} (${Math.min(t.before, t.after).toFixed(PLACES)} L)`).join(', ')}` : ''}`);
        for (const t of row.tells) {
          const d = Math.min(t.before, t.after);
          expect(d, `the tell of tick ${t.tick}: no farther than the card's range`).toBeLessThanOrEqual(row.range);
          expect(d, `the tell of tick ${t.tick}: no nearer than the card's least`).toBeGreaterThanOrEqual(row.least);
          expect(t.marks, `the tell of tick ${t.tick}: a hazard of his own in its tell`).toBeGreaterThan(0);
          expect(t.none, `the tell of tick ${t.tick}: hazards that say no mark`).toBe(0);
        }
        if (row.inRange === 0) expect(row.tells.length, 'never within the range: no tell').toBe(0);
      }
      const first = rows[0]!;
      if (who === 'stands') {
        expect(first.firstIn, 'the knight stands: the first tick within the card\'s range').toBeGreaterThanOrEqual(first.came);
        expect(first.tells.length, 'the knight stands: tells begun where the card says he must').toBeGreaterThan(0);
      }
    });
  }
});
