// THE WALL BREAKER'S END RING LIES ON THE LANE'S END (the keeper's row O3219; the lead's ruling of Dec 11, 2026,
// 7:44 PM MT, his bb86 (c): "THE WALL BREAKERS END RING: NOT as built. Its middle is THE LANES END
// (ENEMIES-bosses.md l.649, l.651 and l.386), not the place where the body stops.").
//
// THE PLAN. game-plan/ENEMIES-bosses.md, card G3, Tell: "Charge lane 1.9 L wide and 4.8 L long, ending in a
// Landing ring ... of radius 2 L"; Strike: "drives the ram into the ground at the end: the end ring hurts".
// By the same row a giant's lane starts at the front edge of his body and is as long as the body travels
// (l.153 with l.601; giant-lane-front.test.ts), so the lane's end is where the body's FRONT stops, its hurt
// radius beyond where its middle stops. The ring was laid round the place the body's middle stops, by a PICK
// of mine (src/sim/boss/index.ts, layEndRing). The ruling ends the pick.
//
// WHAT IS HELD, on the first Wall Breaker of each land's first giant made of the Charger:
//   1. the ring's middle, in its shape and in its mark, is the far end of the lane's mark;
//   2. that end is the body's hurt radius and the lane's own travel from where the body stood, along the aim;
//   3. when the run is over the body's front edge stands on the ring's middle, and the ring hurts where it
//      was told.
// The knight is kept at a distance from the giant at which the Wall Breaker's When holds. No number of the
// game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The regular the giant with a Wall Breaker is made of (ENEMIES-bosses.md l.611, card G3). */
const OF = 'Charger';
/** The word of the added attack in the boss's own bag. */
const BREAKER = 'wallbreaker';
/** How much farther than the When's near end the knight is kept, as a part of it: a size of the test. */
const FARTHER = 1 / 4;

/** Of every land, the first fight that is a giant made of the Charger. */
function giants(): { level: LevelId; fight: number; land: number }[] {
  const all: { level: LevelId; fight: number; land: number }[] = [];
  for (const land of levels) {
    let found = false;
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === OF);
      if (fight >= 0 && !found) {
        all.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number });
        found = true;
      }
    }
  }
  return all;
}

function hazardById(f: BossFixture, id: number): Hazard {
  const h = f.state.hazards.find((x) => x.id === id);
  if (!h) throw new Error(`no hazard ${id}`);
  return h;
}

/** The far end of a lane's mark: the middle of its box's far short side. */
function farEnd(h: Hazard): Vec {
  const box = h.mark!.shape;
  if (box.kind !== 'box') throw new Error(`a lane marked by a ${box.kind}`);
  return { x: box.x + box.hx, y: box.y + box.hy };
}

/** The fight ridden to the first tick on which a Wall Breaker is told: where the body stood, its lane, its ring. */
function toldBreaker(g: { level: LevelId; fight: number; land: number }): { f: BossFixture; from: Vec; lane: Hazard; ring: Hazard } {
  const f = bossFixture({ level: g.level });
  enter(f, g.fight);
  const away = kitOf(f.data, g.land).giant.wallbreaker.fromL * (1 + FARTHER);
  const field = f.state.boss!.ring!;
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !(own(f).phase === 'tell' && own(f).attack === BREAKER); i++) {
    const o = own(f);
    // The knight on the ring's middle side of the giant, at the test's distance; he stands through an attack.
    if (o.phase !== 'tell' && o.phase !== 'strike' && o.phase !== 'slam') {
      const b = bossBody(f).pos;
      const inward = Math.hypot(field.x - b.x, field.y - b.y) > NEAR ? Math.atan2(field.y - b.y, field.x - b.x) : 0;
      rideTo(f, at(b, inward, away));
    }
    tick(f);
  }
  expect(own(f).attack, 'a Wall Breaker is told in the ride').toBe(BREAKER);
  expect(own(f).phase).toBe('tell');
  return { f, from: { ...bossBody(f).pos }, lane: hazardById(f, own(f).chain[0]!.hazard), ring: hazardById(f, own(f).endRing) };
}

describe('the Wall Breaker\'s end ring lies on its lane\'s end (ENEMIES-bosses.md l.649, l.651; the keeper\'s row O3219)', () => {
  it('the data holds a giant made of the Charger', () => {
    expect(giants().length).toBeGreaterThan(0);
  });

  for (const g of giants()) {
    it(`${g.level}: the ring's middle, told and marked, is the far end of the lane's mark, the body's hurt radius and the lane's travel from where it stood`, () => {
      const { f, from, lane, ring } = toldBreaker(g);
      const l = own(f).chain[0]!;
      const end = farEnd(lane);
      const far = at(from, l.aim, bossBody(f).hurtRadius + l.travel);
      expect(Math.hypot(end.x - far.x, end.y - far.y), 'the lane\'s end against the body\'s front at its stop').toBeLessThanOrEqual(NEAR);
      for (const [what, shape] of [['the ring\'s shape', ring.shape], ['the ring\'s mark', ring.mark!.shape]] as const) {
        if (shape.kind !== 'circle') throw new Error(`${what} is a ${shape.kind}`);
        expect(Math.hypot(shape.x - end.x, shape.y - end.y), `${what}: its middle from the lane's end`).toBeLessThanOrEqual(NEAR);
      }
    });

    it(`${g.level}: when the run is over the body's front edge stands on the ring's middle, and the ring hurts where it was told`, () => {
      const { f, lane, ring } = toldBreaker(g);
      const l = own(f).chain[0]!;
      const told = structuredClone(ring.shape);
      const limit = lane.endAt - f.state.clock.tick;
      for (let i = 0; i <= limit && ring.phase !== 'live'; i++) tick(f);
      expect(ring.phase, 'the ring hurts when the run is over').toBe('live');
      expect(ring.shape).toEqual(told);
      if (told.kind !== 'circle') throw new Error(`the ring is a ${told.kind}`);
      const b = bossBody(f);
      const front = at(b.pos, l.aim, b.hurtRadius);
      expect(Math.hypot(front.x - told.x, front.y - told.y), 'the body\'s front edge from the ring\'s middle').toBeLessThanOrEqual(NEAR);
    });
  }
});
