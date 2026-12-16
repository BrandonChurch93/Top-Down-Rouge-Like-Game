// The Judicator of the Gate in a ride of Land 8: the marks of his Judgement Halberd-Cross and of the veteran's
// 45-degree Star-Turn stand while they are told and struck (game-plan/ENEMIES-elites.md l.521, the Cross's
// Strike: "0.18 s, stationary feet, all four 2.60 L by 0.65 L cardinal arms burst simultaneously for Heavy
// once"; l.525, its Changes: "Level 6 veteran trim adds 45-Degree Star-Turn ...: after S4, if rider stays
// inside 2.60 L and safe route holds, Judicator twists the buried halberd 45 degrees clockwise to project a
// fresh 0.95 s tell (4 Wind-up keys) on the four diagonal arms (NE/SE/SW/NW, 2.40 L by 0.60 L each, Hit once,
// 4 Strike keys) before his 0.85 s unguarded Recovery"; src/sim/contract/events.ts, attackBeat: "one beat of
// an attack, one event a hazard. ... `hazard` is the hazard's id, -1 on a beat that lays none").
//
// WHAT THE LAND'S RIDES FOUND (Dec 9, 2026, a whole ride of LA8.6 by the test rider, the riders' first seed):
// twice of twice the veteran's Cross was followed by a Star-Turn whose four tell beats named marks that stood
// on no step at all, and no strike beat of the Star-Turn was ever said. CURED by the elites builder
// (1fafb65b on agent/land-2; src/sim/enemies/elites/cards.ts: the Cross's four arms and the Star-Turn's four
// are two hits, each a group of its own), who drives the case on the elites' bed with the real rider
// (tests/sim/enemies/elites/judicator-star-after-hit.test.ts). The same ride showed the Cross's four strike
// beats naming marks that stood no more at the end of that step: no fault. The rider spends every live mark
// of a group on the tick its hit lands (the contract's H2, src/sim/contract/types.ts, of a hazard's `group`), so a
// Cross that landed leaves no mark at the step's end; the first test below reads the marks as H2 has them.
//
// A STRIKE ON THE STEP HE WITHDRAWS (row O3014, Dec 11, 2026). "The instant a boss or lord `boss_warning_s`
// 3.00 s warning begins ..., every living elite halts, cancels any in-progress attack tell, active ground
// hazard, rally link or pending summon, and withdraws" (game-plan/ENEMIES-elites.md l.19; the director takes
// him out on the warning's first tick and says `eliteWithdrawn`, src/sim/director/index.ts, withdrawElites).
// THE FIND (the capture's builder; READ in floor reader 5's 774230df, not ridden here): on the src of main
// caf5e0f3 with `field_zoom_start` of src/data/settings.json turned on disk to another row of its list, the
// sixth Cross of LA8.7, slot 3, seed 20261202 struck on the tick of the next fight's warning, he withdrew on
// it, and the first test of the Cross was red by its four marks, which stood no more. THE LUCK OF ONE RIDE:
// MEASURED Dec 11, 2026, 5:52 to 6:01 AM MT on the src of e91c329d with that value turned to each other row
// of its list in turn (three rides of this file): no Cross fell on such a step and every test passed.
// WHAT IS HELD NOW, by floor reader 5's reading and one clause more:
//   (a) in the rides as they fall, a strike beat said on the step its own body withdraws is not asked to
//       leave its mark standing; he withdraws once and the ride ends on that step (./hand.ts, rideElite:
//       "Over when the elite is gone, and when a fight's warning comes"), so a beat said withdrawn on any
//       other step is a fault, and in every ride some beat is asked for its mark;
//   (b) THE CASE IS DRIVEN, so that it leans on no luck of a disk (R60, below): each ride is ridden once more
//       with the next fight's warning brought by the test's hand onto the step of his first Cross's strike.
//       TURNED Dec 12, 2026, by the lead's ruling of row O3067 (his el61 of Dec 12, 2026, 2:23 PM MT, as the
//       elites' builder gave it to this file's owner: "on a tick where state.due.bossWarning is written the
//       hand ends its own marks at its own tick"; no hurt from an elite on the step of the withdrawal). There
//       NO strike beat of the Cross is said and no hit of it lands, he withdraws on that very step, and NO
//       mark its tell laid stands at the step's end: the withdrawal cancels the tell (l.19). Until that day
//       this clause held that the strike beats WERE said on that step, and neither asked for a hit there nor
//       forbade it (MEASURED Dec 11, 2026, 6:02 AM MT on e91c329d: in one of the ten driven rides, LA8.10,
//       slot 1, seed 20261203, a `riderHit` of the Cross was said on that step).
// NOT TURNED, named (floor reader 5): a tell beat of the Star-Turn said on such a step would be cancelled by
// the same line of the plan; no ride has shown one, so its test stands as it was.
//
// THE FORM (the lead's ruling R60 of Dec 9, 2026, 5:23 PM MT: "the test is written anew so that it drives its
// own case and leans on no one ride (a rider set to the case by the hand of a suite ...; both bed seeds)"):
// the veteran Judicator himself is ridden on the real loop, on every level of the land that brings him as a
// veteran and on both bed seeds, by the test's hand of ./hand.ts: the wave clock set one tick before the mark
// of his slot, the knight's health filled, and the rider who keeps by him (KeepByRider: the card's When, l.516,
// "Rider within 2.60 L"; its Changes, l.525, "if rider stays inside 2.60 L"). The knight is given no level, so
// that he does not fell the elite before its cards. Each ride ends when the elite is gone or the next fight's
// warning comes. What every ride is held to is said of each; that the Cross comes again and that a Star-Turn
// is told are asked of the greater part of the rides and of no one of them (said at the two tests, below).
//
// No number of the game is typed here: the levels are read from the data's `elite_veteran_from_level`, the
// slots from the director's own reading of the plan's table (eliteSlots).
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { levelId, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { LevelData, State } from '../../../src/sim/contract/index';
import { eliteSlots } from '../../../src/sim/director/plan-of-level';
import { BED_SEEDS, HAND_MS, KeepByRider, rideElite } from './hand';

vi.setConfig({ testTimeout: HAND_MS });

/** The land of this folder, by its code in the plan's tables. */
const LAND = 'LA8';
/** The elite, by the word of its data id. */
const JUDICATOR = 'judicator_of_the_gate';
/** The card (ENEMIES-elites.md l.516, the heading). */
const CROSS = 'Judgement Halberd-Cross';
/** The classes of the two parts of the card (l.521 "Heavy once"; l.525 "Hit once"). */
const CROSS_CLASS = 'Heavy';
const STAR_CLASS = 'Hit';

const { data } = makeFixture();
const mine: LevelData[] = levels
  .flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))))
  .filter((l) => l.landCode === LAND);
