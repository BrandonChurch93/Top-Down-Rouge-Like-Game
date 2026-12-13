// THE IRON BULWARK'S BLOCK ON THE REAL LOOP: A SHOT OF ONE HIT THAT THE BLOCK TURNS IS SPENT (the keeper's
// row O2717; the lead's ruling of Dec 10, 2026, 9:50 AM MT, on my finding of 9:21 AM MT;
// work/INTEGRATION.md).
// THE PLAN: game-plan/BALANCE-weapons.md l.561, "A shield that blocks one enemy hit"; l.572,
// "`w_bulwark_block_rule` = any one enemy hit, any class (rule): a charged shield turns the next hit that
// would remove rider health into 0"; game-plan/ENEMIES-behaviours.md l.246, "stopped at first wall or rider
// impact"; game-plan/BALANCE-build.md l.41, a blocked hit "returns zero before armour".
// THE RULING: "a shot of one hit that the block turns is spent as on a landed hit ... the block turns the
// hit into 0; it does not undo the impact. Nothing else of a blocked hit changes: no health, no timer, no
// count of a landed hit."
// THE SECOND RULING (the lead's, Dec 10, 2026, 11:02 AM MT, the keeper's row O2720, on my measure of
// 10:52 AM MT; it takes "no timer" out of the first): "A hit that the shield turns into 0 is a landed hit
// of 0. It starts safety_after_hit_s and contact_damage_interval_s, both rider-wide, exactly as the hit it
// stopped would have." "A hit inside that safety removes no health and so asks no charge." The plan he
// read: game-plan/ENEMIES-behaviours.md l.27, "`safety_after_hit_s` gates after any landed hit;
// `contact_damage_interval_s` gates between landed body hits"; BALANCE-weapons.md l.572 and l.573.
// THE FAULT THE SECOND CURES (MEASURED Dec 10, 2026, 10:48 to 10:50 AM MT): of 28 touches the block turned
// on three of these rides, 24 were followed by the same body's touch landing on the very next step.
// THE FAULT IT CURES (MEASURED Dec 10, 2026, 8:53 to 8:58 AM MT): the block turned a bolt's hit, the bolt
// stayed live over the knight, who stood under no safety, and landed its hit on the next step.
// THE RIDES: the level of the first land that the roster names as the Brigand Crossbowman's first, both
// seeds of the bed, a view of 1 by name, the knight kept alive, no save's first run, the first half of the
// level; once the knight stands and once he is the bed's fighter. The shield comes to him by the cards
// the bed's riders take; nothing gives it.
// THE WATCH is two doors of the real modules, each calling the real one and writing nothing of the state:
// the weapons' `block` (which hit it turned; and of a hit it did not turn, whether it is a body's touch)
// and the rider's `takeHits` (what stood before and after it, and how many `riderHit` events it sent: a
// landed hit is known by its event, not by the count; the order of the turned and the landed hits inside
// one `takeHits` is kept).
// One ride of the first seed is ridden again on the plain modules: its end is the watched ride's.
// A HAZARD OF ONE HIT, as the watch reads it: `Hazard.once`, live and not spent before the step's
// `takeHits`. THE HAZARD OF A TURNED HIT: one of those of the hit's maker and the hit's attack.
// One clause a test:
//   the rides are whole: together they met hits that the block turned, of a hazard of one hit among them;
//   THE RULING, "is spent as on a landed hit": for every hit of a hazard of one hit that the block turned,
//     a hazard of one hit of that maker and that attack is spent when the step's `takeHits` ends;
//   "no health": over a `takeHits` in which the block turned a hit and no hit landed, his health stands;
//   THE SECOND RULING, "It starts safety_after_hit_s ... exactly as the hit it stopped would have": after
//     a hit the block turned, no hit lands later in that `takeHits` or on a step inside the safety;
//   THE SECOND RULING, "and contact_damage_interval_s": after a touch the block turned, no body's touch
//     lands later in that `takeHits` or on a step inside the touch's interval;
//   "no count of a landed hit": over a `takeHits` in which the block turned a hit, the count of the hits
//     he took moved by the hits sent as landed (the `riderHit` events of that step) and by no more;
//   a touch is not a shot: the body whose touch the block turned is not gone by it;
//   the watch moved nothing; and the bed's guards find no fault.
// PRINTED AND ASKED OF NOTHING (the lead's question of the same mail, "if a second shot of the same volley
// still lands in the next steps once the first is spent, mail me the figure"): how many turned hits were
// followed by a landed hit on the very next step, by what was turned (a hazard of one hit, another
// hazard, a touch); and, of the turned hits of a hazard of one hit, how many had a landed hit on the same
// step or inside the steps a landed hit would have kept him safe for (`safety_after_hit_s`), of any attack
// and of the same attack.
// NOT HELD HERE: the contract's word itself, `RiderHitResult.blocked` (tests/sim/contract/revision1.test.ts
// holds it on a fixture; no module of the loop reads the result of a hit on him for a shot but the rider's
// own step); whether the marks of a turned hit's cast go with it; what a spent shot sounds as
// (`hazardEnded`); the two timers themselves, `safetyUntil` and `contactUntil` (tests/sim/contract/
// revision1.test.ts holds them on a fixture; here what they keep off him is asked); the grace of his
// motion after a block; a lord's hit, whose safety is another (`lord_hit_grace_s`: none on these rides);
// the Aegis and the Unbroken Charge (none on these rides); the shield's charge, its recharge and its wave
// (the weapons' own tests); a hit that is no hazard and no touch (`rider.hurt` by a boss: none on these
// rides); other levels and lands; anything painted or heard.
// No number of the game is typed: the level is the roster's, the seeds the bed's, every count is of what
// the rides met.
import { describe, expect, it } from 'vitest';
import { rosters } from '../../../src/data/index';
import { seenSpent } from '../../../src/sim/contract/seen';
import { ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Modules, RunStart, SimEventBody } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The body whose shot the level teaches, by the roster's name of it (ENEMIES-roster.md, the first land). */
const CROSSBOWMAN = 'Brigand Crossbowman';

