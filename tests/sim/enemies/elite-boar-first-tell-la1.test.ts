/**
 * THE TIME OF THE ELITE BOAR RAIDER'S FIRST TELL ON THE FIRST RIDE'S LEVEL, ON THE REAL LOOP, AND THE TWO
 * KNIGHTS ROW O645'S FILE DOES NOT RIDE (the keeper's row O2916, the rest of it: "NO RIDE WITHOUT THE TEST'S
 * SWITCH THAT KEEPS THE KNIGHT ALIVE IS RIDDEN, SO THAT WHETHER A NEW SAVE'S KNIGHT WHO STANDS LIVES TO MEET
 * THE ELITE IS UNKNOWN; A KNIGHT WHO STEERS AND IS CAUGHT IS NOT RIDDEN; NO TIME OF THE FIRST TELL IS HELD").
 * A file of holding tests of the enemies' builder: nothing of src/ is touched, and nothing here was seen red.
 * The row's first thing, the strike, is held in ./elite-boar-strike-la1.test.ts, a file of another head.
 *
 * THE PLAN'S LINES:
 *   game-plan/ENEMIES-behaviours.md l.92, Raking Pair, elite Swarmer, When: "Hook's front-facing range at most
 *     0.85 L, clear feet and same cap. One reserved place for both cuts".
 *   game-plan/ENEMIES-behaviours.md l.38: "Reserve one global place and one of that behaviour's places from
 *     first tell through last possible damage", "`StartGap` is 0.25 s between starts of different enemies in
 *     the same behaviour", "Waiting bodies continue to reposition".
 *   game-plan/ENEMIES-behaviours.md l.39, Keep a way out; l.37: "Attack attempts blocked by walls, obscured by
 *     UI, or denied room do not enter wind-up."
 *   game-plan/ENEMIES-behaviours.md l.80, the Hooks in progress at once; game-plan/BALANCE.md l.313 to l.317,
 *     the elite slots' times.
 *   kit/addenda/042-no-hurt-before-the-first-steer.md, The fact, the lead's ruling: "a knight who is never
 *     ridden is meant to fall".
 *
 * WHAT IS RIDDEN: the first Ride's level from its first step on the real loop and every real module
 * (createSim, buildModules), the cap row `computer`, to the tick the level's first elite of the name is gone
 * or the run's end; the director brings him by the level's own slot and nothing is made due by hand. The
 * seeds are the integration bed's own (BED_SEEDS). THE VIEW: nothing here reads a view; the rides stand at a
 * view of 1 BY NAME (./driver VIEW_OF_ONE). The loop's bound is the bed's own (CAP_STEPS).
 *
 * THE RIDERS, each of the integration bed's own (tests/sim/integration/bed.ts), read and not changed:
 * - `stands`: StandRider, with the one switch of a test, RunStart.keptAlive, as in row O645's file;
 * - `stands, a new save`: StandRider WITHOUT the switch: the knight a new save has, who can fall;
 * - `fights`: FightRider, with the switch: he steers at the nearest body at every asking and so is caught.
 * PICK (the row names "a knight who steers and is caught" and no rider): the bed's fighter, the one rider of
 * the bed who steers and is in every fight. To undo: RIDES below.
 *
 * WHAT IS HELD:
 * 1. THE COMING IS THE SLOT'S: the first elite of the name stands on the field first on the tick of one of
 *    the level's own elite times (each ride on which he came).
 * 2. THE ORDER OF THE TIMES (the knight who stands, the knight who fights): he came, then stood within his
 *    card's range, then began his first tell: no tell before the range, and a first tell there is.
 * 3. THE FIRST TELL WAITS ON THE PLAN'S HOLDS ALONE (the same two): on every tick, before his first tell, at
 *    whose two ends he stood within the card's range and began nothing, one of the plan's holds is read as
 *    standing at the tick's end, by its name:
 *      `place`  he asked for one of the land's places on that tick and none was his (l.38, WarningBudget: his
 *               own note of the asking, `ask`);
 *      `way`    his start is held for want of a way out (l.39: his own note, `way`);
 *      `screen` he is not on screen, or under the HUD (l.37; the module's onScreen and underHud);
 *      `cap`    as many of his behaviour's attacks are in progress as its cap lets (l.80; l.92, "same cap");
 *      `gap`    another body of his behaviour began less than StartGap ago (l.38);
 *      `held`   an owner holds his attacks back (Enemy.holdAttackUntil).
 *    A tick with none of them is a tick he let pass with his card's When true: the fault this clause is for.
 *    PICK (the plan gives the first tell no time of its own: l.92 says when he may, l.38 what may make him
 *    wait): the time is held by its causes and by no count of ticks. To undo: clause 3's expect.
 * 4. THE KNIGHT WHO FIGHTS IS CAUGHT AND TOLD AS THE CARD SAYS: he came within the card's range; every tell
 *    was begun within it (at the end of its tick or of the tick before, as row O645's file reads it) and laid
 *    a hazard of his own in its tell that does not say `none` (l.36).
 * 5. A NEW SAVE'S KNIGHT WHO STANDS: the ride ends by a named end or meets the elite (the loop's bound is not
 *    what stopped it), and clause 1 where he came.
 * PRINTED and not held: the ticks, the waits and their causes; on the new save, the tick the knight fell and
 * whether the elite came (the plan sets no time for a knight who is never ridden: the lead's ruling above).
 * NOT HELD HERE: the strike of the knight who fights (./elite-boar-strike-la1.test.ts rides the two knights of
 * row O645's file alone).
 * No number of the game is typed: the name's body, his card's range and least, the level's elite times, the
 * land's places, the cap and StartGap are read from the data.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { buildData, firstRideStart, ticksOf } from '../../../src/sim/contract/index';
import type { RunStart } from '../../../src/sim/contract/index';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { attacking, onScreen, underHud } from '../../../src/sim/enemies/index';
import { hookCap, startGapS } from '../../../src/sim/enemies/plan';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, CAP_STEPS, FightRider, StandRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE } from './driver';

const NAME = 'Boar Raider';
const FORM = 'elite';
const NOT_YET = -1; // a tick that has not come: no number of the game
const NONE = 0;
const data = buildData();
const base = firstRideStart(data);
const SLOT_TICKS = data.level(base.level).eliteTimesS.map((s) => ticksOf(s));
const GAP = ticksOf(startGapS());

type Who = 'stands' | 'stands, a new save' | 'fights';
const RIDES: readonly { who: Who; seed: number; kept: boolean; rider: () => BedRider }[] = [
  ...BED_SEEDS.map((seed) => ({ who: 'stands' as const, seed, kept: true, rider: () => new StandRider() })),
  ...BED_SEEDS.map((seed) => ({ who: 'fights' as const, seed, kept: true, rider: () => new FightRider() })),
  ...BED_SEEDS.map((seed) => ({ who: 'stands, a new save' as const, seed, kept: false, rider: () => new StandRider() })),
];

interface Tell { tick: number; before: number; after: number; marks: number; none: number }
interface Wait { tick: number; causes: string[] }
interface Row {
  came: number; gone: number; range: number; least: number; firstIn: number;
  tells: Tell[]; waits: Wait[]; end: string; endTick: number; steps: number;
}

/** One ride to the tick the level's first elite of the name is gone, or to the run's end. */
function ride(rider: BedRider, seed: number, kept: boolean): Row {
  const start: RunStart = kept ? { ...base, keptAlive: true, fieldZoomStart: VIEW_OF_ONE } : { ...base, fieldZoomStart: VIEW_OF_ONE };
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const row: Row = { came: NOT_YET, gone: NOT_YET, range: NONE, least: NONE, firstIn: NOT_YET, tells: [], waits: [], end: '', endTick: NOT_YET, steps: NONE };
  let id = NOT_YET;
  let was: unknown = 'move';
  let dWas = Infinity;
  while (state.run.end === null && row.steps < CAP_STEPS && row.gone === NOT_YET) {
    const tickBefore = state.clock.tick;
    sim.step(rider.inputs(state));
    row.steps += 1;
    const tick = state.clock.tick;
    if (tick === tickBefore) continue;
    let seen = false;
    for (const e of state.enemies) {
      if (e.form !== FORM || e.gone) continue;
      const def = bodyDef(data, e.body, e.form);
      if (def.name !== NAME) continue;
      if (id === NOT_YET) {
        const card = def.cards[NONE]!;
        id = e.id;
        row.came = tick;
        row.range = card.rangeL;
        row.least = card.minL;
      }
      if (e.id !== id) continue;
      seen = true;
      const d = hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y);
      const within = (x: number): boolean => x <= row.range && x >= row.least;
      if (within(d) && row.firstIn === NOT_YET) row.firstIn = tick;
      const st = e.ai['st'];
      if (st === 'tell' && was !== 'tell') {
        const own = state.hazards.filter((h) => h.ownerId === e.id && h.owner === 'enemies' && h.phase === 'tell');
        row.tells.push({ tick, before: dWas, after: d, marks: own.length, none: own.filter((h) => h.mark?.kind === 'none').length });
      }
      // Clause 3: a tick before his first tell at whose two ends he stood within the range and began nothing.
      if (row.tells.length === NONE && within(d) && within(dWas)) {
        const others = state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.id !== e.id && o.role === e.role);
        const causes: string[] = [];
        if (e.ai['ask'] === tick) causes.push('place');
        if (e.ai['way'] !== undefined) causes.push('way');
        if (!onScreen(state, e) || underHud(state, e.pos, e.radius)) causes.push('screen');
        if (others.filter((o) => attacking(o)).length >= hookCap(state.meta.level.land)) causes.push('cap');
        if (others.some((o) => typeof o.ai['began'] === 'number' && tick < o.ai['began'] + GAP)) causes.push('gap');
        if (e.holdAttackUntil !== undefined && tick < e.holdAttackUntil) causes.push('held');
        row.waits.push({ tick, causes });
      }
      was = st;
      dWas = d;
    }
    if (id !== NOT_YET && !seen) row.gone = tick;
  }
  row.end = state.run.end === null ? 'none' : `${state.run.end.route} at tick ${state.run.end.tick}`;
  row.endTick = state.clock.tick;
  return row;
}

