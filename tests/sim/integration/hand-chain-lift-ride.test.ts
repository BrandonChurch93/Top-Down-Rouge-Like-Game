// THE THUMB UNDER A HAND THAT FOLLOWS A HAND, ON THE REAL LOOP (row O1940 of work/OWED.md, whose line names
// "a hand that follows a hand" NOT HELD after hand-lift-ride.test.ts). That file holds the thumb under the
// run's first hand, which stands alone. Here two levels are earned on one step, so that the second hand
// opens as the first is picked: the plan's B1, quoted by kit/addenda/037-level-up-is-a-moment.md, rule 13,
// "More levels waiting ... No live step of the field stands between two hands (B1)". A player meets it at a
// pile of gems: he rides, two hands open one after the other over his ride, and on a phone the thumb that
// steered picks twice. What may differ from one hand: a thumb that rolls under the first hand and lifts
// under the second; a thumb the app tells of at each hand; a thumb that comes down again under the second.
// THE FAULT A PLAYER MEETS, were it otherwise: after two hands his knight rides off by himself, or halts
// facing the way his thumb brushed under a hand, or stands though his thumb is down again.
// THE STAGE, the test's own and no rule: on the bed's first level the knight rides at the nearest body
// (the bed's HandRider, who answers every hand and sends no word of his own under one). THE TEST'S HAND,
// by the contract's own door for it (`cards.gainXp`, of `cards.xpForNextLevel` each time), just before the
// field's `collect` of one step, gives him the experience of two levels: on the first step on which no hand
// was yet shown or queued and he has ridden twice his time to full ride and to a halt without a rest. The
// never-told knight's step of it is every knight's of his bed. THE THUMB of this file sends, under the two
// hands, the steers a clause names, one an asking, each beside the bed's answer of that asking.
// One clause a test:
//   the stage is whole, and B1 with rule 13 of addendum 037: two hands opened in a row, the second the
//     next of the run after the first, every asking under them on the world's one tick and at his one
//     place, and the ride back on the tick after;
//   game-plan/GAME-PLAN-systems.md l.22, "The horse stops when the thumb lifts", and l.91, "With no input he
//     stands still. HIS (spine): he does not ride on by himself (D2)": the knight whose thumb lifted as the
//     first hand opened is at rest rider_stop_s after it and stands where he halted; THE RED CONTROL: the
//     knight the rules were never told of rides on at every such step;
//   kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1, "On the tick the steering falls silent
//     after a ride, rider.dir is set to the way he had rider_stop_s before his last steering sample. From
//     that tick on he keeps it while he stands": from the ride's coming back on his way is the way he had
//     rider_stop_s before the first hand opened; a turn in the look back before it is not kept, a longer
//     one is (the red control);
//   a steer under a hand that is taken back under the hand that follows it is no ride: the knight whose
//     thumb rolled a quarter turn at every asking under the first hand and lifted as the second opened, and
//     the knight told of a lift at each hand, are the knight whose thumb lifted, to the bit;
//   the thumb that is down when the ride comes back rides: the knight whose thumb came down again under the
//     second hand, and the knight whose thumb the app says never left, ride on: from his time to full ride
//     after the ride is back each one's velocity and way are the never-told knight's on every tick that
//     knight still rides the velocity he rode in on (open ground), and each is at rest on none;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE), on both seeds of the bed.
// NOT HELD HERE: three hands and more (the stage gives two); the app's own words under a chain (its check
// holds what it sends); the moment the app plays between two hands (`level_up_chain_swap_s`, rule 13); a
// chest that follows a hand; a hand of a level earned under the watch after the ride is back; a real thumb.
// No number of the game is typed: the times are settings, the experience is what the cards say the next
// level needs, the seeds are the bed's, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { Ctx, InputBody, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, HandRider, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The hands of the stage's chain. */
const HANDS = TWO;
/** The most calls of the cards' door the stage's hand makes for them: a guard of the stage. */
const TRIES = HANDS + HANDS;