/** The first land's rows, and the level the roster names as the body's first. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === CROSSBOWMAN);
const FIRST_MET = ROSTERED?.fields['First met']?.level;
const ROW = LAND.levels.find((r) => r.level === FIRST_MET) ?? LAND.levels[NONE]!;
const ID = levelId({ land: LAND.number, level: ROW.level });
/** The steps of a ride: a half of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(data.level(ID).lengthS) / TWO);
/** The bed's start with the level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, level: ID, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/**
 * The steps a landed hit keeps him safe for (`safety_after_hit_s`), read: the span after a turned hit in
 * which no hit may land (the second ruling), and in which the landed hits are counted for the lead's figure.
 */
const SPAN = ticksOf(data.number('safety_after_hit_s'));
/** The steps between two landed touches (`contact_damage_interval_s`), read. */
const INTERVAL = ticksOf(data.number('contact_damage_interval_s'));

/** What the block turned: a hazard of one hit, another hazard, or a body's touch. */
type What = 'once' | 'other' | 'touch';
/**
 * One hit the block turned: the step, the maker, the attack, what it was, how many hazards of one hit of
 * that maker and attack stood before the step's `takeHits` and how many of them were spent after it,
 * whether the maker was gone after it, and its place in the order of that `takeHits`.
 */
interface Turned { tick: number; from: number; attack: string; what: What; stood: number; spent: number; makerGone: boolean; order: number }
/** One `takeHits` in which the block turned a hit and no hit landed: his health before and after. */
interface Quiet { tick: number; before: readonly number[]; after: readonly number[] }
/** One `takeHits` in which the block turned a hit: the hits it sent as landed, and the count before and after. */
interface Counted { tick: number; sent: number; hitsBefore: number; hitsAfter: number }

/**
 * One hit sent as landed: the step, the maker and the attack of its `riderHit` event, whether it was a
 * body's touch (as the block was asked of it just before), and its place in the order of that `takeHits`.
 */
