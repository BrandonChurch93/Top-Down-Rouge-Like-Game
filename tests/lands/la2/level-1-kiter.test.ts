// The kiter's ride of the first level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
//
// WHY A SECOND RIDER (the land team's table of rides, work/reports/land-2.md; the lead's yes ld2a of 3:23 PM
// MT, Dec 9, 2026: "the distance riders tests for the unridden signatures next"): the fighter stands on a
// body, so a body's attack for a rider at a distance is never drawn on his rides. On this level those are
// the Giant Dire Wolf's Pounce Chain ("When: the rider is 2 to 6 L away") and the Briar Huntmistress's Fan
// Volley with her signature, Thorn Stakes. The kiter is the bed's own (tests/sim/integration/bed.ts,
// EveryTickRider); nothing of him is tuned here.
//
// THE RIDER OF THIS FILE IS THE BED'S GATHERER (ride.ts, LandRider), turned Dec 10, 2026 (floor reader 5, on
// the lead's fr5v; the enemies builder's row en42, his a564a8e885a9ab97782c23e16cfba063bd9c235c, "the hold of
// a ring's open lane carries no body farther in a step than the separation's cap"). THE CAUSE, MEASURED on
// that commit and the one before it, this file alone: the kiter's two rides are one until the level's first
// Ring; with the lane held whole he leaves that Ring having killed almost nothing (he turns from every body
// and seeks no gem), comes to the giant with no hand taken, and rides to the cap without ending the first
// fight, so the Huntmistress never comes and her Fan Volley and her stakes are not drawn. Before that commit
// the same kiter ended the level on every head measured, main's among them. No rule is broken by it: the
// clauses of this file stood on a kiter who levels only by what catches him. The gatherer is that kiter
// while a body stands within his look, so what a body keeps for a rider at a distance is drawn on his ride
// as before (MEASURED: every clause of this file holds on it, the Pounce Chain's among them); between the
// packs he rides to the gems, as a player does. No clause is taken away and none is loosened.
// To undo: the one word of RIDER below.
//
// THE PLAN AGAINST THIS RIDE:
// - THE POUNCE CHAIN (game-plan/ENEMIES-bosses.md, card G2, l.635 to l.644). Tell (l.638): "three Charge
//   lanes (FX6-2, way A), each 1.3 L wide and 2.25 L long, shown one after another 0.45 s apart; the first
//   aims at the rider, each next one from the end of the last ... Each runs its chevrons for 0.9 s". Strike
//   (l.640): "three lunges along the lanes, each 2.25 L in 0.30 s". Timeline (l.641): "lane 2 shows at 0.45 s
//   ... Between lunges it lands and crouches for 0.15 s ... If a later lane fails the way-out check when it
//   would show, that lane and the ones after it are cancelled". The first loop (l.146): "plays every tell
//   0.2 s longer (`boss_first_loop_extra_tell_s`) ... Later loops get no extra time".
//   Held on the marks the watcher saw, each number read from the boss's kit by its name: a chain is of no
//   more lanes than the card's, one at least is whole; a lane is laid a lunge and a crouch after the one
//   before it; no lane is longer or wider than the card's and a whole one is both; a whole lane's lunge
//   takes the card's time and a cut one's no longer; every lane is told the card's time, or that and the
//   first loop's extra, the same through a chain, and none with the extra after one without; a whole lane
//   that follows a whole lane starts at that lane's end.
//   A LANE THE RING WALL CUTS is shorter, and one cut under its width is told by a round across it (the boss
//   builder's stand-in, src/sim/boss/index.ts lungeTold, the manager's BUILD-36): such a lane is held by
//   "no longer, no wider" alone. WHOLE: as long as the card's lane, to EPS.
// - THE FAN VOLLEY (ENEMIES-bosses.md, card M1, l.312 to l.321; the Huntmistress's card,
//   game-plan/boss-cards/LA2-blackwood-weald.md l.49: "Five Bolt lines FX6-1"). Held: every volley is the
//   card's count of lines, laid on one tick, each as wide as the card's line, the first and the last the
//   card's fan apart, told the card's time or that and the first loop's extra as above.
// - THORN STAKES (boss-cards/LA2-blackwood-weald.md l.58 to l.62). Sees (l.59): "Two marked M1 end points
//   can grow hooked stakes if both darts miss". Happens (l.60): "`huntmistress.stake_count` = 2 max,
//   `huntmistress.stake_diameter_L` = 0.35 L, `huntmistress.stake_life_s` = 4.0 s. Stakes are solid ...
//   Only one tether can exist". Held on the solids the watcher saw in her fight: they rise in sets of the
//   count, each a round of the diameter, each to stand the life from its raise and none seen past it; no
//   set rises while another stands; each stake of a set stands on a line of its own of the last volley
//   that flew before the raise.
//   NOT HELD HERE: "if both darts miss" and the tether's cut (the watcher does not see a dart's hit or the
//   vine; tests/sim/boss/marksman-la2.test.ts is the boss builder's test of both).
// - D5, THE STAKE SAYS WHAT IT IS (the contract's T49, src/sim/contract/types.ts l.1848 to l.1859: "what a
//   raised solid is, for the scene ... and the painters ... 'stake', 'mirror', the Marksman's lands'
//   (marksman-la2, marksman-la4)"; the card's l.59 "hooked stakes"). This was the difference D5 (the ride's
//   stakes said no word, so the scene drew them "as before the word"); cured by the land's team in
//   src/sim/boss/marksman-la2.ts, the mark and its row taken out in the sha of the cure (the rule R47).
// No number of the game is typed: every length and time is read from the boss's kits and the data by name.
import { describe, expect, it } from 'vitest';
import { NO_TICK, ticksOf } from '../../../src/sim/index';
import type { BarrierWhat } from '../../../src/sim/contract/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { data } from '../../sim/integration/bed';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel, rideOf } from './level';
import { bodyOfFight, land } from './ride';
import type { SeenBarrier, SeenHazard } from './ride';