/** His time to a halt, in his steps: the look back of the let-go's rule too (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His time to full ride, in his steps. */
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
/** The steps a ride is watched after the ride is back, and the steps he rides without a rest before the stage's hand: twice his time to a halt and to full ride. A bound, not a figure of the rule. */
const WATCH = TWO * (STOP + ACCEL);
/** The steps of a ride of this file: the time of the first caption twice over. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) * TWO;
/** The turns before the first hand, in steps before the tick the never-told knight's hand opened on: the least, the whole look back, and one more. */
const TURNS: readonly number[] = [ONCE, STOP, STOP + ONCE];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;
/** The app's word of a lifted thumb. */
const NOUGHT: Steer = { type: 'steer', x: NONE, y: NONE };
/** A quarter turn off the lean. */
const quarter = (lean: Steer): Steer => ({ type: 'steer', x: -lean.y + NONE, y: lean.x });

/** What a thumb sends at one asking under the chain: `hand` counts the hands as they opened, `asking` the askings under that hand, each from nought; null is no word. */
type Words = (hand: number, asking: number, lean: Steer) => Steer | null;
const NEVER: Words = () => null;
/** Lifted as the first hand opened: the app's one word. */
const LIFTED: Words = (hand, asking) => (hand === NONE && asking === NONE ? NOUGHT : null);
/** Told of a lift as each hand opened. */
const AGAIN: Words = (_hand, asking) => (asking === NONE ? NOUGHT : null);
/** Rolled a quarter turn at every asking under the first hand, lifted as the second opened. */
const ACROSS: Words = (hand, asking, lean) => (hand === NONE ? quarter(lean) : asking === NONE ? NOUGHT : null);
/** Lifted as the first hand opened, down again on the lean as the second opened, and left there. */
const DOWN: Words = (hand, asking, lean) => (asking !== NONE ? null : hand === NONE ? NOUGHT : lean);

/** What a world's tick of a ride showed, read at the first asking on it, before the step that follows. */
interface Seen { tick: number; dir: string; vel: string; x: number; y: number; open: boolean }
/** One asking under the chain: the hand's number in the run, the world's tick, and where he stood. */
interface Under { handNo: number; tick: number; at: string }

/**
 * The thumb of this file: the bed's HandRider, who rides at the nearest body, answers the hands and (where
 * `held`) sends his lean again at his first asking after them; and beside each of his answers under the
 * chain the steer `words` names for that asking. A rider's reading and no rule.
 */
class ChainThumb implements BedRider {
  readonly inner: HandRider;
  /** The hands of the chain by their numbers in the run, as they opened; the askings under each. */
  readonly hands: number[] = [];
  readonly asked: number[] = [];
  readonly under: Under[] = [];
  /** The steers he sent under the chain. */
  told = NONE;

  constructor(private readonly words: Words, held: boolean, turnAt: number, seen: (state: State) => void) {
    this.inner = new HandRider(false, () => [], held, turnAt, seen);
  }

  inputs(state: State): InputBody[] {
    const out = this.inner.inputs(state);
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== 'hand' || this.inner.openAt === NO_TICK || this.inner.backAt !== NO_TICK || this.inner.lean === null) return out;
    let hand = this.hands.indexOf(overlay.handNo);
    if (hand < NONE) {
      hand = this.hands.length;
      this.hands.push(overlay.handNo);
      this.asked.push(NONE);
    }
    const asking = this.asked[hand]!;
    this.asked[hand] = asking + ONCE;
    this.under.push({ handNo: overlay.handNo, tick: state.clock.tick, at: `${state.rider.pos.x},${state.rider.pos.y}` });
    const word = this.words(hand, asking, this.inner.lean);
    if (word === null) return out;
    this.told += ONCE;
    return [word, ...out];
  }
}

/** What the stage's hand did on a ride: the world's tick it gave on (NO_TICK: never), its calls of the cards' door, the hands shown before it, the hands queued after it. */
interface Stage { gaveAt: number; calls: number; shownBefore: number; queued: number }

/**
 * The real modules with the stage's hand before the field's `collect`. `giveAt` is the world's tick it
 * gives on; NO_TICK is the never-told knight's: the first step on which no hand was shown or queued and he
 * has ridden WATCH steps without a rest. It gives through the cards' own door and writes nothing else.
 */