interface Landed { tick: number; from: number; attack: string; contact: boolean; order: number }

/** The watch of a ride: the real modules behind two doors, and what the doors saw. */
interface Watch { modules: Modules; turned: Turned[]; quiet: Quiet[]; counted: Counted[]; landed: Landed[]; next: Record<What, number>; asked: number }
function watched(): Watch {
  const real = buildModules();
  const turned: Turned[] = [];
  const quiet: Quiet[] = [];
  const counted: Counted[] = [];
  const hits: Landed[] = [];
  const next: Record<What, number> = { once: NONE, other: NONE, touch: NONE };
  /** The hits the block turned inside the `takeHits` under way, and those of the step before it. */
  let now: { from: number; attack: string; contact: boolean; order: number }[] = [];
  /** The place of the next turned or landed hit in the order of the `takeHits` under way. */
  let order = NONE;
  /** Whether the hit the block was last asked of and did not turn is a body's touch: it lands next. */
  let touching = false;
  let last: { tick: number; whats: What[] } | null = null;
  const w: Watch = { modules: real, turned, quiet, counted, landed: hits, next, asked: NONE };
  const realBlock = real.weapons.block;
  w.modules = {
    ...real,
    weapons: {
      ...real.weapons,
      ...(realBlock === undefined ? {} : {
        block(state, ctx, hit) {
          w.asked += ONCE;
          const did = realBlock(state, ctx, hit);
          if (did) { now.push({ from: hit.from, attack: hit.attack, contact: hit.contact, order }); order += ONCE; }
          else touching = hit.contact;
          return did;
        },
      }),
    },
    rider: {
      ...real.rider,
      takeHits(state, ctx) {
        const tick = state.clock.tick;
        const r = state.rider;
        const ones = state.hazards.filter((h) => h.once && h.phase === 'live' && !seenSpent(h));
        const others = state.hazards.filter((h) => !h.once && h.phase === 'live');
        const before = [r.hp];
        const hitsBefore = state.stats.hitsTaken;
        now = [];
        order = NONE;
        touching = false;
        // A landed hit is known by its event, not by the count that is asked below: the real step is
        // given a context that sends every event on as it came and counts those of a hit on him.
        let sent = NONE;
        const seen = Object.create(ctx, { emit: { value: (e: SimEventBody) => { if (e.type === 'riderHit') { sent += ONCE; hits.push({ tick, from: e.from, attack: e.attack, contact: touching, order }); order += ONCE; touching = false; } ctx.emit(e); } } }) as typeof ctx;
        real.rider.takeHits(state, seen);
        const landed = sent > NONE;
        // The lead's figure: a hit turned on the step before, and a hit landed on this one.
        if (last !== null && last.tick + ONCE === tick && landed) for (const what of last.whats) next[what] += ONCE;
        const whats: What[] = [];
        for (const b of now) {
          const mine = ones.filter((h) => h.ownerId === b.from && h.attack === b.attack);
          const what: What = b.contact ? 'touch' : mine.length > NONE ? 'once' : others.some((h) => h.ownerId === b.from && h.attack === b.attack) ? 'other' : 'once';
          whats.push(what);
          turned.push({
            tick, from: b.from, attack: b.attack, what, stood: mine.length,
            spent: mine.filter((h) => h.phase === 'spent' || seenSpent(h)).length,
            makerGone: !state.enemies.some((e) => e.id === b.from && !e.gone), order: b.order,
          });
        }
        if (now.length > NONE && !landed) quiet.push({ tick, before, after: [r.hp] });
        if (now.length > NONE) counted.push({ tick, sent, hitsBefore, hitsAfter: state.stats.hitsTaken });
        last = now.length > NONE ? { tick, whats } : null;
      },
    },
  };
  return w;
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed, behind the watch. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watch = watched();
  const run = bedRun(`the Iron Bulwark's block on ${ID}, he ${how}, seed ${seed}`, seed, make(), { start: START, capSteps: WATCH, modules: watch.modules });
  return { how, seed, watch, run, make };
}));
/** The first ride again on the plain modules, ridden once. */
let plain: BedRun | null = null;
function plainOf(): BedRun {
  const first = RIDES[NONE]!;
  plain ??= bedRun(`the same ride on the plain modules, he ${first.how}, seed ${first.seed}`, first.seed, first.make(), { start: START, capSteps: WATCH });
  return plain;
}
/**
 * The lead's figure: for each turned hit of a hazard of one hit, the steps to the first landed hit on the
 * same step or inside the span after it (of the same attack alone, where asked); those with none are left out.
 */
