// The Treasury Chariot's Rails in a ride of Land 8: the glint of a junction is said once, and the chariot is
// not held on its rail (game-plan/boss-cards/LA8-dawnreach-terrace.md l.198: "The chariot drives only on the
// rails ... One second before each junction, a single small glint on the metal runs along the branch it will
// take"; l.201: "the rails never move, the glint never lies, and the chariot never leaves the rails except in
// Leap the Rail"; l.27: "the Treasury Chariot's rails are laid only where no pillar stands: a rail stretch
// that would cross a pillar is not drawn, and the chariot takes the other branch at the junction before it").
//
// MEASURED Dec 9, 2026, in a ride of LA8.7 by the test rider (tests/lands/la8/ride.ts, the riders' first seed):
// of the fight's 207 tell beats of Rails (the cue B404, junction_glint), 200 were said on 200 steps in a row
// (ticks 33563 to 33762 of the world), all of one junction, while the chariot stood on one place of the outer
// rail for those 200 steps and rode on at the 201st. LA8.3's fight said 6 such beats and LA8.5's 26.
// What holds it is not read yet (UNKNOWN; src/sim/boss/runner.ts, flee, puts the body clear of a prop's edge
// after the signature's stride, and a body put off its leg is given the nearest rail and a fresh glint on the
// next step: src/sim/boss/runner-la8.ts, stride).
//
// CURED Dec 9, 2026, in the land's own file (src/sim/boss/runner-la8.ts; its own tests drive the pillars:
// tests/sim/boss/runner-la8-pillars.test.ts).
//
// THE FORM (the lead's ruling R60 of Dec 9, 2026, 5:23 PM MT: "the test is written anew so that it drives its
// own case and leans on no one ride"): the chariot's fight itself is ridden on the real loop, on both bed
// seeds, by the test's hand of ./hand.ts (the fights before written down as done, the wave clock set one tick
// before the fight's mark, the knight's levels and health; all said there). The test rode a whole level
// before, and stood on what one ride of the minutes before the fight happened to bring. No number of the game
// is typed here: the levels are the land's with the chariot's fight, by the data.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { BED_SEEDS, HAND_MS, rideFight } from './hand';

vi.setConfig({ testTimeout: HAND_MS });

/** The land of this folder, by its code in the plan's tables. */
const LAND = 'LA8';
/** The boss, by the word of its data id, and its card's name (the card's l.178, the heading). */
const CHARIOT = 'treasury_chariot';
const CARD = 'Treasury Chariot';
/** The signature's name on its beats (src/sim/boss/runner-la8.ts, NAME; the card's l.197). */
const RAILS = 'Rails';

const { data } = makeFixture();
const mine: LevelData[] = levels
  .flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))))
  .filter((l) => l.landCode === LAND);
/** Every fight of the chariot's in the land: its level and its place in the level's list. */
const fights = mine.flatMap((l) => l.fights.map((f, i) => ({ level: l.id, fight: i, card: f.card })).filter((f) => f.card === CARD));
/** Each of them on each seed of the bed. */
const cases = fights.flatMap((f) => BED_SEEDS.map((seed) => ({ ...f, seed })));

/** One fight ridden: the steps on which a tell of Rails was said, and the place of the chariot at the end of each step. */
function ridden(c: (typeof cases)[number]): { tells: number[]; places: Map<number, { x: number; y: number }>; began: number; over: boolean } {
  const tells: number[] = [];
  const places = new Map<number, { x: number; y: number }>();
  let id = -1;
  const ride = rideFight(c.level, c.fight, c.seed, (events, state) => {
    for (const e of events) {
      if (e.type === 'enemySpawned' && e.body.includes(CHARIOT)) id = e.id;
      if (e.type === 'attackBeat' && e.attack === RAILS && e.beat === 'tell') tells.push(state.clock.tick);
    }
    const body = id < 0 ? undefined : state.enemies.find((b) => b.id === id);
    // The numbers are copied at the step: the body's place is a live thing of the state.
    if (body && !body.gone) places.set(state.clock.tick, { x: body.pos.x, y: body.pos.y });
  });
  return { tells, places, began: ride.began, over: ride.over };
}

describe('Land 8: the Treasury Chariot\'s Rails in each of its fights, ridden by the test\'s hand on both bed seeds', () => {
  it('the land holds a fight of the chariot\'s', () => {
    expect(fights.length).toBeGreaterThan(0);
  });

  it.each(cases)('$level, fight $fight, seed $seed: the fight is fought to its end and the chariot says its Rails in it', (c) => {
    const ride = ridden(c);
    expect(ride.began).toBeGreaterThanOrEqual(0);
    expect(ride.over).toBe(true);
    expect(ride.tells.length).toBeGreaterThan(0);
  });

  it.each(cases)('$level, fight $fight, seed $seed: a junction\'s glint is said once: no tell of Rails on the step after a tell of Rails (l.198, "a single small glint")', (c) => {
    const { tells } = ridden(c);
    expect(tells.length).toBeGreaterThan(0);
    // A step is one tick of the world: a unit, no number of the game.
    expect(tells.filter((tick, i) => i > 0 && tick === tells[i - 1]! + 1)).toEqual([]);
  });

  it.each(cases)('$level, fight $fight, seed $seed: on no step that a tell of Rails is said does the chariot stand where it stood the step before (l.198, "drives only on the rails")', (c) => {
    const { tells, places } = ridden(c);
    expect(tells.length).toBeGreaterThan(0);
    const held = tells.filter((tick) => {
      const now = places.get(tick);
      const before = places.get(tick - 1);
      return now !== undefined && before !== undefined && now.x === before.x && now.y === before.y;
    });
    expect(held).toEqual([]);
  });
});