function staged(giveAt: number): { modules: Modules; stage: Stage } {
  const real = buildModules();
  const stage: Stage = { gaveAt: NO_TICK, calls: NONE, shownBefore: NONE, queued: NONE };
  let riding = NONE;
  const modules: Modules = {
    ...real,
    field: {
      ...real.field,
      collect(state: State, ctx: Ctx): void {
        riding = state.rider.vel.x === NONE && state.rider.vel.y === NONE ? NONE : riding + ONCE;
        const fresh = state.run.phase === 'live' && state.xp.handsShown === NONE && state.xp.handQueue.length === NONE;
        const now = giveAt === NO_TICK ? riding >= WATCH : state.clock.tick === giveAt;
        if (stage.gaveAt === NO_TICK && fresh && now) {
          stage.gaveAt = state.clock.tick;
          stage.shownBefore = state.xp.handsShown;
          while (state.xp.handQueue.length < HANDS && stage.calls < TRIES) {
            real.cards.gainXp(state, ctx, real.cards.xpForNextLevel(state, ctx), 'gem');
            stage.calls += ONCE;
          }
          stage.queued = state.xp.handQueue.length;
        }
        real.field.collect(state, ctx);
      },
    },
  };
  return { modules, stage };
}

/** What a ride of this file met. */
interface Met {
  name: string; openAt: number; backAt: number; lean: Steer | null; told: number; turnAt: number;
  hands: number[]; asked: number[]; under: Under[]; stage: Stage; shown: number;
  rows: Map<number, Seen>; hash: string; faults: number; firstFault: string; ridden: number;
}

/** One ride on the real modules, to STEPS steps; `giveAt` and `turnAt` are NO_TICK for the never-told knight. */
function rideOf(name: string, seed: number, st: RunStart, words: Words, held: boolean, giveAt: number, turnAt: number = NO_TICK): Met {
  const rows = new Map<number, Seen>();
  let shown = NONE;
  const { modules, stage } = staged(giveAt);
  const rider = new ChainThumb(words, held, turnAt, (state) => {
    const r = state.rider;
    shown = state.xp.handsShown;
    if (!rows.has(state.clock.tick)) rows.set(state.clock.tick, { tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, x: r.pos.x, y: r.pos.y, open: state.run.overlay !== null });
  });
  const run = bedRun(name, seed, rider, { start: st, capSteps: STEPS, modules });
  return {
    name, openAt: rider.inner.openAt, backAt: rider.inner.backAt, lean: rider.inner.lean, told: rider.told, turnAt,
    hands: rider.hands, asked: rider.asked, under: rider.under, stage, shown,
    rows, hash: run.hash, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps,
  };
}

/** The knights of one bed: the never-told; the lifted; the one told at each hand; the one who rolled under the first hand and lifted under the second; the one whose thumb came down under the second; the held; the turned (one a turn of TURNS, each lifted). */
interface Bed { name: string; never: Met; lifted: Met; again: Met; across: Met; down: Met; held: Met; turned: Met[] }

/** The rides of this file, ridden once at the first asking. */
let ridden: Bed[] | null = null;
function beds(): Bed[] {
  if (ridden === null) {
    ridden = VIEWS.flatMap(([view, st]) => BED_SEEDS.map((seed): Bed => {
      const name = `${view}, seed ${seed}`;
      const never = rideOf(`${name}, never told`, seed, st, NEVER, false, NO_TICK);
      const at = never.stage.gaveAt;
      return {
        name,
        never,
        lifted: rideOf(`${name}, lifted as the first hand opened`, seed, st, LIFTED, false, at),
        again: rideOf(`${name}, told of a lift at each hand`, seed, st, AGAIN, false, at),
        across: rideOf(`${name}, rolled under the first hand and lifted as the second opened`, seed, st, ACROSS, false, at),
        down: rideOf(`${name}, lifted at the first hand and down again under the second`, seed, st, DOWN, false, at),
        held: rideOf(`${name}, held through both hands`, seed, st, LIFTED, true, at),
        turned: TURNS.map((steps) => rideOf(`${name}, turned ${steps} before the first hand and lifted under it`, seed, st, LIFTED, false, at, never.openAt - steps)),
      };
    }));
  }
  return ridden;
}
/** The knights who rode at the body to the hands: they meet them on one tick. */
const straight = (b: Bed): Met[] => [b.never, b.lifted, b.again, b.across, b.down, b.held];
const everyRide = (b: Bed): Met[] => [...straight(b), ...b.turned];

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