function within(watch: Watch, sameAttack: boolean): number[] {
  return watch.turned.filter((t) => t.what === 'once').flatMap((t) => {
    const after = watch.landed.filter((h) => h.tick >= t.tick && h.tick <= t.tick + SPAN && (!sameAttack || h.attack === t.attack));
    return after.length > NONE ? [Math.min(...after.map((h) => h.tick - t.tick))] : [];
  });
}
/**
 * The second ruling: the hits that landed after a turned one, later in its `takeHits` or on a step inside
 * `span` after it (the touches alone, where asked).
 */
function inside(watch: Watch, t: Turned, span: number, touches: boolean): Landed[] {
  return watch.landed.filter((h) => (!touches || h.contact) && ((h.tick === t.tick && h.order > t.order) || (h.tick > t.tick && h.tick < t.tick + span)));
}
/** What a turned hit says of the first hit that landed inside the span after it, or nothing. */
function insideSaid(watch: Watch, t: Turned, span: number, touches: boolean): string {
  const first = inside(watch, t, span, touches)[NONE];
  return first === undefined ? '' : `the step ${t.tick}: the block turned the ${t.attack} of the body ${t.from}, and ${first.tick - t.tick} steps on the ${first.attack} of the body ${first.from} landed; the span is ${span} steps`;
}
function least(steps: readonly number[]): string {
  return steps.length > NONE ? String(Math.min(...steps)) : 'none';
}
/** The first that is not empty, or nothing. */
function firstSaid(said: readonly string[]): string {
  return said.find((s) => s !== '') ?? '';
}