const PLACES = 3; // the digits a figure is printed to: the print's, not the game's

describe(`O2916, the rest: the elite ${NAME} on the first Ride's level, the real loop, the level's own slot: the time of his first tell, the knight who is caught, the new save's knight`, () => {
  for (const { who, seed, kept, rider } of RIDES) {
    const says = who === 'stands, a new save'
      ? 'the ride ends by a named end or meets the elite; where he came, he came on a slot\'s tick'
      : `he came on a slot's tick, then stood in range, then told; every tick he waited in range has a hold of the plan${who === 'fights' ? '; every tell is begun within the card\'s range and lays its mark' : ''}`;
    it(`the knight who ${who}, seed ${seed}: ${says}`, { timeout: RIDE_LIMIT_MS }, () => {
      const row = ride(rider(), seed, kept);
      const first = row.tells[NONE];
      const tally = new Map<string, number>();
      for (const w of row.waits) for (const c of w.causes) tally.set(c, (tally.get(c) ?? NONE) + 1);
      console.log(`O2916  ${who}, seed ${seed}, view ${VIEW_OF_ONE}, the switch ${kept ? 'on' : 'off'}: the slots' ticks ${SLOT_TICKS.join(', ')}; elite ${NAME} came ${row.came}, gone ${row.gone}; first in range ${row.firstIn}; first tell ${first === undefined ? 'none' : `${first.tick} (${Math.min(first.before, first.after).toFixed(PLACES)} L)`}; tells ${row.tells.length}; ticks waited in range before it ${row.waits.length}${row.waits.length === NONE ? '' : ` (${[...tally].map(([c, n]) => `${c} ${n}`).join(', ')}; at ${row.waits.map((w) => w.tick).join(', ')})`}; the run's end: ${row.end}; the last tick ${row.endTick}, ${row.steps} steps of ${CAP_STEPS}`);

      // 5 (and every ride): the loop's bound did not stop the ride.
      expect(row.steps, 'the ride ended by a named end or with the elite, not by the loop\'s bound').toBeLessThan(CAP_STEPS);
      // 1. the coming is the slot's.
      if (row.came !== NOT_YET) expect(SLOT_TICKS, `he came on tick ${row.came}: a tick of the level's elite times`).toContain(row.came);
      if (!kept) {
        expect(row.came !== NOT_YET || row.end !== 'none', 'a new save: a named end or the elite').toBe(true);
        return;
      }
      // 2. the order of the times.
      expect(row.came, 'an elite of the name came').not.toBe(NOT_YET);
      expect(row.firstIn, 'he stood within the card\'s range, no sooner than he came').toBeGreaterThanOrEqual(row.came);
      expect(first, 'a first tell was begun').toBeDefined();
      expect(first!.tick, 'the first tell: no sooner than the first tick within the range').toBeGreaterThanOrEqual(row.firstIn);
      // 3. the first tell waits on the plan's holds alone.
      const idle = row.waits.filter((w) => w.causes.length === NONE).map((w) => w.tick);
      expect(idle, 'ticks in range before the first tell on which he began nothing and no hold of the plan is read').toEqual([]);
      // 4. the knight who fights: every tell as the card says.
      if (who === 'fights') {
        for (const t of row.tells) {
          const d = Math.min(t.before, t.after);
          expect(d, `the tell of tick ${t.tick}: no farther than the card's range`).toBeLessThanOrEqual(row.range);
          expect(d, `the tell of tick ${t.tick}: no nearer than the card's least`).toBeGreaterThanOrEqual(row.least);
          expect(t.marks, `the tell of tick ${t.tick}: a hazard of his own in its tell`).toBeGreaterThan(NONE);
          expect(t.none, `the tell of tick ${t.tick}: hazards that say no mark`).toBe(NONE);
        }
      }
    });
  }
});