/** The first tick a knight who was told a nought as the first hand opened is at rest: his time to a halt after it (the world's first step after it is the nought's). */
const restFrom = (m: Met): number => m.openAt + STOP;

describe('the thumb under a hand that follows a hand, on the real loop: lifted he halts on the way he rode, down again he rides', () => {
  it('the stage is whole, and B1 with rule 13 of addendum 037: two hands opened in a row, the second the next of the run, every asking under them on the world\'s one tick and at his one place, and the ride back on the tick after', () => {
    const BEDS = beds();
    expect(BEDS.length).toBe(VIEWS.length * BED_SEEDS.length);
    for (const b of BEDS) {
      for (const m of straight(b)) {
        expect([m.openAt, m.backAt, m.asked], m.name).toEqual([b.never.openAt, b.never.backAt, b.never.asked]);
        expect(m.lean, m.name).toEqual(b.never.lean);
      }
      for (const m of everyRide(b)) {
        expect(m.ridden, m.name).toBe(STEPS);
        // The stage: its hand gave once, on the never-told knight's step, where no hand had been shown, and two hands were queued by it.
        expect([m.stage.gaveAt, m.stage.shownBefore, m.stage.queued], m.name).toEqual([b.never.stage.gaveAt, NONE, HANDS]);
        expect(m.stage.gaveAt, m.name).not.toBe(NO_TICK);
        expect(m.stage.calls, m.name).toBeLessThanOrEqual(TRIES);
        // Two hands in a row, the second the next of the run after the first.
        expect(m.hands.length, m.name).toBe(HANDS);
        expect(m.hands[ONCE], m.name).toBe(m.hands[NONE]! + ONCE);
        expect(m.under.map((u) => u.handNo), m.name).toEqual(m.hands.flatMap((no, i) => Array.from({ length: m.asked[i]! }, () => no)));
        // No live step between them: every asking under the two on the tick the first opened on, at his one place; and the ride back on the tick after.
        expect([...new Set(m.under.map((u) => u.tick))], m.name).toEqual([m.openAt]);
        expect(new Set(m.under.map((u) => u.at)).size, m.name).toBe(ONCE);
        expect(m.backAt, m.name).toBe(m.openAt + ONCE);
        expect(m.lean, m.name).not.toBeNull();
        // He was riding when the first hand opened, and had ridden past the look back.
        expect(at(m, m.openAt).vel, m.name).not.toBe(AT_REST);
        expect(m.openAt, m.name).toBeGreaterThan(STOP + ONCE);
        // He was watched to the end, and no hand opened under the watch.
        expect(m.rows.has(m.backAt + WATCH), m.name).toBe(true);
        expect(ticksFrom(m, m.backAt).filter((tick) => at(m, tick).open), m.name).toEqual([]);
        expect(at(m, m.openAt).open, m.name).toBe(true);
      }
      expect(b.never.told, b.name).toBe(NONE);
      expect([b.lifted.told, b.held.told], b.name).toEqual([ONCE, ONCE]);
      expect([b.again.told, b.down.told], b.name).toEqual([HANDS, HANDS]);
      // The roll filled the first hand: a steer at each of its askings, and the nought as the second opened.
      expect(b.across.told, b.name).toBe(b.across.asked[NONE]! + ONCE);
      expect(b.across.asked[NONE]!, b.name).toBeGreaterThan(ONCE);
      expect(b.turned.map((m) => m.told), b.name).toEqual(TURNS.map(() => ONCE));
      // A turned knight's hand opened after his turn began: he turned before it and not under it.
      for (const m of b.turned) expect(m.openAt, m.name).toBeGreaterThan(m.turnAt);
    }
    console.log(`  the thumb under two hands: ${BEDS.length} beds (${VIEWS.length} views, ${BED_SEEDS.length} seeds), ${BEDS.reduce((n, b) => n + everyRide(b).length, NONE)} rides of ${STEPS} steps; the stage's hand gave on the ticks ${BEDS.map((b) => b.never.stage.gaveAt).join(', ')} by ${BEDS.map((b) => b.never.stage.calls).join(', ')} calls; askings under the first and the second hand ${BEDS.map((b) => b.never.asked.join(' and ')).join('; ')}`);
  });

  it('l.22 and l.91: the knight whose thumb lifted as the first hand opened is at rest rider_stop_s after it and stands where he halted; the knight the rules were never told of rides on (the red control)', () => {
    for (const b of beds()) {
      const ticks = ticksFrom(b.lifted, restFrom(b.lifted));
      expect(ticks.length, b.name).toBeGreaterThan(STOP);
      const halted = at(b.lifted, restFrom(b.lifted));
      for (const tick of ticks) {
        const row = at(b.lifted, tick);
        expect(row.vel, `${b.name}, tick ${tick}`).toBe(AT_REST);
        expect([row.x, row.y], `${b.name}, tick ${tick}`).toEqual([halted.x, halted.y]);
        expect(at(b.never, tick).vel, `${b.name}, tick ${tick}`).not.toBe(AT_REST);
      }
      // And not before: on the step before it he still moves.
      expect(at(b.lifted, restFrom(b.lifted) - ONCE).vel, b.name).not.toBe(AT_REST);
    }
  });

  it('addendum 046, rule 1: from the ride\'s coming back on his way is the way he had rider_stop_s before the first hand opened; a turn in the look back is not kept, a longer one is (the red control)', () => {
    let short = NONE;
    let long = NONE;
    for (const b of beds()) {
      for (const m of [b.lifted, b.again, b.across, ...b.turned]) {
        const kept = at(m, m.openAt - STOP).dir;
        for (const tick of ticksFrom(m, m.backAt)) expect(at(m, tick).dir, `${m.name}, tick ${tick}`).toBe(kept);
      }
      for (const m of b.turned) {
        // His turn showed from the tick after its first asking: the last way before it, and the turn's way when the hand opened.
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
    console.log(`  the kept way under two hands: ${short} turned knights met the first hand within the look back of their turn and kept the way before it; ${long} met it later and kept the turn`);
  });

  it('a steer under a hand that is taken back under the hand that follows it is no ride: the knight who rolled under the first hand and lifted as the second opened, and the knight told of a lift at each hand, are the knight whose thumb lifted, to the bit', () => {
    for (const b of beds()) {
      for (const m of [b.across, b.again]) {
        expect(m.hash, m.name).toBe(b.lifted.hash);
        expect([...m.rows.values()], m.name).toEqual([...b.lifted.rows.values()]);
      }
      // The red control of the reading: the never-told knight's ride is another ride.
      expect(b.never.hash, b.name).not.toBe(b.lifted.hash);
    }
  });

  it('the thumb that is down when the ride comes back rides: the knight whose thumb came down again under the second hand, and the knight whose thumb never left, ride on as the never-told knight on open ground, and are at rest on no tick of the watch', () => {
    let same = NONE;
    for (const b of beds()) {
      // The velocity the never-told knight rode in on, and the ticks of the watch on which he still rides it: open ground.
      const rodeIn = at(b.never, b.never.openAt).vel;
      for (const m of [b.down, b.held]) {
        const ticks = ticksFrom(m, m.backAt + ACCEL);
        const open = ticks.filter((tick) => at(b.never, tick).vel === rodeIn);
        expect(open.length, m.name).toBeGreaterThan(STOP);
        for (const tick of open) {
          const row = at(m, tick);
          const twin = at(b.never, tick);
          expect([row.vel, row.dir], `${m.name}, tick ${tick}`).toEqual([twin.vel, twin.dir]);
        }
        for (const tick of ticks) expect(at(m, tick).vel, `${m.name}, tick ${tick}`).not.toBe(AT_REST);
      }
      if (b.down.hash === b.held.hash) same += ONCE;
    }
    console.log(`  down again under the second hand: on ${same} of ${beds().length} beds that ride ends as the held knight's, to the bit (seen, not asked)`);
  });

  it('the bed\'s guards find no fault on any such ride', () => {
    for (const b of beds()) for (const m of everyRide(b)) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
  });
});
