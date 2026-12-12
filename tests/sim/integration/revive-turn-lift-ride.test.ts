// A TURN IN THE LAST STEPS BEFORE A FALL, UNDER THE REVIVE PROMPT, ON THE REAL LOOP (row O1940 of
// work/OWED.md, whose line names "a turn in the last steps before the fall" NOT HELD after
// revive-lift-ride.test.ts: "MEASURED Dec 11, 2026, on this bed: a knight who turns a quarter in the steps
// before the never-told knight's fall does not fall there"). That file's fall is the bed's own, so a knight
// who turns before it rides elsewhere and is not struck. Here THE FALL IS THE STAGE'S, on one step for
// every knight of a bed, so the turn can be ridden up to it. The plan,
// game-plan/GAME-PLAN-exact-rules.md l.93 (G1): "If a charge remains, freeze instead and show Rise again or
// Fall"; l.95 (G2): "Rise again spends a `revive_charges` use and restores `revive_health` of maximum. Rise
// where the knight fell." A player who swerves from the blow that fells him has turned in his last steps;
// on a phone the thumb that swerved is the thumb that taps Rise again, and it lifts to do so.
// THE FAULT A PLAYER MEETS, were it otherwise: he rises facing the way of his last swerve and not the way
// he rode, or rides off by himself after the rise.
// THE STAGE, the test's own and no rule: on the bed's first level, with the Revive bought and the knight
// NOT kept alive, he rides at the nearest body (the bed's HandRider, who waits for the prompt, answers Rise
// again, and sends the page's steer of nought as it opens). THE TEST'S HAND, by the contract's own door for
// it (`rider.hurt`, "A hit on the rider, before the safety windows, the armour and the Crushing cap"), just
// before the field's `collect` of one step, strikes him once with a hit no first build's armour leaves him
// standing after (its damage his most health times itself: the stage's own choice of a measure the state
// names, no figure of a rule), of no enemy: on the first step on which he has ridden twice his time to
// full ride and to a halt without a rest, where the hit lands. The never-told knight's step of it is every
// knight's of his bed. Beside him the knight whose thumb LIFTED under the prompt, and the knights who
// TURNED a quarter one step, the whole look back, and one step more before the prompt opened, each lifted
// under it.
// One clause a test:
//   the stage is whole, and l.93 with l.95: the hand's one hit landed and felled him on the never-told
//     knight's step, the prompt opened under every knight of the bed on one tick, a turned knight too; one
//     charge is spent and he has health on the tick the ride is back;
//   kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1, "On the tick the steering falls silent
//     after a ride, rider.dir is set to the way he had rider_stop_s before his last steering sample. From
//     that tick on he keeps it while he stands": from the ride's coming back on his way is the way he had
//     rider_stop_s before the prompt opened, at every step; where the prompt opened within rider_stop_s of
//     his turn he keeps the way he rode before it, and THE RED CONTROL, where it opened later he keeps the
//     turn (the rider's clause (b), "a turn of more than rider_stop_s steps is kept, as built");
//   game-plan/GAME-PLAN-systems.md l.22, "The horse stops when the thumb lifts", and l.91, "With no input he
//     stands still. HIS (spine): he does not ride on by himself (D2)": every knight whose thumb lifted
//     under the prompt, turned or not, is at rest rider_stop_s after it opened and stands where he halted;
//     THE RED CONTROL: the knight the rules were never told of rides on at every such step;
//   and the bed's guards on every such ride, but for what the hand's own hit brings: the turned and the
//     lifted knights' faults are the never-told knight's.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE), on both seeds of the bed.
// NOT HELD HERE: a turn before a fall that an enemy's own blow brings (the bed's luck, see above); a roll
// under the prompt and the thumb that never left (revive-lift-ride.test.ts holds them with no turn);
// "Rise where the knight fell" and the push (the rider's own files); Fall; a real thumb.
// No number of the game is typed: the times are settings, the hit is of the state's own health, the seeds
// are the bed's, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { Ctx, InputBody, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, HandRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** No enemy: the contract's word for a hit of none (RiderHit.from). */
const NO_ENEMY = -ONCE;