describe(`the Iron Bulwark's block on ${ID}: a shot of one hit that the block turns is spent, and a blocked hit starts the clocks of the hit it stopped`, () => {
  it('the roster of the first land names the body and the level it is first met on, and the weapons have the door that blocks', () => {
    expect(ROSTERED).toBeDefined();
    expect(LAND.levels.some((r) => r.level === FIRST_MET)).toBe(true);
    expect(typeof buildModules().weapons.block).toBe('function');
  });

  it('the rides are whole: each ran its steps, and together they met hits that the block turned, of a hazard of one hit among them', () => {
    for (const { how, seed, watch, run } of RIDES) {
      const count = (what: What): number => watch.turned.filter((t) => t.what === what).length;
      const attacks = [...new Set(watch.turned.filter((t) => t.what !== 'touch').map((t) => t.attack))].sort().join(', ');
      console.log(`  he ${how}, seed ${seed}: ${run.steps} steps; the block asked ${watch.asked} times, turned ${watch.turned.length}: ${count('once')} of a hazard of one hit, ${count('other')} of another hazard, ${count('touch')} of a touch; the attacks turned: ${attacks === '' ? 'none' : attacks}\n`
        + `    a hit landed on the very next step after a turned one: ${watch.next.once} after a hazard of one hit, ${watch.next.other} after another hazard, ${watch.next.touch} after a touch; steps with a turned hit and no landed one: ${watch.quiet.length}; turned hits with more than one hazard of the maker and attack: ${watch.turned.filter((t) => t.stood > ONCE).length}\n`
        + `    of the ${count('once')} turned hits of a hazard of one hit: ${within(watch, false).length} with a landed hit on the same step or in the ${SPAN} steps after it, ${within(watch, true).length} with one of the same attack there; the fewest steps to one: ${least(within(watch, false))}\n`
        + `    the second ruling: of the ${watch.turned.length} turned hits, ${watch.turned.filter((t) => inside(watch, t, SPAN, false).length > NONE).length} with a landed hit later on the step or inside the ${SPAN} steps of the safety; of the ${count('touch')} turned touches, ${watch.turned.filter((t) => t.what === 'touch' && inside(watch, t, INTERVAL, true).length > NONE).length} with a landed touch later on the step or inside the ${INTERVAL} steps of the touch's interval\n`
        + `    a minus zero in the state (the contract lets one stand: it is hashed as zero): ${run.minusZero ?? 'none'}`);
      expect(run.steps, `he ${how}, seed ${seed}`).toBe(WATCH);
      expect(run.capped, `he ${how}, seed ${seed}`).toBe(true);
    }
    const all = RIDES.flatMap((r) => r.watch.turned);
    expect(all.length).toBeGreaterThan(NONE);
    expect(all.filter((t) => t.what === 'once').length).toBeGreaterThan(NONE);
    expect(all.filter((t) => t.what === 'touch').length).toBeGreaterThan(NONE);
    expect(SPAN).toBeGreaterThan(ONCE);
    expect(INTERVAL).toBeGreaterThan(ONCE);
  });

  for (const { how, seed, watch, run } of RIDES) {
    describe(`beside a knight who ${how}, seed ${seed}`, () => {
      it('the ruling, "a shot of one hit that the block turns is spent as on a landed hit": for every such hit a hazard of one hit of that maker and that attack is spent when the step\'s takeHits ends', () => {
        const ones = watch.turned.filter((t) => t.what === 'once');
        expect(firstSaid(ones.map((t) => (t.spent > NONE ? '' : `the step ${t.tick}: the block turned the ${t.attack} of the body ${t.from}, and of its ${t.stood} hazards of one hit none is spent`)))).toBe('');
      });

      it('"no health": over a takeHits in which the block turned a hit and no hit landed, his health stands', () => {
        expect(firstSaid(watch.quiet.map((q) => (q.before.every((n, i) => n === q.after[i]) ? '' : `the step ${q.tick}: his health ${q.before.join(', ')} became ${q.after.join(', ')}`)))).toBe('');
      });

      it('the second ruling, "It starts safety_after_hit_s ... exactly as the hit it stopped would have": after a hit the block turned, no hit lands later in that takeHits or on a step inside the safety', () => {
        expect(firstSaid(watch.turned.map((t) => insideSaid(watch, t, SPAN, false)))).toBe('');
      });

      it('the second ruling, "and contact_damage_interval_s": after a touch the block turned, no body\'s touch lands later in that takeHits or on a step inside the touch\'s interval', () => {
        expect(firstSaid(watch.turned.filter((t) => t.what === 'touch').map((t) => insideSaid(watch, t, INTERVAL, true)))).toBe('');
      });

      it('"no count of a landed hit": over a takeHits in which the block turned a hit, the count of the hits he took moved by the hits sent as landed and by no more', () => {
        expect(firstSaid(watch.counted.map((c) => (c.hitsAfter - c.hitsBefore === c.sent ? '' : `the step ${c.tick}: ${c.hitsBefore} hits became ${c.hitsAfter}, and ${c.sent} were sent as landed`)))).toBe('');
      });

      it('a touch is not a shot: the body whose touch the block turned is not gone by it', () => {
        expect(firstSaid(watch.turned.filter((t) => t.what === 'touch').map((t) => (t.makerGone ? `the step ${t.tick}: the body ${t.from} is gone after its touch was turned` : '')))).toBe('');
      });

      it('the bed\'s guards find no fault', () => {
        expect(run.faults).toEqual([]);
        expect(run.faultCount).toBe(NONE);
      });
    });
  }

  it('the watch moved nothing: the first ride on the plain modules ends on the watched ride\'s state', () => {
    const first = RIDES[NONE]!;
    expect(plainOf().hash).toBe(first.run.hash);
    expect(plainOf().steps).toBe(first.run.steps);
  });
});