rideLimit();

/** The level's place in the second land's list, counted from nought: the first. No number of the game. */
const FIRST = 0;
const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** The room of a sum of lengths in the machine's numbers: no length of the game. */
const EPS = 1e-6;
const RIDER = 'gatherer';
/** The contract's word for a stake (types.ts, BARRIER_WHATS). */
const STAKE: BarrierWhat = 'stake';
const BOSS = 'boss';

type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
type Lane = SeenHazard & { shape: Capsule };
type Round = { kind: 'circle'; x: number; y: number; r: number };
type Stake = SeenBarrier & { shape: Round };

const isLane = (h: SeenHazard): h is Lane => (h.shape as { kind?: string }).kind === 'capsule';
const isStake = (b: SeenBarrier): b is Stake => (b.shape as { kind?: string }).kind === 'circle';
/** A capsule's spine, and its whole length from end to end. */
const spine = (c: Capsule): number => Math.hypot(c.x1 - c.x0, c.y1 - c.y0);
const whole = (c: Capsule): number => spine(c) + TWICE * c.r;
/** The contract's box (types.ts, BoxShape): its middle, its half length as a vector along its way, its half width. */
type Box = { kind: 'box'; x: number; y: number; hx: number; hy: number; w: number };
type Told = SeenHazard & { shape: Capsule | Box };
/** A lunge's lane is told by a capsule or by the contract's box, its card's rectangle: by no other shape. */
const isTold = (h: SeenHazard): h is Told => isLane(h) || (h.shape as { kind?: string }).kind === 'box';
/**
 * A told lane by its own length and width, and its two ends on its middle line: a capsule's lie a radius
 * beyond its spine, a box's are the middles of its two short sides.
 */