/** The reward the knight of this file waits for. */
const OVER = 'revive';
/** His time to a halt, in his steps: the look back of the let-go's rule too (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His time to full ride, in his steps. */
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
/** The steps a ride is watched after the ride is back, and the steps he rides without a rest before the stage's hand: twice his time to a halt and to full ride. A bound, not a figure of the rule. */
const WATCH = TWO * (STOP + ACCEL);
/** The steps of a ride of this file: the time of the first caption twice over. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) * TWO;
/** The turns before the fall, in steps before the tick the never-told knight's prompt opened on: the least, the whole look back, and one more. */
const TURNS: readonly number[] = [ONCE, STOP, STOP + ONCE];
/** The start of every ride of this file: the Revive bought, and the knight NOT kept alive. */
const BOUGHT: RunStart = { ...start, purchases: { ...start.purchases, revive: true } };
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', BOUGHT],
  ['a view of 1', { ...BOUGHT, fieldZoomStart: ZOOM_NONE }],
];
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;
/** No steer under the prompt but the page's one word. */
const NO_ROLL = (): readonly Steer[] => [];

/** What a world's tick of a ride showed, read at the first asking on it, before the step that follows. */
interface Seen { tick: number; dir: string; vel: string; x: number; y: number; hp: number; left: number; open: boolean }
/** What the stage's hand did on a ride: the world's tick its hit landed on (NO_TICK: never), the hits it tried, his health before and after the one that landed. */
interface Stage { gaveAt: number; tries: number; before: number; after: number }

/**
 * The real modules with the stage's hand before the field's `collect`. `giveAt` is the world's tick it
 * strikes on; NO_TICK is the never-told knight's: the first step on which he has ridden WATCH steps without
 * a rest and the hit lands. It strikes through the rider's own door and writes nothing else.
 */
function staged(giveAt: number): { modules: Modules; stage: Stage } {
  const real = buildModules();
  const stage: Stage = { gaveAt: NO_TICK, tries: NONE, before: NONE, after: NONE };
  let riding = NONE;
  const modules: Modules = {
    ...real,
    field: {
      ...real.field,
      collect(state: State, ctx: Ctx): void {
        riding = state.rider.vel.x === NONE && state.rider.vel.y === NONE ? NONE : riding + ONCE;
        const fresh = state.run.phase === 'live' && state.run.overlay === null && state.rider.hp > NONE;
        const now = giveAt === NO_TICK ? riding >= WATCH : state.clock.tick === giveAt;
        if (stage.gaveAt === NO_TICK && fresh && now) {
          const before = state.rider.hp;
          stage.tries += ONCE;
          const hit = real.rider.hurt(state, ctx, { class: 'Hit', raw: state.rider.maxHp * state.rider.maxHp, attack: 'the stage\'s hand', from: NO_ENEMY, contact: false });
          if (hit.landed) {
            stage.gaveAt = state.clock.tick;
            stage.before = before;
            stage.after = state.rider.hp;
          }
        }
        real.field.collect(state, ctx);
      },
    },
  };
  return { modules, stage };
}

/** What a ride of this file met. */
interface Met {
  name: string; openAt: number; backAt: number; lean: Steer | null; told: number; turnAt: number; stage: Stage;
  rows: Map<number, Seen>; hash: string; faults: number; faultLines: string[]; ridden: number;
}

/** One ride on the real modules, to STEPS steps; `giveAt` and `turnAt` are NO_TICK for the never-told knight. */
function rideOf(name: string, seed: number, st: RunStart, tells: boolean, giveAt: number, turnAt: number = NO_TICK): Met {
  const rows = new Map<number, Seen>();
  const { modules, stage } = staged(giveAt);
  const rider = new HandRider(tells, NO_ROLL, false, turnAt, (state) => {
    const r = state.rider;
    if (!rows.has(state.clock.tick)) rows.set(state.clock.tick, { tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, x: r.pos.x, y: r.pos.y, hp: r.hp, left: r.reviveLeft, open: state.run.overlay !== null });
  }, OVER);
  const run = bedRun(name, seed, rider, { start: st, capSteps: STEPS, modules });
  return { name, openAt: rider.openAt, backAt: rider.backAt, lean: rider.lean, told: rider.told, turnAt, stage, rows, hash: run.hash, faults: run.faultCount, faultLines: run.faults, ridden: run.steps };
}

