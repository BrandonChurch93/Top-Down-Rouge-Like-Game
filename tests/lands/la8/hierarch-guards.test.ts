// The guards of the Hierarch of the Host and the Hierarch's own body (the keeper's row O2428, the lead's
// ruling of Dec 9, 2026, 5:14 PM MT: "a guard walked through the middle of the Hierarch of the Host at a
// re-form of the guards, level and ticks UNKNOWN ...: name level and ticks by a kept-alive ride, then a
// failing test first as an expected fail with its row").
//
// THE PLAN: game-plan/boss-cards/LA8-dawnreach-terrace.md l.170, "They take posts on a square
// `hierarch.square_L` = 3.0 L across, centred on the Hierarch ... the square re-forms in 0.6 s, turning a
// quarter or half turn ... Guards enter on the kit's entry marks ... and then walk to their posts at their
// normal gait"; game-plan/BALANCE-feel.md l.248, "Enemy-to-enemy separation: soft repulsion keeps enemy
// centres at least `enemy_sep_factor = 0.90` times `(body_rA + body_rB)` apart".
//
// LEVEL AND TICKS, MEASURED Dec 9, 2026, 6:22 PM MT, by a probe on the rides of this file (the Hierarch's
// fight ridden by the test's hand of ./hand.ts, the knight's health kept full): in every one of the land's
// four fights of the Hierarch (Levels 1, 4, 7 and 9), on both bed seeds, a guard walks through the Hierarch.
// One of them, by its ticks: LA8.9, the level's third fight, seed 20261202, the knight given no level: the
// first turn of the square is over at tick 877 of the world; guard 3 has its centre inside the Hierarch's
// body from tick 862 to 876 (nearest 0.02 L from the Hierarch's centre), guard 2 from 877 to 888 (0.17 L),
// guard 4 from 889 to 916 (0.003 L). It happens at the first walk from the entry marks too, before any
// turn (LA8.1, seed 20261203, no level given: guard 4, ticks 673 to 711, 0.17 L).
//
// THE CAUSE, READ (STATED): the Hierarch stands in the middle of its square; a guard with a post walks
// straight to it and rounds solids alone (src/sim/enemies/index.ts, toPost: `wayRound(solids, ...)`), and the
// Hierarch is no solid. At a half turn the posts of one side go to the side across, through the middle. The
// file is the enemies' module's, so the cure is its owner's (the lead: "who cures is named by where the line
// lies").
//
// CURED by the enemies' builder (his mail of Dec 9, 2026, 10:09 PM MT, STATED: "A guard with a post walks
// round the Hierarch (src/sim/enemies/post.ts wayPast ...), the crowd does not push it in (keptOut), and a
// waiting push stops it at that distance (roundShare)"), b1c4043b on agent/enemies-runner, merged under this
// line; the mark of the expected fail and its row of the kept list taken out on the join (Dec 9, 2026, 10:10 PM MT).
// What is told above is the walk as it was before that cure.
//
// PICK (BALANCE-feel.md l.248 says "soft repulsion", capped, and names no hard line): the test holds the
// weakest reading, that the CENTRE of a guard walking to its post is never inside the Hierarch's body. To
// undo: `inside` below.
//
// No number of the game is typed here: the fights are the land's with the Hierarch's card, by the data; the
// body's radius is the body's own.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { BED_SEEDS, HAND_MS, rideFight } from './hand';

vi.setConfig({ testTimeout: HAND_MS });

/** The land of this folder, by its code in the plan's tables. */
const LAND = 'LA8';
/** The boss's card (the card's l.150, the heading). */
const CARD = 'Hierarch of the Host';

const { data } = makeFixture();
const mine: LevelData[] = levels
  .flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))))
  .filter((l) => l.landCode === LAND);
/** Every fight of the Hierarch's in the land, on each seed of the bed. */
const cases = mine
  .flatMap((l) => l.fights.map((f, i) => ({ level: l.id, fight: i, card: f.card })).filter((f) => f.card === CARD))
  .flatMap((f) => BED_SEEDS.map((seed) => ({ level: f.level, fight: f.fight, seed })));

/** A guard with a post seen with its centre inside the Hierarch's body: the step, the guard, how far its centre lay from the Hierarch's. */
interface Inside { tick: number; guard: number; far: number }
interface Ridden { began: number; posted: number; inside: Inside[] }

const kept = new Map<string, Ridden>();
/** One fight ridden, once: the guards that ever carried a post, and every step one of them had its centre inside the Hierarch's body. */
function ridden(c: (typeof cases)[number]): Ridden {
  const key = `${c.level} ${c.fight} ${c.seed}`;
  const was = kept.get(key);
  if (was) return was;
  const posted = new Set<number>();
  const inside: Inside[] = [];
  const ride = rideFight(c.level, c.fight, c.seed, (_events, state) => {
    const fight = state.boss;
    if (!fight) return;
    const boss = state.enemies.find((b) => b.id === fight.enemyId && !b.gone);
    if (!boss) return;
    for (const e of state.enemies) {
      if (e.gone || e.form !== 'helper' || e.post === undefined) continue;
      posted.add(e.id);
      const far = Math.hypot(e.pos.x - boss.pos.x, e.pos.y - boss.pos.y);
      if (far < boss.radius) inside.push({ tick: state.clock.tick, guard: e.id, far });
    }
  });
  const out: Ridden = { began: ride.began, posted: posted.size, inside };
  kept.set(key, out);
  return out;
}

describe('Land 8: the Hierarch\'s guards and the Hierarch\'s body, in each of its fights, ridden by the test\'s hand on both bed seeds', () => {
  it('the land holds a fight of the Hierarch\'s', () => {
    expect(cases.length).toBeGreaterThan(0);
  });

  it.each(cases)('$level, fight $fight, seed $seed: the fight is fought and guards are given posts in it', (c) => {
    const ride = ridden(c);
    expect(ride.began).toBeGreaterThanOrEqual(0);
    expect(ride.posted).toBeGreaterThan(0);
  });

  it('on no step of a fight of the Hierarch\'s does the centre of a guard that has a post lie inside the Hierarch\'s body', () => {
    const seen = cases.flatMap((c) => {
      const { inside } = ridden(c);
      const first = inside[0];
      return first === undefined ? [] : [`${c.level}, fight ${c.fight}, seed ${c.seed}: ${inside.length} steps, the first at tick ${first.tick} (guard ${first.guard}, ${first.far.toFixed(2)} L from the Hierarch's centre)`];
    });
    expect(seen).toEqual([]);
  }, cases.length * HAND_MS);
});