interface Run { long: number; wide: number; from: { x: number; y: number }; end: { x: number; y: number } }
function runOf(s: Capsule | Box): Run {
  if (s.kind === 'box') {
    return { long: TWICE * Math.hypot(s.hx, s.hy), wide: TWICE * s.w, from: { x: s.x - s.hx, y: s.y - s.hy }, end: { x: s.x + s.hx, y: s.y + s.hy } };
  }
  const long = spine(s);
  const ux = long > NONE ? (s.x1 - s.x0) / long : NONE;
  const uy = long > NONE ? (s.y1 - s.y0) / long : NONE;
  return { long: whole(s), wide: TWICE * s.r, from: { x: s.x0 - ux * s.r, y: s.y0 - uy * s.r }, end: { x: s.x1 + ux * s.r, y: s.y1 + uy * s.r } };
}
/** The marks in the order they were laid, in sets: a mark opens a new set when it is laid more than `apart` ticks after the one before it. */
function sets<T extends { tick: number }>(marks: readonly T[], apart: number): T[][] {
  const out: T[][] = [];
  let last = NO_TICK;
  for (const m of [...marks].sort((a, b) => a.tick - b.tick)) {
    if (out.length === NONE || m.tick - last > apart) out.push([]);
    out[out.length - ONE]!.push(m);
    last = m.tick;
  }
  return out;
}
/** How far a point lies from a capsule's spine. */
function off(c: Capsule, x: number, y: number): number {
  const long = spine(c);
  const t = long > NONE ? Math.min(ONE, Math.max(NONE, ((x - c.x0) * (c.x1 - c.x0) + (y - c.y0) * (c.y1 - c.y0)) / (long * long))) : NONE;
  return Math.hypot(x - (c.x0 + t * (c.x1 - c.x0)), y - (c.y0 + t * (c.y1 - c.y0)));
}
/** The tells of sets of marks: each the plain time or the plain time with the first loop's extra, one through a set, none with the extra after one without. */
function tellsHeld(what: string, chains: readonly SeenHazard[][], plain: number, long: number): number {
  let extra = NONE;
  let plainSeen = false;
  for (const chain of chains) {
    const told = chain[NONE]!.liveAt - chain[NONE]!.tick;
    expect([plain, long], `${what} laid on tick ${chain[NONE]!.tick}: told ${told} ticks`).toContain(told);
    for (const m of chain) expect(m.liveAt - m.tick, `${what} laid on tick ${m.tick}: told as the first of its set`).toBe(told);
    if (told === long && long !== plain) {
      expect(plainSeen, `${what} laid on tick ${chain[NONE]!.tick}: told with the first loop's extra after one told without`).toBe(false);
      extra += ONE;
    } else plainSeen = true;
  }
  return extra;
}

landLevel(FIRST, {}, RIDER);