/** The knights of one bed: the never-told; the lifted; the turned (one a turn of TURNS, each lifted under the prompt). */
interface Bed { name: string; never: Met; lifted: Met; turned: Met[] }

/** The rides of this file, ridden once at the first asking. */
let ridden: Bed[] | null = null;
function beds(): Bed[] {
  if (ridden === null) {
    ridden = VIEWS.flatMap(([view, st]) => BED_SEEDS.map((seed): Bed => {
      const name = `${view}, seed ${seed}`;
      const never = rideOf(`${name}, never told`, seed, st, false, NO_TICK);
      const at = never.stage.gaveAt;
      return {
        name,
        never,
        lifted: rideOf(`${name}, lifted under the prompt`, seed, st, true, at),
        turned: TURNS.map((steps) => rideOf(`${name}, turned ${steps} before the fall and lifted under the prompt`, seed, st, true, at, never.openAt - steps)),
      };
    }));
  }
  return ridden;
}
const liftedOnes = (b: Bed): Met[] => [b.lifted, ...b.turned];
const everyRide = (b: Bed): Met[] => [b.never, ...liftedOnes(b)];

/** The row of a ride on a world's tick. */
function at(m: Met, tick: number): Seen {
  const row = m.rows.get(tick);
  if (row === undefined) throw new Error(`${m.name}: no asking on the world's tick ${tick}`);
  return row;
}

/** The ticks from `from` to the end of the watch after the ride is back. */
function ticksFrom(m: Met, from: number): number[] {
  const out: number[] = [];
  for (let tick = from; tick <= m.backAt + WATCH; tick += ONCE) out.push(tick);
  return out;
}

/** The first tick a knight who was told a nought under the prompt is at rest: his time to a halt after it opened (the world's first step after it is the nought's). */
const restFrom = (m: Met): number => m.openAt + STOP;