/** Every slot of a veteran Judicator in the land: its level and its place among the level's slots. */
const slots = mine
  .filter((l) => l.level >= data.number('elite_veteran_from_level'))
  .flatMap((l) => eliteSlots(data, l).map((s, slot) => ({ level: l.id, slot, body: s.body })).filter((s) => s.body.includes(JUDICATOR)));
/** Each of them on each seed of the bed. */
const cases = slots.flatMap((s) => BED_SEEDS.map((seed) => ({ level: s.level, slot: s.slot, seed })));
/** THE TEST'S HAND: the knight is given no level (a count of the test, no number of the game). */
const NO_LEVELS = 0;

/** A beat as it was said: its step, the body, the mark it named, whether that mark stood when the step began and at its end, whether a hit of the Cross landed on the step, whether its body withdrew on the step (`eliteWithdrawn`), and (of a tell) whether the card ran on to its recovery. */
interface Said { tick: number; id: number; hazard: number; before: boolean; stood: boolean; hit: boolean; withdrew: boolean; recovered: boolean }
/**
 * `last` is the last step of the ride the test saw; `marksBefore` and `marksAtEnd` are the marks that stood as
 * that step began and at its end; `withdrawnAt` is the step each body was said withdrawn on, by its id;
 * `crossHits` are the steps a hit of the Cross was said on.
 */