describe('the plan against the kiter\'s ride of the first level: the Giant Pack Flanker\'s Pounce Chain (card G2)', () => {
  it('chains of no more lanes than the card\'s, each lane a lunge and a crouch after the last, no longer or wider than the card\'s, told and struck by the card\'s times, a whole lane from the end of the whole lane before it', () => {
    const { level, seen } = rideOf(FIRST, RIDER);
    const kit = kitOf(data, land.number);
    const p = kit.giant.pounce;
    const fight = level.fights.find((f) => f.row.giantOf !== undefined);
    expect(fight, 'the level\'s row names a giant').toBeDefined();
    const giant = bodyOfFight(fight!);
    const marks = seen.hazards.filter((h) => h.makerBody === giant && h.attack === p.name);
    expect(marks.length, `the giant drew its ${p.name} on this ride`).toBeGreaterThan(NONE);
    expect(marks.every(isTold), 'every lane is told by a lane\'s shape, a capsule or the card\'s box').toBe(true);
    const lanes = marks.filter(isTold);
    const strike = Math.max(ONE, ticksOf(p.strikeS ?? NONE));
    const apart = strike + ticksOf(p.crouchS);
    const chains = sets(lanes, apart);
    let wholeLanes = NONE;
    let wholeChains = NONE;
    let joined = NONE;
    for (const chain of chains) {
      expect(chain.length, `the chain begun on tick ${chain[NONE]!.tick}: its lanes`).toBeLessThanOrEqual(p.lanes);
      if (chain.length === p.lanes) wholeChains += ONE;
      chain.forEach((lane, k) => {
        const c = runOf(lane.shape);
        const full = Math.abs(c.long - p.longL) <= EPS;
        expect(c.long, `the lane laid on tick ${lane.tick}: its length`).toBeLessThanOrEqual(p.longL + EPS);
        expect(c.wide, `the lane laid on tick ${lane.tick}: its width`).toBeLessThanOrEqual(p.wideL + EPS);
        expect(lane.endAt - lane.liveAt, `the lane laid on tick ${lane.tick}: the ticks of its lunge`).toBeLessThanOrEqual(strike);
        if (full) {
          wholeLanes += ONE;
          expect(Math.abs(c.wide - p.wideL), `the whole lane laid on tick ${lane.tick}: its width against the card's`).toBeLessThanOrEqual(EPS);
          expect(lane.endAt - lane.liveAt, `the whole lane laid on tick ${lane.tick}: the ticks of its lunge`).toBe(strike);
        }
        const before = chain[k - ONE];
        if (before === undefined) return;
        expect(lane.tick - before.tick, `the lane laid on tick ${lane.tick}: ticks after the lane before it`).toBe(apart);
        const b = runOf(before.shape);
        if (!full || Math.abs(b.long - p.longL) > EPS) return;
        // The end of the whole lane before it, and the start of this one (runOf: a capsule's a radius beyond
        // its spine, a box's the middle of its short side).
        const end = b.end;
        const from = c.from;
        expect(Math.hypot(from.x - end.x, from.y - end.y), `the whole lane laid on tick ${lane.tick}: its start from the end of the lane before it`).toBeLessThanOrEqual(EPS);
        joined += ONE;
      });
    }
    const extra = tellsHeld('the chain', chains, ticksOf(p.tellS), ticksOf(p.tellS + kit.firstLoopExtraTellS));
    console.log(`  ${level.id}, ${fight!.card} (${String(giant)}), ${p.name}: ${lanes.length} lanes in ${chains.length} chains, ${wholeChains} of the card's ${p.lanes} lanes; ${wholeLanes} lanes whole, ${lanes.length - wholeLanes} cut; ${joined} whole lanes from the end of a whole lane; ${extra} chains told with the first loop's extra; a lane every ${apart} ticks, told ${ticksOf(p.tellS)} ticks, a whole lunge ${strike} ticks`);
    expect(wholeChains, 'a chain of the card\'s count of lanes').toBeGreaterThan(NONE);
    expect(wholeLanes, 'a lane as long as the card\'s').toBeGreaterThan(NONE);
    expect(joined, 'a whole lane laid from the end of a whole lane').toBeGreaterThan(NONE);
  }, BED_MS);
});

