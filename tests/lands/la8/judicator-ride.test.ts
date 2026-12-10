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
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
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

/** A beat as it was said: its step, the body, the mark it named, whether that mark stood when the step began and at its end, whether a hit of the Cross landed on the step, and (of a tell) whether the card ran on to its recovery. */
interface Said { tick: number; id: number; hazard: number; before: boolean; stood: boolean; hit: boolean; recovered: boolean }
interface Ridden { began: number; veteran: boolean; crossStrikes: Said[]; starTells: Said[]; starStrikes: Said[] }

const kept = new Map<string, Ridden>();
/** One case ridden, once: whichever test asks first rides it. */
function ridden(c: (typeof cases)[number]): Ridden {
  const key = `${c.level} ${c.slot} ${c.seed}`;
  const was = kept.get(key);
  if (was) return was;
  const out: Ridden = { began: -1, veteran: false, crossStrikes: [], starTells: [], starStrikes: [] };
  let before = new Set<number>();
  const ride = rideElite(c.level, c.slot, c.seed, (events, state) => {
    const now = new Set(state.hazards.map((h) => h.id));
    const hit = events.some((e) => e.type === 'riderHit' && e.attack === CROSS);
    for (const e of events) {
      if (e.type === 'eliteArrived' && e.slot === c.slot && e.veteran === true) out.veteran = true;
      if (e.type !== 'attackBeat' || !e.body.includes(JUDICATOR) || e.attack !== CROSS) continue;
      // The card ran to its recovery: every Star-Turn this body told before it was neither killed nor withdrawn in its tell.
      if (e.beat === 'recovery') for (const t of out.starTells) if (t.id === e.id) t.recovered = true;
      if (e.hazard < 0) continue;
      const said: Said = { tick: state.clock.tick, id: e.id, hazard: e.hazard, before: before.has(e.hazard), stood: now.has(e.hazard), hit, recovered: false };
      if (e.class === CROSS_CLASS && e.beat === 'strike') out.crossStrikes.push(said);
      if (e.class === STAR_CLASS && e.beat === 'tell') out.starTells.push(said);
      if (e.class === STAR_CLASS && e.beat === 'strike') out.starStrikes.push(said);
    }
    before = now;
  }, { levels: NO_LEVELS, rider: (elite) => new KeepByRider(c.seed, elite, data.number('rider_body_radius_L')) });
  out.began = ride.began;
  kept.set(key, out);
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

  it.each(cases)('$level, slot $slot, seed $seed: every strike beat of the Cross names a mark its tell laid, which stands at the step\'s end unless a hit of the Cross landed on that step (l.521, "Heavy once"; the contract\'s H2)', (c) => {
    const { crossStrikes } = ridden(c);
    expect(crossStrikes.length).toBeGreaterThan(0);
    expect(crossStrikes.filter((s) => !s.before).map(where)).toEqual([]);
    expect(crossStrikes.filter((s) => !s.stood && !s.hit).map(where)).toEqual([]);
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