interface Ridden { began: number; veteran: boolean; last: number; crossStrikes: Said[]; starTells: Said[]; starStrikes: Said[]; marksBefore: Set<number>; marksAtEnd: Set<number>; withdrawnAt: Map<number, number>; crossHits: number[] }

type Case = (typeof cases)[number];
const keyOf = (c: Case): string => `${c.level} ${c.slot} ${c.seed}`;

/** One ride of a case by the hand, read step by step. `touch` is the test's own hand on the state at a step's end (the driven case alone). */
function read(c: Case, touch?: (state: State) => void): Ridden {
  const out: Ridden = { began: -1, veteran: false, last: -1, crossStrikes: [], starTells: [], starStrikes: [], marksBefore: new Set(), marksAtEnd: new Set(), withdrawnAt: new Map(), crossHits: [] };
  let before = new Set<number>();
  const ride = rideElite(c.level, c.slot, c.seed, (events, state) => {
    const now = new Set(state.hazards.map((h) => h.id));
    const withdrew = new Set(events.flatMap((e) => (e.type === 'eliteWithdrawn' ? [e.id] : [])));
    out.last = state.clock.tick;
    const hit = events.some((e) => e.type === 'riderHit' && e.attack === CROSS);
    out.marksBefore = before;
    out.marksAtEnd = now;
    for (const id of withdrew) out.withdrawnAt.set(id, state.clock.tick);
    if (hit) out.crossHits.push(state.clock.tick);
    for (const e of events) {
      if (e.type === 'eliteArrived' && e.slot === c.slot && e.veteran === true) out.veteran = true;
      if (e.type !== 'attackBeat' || !e.body.includes(JUDICATOR) || e.attack !== CROSS) continue;
      // The card ran to its recovery: every Star-Turn this body told before it was neither killed nor withdrawn in its tell.
      if (e.beat === 'recovery') for (const t of out.starTells) if (t.id === e.id) t.recovered = true;
      if (e.hazard < 0) continue;
      const said: Said = { tick: state.clock.tick, id: e.id, hazard: e.hazard, before: before.has(e.hazard), stood: now.has(e.hazard), hit, withdrew: withdrew.has(e.id), recovered: false };
      if (e.class === CROSS_CLASS && e.beat === 'strike') out.crossStrikes.push(said);
      if (e.class === STAR_CLASS && e.beat === 'tell') out.starTells.push(said);
      if (e.class === STAR_CLASS && e.beat === 'strike') out.starStrikes.push(said);
    }
    before = now;
    touch?.(state);
  }, { levels: NO_LEVELS, rider: (elite) => new KeepByRider(c.seed, elite, data.number('rider_body_radius_L')) });
  out.began = ride.began;
  return out;
}

const kept = new Map<string, Ridden>();
/** One case ridden as it falls, once: whichever test asks first rides it. */
function ridden(c: Case): Ridden {
  const was = kept.get(keyOf(c));
  if (was) return was;
  const out = read(c);
  kept.set(keyOf(c), out);
  return out;
}

const driven = new Map<string, Ridden>();
/**
 * THE DRIVEN CASE (row O3014): the same ride once more, the same to the step before his first Cross's strike
 * (the same seed, the same rider, the same hand); there THE TEST'S HAND sets the wave clock one tick before
 * the mark of the level's next fight, as ./hand.ts sets it before a slot's mark, so that the fight's warning
 * begins on the very step the strike fell on in the ride as it falls. Nothing else is set: no body is placed,
 * no rule is changed.
 */