describe('the plan against the kiter\'s ride of the first level: the Briar Huntmistress\'s Fan Volley (card M1) and Thorn Stakes', () => {
  /** Her fight, her lines of the Fan Volley in volleys, and the solids of the boss seen while her fight stood. */
  function hers(): { card: string; body: string; volleys: Lane[][]; stakes: Stake[][]; solids: SeenBarrier[] } {
    const { level, seen, run } = rideOf(FIRST, RIDER);
    const kit = marksmanKit(data, land.number);
    const at = level.fights.findIndex((f) => f.row.giantOf === undefined);
    expect(at, 'the level\'s row names a boss that is no giant').toBeGreaterThanOrEqual(NONE);
    const fight = level.fights[at]!;
    const body = bodyOfFight(fight);
    const lines = seen.hazards.filter((h) => h.makerBody === body && h.attack === kit.fan.name);
    expect(lines.every(isLane), 'every line of the fan is told by a capsule').toBe(true);
    const begun = run.facts.boss.startTicks[at] ?? NO_TICK;
    const solids = seen.barriers.filter((b) => b.owner === BOSS && begun !== NO_TICK && b.tick >= begun);
    expect(solids.every(isStake), 'every solid of the boss in her fight is a round').toBe(true);
    return { card: fight.card, body: String(body), volleys: sets(lines.filter(isLane), NONE), stakes: sets(solids.filter(isStake), NONE), solids };
  }

  it('the Fan Volley: every volley is the card\'s count of lines laid on one tick, each as wide as the card\'s, the first and the last the card\'s fan apart, told the card\'s time', () => {
    const { level } = rideOf(FIRST, RIDER);
    const kit = marksmanKit(data, land.number);
    const { card, body, volleys } = hers();
    expect(volleys.length, `she drew her ${kit.fan.name} on this ride`).toBeGreaterThan(NONE);
    for (const volley of volleys) {
      expect(volley.length, `the volley laid on tick ${volley[NONE]!.tick}: its lines`).toBe(kit.fan.count);
      for (const line of volley) expect(Math.abs(TWICE * line.shape.r - kit.fan.wideL), `a line of the volley laid on tick ${line.tick}: its width against the card's`).toBeLessThanOrEqual(EPS);
      const byId = [...volley].sort((a, b) => a.id - b.id);
      const first = byId[NONE]!.shape;
      const last = byId[byId.length - ONE]!.shape;
      const turn = Math.acos(Math.min(ONE, ((first.x1 - first.x0) * (last.x1 - last.x0) + (first.y1 - first.y0) * (last.y1 - last.y0)) / (spine(first) * spine(last))));
      expect(Math.abs(turn - kit.fan.fan), `the volley laid on tick ${volley[NONE]!.tick}: the angle from its first line to its last against the card's fan`).toBeLessThanOrEqual(EPS);
    }
    const plain = ticksOf(kit.fan.tellS);
    const extra = tellsHeld('the volley', volleys, plain, ticksOf(kit.fan.tellS + data.number('boss_first_loop_extra_tell_s')));
    console.log(`  ${level.id}, ${card} (${body}), ${kit.fan.name}: ${volleys.length} volleys of ${kit.fan.count} lines, each ${kit.fan.wideL} L wide in a fan of ${kit.fan.fan} rad; told ${plain} ticks, ${extra} volleys with the first loop's extra`);
  }, BED_MS);

  it('Thorn Stakes: the stakes rise in sets of the card\'s count, each a round of the card\'s diameter that stands the card\'s life and no longer, no set while another stands, each stake on a line of its own of the last volley flown', () => {
    const { level } = rideOf(FIRST, RIDER);
    const { card, body, volleys, stakes } = hers();
    const count = data.number('huntmistress.stake_count');
    const across = data.number('huntmistress.stake_diameter_L');
    const life = ticksOf(data.number('huntmistress.stake_life_s'));
    expect(stakes.length, 'her stakes rose on this ride').toBeGreaterThan(NONE);
    let until = NO_TICK;
    for (const set of stakes) {
      const tick = set[NONE]!.tick;
      expect(set.length, `the stakes raised on tick ${tick}: their count`).toBe(count);
      if (until !== NO_TICK) expect(tick, `the stakes raised on tick ${tick}: no sooner than the end of the set before them`).toBeGreaterThanOrEqual(until);
      const flown = volleys.filter((v) => v[NONE]!.endAt <= tick).pop();
      expect(flown, `the stakes raised on tick ${tick}: a volley flew before them`).toBeDefined();
      const taken = new Set<number>();
      for (const stake of set) {
        expect(Math.abs(TWICE * stake.shape.r - across), `a stake raised on tick ${tick}: its width against the card's`).toBeLessThanOrEqual(EPS);
        expect(stake.until - stake.tick, `a stake raised on tick ${tick}: the ticks it is to stand`).toBe(life);
        expect(stake.lastTick, `a stake raised on tick ${tick}: last seen before its end`).toBeLessThan(stake.until);
        const line = flown!.find((l) => !taken.has(l.id) && off(l.shape, stake.shape.x, stake.shape.y) <= EPS);
        expect(line, `a stake raised on tick ${tick}: on a line of its own of the volley laid on tick ${flown![NONE]!.tick}`).toBeDefined();
        taken.add(line!.id);
        until = stake.until;
      }
    }
    console.log(`  ${level.id}, ${card} (${body}), Thorn Stakes: ${stakes.length} sets of ${count} stakes, each ${across} L across, to stand ${life} ticks; raised on ticks ${stakes.map((s) => s[NONE]!.tick).join(', ')}`);
  }, BED_MS);

  it('Thorn Stakes: every stake says what it is, the contract\'s word for it (game-plan/boss-cards/LA2-blackwood-weald.md l.59, l.60, and the contract\'s T49, src/sim/contract/types.ts, BARRIER_WHATS)', () => {
    const { solids } = hers();
    expect(solids.length, 'her stakes rose on this ride').toBeGreaterThan(NONE);
    const unsaid = solids.filter((b) => b.what !== STAKE);
    expect(unsaid.length, `of ${solids.length} stakes, those that do not say '${STAKE}' (the first says ${String(unsaid[NONE]?.what)})`).toBe(NONE);
  }, BED_MS);
});
