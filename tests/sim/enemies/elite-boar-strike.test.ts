/**
 * THE ELITE BOAR RAIDER'S STRIKE ON THE FIRST RIDE'S LEVEL, ON THE REAL LOOP (the keeper's row O2916, the
 * left of O645: "(a) the STRIKE of the elite Boar Raider on the first Ride's level: printed by reach, asserted
 * by no test; (b) a ride WITHOUT the switch keptAlive: both files set it, so whether a new save's knight who
 * stands lives to meet the elite is UNKNOWN; (c) a knight who steers and is caught: not ridden; (d) no time of
 * the first tell is held"). Lent by the enemies' builder by name (his YES of Dec 10, 2026, 7:22 PM MT: "the
 * four as you list them, one new file under tests/sim/enemies/ by your own pick of its name, no file of src").
 * Nothing of src/ is touched.
 *
 * THE PLAN'S LINES AND THE RULINGS:
 *   game-plan/ENEMIES-behaviours.md l.92, Raking Pair, elite Swarmer, When: "Hook's front-facing range at most
 *     0.85 L, clear feet and same cap. One reserved place for both cuts".
 *   game-plan/ENEMIES-behaviours.md l.38: "Reserve one global place and one of that behaviour's places from
 *     first tell through last possible damage" (so a body in range may wait for a place).
 *   src/sim/contract/ticks.ts, LR86: "a length of T seconds lasts ceil(T_ms * hz / 1000) ticks ... Every timer
 *     counts from the tick it starts: until = tick + ticksOf(s)".
 *   src/sim/contract/types.ts, Hazard: "`tell` cannot hurt yet; `live` hurts on a touch; `spent` is taken out
 *     at the clean-up"; liveAt, "The tick the tell ends and the strike is live; the tick the hazard ends".
 *   kit/addenda/042-no-hurt-before-the-first-steer.md, the lead's ruling of Dec 6, 2026, 8:28 AM MT: "no cure
 *     for the standing knight as such; a knight who is never ridden is meant to fall, and how soon is a
 *     question of the plan's numbers".
 *
 * WHAT STANDS ON MAIN BESIDE THIS FILE: tests/sim/enemies/elite-boar-la1.test.ts (O645: every tell is begun
 * within the card's range and lays its mark; the stander is told, the kiter never in range is not) and
 * tests/sim/enemies/elite-boar-reach.test.ts. Both set RunStart.keptAlive; neither asserts the strike.
 *
 * WHAT IS RIDDEN: the first Ride's level from its first step on the real loop and every real module
 * (createSim, buildModules), the cap row `computer`, to the tick the level's first elite of the name is gone,
 * or the run's end. The director brings him by the level's own slot; nothing is made due by hand.
 * Beside it THE ONE SWITCH OF A TEST, RunStart.keptAlive, on every ride (see (b)).
 * THE VIEW: no clause here reads the view; the rides stand at a view of 1 BY NAME (./driver VIEW_OF_ONE).
 * THE RIDERS, each of the integration bed's own (tests/sim/integration/bed.ts), read and not changed:
 * - `stands`: StandRider, who answers a hand, a chest and the prompt and sends nothing else.
 * - `fights`: FightRider, who steers at the nearest body every tick: the knight who steers and is caught.
 * THE SEEDS are the integration bed's own (BED_SEEDS), names of rides and no numbers of the game.
 *
 * WHAT IS HELD:
 * (a) THE STRIKE, on each ride with the switch (the stander and the fighter, each seed):
 *   1. every hazard of the elite's own names his card's attack and carries the card's class;
 *   2. NO STRIKE WITHOUT ITS TELL: every hazard of his is first seen in its tell, on a tick on which he began
 *      a tell, and every tell he began laid one;
 *   3. THE TELL IS AS LONG AS THE CARD WRITES: the hazard goes live the card's tell after the tick it was laid
 *      (LR86's whole ticks), and ends the card's strike after that;
 *   4. the strike came: at least one hazard of his was seen live or landed;
 *   5. EVERY HIT THAT NAMES THE CARD'S ATTACK FELL INSIDE A HAZARD OF HIS OWN, from the tick it went live to
 *      the tick it ends, with the card's class and the hazard's own damage before armour. The hazard's two
 *      ticks are read as they stood at the end of the tick before the hit, not as they were laid: a freeze or
 *      a stun holds the body's clocks and his hazard's with them (src/sim/enemies/index.ts, standStill: "the
 *      body neither moves nor attacks, and its clocks stand (ENEMIES-elites.md l.20)"), which the stander's
 *      first seed meets (a strike held 22 ticks, landed on the tick after the hold);
 *   6. the hazard is as long as the card's strike on every tick it is seen, held or not.
 * (b) WITHOUT THE SWITCH: NOT HELD HERE, by the lead's word of Dec 10, 2026, 7:49 PM MT on this very measure
 *   ("RULED ALREADY ... Addendum 042 on main ... a knight who is never ridden is meant to fall ... No fault,
 *   no row, no test"). MEASURED on main caf5e0f3 on Dec 10, 2026, by this file's first draft (three rides of
 *   the stander with no switch, the start of a new save): he fell at tick 4,585 and at tick 1,645 at the view
 *   of 1 (the two seeds) and at tick 4,948 at the save's own view (the first seed), the elite's slot standing
 *   at tick 10,800, and no elite of the name was seen. So a standing knight meets the elite only with the
 *   switch, which is why every ride below sets it.
 * (c) THE KNIGHT WHO STEERS AND IS CAUGHT (the fighter, the switch set, each seed): the elite came, the knight
 *   was within the card's range, a tell was begun, the strike came, and the elite hurt him at least once
 *   (by the card's attack or by his touch: which, is printed).
 * (d) THE TIME OF THE FIRST TELL, each ride with the switch: no later than one cooldown of the card after the
 *   first tick the two centres stood within the card's range. MEASURED, and no line of the plan: l.38 lets a
 *   body in range wait for a place, and names no length for the wait; a red here says the wait outgrew the
 *   card's own cooldown, which the enemies' builder then judges.
 * PRINTED and not held: the ticks from his coming to the first tell, the count of his strikes that landed
 * against the count laid, his hits by attack.
 * No number of the game is typed: the body, the card and its times, the step rate and the level's length are
 * read from the data by name.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import type { RunStart } from '../../../src/sim/contract/index';
import { ticksAtRate } from '../../../src/sim/contract/ticks';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import type { CardDef } from '../../../src/sim/enemies/bodies';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE } from './driver';

/** The time limit of each ride of this file, its own by name: the bed's limit of a ride on the real loop. */
const STRIKE_RIDE_LIMIT_MS = RIDE_LIMIT_MS;