describe('a turn in the last steps before a fall, under the Revive prompt, on the real loop: he rises on the way he rode before it', () => {
  it('the stage is whole, and l.93 with l.95: the hand\'s one hit landed and felled him on the never-told knight\'s step; the prompt opened under every knight of the bed on one tick, a turned knight too; one charge is spent and he has health when the ride is back', () => {
    const BEDS = beds();
    expect(BEDS.length).toBe(VIEWS.length * BED_SEEDS.length);
    for (const b of BEDS) {
      for (const m of everyRide(b)) {
        expect(m.ridden, m.name).toBe(STEPS);
        // The stage: one hit, landed on the never-told knight's step, and it left him no health.
        expect([m.stage.gaveAt, m.stage.tries], m.name).toEqual([b.never.stage.gaveAt, ONCE]);
        expect(m.stage.gaveAt, m.name).not.toBe(NO_TICK);
        expect(m.stage.before, m.name).toBeGreaterThan(NONE);
        expect(m.stage.after, m.name).toBeLessThanOrEqual(NONE);
        // The prompt opened on the bed's one tick, and the ride was back on the tick after.
        expect([m.openAt, m.backAt], m.name).toEqual([b.never.openAt, b.never.backAt]);
        expect(m.openAt, m.name).not.toBe(NO_TICK);
        expect(m.backAt, m.name).toBe(m.openAt + ONCE);
        expect(at(m, m.openAt).open, m.name).toBe(true);
        // l.95: one charge spent, and he has health on the tick the ride is back.
        expect(at(m, m.openAt - ONCE).left - at(m, m.backAt).left, m.name).toBe(ONCE);
        expect(at(m, m.backAt).hp, m.name).toBeGreaterThan(NONE);
        expect(m.lean, m.name).not.toBeNull();
        // He was riding when he fell, and had ridden past the look back and the longest turn.
        expect(at(m, m.openAt).vel, m.name).not.toBe(AT_REST);
        expect(m.openAt, m.name).toBeGreaterThan(STOP + TWO);
        // He was watched to the end, and nothing opened under the watch.
        expect(m.rows.has(m.backAt + WATCH), m.name).toBe(true);
        expect(ticksFrom(m, m.backAt).filter((tick) => at(m, tick).open), m.name).toEqual([]);
      }
      expect(b.never.told, b.name).toBe(NONE);
      expect(liftedOnes(b).map((m) => m.told), b.name).toEqual(liftedOnes(b).map(() => ONCE));
      // A turned knight's prompt opened after his turn began: he turned before the fall and not under the prompt.
      for (const m of b.turned) expect(m.openAt, m.name).toBeGreaterThan(m.turnAt);
    }
    console.log(`  a turn before a fall: ${BEDS.length} beds (${VIEWS.length} views, ${BED_SEEDS.length} seeds), ${BEDS.reduce((n, b) => n + everyRide(b).length, NONE)} rides of ${STEPS} steps; the stage's hit landed on the ticks ${BEDS.map((b) => b.never.stage.gaveAt).join(', ')}; his health before and after it ${BEDS.map((b) => `${b.never.stage.before} and ${b.never.stage.after}`).join('; ')}`);
  });

  it('addendum 046, rule 1: from the ride\'s coming back on his way is the way he had rider_stop_s before the prompt opened; a turn in the look back before the fall is not kept, a longer one is (the red control)', () => {
    let short = NONE;
    let long = NONE;
    for (const b of beds()) {
      for (const m of liftedOnes(b)) {
        const kept = at(m, m.openAt - STOP).dir;
        for (const tick of ticksFrom(m, m.backAt)) expect(at(m, tick).dir, `${m.name}, tick ${tick}`).toBe(kept);
      }
      for (const m of b.turned) {
        // His turn showed from the tick after its first asking: the last way before it, and the turn's way when the prompt opened.
        const [before, turn, kept] = [at(m, m.turnAt).dir, at(m, m.openAt).dir, at(m, m.backAt).dir];
        expect(turn, m.name).not.toBe(before);
        if (m.openAt - m.turnAt <= STOP) {
          short += ONCE;
          expect(m.openAt - STOP, m.name).toBeLessThanOrEqual(m.turnAt);
          expect(kept, m.name).not.toBe(turn);
        } else {
          long += ONCE;
          expect(kept, m.name).toBe(turn);
        }
      }
    }
    // The clause had a way to keep and a turn to keep: both sorts were met.
    expect(short).toBeGreaterThan(NONE);
    expect(long).toBeGreaterThan(NONE);
    console.log(`  the kept way under the prompt: ${short} turned knights fell within the look back of their turn and rose on the way before it; ${long} fell later and rose on the turn`);
  });

  it('l.22 and l.91: every knight whose thumb lifted under the prompt, turned or not, is at rest rider_stop_s after it opened and stands where he halted; the knight the rules were never told of rides on (the red control)', () => {
    for (const b of beds()) {
      for (const m of liftedOnes(b)) {
        const ticks = ticksFrom(m, restFrom(m));
        expect(ticks.length, m.name).toBeGreaterThan(STOP);
        const halted = at(m, restFrom(m));
        for (const tick of ticks) {
          const row = at(m, tick);
          expect(row.vel, `${m.name}, tick ${tick}`).toBe(AT_REST);
          expect([row.x, row.y], `${m.name}, tick ${tick}`).toEqual([halted.x, halted.y]);
          expect(at(b.never, tick).vel, `${b.name}, tick ${tick}`).not.toBe(AT_REST);
        }
        // And not before: on the step before it he still moves.
        expect(at(m, restFrom(m) - ONCE).vel, m.name).not.toBe(AT_REST);
      }
    }
  });

  it('the bed\'s guards find on a lifted and on a turned knight\'s ride what they find on the never-told knight\'s, and no more: nothing but what the hand\'s own hit brings', () => {
    const said: string[] = [];
    for (const b of beds()) {
      for (const m of liftedOnes(b)) expect([m.name, m.faults], `${m.name}: ${m.faultLines[NONE] ?? ''}`).toEqual([m.name, b.never.faults]);
      said.push(`${b.never.faults}${b.never.faults > NONE ? ` ("${b.never.faultLines[NONE]}")` : ''}`);
    }
    console.log(`  the guards on the never-told knights' rides: ${said.join('; ')}`);
  });
});
