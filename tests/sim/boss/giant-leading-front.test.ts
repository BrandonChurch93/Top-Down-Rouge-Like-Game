// A GIANT'S LUNGE HURTS ONLY WHERE HIS FRONT HAS COME (the keeper's row O3219; the lead's ruling of Dec 11,
// 2026, 8:21 PM MT, his bb88 (2)).
//
// THE PLAN. game-plan/ENEMIES-bosses.md l.155, the Travel hurt box line of the bosses' rules: "a travelling
// body hurts only with its leading edge ... at its front ... Its body is harmless behind that". l.601: the
// giants "run every boss rule of section 1". THE RULING: "the round body is not held ahead of the front; it
// hurts only where the front has come."
//
// AS IT WAS BUILT: the round body that hurts was held at the lane's near end from the lunge's first tick (a
// PICK of mine, src/sim/boss/index.ts, lungeBody), and a lane shorter than that body is deep hurt whole from
// its first tick. Since the lane starts at the body's front edge (the same row), that hurt reached the
// body's whole depth ahead of the front at once. MEASURED on ten seeds of LA7.2 (the report, J 163): the
// knight who turned after a Pounce Chain's first lunge was saved from 2 of 26 later lanes; on main from 13
// of 27.
//
// WHAT IS HELD, on every live tick of a lunge:
//   1. a hair beyond the body's front edge, along the lane, nothing hurts;
//   2. on a whole lane, a hair behind the front edge it hurts: the leading part is at the front.
// The lunges ridden: the first lane of each land's first giant made of the Pack Flanker and of the Charger;
// and, for the first giant of each make, lunges along a lane the ring's wall cuts shorter than it is wide.
// That what hurts lies inside the told lane is held in giant-lane-front.test.ts and lanes.test.ts.
// No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, inside, laneOf, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** How long the giant is ridden against the wall, in seconds: a size of the test. */
const RIDE_S = 40;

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

/** The body's front edge now, along an aim, and `by` beyond it. */
const beyondFront = (f: BossFixture, aim: number, by: number): Vec => at(bossBody(f).pos, aim, bossBody(f).hurtRadius + by);

describe('a giant\'s lunge hurts only where his front has come (ENEMIES-bosses.md l.155 with l.601; the keeper\'s row O3219)', () => {
  for (const g of giants()) {
    it(`${g.level}, the giant made of the ${g.of}: on every live tick of his first lunge nothing hurts beyond his front edge, and it hurts at his front`, () => {
      const f = bossFixture({ level: g.level });
      enter(f, g.fight);
      until(f, () => own(f).phase === 'tell' && own(f).chain.length > 0, 'a lane is told');
      const l = own(f).chain[0]!;
      const h = f.state.hazards.find((x) => x.id === l.hazard) as Hazard;
      // A whole lane: longer than it is wide, so the body that hurts is whole in it.
      expect(l.travel).toBeGreaterThan(laneOf(h).r * 2);
      until(f, () => own(f).phase !== 'tell', 'the tell ends');
      expect(own(f).phase).toBe('strike');
      let lives = [].length;
      const first = own(f).run;
      while (own(f).phase === 'strike' && own(f).run === first) {
        if (h.phase === 'live') {
          lives += 1;
          const what = `tick ${f.state.clock.tick}`;
          expect(inside(h.shape, beyondFront(f, l.aim, NEAR)), `${what}: a hair beyond the front edge`).toBe(false);
          expect(inside(h.shape, beyondFront(f, l.aim, -NEAR)), `${what}: a hair behind the front edge`).toBe(true);
        }
        tick(f);
      }
      expect(lives).toBeGreaterThan([].length);
    });
  }

  for (const kind of OF) {
    it(`the giant made of the ${kind}: a lunge along a lane the ring's wall cuts shorter than it is wide hurts nothing beyond his front edge on any live tick`, () => {
      const g = giants().find((x) => x.of === kind)!;
      const f = bossFixture({ level: g.level });
      enter(f, g.fight);
      const ring = f.state.boss!.ring!;
      const watched = new Map<number, number>();
      let live = [].length;
      for (let i = 0; i < RIDE_S * f.data.stepHz; i++) {
        // The scene of lanes.test.ts: while a slot of the loop is open the giant stands with its front its own
        // hurt radius from the ring's wall, and the rider against its body, between it and the wall.
        const b = bossBody(f);
        const from = { x: ring.x + ring.r - 2 * b.hurtRadius, y: ring.y };
        if (own(f).phase === 'approach') {
          b.pos = { ...from };
          b.prev = { ...from };
        }
        rideTo(f, { x: from.x + b.radius + f.data.number('rider_body_radius_L'), y: ring.y });
        const was = own(f).phase;
        tick(f);
        if (own(f).phase === 'tell' && was !== 'tell') {
          const h = f.state.hazards.find((x) => x.id === own(f).hazard);
          const word = h?.mark?.kind;
          if (h && (word === 'lane' || word === 'chevrons') && own(f).lane < laneOf(h).r * 2) watched.set(h.id, own(f).aim);
        }
        for (const h of f.state.hazards) {
          const aim = watched.get(h.id);
          if (aim === undefined || h.phase !== 'live') continue;
          live += 1;
          expect(inside(h.shape, beyondFront(f, aim, NEAR)), `${h.attack}, tick ${f.state.clock.tick}: a hair beyond the front edge`).toBe(false);
        }
      }
      expect(watched.size).toBeGreaterThan(1);
      expect(live).toBeGreaterThan([].length);
    });
  }
});
