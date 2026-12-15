// A GIANT'S LANE STARTS AT THE FRONT EDGE OF HIS BODY (the keeper's row O3219; the lead's ruling of Dec 11,
// 2026, 4:36 PM MT, his pm280 (3), on the giants' painter's find).
//
// THE PLAN. game-plan/ENEMIES-bosses.md l.153, the Origin line of the bosses' rules: "a lane, cone or line
// starts at the front edge of the boss's body". l.601: the giants "run every boss rule of section 1". The
// giants' lunges (the Giant Cut-in, the Giant Ram, the lanes of a Pounce Chain, the Wall Breaker's lane) were
// laid from the body's feet, its centre, by a PICK of mine (src/sim/boss/index.ts, lungeFrom): the mark began
// under the giant's own body and ended one body radius short of where his front stops. The ruling ends the pick.
//
// WHAT IS HELD, on the first lane each such giant tells, and on its lunge:
//   1. the lane's mark and the shape it is told by start at the body's front edge (its hurt radius from its
//      centre, along the locked aim), and not nearer the body's centre;
//   2. they end as far beyond that as the body travels, and no farther: where the body's front stops;
//   3. the body travels as it did: from where it stood, the lane's own travel;
//   4. what hurts in the lunge keeps inside the told lane, and at the lunge's end it reaches the lane's far end.
//
// The giants ridden: of every land, its first giant made of the Pack Flanker and its first made of the Charger
// (both attack by lanes alone or first), read from the data. The knight stands where the fixture sets him.
// No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { Hazard, HazardShape, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, inside, own, tick, until, untold } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The grain of the grid the ground of a shape is sampled on, in L: a size of the test. */
const GRAIN = 1 / 20;

/** The regulars a giant is made of whose lunge is a lane (ENEMIES-bosses.md l.610 to l.613). */
const OF: readonly string[] = ['Pack Flanker', 'Charger'];

/** Of every land, the first fight that is a giant made of each of them. */
function giants(): { level: LevelId; fight: number; of: string }[] {
  const all: { level: LevelId; fight: number; of: string }[] = [];
  for (const land of levels) {
    for (const of of OF) {
      let found = false;
      for (const lv of land.levels) {
        const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === of);
        if (fight >= 0 && !found) {
          all.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, of });
          found = true;
        }
      }
    }
  }
  return all;
}

/** The fight ridden to the first tick on which a lane of the giant's is told. */
function toldLane(g: { level: LevelId; fight: number }): { f: BossFixture; from: Vec; h: Hazard } {
  const f = bossFixture({ level: g.level });
  enter(f, g.fight);
  until(f, () => own(f).phase === 'tell' && own(f).chain.length > 0, 'a lane is told');
  const h = f.state.hazards.find((x) => x.id === own(f).chain[0]!.hazard);
  if (!h) throw new Error('the lane has no hazard');
  return { f, from: { ...bossBody(f).pos }, h };
}

describe('a giant\'s lane starts at the front edge of his body (ENEMIES-bosses.md l.153 with l.601; the keeper\'s row O3219)', () => {
  it('the data holds giants of both makes', () => {
    for (const of of OF) expect(giants().some((g) => g.of === of), of).toBe(true);
  });

  for (const g of giants()) {
    it(`${g.level}, the giant made of the ${g.of}: the mark and the told shape start at the body's front edge and end where its front stops`, () => {
      const { f, from, h } = toldLane(g);
      const l = own(f).chain[0]!;
      const front = bossBody(f).hurtRadius;
      expect(front).toBeGreaterThan(NEAR + NEAR);
      expect(l.travel).toBeGreaterThan(NEAR + NEAR);
      const shapes: [string, HazardShape][] = [['the mark', h.mark!.shape], ['the told shape', h.shape]];
      for (const [what, shape] of shapes) {
        expect(inside(shape, at(from, l.aim, front + NEAR)), `${what}: a hair beyond the front edge`).toBe(true);
        expect(inside(shape, at(from, l.aim, front - NEAR)), `${what}: a hair inside the body's front edge`).toBe(false);
        expect(inside(shape, at(from, l.aim, front + l.travel - NEAR)), `${what}: a hair short of where the front stops`).toBe(true);
        expect(inside(shape, at(from, l.aim, front + l.travel + NEAR)), `${what}: a hair beyond where the front stops`).toBe(false);
      }
    });

    it(`${g.level}, the giant made of the ${g.of}: the body travels the lane's own travel from where it stood; what hurts keeps inside the told lane and reaches its far end`, () => {
      const { f, from, h } = toldLane(g);
      const l = own(f).chain[0]!;
      const front = bossBody(f).hurtRadius;
      const told = structuredClone(h.shape);
      until(f, () => own(f).phase !== 'tell', 'the tell ends');
      expect(own(f).phase).toBe('strike');
      let last: HazardShape | null = null;
      let lives = [].length;
      // The first lane's lunge: to the tick the strike ends or the next lane of a chain begins.
      const first = own(f).run;
      while (own(f).phase === 'strike' && own(f).run === first) {
        if (h.phase === 'live') {
          lives += 1;
          last = structuredClone(h.shape);
          expect(untold([told], h.shape, GRAIN).length, `tick ${f.state.clock.tick}: ground that hurts and was not told`).toBe([].length);
        }
        tick(f);
      }
      expect(lives).toBeGreaterThan([].length);
      const b = bossBody(f).pos;
      expect(Math.hypot(b.x - from.x, b.y - from.y)).toBeCloseTo(l.travel);
      expect(inside(last!, at(from, l.aim, front + l.travel - NEAR)), 'the hurt at the lunge\'s end reaches the lane\'s far end').toBe(true);
    });
  }
});
