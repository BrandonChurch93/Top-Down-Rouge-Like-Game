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
// The file to cure is the land's own (src/sim/boss/runner-la8.ts). No number of the game is typed here: the
// level is the land's last that holds the chariot's fight, by the data.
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
 * of the riders beside it: a whole ride of LA8.7 with a watch took about 220 s.
 */
const RIDE_MS = 480_000;
vi.setConfig({ testTimeout: RIDE_MS });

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
/** The land's last level with a fight of the chariot's. */
const level = mine.filter((l) => l.fights.some((f) => f.card === CARD)).reduce((a, b) => (b.level > a.level ? b : a));

describe('Land 8: the Treasury Chariot\'s Rails in a ride of the land\'s last level with its fight', () => {
  /** The steps on which a tell of Rails was said, and the place of the chariot at the end of each step of its fight. */
  const tells: number[] = [];
  const places: { tick: number; x: number; y: number }[] = [];
  let thrown: unknown = undefined;

  it('the level is ridden to its end and the chariot says its Rails in it', () => {
    let id = -1;
    const ride = rideWatched(level.id, (events, state) => {
      for (const e of events) {
        if (e.type === 'enemySpawned' && e.body.includes(CHARIOT)) id = e.id;
        if (e.type === 'attackBeat' && e.attack === RAILS && e.beat === 'tell') tells.push(state.clock.tick);
      }
      const body = id < 0 ? undefined : state.enemies.find((b) => b.id === id);
      if (body && !body.gone) places.push({ tick: state.clock.tick, x: body.pos.x, y: body.pos.y });
    });
    thrown = ride.thrown;
    expect(thrown).toBeNull();
    expect(tells.length).toBeGreaterThan(0);
  });

  it.fails('EXPECTED FAIL D3 (game-plan/boss-cards/LA8-dawnreach-terrace.md l.198, l.201, l.27; the cure is the land\'s team\'s, in src/sim/boss/runner-la8.ts, after the boss builder\'s round B head is merged under its line): a junction\'s glint is said once: no tell of Rails on the step after a tell of Rails (l.198, "a single small glint")', () => {
    expect(thrown).toBeNull();
    // A step is one tick of the world: a unit, no number of the game.
    const again = tells.filter((tick, i) => i > 0 && tick === tells[i - 1]! + 1);
    expect(again).toEqual([]);
  });

  it.fails('EXPECTED FAIL D3 (game-plan/boss-cards/LA8-dawnreach-terrace.md l.198, l.201, l.27; the cure is the land\'s team\'s, in src/sim/boss/runner-la8.ts, after the boss builder\'s round B head is merged under its line): on no step that a tell of Rails is said does the chariot stand where it stood the step before (l.198, "drives only on the rails")', () => {
    expect(thrown).toBeNull();
    const at = new Map(places.map((p) => [p.tick, p]));
    const held = tells.filter((tick) => {
      const now = at.get(tick);
      const before = at.get(tick - 1);
      return now !== undefined && before !== undefined && now.x === before.x && now.y === before.y;
    });
    expect(held).toEqual([]);
  });
});