const NAME = 'Boar Raider';
const FORM = 'elite';
const data = buildData();
const ticks = (seconds: number): number => ticksAtRate(seconds, data.stepHz);

/** A hazard of his: `laidLiveAt` and `laidEndAt` as it was first seen, `liveAt` and `endAt` as it was last seen (a hold moves them), `spans` the lengths it was seen with. */
interface Blow { id: number; seen: number; first: string; attack: string; cls: string; raw: number | undefined; laidLiveAt: number; laidEndAt: number; liveAt: number; endAt: number; spans: Set<number>; live: boolean; landed: boolean }
interface Hit { tick: number; attack: string; cls: string; raw: number }
interface Row { id: number; came: number; gone: number; card: CardDef; firstIn: number; tells: number[]; blows: Blow[]; hits: Hit[] }
interface Ride { rows: Row[]; view: number | undefined; switched: boolean }

/** One ride to the tick the level's first elite of the name is gone, or to the run's end: a row for each elite of the name it saw. */
function ride(rider: BedRider, seed: number, start: RunStart): Ride {
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const rows = new Map<number, Row & { was: unknown; laid: Map<number, Blow> }>();
  // The loop's bound: twice the level's own length in steps (a hand holds the clock, never so long).
  const most = 2 * Math.ceil(data.level(start.level).lengthS * data.stepHz);
  let steps = 0;
  let firstGone = false;
  while (state.run.end === null && steps < most && !firstGone) {
    const tickBefore = state.clock.tick;
    const report = sim.step(rider.inputs(state));
    steps += 1;
    const tick = state.clock.tick;
    for (const ev of report.events) {
      if (ev.type !== 'riderHit') continue;
      rows.get(ev.from)?.hits.push({ tick, attack: ev.attack, cls: ev.class, raw: ev.raw });
    }
    if (tick === tickBefore) continue;
    const live = new Set<number>();
    for (const e of state.enemies) {
      if (e.form !== FORM || e.gone) continue;
      const def = bodyDef(data, e.body, e.form);
      if (def.name !== NAME) continue;
      live.add(e.id);
      let row = rows.get(e.id);
      if (row === undefined) {
        row = { id: e.id, came: tick, gone: -1, card: def.cards[0]!, firstIn: -1, tells: [], blows: [], hits: [], was: 'move', laid: new Map() };
        rows.set(e.id, row);
      }
      const d = hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y);
      if (row.firstIn < 0 && d <= row.card.rangeL && d >= row.card.minL) row.firstIn = tick;
      const st = e.ai['st'];
      if (st === 'tell' && row.was !== 'tell') row.tells.push(tick);
      row.was = st;
      for (const h of state.hazards) {
        if (h.ownerId !== e.id || h.owner !== 'enemies') continue;
        let blow = row.laid.get(h.id);
        if (blow === undefined) {
          blow = { id: h.id, seen: tick, first: h.phase, attack: h.attack, cls: h.class, raw: h.raw, laidLiveAt: h.liveAt, laidEndAt: h.endAt, liveAt: h.liveAt, endAt: h.endAt, spans: new Set(), live: false, landed: false };
          row.laid.set(h.id, blow);
          row.blows.push(blow);
        }
        blow.liveAt = h.liveAt;
        blow.endAt = h.endAt;
        blow.spans.add(h.endAt - h.liveAt);
        if (h.phase === 'live') blow.live = true;
      }
    }
    for (const row of rows.values()) {
      if (row.gone < 0 && !live.has(row.id)) { row.gone = tick; firstGone = true; }
    }
  }
  return {
    rows: [...rows.values()].map(({ was: _was, laid: _laid, ...row }) => row),
    view: start.fieldZoomStart, switched: start.keptAlive === true,
  };
}

