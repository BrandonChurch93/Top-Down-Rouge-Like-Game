/**
 * A RUN THAT A SOLID STOPS ENDS ON THE SOLID'S RIM (found by the measure of the manager's BUILD-55, point 3 d,
 * Dec 4, 2026: tests/sim/boss/still-knight.test.ts, the giant of the Pack Flanker of LA2.1, the knight at
 * (-6, 2), who was told at no more after its second Cut-in).
 *
 * WHAT WAS MEASURED: a lunge that a prop cut short left the giant where its body, by its radius less the
 * arithmetic's own width, met the prop: in the prop by that width at its whole radius, give or take the
 * rounding. A knight against its other side kept it from walking (its body met his), and every next lunge,
 * asked by the same radius less the same width, began in the prop by the rounding, had a run of nothing and
 * was rested for: for ever.
 *
 * WHAT IS HELD: after a lunge (a giant's) or a Charge (the Breaker's) that a solid stops, the body leans on
 * the solid at its whole radius, in it by nothing; and with the knight against its other side its next run,
 * straight away from the solid, is told with its whole length.
 *
 * Every number of the game is read by name; the count of places, the turns and the tolerance are the test's.
 */
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, levels } from '../../../src/data/index';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** How many ways round the ring a run is tried: the test's own count. */
const WAYS = 48;
/** The width a length is held to, far under the frame's own slack of the arithmetic: the test's own. */
const HAIR_L = 1 / 1_000_000_000_000;

const CUT_IN = 'Giant Cut-in, inherited giant Pack Flanker move';
const cut = (field: string, name: string): number => enemyCardNumber(CUT_IN, field, name);

/** The first fight of land 1 that is a giant made of the Pack Flanker. */
function houndFight(): { level: LevelId; fight: number } {
  for (const lv of levels.find((l) => l.number === 1)!.levels) {
    const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === 'Pack Flanker');
    if (fight >= 0) return { level: `LA1.${lv.level}` as LevelId, fight };
  }
  throw new Error('land 1 has no giant of the Pack Flanker');
}

function place(f: BossFixture, pos: Vec): void {
  const b = bossBody(f);
  b.pos = { ...pos };
  b.prev = { ...pos };
}

describe('a run that a solid stops ends on the solid\'s rim', () => {
  it('a giant\'s Cut-in cut short by a prop: it leans on the prop, in it by nothing, and its next Cut-in, away from the prop at a knight against its other side, is told whole', () => {
    const where = houndFight();
    const long = cut('Strike', 'long_L');
    const body = bossFixture().data.number('rider_body_radius_L');
    const r = bossFixture().data.number('prop_medium_radius_L');
    let stopped = 0;
    for (let k = 0; k < WAYS; k++) {
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      const ring = f.state.boss!.ring!;
      const way = (k * 2 * Math.PI) / WAYS + k / WAYS;
      // The last tick of the entry, the knight on the giant: the first place of the loop begins on the next.
      until(f, () => {
        rideTo(f, b.pos);
        return own(f).phase === 'entry' && own(f).until - f.state.clock.tick <= 1;
      }, 'the last tick of the entry');
      // The giant on the ring's middle; a Medium prop that leaves its lunge a part of the lane, a part of its
      // own for each way; the knight in the lane, between the two.
      const room = (long * (WAYS + k)) / (WAYS + WAYS + 1);
      place(f, ring);
      const prop = at(ring, way, room + b.radius + r);
      f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(prop.x, prop.y, r) }];
      rideTo(f, at(ring, way, room / 2));
      tick(f);
      const what = `way ${k}`;
      expect(own(f).phase, what).toBe('tell');
      expect(own(f).attack, what).toBe('cutin');
      expect(own(f).chain[0]!.travel, `${what}: the prop cuts the lane`).toBeLessThan(long - NEAR);
      stopped += 1;
      untilPhase(f, 'recovery', 'cutin');
      // It leans on the prop: at its whole radius it is in it by nothing, and off it by nothing.
      const gap = solidGap(f.state.field.solids[0]!.shape, b.pos.x, b.pos.y, b.radius);
      expect(gap, `${what}: in the prop by nothing`).toBeGreaterThanOrEqual(-HAIR_L);
      expect(gap, `${what}: on the prop`).toBeLessThanOrEqual(HAIR_L);
      // The knight against its other side, his body a hair over its own: it walks nowhere, and its next
      // Cut-in runs straight away from the prop.
      const back = Math.atan2(b.pos.y - prop.y, b.pos.x - prop.x);
      const knight = at(b.pos, back, b.radius + body - NEAR);
      const stood = { x: b.pos.x, y: b.pos.y };
      until(f, () => {
        rideTo(f, knight);
        return own(f).step === 1 && own(f).phase !== 'rest';
      }, `${what}: the loop's second place`);
      expect(Math.hypot(b.pos.x - stood.x, b.pos.y - stood.y), `${what}: it walked nowhere`).toBeLessThanOrEqual(HAIR_L);
      expect(own(f).phase, `${what}: the next Cut-in is told`).toBe('tell');
      expect(own(f).attack, what).toBe('cutin');
      expect(own(f).chain[0]!.travel, `${what}: with its whole lane`).toBeCloseTo(long);
    }
    expect(stopped).toBe(WAYS);
  });

  it('the Breaker\'s Charge stopped by a prop: it leans on the prop, in it by nothing', () => {
    const data = bossFixture().data;
    const r = data.number('prop_medium_radius_L');
    for (let k = 0; k < WAYS; k++) {
      const f = bossFixture();
      const b = enter(f, 1);
      const ring = f.state.boss!.ring!;
      expect(own(f).kind).toBe('breaker');
      // The knight on the ring's middle; a Medium prop in the Ogre's line to him, a part of the way of its
      // own for each k, off the line by a part of the prop's radius.
      const knight = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
      const to = Math.atan2(knight.y - b.pos.y, knight.x - b.pos.x);
      const far = Math.hypot(knight.x - b.pos.x, knight.y - b.pos.y);
      const on = at(b.pos, to, (far * (WAYS + k)) / (WAYS + WAYS + 1));
      const prop = at(on, to + Math.PI / 2, (r * k) / WAYS);
      f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(prop.x, prop.y, r) }];
      const what = `prop ${k}`;
      untilPhase(f, 'strike', 'charge');
      until(f, () => own(f).phase !== 'strike', `${what}: the run's end`);
      const gap = solidGap(f.state.field.solids[0]!.shape, b.pos.x, b.pos.y, b.radius);
      expect(gap, `${what}: in the prop by nothing`).toBeGreaterThanOrEqual(-HAIR_L);
      expect(gap, `${what}: on the prop`).toBeLessThanOrEqual(HAIR_L);
      void ring;
    }
  });
});