function struckAtWarning(c: Case): Ridden {
  const was = driven.get(keyOf(c));
  if (was) return was;
  const first = ridden(c).crossStrikes[0];
  if (!first) throw new Error(`${keyOf(c)}: no Cross was struck in the ride as it falls, so none can be brought onto a warning`);
  const fights = data.level(c.level).fights;
  const out = read(c, (state) => {
    if (state.clock.tick !== first.tick - 1) return;
    const next = fights.findIndex((_, i) => !state.fightsDone.includes(i));
    if (next < 0) throw new Error(`${keyOf(c)}: the level holds no fight after the slot`);
    state.clock.wave = ticksOf(fights[next]!.atS) - 1;
  });
  driven.set(keyOf(c), out);
  return out;
}

const where = (s: Said): string => `tick ${s.tick}: hazard ${s.hazard}`;

describe('Land 8: the veteran Judicator\'s Cross and Star-Turn, ridden by the test\'s hand on every level that brings him a veteran and on both bed seeds', () => {
  it('the land brings the Judicator as a veteran', () => {
    expect(slots.length).toBeGreaterThan(0);
  });

  it.each(cases)('$level, slot $slot, seed $seed: he arrives a veteran and strikes a Cross at the knight who keeps by him (l.516, "Rider within 2.60 L")', (c) => {
    const ride = ridden(c);
    expect(ride.began).toBeGreaterThanOrEqual(0);
    expect(ride.veteran).toBe(true);
    expect(ride.crossStrikes.length).toBeGreaterThan(0);
  });

  it.each(cases)('$level, slot $slot, seed $seed: every strike beat of the Cross names a mark its tell laid, which stands at the step\'s end unless a hit of the Cross landed on that step (l.521, "Heavy once"; the contract\'s H2) or he withdrew on it (l.19)', (c) => {
    const { crossStrikes, last } = ridden(c);
    expect(crossStrikes.length).toBeGreaterThan(0);
    expect(crossStrikes.filter((s) => !s.before).map(where)).toEqual([]);
    // Row O3014 (a): the marks of a Cross struck on the step he withdraws are cancelled with him.
    expect(crossStrikes.filter((s) => !s.stood && !s.hit && !s.withdrew).map(where)).toEqual([]);
    expect(crossStrikes.filter((s) => s.stood && s.withdrew).map(where)).toEqual([]);
    // The floor of that leave: some strike beat is asked, and none is said withdrawn but on the ride's last step.
    expect(crossStrikes.filter((s) => !s.withdrew).length).toBeGreaterThan(0);
    expect(crossStrikes.filter((s) => s.withdrew && s.tick !== last).map(where)).toEqual([]);
  });

  // Row O3014 (b), the driven case, turned by the ruling of row O3067: said at the head of this file.
  it.each(cases)('$level, slot $slot, seed $seed: with the next fight\'s warning brought by the test\'s hand onto the step of his first Cross\'s strike, no strike beat of the Cross is said and no hit of it lands on that step, and he withdraws on it (row O3067)', (c) => {
    const first = ridden(c).crossStrikes[0]!;
    const { crossStrikes, crossHits, withdrawnAt, last } = struckAtWarning(c);
    // The same ride to the step before: the ride's last step is the step the strike fell on as it falls.
    expect(last).toBe(first.tick);
    expect(crossStrikes.map(where)).toEqual([]);
    expect(crossHits.filter((tick) => tick === last)).toEqual([]);
    expect(withdrawnAt.get(first.id)).toBe(last);
  });

  it.each(cases)('$level, slot $slot, seed $seed: the marks the tell of that Cross laid stand as the step he withdraws on begins, and none of them stands at its end (l.19, "cancels any in-progress attack tell, active ground hazard")', (c) => {
    const first = ridden(c).crossStrikes[0]!;
    // The marks of the first Cross, by the strike beats of the ride as it falls: the driven ride is the same ride to the step before.
    const marks = ridden(c).crossStrikes.filter((s) => s.tick === first.tick && s.id === first.id).map((s) => s.hazard);
    const { marksBefore, marksAtEnd } = struckAtWarning(c);
    expect(marks.length).toBeGreaterThan(0);
    expect(marks.filter((m) => !marksBefore.has(m))).toEqual([]);
    expect(marks.filter((m) => marksAtEnd.has(m))).toEqual([]);
  });

  it.each(cases)('$level, slot $slot, seed $seed: every tell beat of the Star-Turn names a mark that stands on the step it is said (l.525, "a fresh ... tell")', (c) => {
    const { starTells } = ridden(c);
    expect(starTells.filter((s) => !s.stood).map(where)).toEqual([]);
  });

  it.each(cases)('$level, slot $slot, seed $seed: every arm of a Star-Turn that ran to its recovery was struck: a strike beat for each tell beat, by the same mark (l.525, "Hit once, 4 Strike keys")', (c) => {
    const { starTells, starStrikes } = ridden(c);
    const struck = new Set(starStrikes.map((s) => s.hazard));
    expect(starTells.filter((s) => s.recovered && !struck.has(s.hazard)).map(where)).toEqual([]);
  });

  // THE CROSS COMES AGAIN (the lead's ruling ld8g of Dec 9, 2026, 7:35 PM MT, on game-plan/ENEMIES-elites.md
  // l.518, "Rider within 2.60 L after Cardinal Bastion March or while March is on cooldown": "after the first
  // card means once that card has been made in this fight; from then the Cross comes whenever its own When
  // holds and its own Cooldown ... is over, so a knight who keeps at the Judicator's feet meets the Cross and
  // its Star-Turn again and again"; cured by the elites builder's 5aeb729c on agent/land-2, who drives the
  // case on the elites' bed, tests/sim/enemies/elites/second-card-after-first.test.ts). Before that cure every
  // ride of this file held ONE Cross and 3 of the 10 a Star-Turn (MEASURED Dec 9, 2026, 6:34 to 6:49 PM MT).
  // IT IS ASKED OF THE GREATER PART OF THE RIDES AND OF NO ONE OF THEM: a start of his is refused where the
  // knight has no way out (ENEMIES-behaviours.md l.39, "Keep a way out"; l.525, "if ... safe route holds"),
  // and the hand's knight, who is given no level and cannot fall, stands in a crowd that only grows.
  // MEASURED on the join over 5aeb729c (Dec 9, 2026, between 9:03 and 9:11 PM MT, both read from the clock): 9 of the 10 rides told the Cross again (6
  // Crosses in each of 8) and 9 told a Star-Turn; on LA8.10, seed 20261202, the Cross's When held to the end and
  // the way out did not (read by a line of print, taken out again). "The greater part" is a count of the test's
  // rides and no number of the game. Without a Star-Turn the two tests of it above would say nothing.
  const tellsOf = (said: Said[]): number => new Set(said.map((s) => s.tick)).size;
  const most = (held: boolean[]): boolean => held.filter((h) => h).length > held.length - held.filter((h) => h).length;

  it('in the greater part of the rides the Cross is struck again after its first (l.518, as ruled)', () => {
    const again = cases.map((c) => tellsOf(ridden(c).crossStrikes) > tellsOf(ridden(c).crossStrikes.slice(0, 1)));
    expect(most(again), `the Cross came again in ${again.filter((h) => h).length} of ${again.length} rides`).toBe(true);
  }, cases.length * HAND_MS);

  it('in the greater part of the rides a Star-Turn is told (l.525)', () => {
    const told = cases.map((c) => ridden(c).starTells.length > 0);
    expect(most(told), `a Star-Turn was told in ${told.filter((h) => h).length} of ${told.length} rides`).toBe(true);
  }, cases.length * HAND_MS);
});