/** The start of a new save's first Ride at the view of 1 by name, with the one switch of a test. */
function startOf(): RunStart {
  return { ...firstRideStart(data), keptAlive: true, fieldZoomStart: VIEW_OF_ONE };
}

const RIDERS: readonly { who: 'stands' | 'fights'; rider: () => BedRider }[] = [
  { who: 'stands', rider: () => new StandRider() },
  { who: 'fights', rider: () => new FightRider() },
];

describe(`O2916: the elite ${NAME} on the first Ride's level, the real loop, the level's own slot: the strike`, () => {
  for (const { who, rider } of RIDERS) for (const seed of BED_SEEDS) {
    it(`(a)${who === 'fights' ? ' (c)' : ''} (d) the knight who ${who}, seed ${seed}, the switch set: no strike without its tell, the tell as long as the card writes, every hit of the card inside a hazard of his${who === 'fights' ? '; he is caught' : ''}; the first tell within one cooldown of the range`, { timeout: STRIKE_RIDE_LIMIT_MS }, () => {
      const run = ride(rider(), seed, startOf());
      expect(run.switched, 'the switch is set').toBe(true);
      expect(run.rows.length, 'an elite of the name came').toBeGreaterThan(0);
      for (const row of run.rows) {
        const { card } = row;
        const named = row.hits.filter((h) => h.attack === card.name);
        for (const hit of named) {
          const blow = row.blows.find((b) => hit.tick >= b.liveAt && hit.tick <= b.endAt);
          expect(blow, `the hit of tick ${hit.tick} that names ${card.name}: a hazard of his own, live at that tick (as it stood the tick before)`).toBeDefined();
          blow!.landed = true;
          expect(hit.cls, `the hit of tick ${hit.tick}: the card's class`).toBe(card.class);
          if (blow!.raw !== undefined) expect(hit.raw, `the hit of tick ${hit.tick}: the hazard's own damage before armour`).toBe(blow!.raw);
        }
        const came = row.blows.filter((b) => b.live || b.landed);
        const byAttack = new Map<string, number>();
        for (const hit of row.hits) byAttack.set(hit.attack, (byAttack.get(hit.attack) ?? 0) + 1);
        console.log(`O2916  ${who}, seed ${seed}, view ${run.view}, the switch set: elite ${NAME} id ${row.id}, came ${row.came}, gone ${row.gone}; card ${card.name}, tell ${ticks(card.tellS)} ticks, strike ${ticks(card.strikeS)}, cooldown ${ticks(card.cooldownS)}; first in range ${row.firstIn}, first tell ${row.tells[0] ?? -1} (${(row.tells[0] ?? row.came) - row.came} ticks after his coming); tells ${row.tells.length}, hazards ${row.blows.length}, come live ${came.length}, landed ${named.length}; his hits ${[...byAttack].map(([attack, n]) => `${attack} ${n}`).join(', ') || 'none'}`);
        // (a) 1 to 3: each hazard of his own.
        for (const blow of row.blows) {
          expect(blow.attack, `the hazard of tick ${blow.seen}: the card's attack`).toBe(card.name);
          expect(blow.cls, `the hazard of tick ${blow.seen}: the card's class`).toBe(card.class);
          expect(blow.first, `the hazard of tick ${blow.seen}: first seen in its tell`).toBe('tell');
          expect(row.tells, `the hazard of tick ${blow.seen}: laid on a tick on which he began a tell`).toContain(blow.seen);
          expect(blow.laidLiveAt - blow.seen, `the hazard of tick ${blow.seen}: live the card's tell after it was laid`).toBe(ticks(card.tellS));
          expect(blow.laidEndAt - blow.laidLiveAt, `the hazard of tick ${blow.seen}: ended the card's strike after it went live`).toBe(ticks(card.strikeS));
          expect([...blow.spans], `the hazard of tick ${blow.seen}: as long as the card's strike on every tick it was seen`).toEqual([ticks(card.strikeS)]);
        }
        for (const tell of row.tells) {
          expect(row.blows.filter((b) => b.seen === tell).length, `the tell of tick ${tell}: one hazard laid on its first tick`).toBe(1);
        }
      }
      const first = run.rows[0]!;
      // (a) 4 and, for the fighter, (c).
      expect(first.firstIn, 'the first tick within the card\'s range').toBeGreaterThanOrEqual(first.came);
      expect(first.tells.length, 'tells begun').toBeGreaterThan(0);
      expect(first.blows.filter((b) => b.live || b.landed).length, 'the strike came: hazards of his seen live or landed').toBeGreaterThan(0);
      if (who === 'fights') expect(first.hits.length, 'the knight who steers at him is caught: hits of the elite\'s on him').toBeGreaterThan(0);
      // (d) the time of the first tell.
      expect(first.tells[0]! - first.firstIn, 'the first tell: ticks after the first tick in range, no more than the card\'s cooldown').toBeLessThanOrEqual(ticks(first.card.cooldownS));
    });
  }

});
