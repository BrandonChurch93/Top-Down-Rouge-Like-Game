// The Judicator of the Gate in a ride of Land 8: the marks of his Judgement Halberd-Cross and of the veteran's
// 45-degree Star-Turn stand while they are told and struck (game-plan/ENEMIES-elites.md l.521, the Cross's
// Strike: "0.18 s, stationary feet, all four 2.60 L by 0.65 L cardinal arms burst simultaneously for Heavy
// once"; l.525, its Changes: "Level 6 veteran trim adds 45-Degree Star-Turn ...: after S4, if rider stays
// inside 2.60 L and safe route holds, Judicator twists the buried halberd 45 degrees clockwise to project a
// fresh 0.95 s tell (4 Wind-up keys) on the four diagonal arms (NE/SE/SW/NW, 2.40 L by 0.60 L each, Hit once,
// 4 Strike keys) before his 0.85 s unguarded Recovery"; src/sim/contract/events.ts, attackBeat: "one beat of
// an attack, one event a hazard. ... `hazard` is the hazard's id, -1 on a beat that lays none").
//
// MEASURED Dec 9, 2026, in a ride of LA8.6 by the test rider (tests/lands/la8/ride.ts, the riders' first seed;
// the level is the land's first where the named elites are veterans): twice of twice the veteran's Cross was
// followed by a Star-Turn (ticks 34567 and 36147 of the world), and both times
//   - the four strike beats of the Cross (ticks 34556, 36136) named four hazards that stood no more at the end
//     of that very step, where on the levels before the veterans every strike beat of the Cross named a
//     hazard that stood (108 of 108 on LA8.1 to LA8.4);
//   - the four tell beats of the Star-Turn named four hazards that stood on no step at all;
//   - no strike beat of the Star-Turn was ever said: 68 ticks after its tell the recovery was said.
// In the same probe LA8.9's one Star-Turn stood and struck (4 tells, 4 strikes, all on the diagonals), so the
// cards can do it: what differs between the two rides is UNKNOWN here.
//
// The cure is the elites' (src/sim/enemies/elites/, its owner: the elites builder). No number of the game is
// typed here: the level is read from the data's `elite_veteran_from_level`.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { rideWatched } from './ride';

/**
 * The time limit of one test of this file, in the machine's milliseconds: a limit of the test's own and no
 * number of the game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the
 * real loop"). PICK (no line of the plan): twice the least the rule names, as the riders' TWO_RIDES_MS
 * (tests/bots/limits.ts): the test rides a whole level of a late land. MEASURED Dec 9, 2026, with three rides
 * of the riders and a probe beside it: a whole ride of LA8.6 with a watch took about 120 s.
 */
const RIDE_MS = 480_000;
vi.setConfig({ testTimeout: RIDE_MS });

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
/** The land's first level of veterans. */
const first = mine.filter((l) => l.level >= data.number('elite_veteran_from_level')).reduce((a, b) => (b.level < a.level ? b : a));

/** A beat as it was said: its step, the mark it named, whether that mark stood at the step's end, and (of a tell) whether the card ran on to its recovery. */
interface Said { tick: number; id: number; hazard: number; stood: boolean; recovered: boolean }

describe('Land 8: the veteran Judicator\'s Cross and Star-Turn in a ride of the land\'s first level of veterans', () => {
  const crossStrikes: Said[] = [];
  const starTells: Said[] = [];
  const starStrikes: Said[] = [];
  let thrown: unknown = undefined;

  it('the level is ridden to its end and the veteran lays a Star-Turn in it', () => {
    const ride = rideWatched(first.id, (events, state) => {
      for (const e of events) {
        if (e.type !== 'attackBeat' || !e.body.includes(JUDICATOR) || e.attack !== CROSS) continue;
        // The card ran to its recovery: every Star-Turn this body told before it was neither killed nor withdrawn in its tell.
        if (e.beat === 'recovery') for (const t of starTells) if (t.id === e.id) t.recovered = true;
        if (e.hazard < 0) continue;
        const said: Said = { tick: state.clock.tick, id: e.id, hazard: e.hazard, stood: state.hazards.some((h) => h.id === e.hazard), recovered: false };
        if (e.class === CROSS_CLASS && e.beat === 'strike') crossStrikes.push(said);
        if (e.class === STAR_CLASS && e.beat === 'tell') starTells.push(said);
        if (e.class === STAR_CLASS && e.beat === 'strike') starStrikes.push(said);
      }
    });
    thrown = ride.thrown;
    expect(thrown).toBeNull();
    // Without a Star-Turn the tests below would say nothing: a ride that lays none is no proof.
    expect(starTells.length).toBeGreaterThan(0);
  });

  it.fails('EXPECTED FAIL D2 (game-plan/ENEMIES-elites.md l.516, l.521, l.525; the cure is elites_builder\'s): every strike beat of the Cross names a mark that stands on the step it is said (l.521)', () => {
    expect(thrown).toBeNull();
    expect(crossStrikes.length).toBeGreaterThan(0);
    expect(crossStrikes.filter((s) => !s.stood).map((s) => `tick ${s.tick}: hazard ${s.hazard}`)).toEqual([]);
  });

  it.fails('EXPECTED FAIL D2 (game-plan/ENEMIES-elites.md l.516, l.521, l.525; the cure is elites_builder\'s): every tell beat of the Star-Turn names a mark that stands on the step it is said (l.525, "a fresh ... tell")', () => {
    expect(thrown).toBeNull();
    expect(starTells.filter((s) => !s.stood).map((s) => `tick ${s.tick}: hazard ${s.hazard}`)).toEqual([]);
  });

  it.fails('EXPECTED FAIL D2 (game-plan/ENEMIES-elites.md l.516, l.521, l.525; the cure is elites_builder\'s): every arm of a Star-Turn that ran to its recovery was struck: a strike beat for each tell beat, by the same mark (l.525, "Hit once, 4 Strike keys")', () => {
    expect(thrown).toBeNull();
    const struck = new Set(starStrikes.map((s) => s.hazard));
    expect(starTells.filter((s) => s.recovered && !struck.has(s.hazard)).map((s) => `tick ${s.tick}: hazard ${s.hazard}`)).toEqual([]);
  });
});
