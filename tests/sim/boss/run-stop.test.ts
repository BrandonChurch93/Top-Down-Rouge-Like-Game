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
 * WHAT IS HELD: after a giant's lunge that a solid stops, the body leans on the solid at its whole radius, in
 * it by nothing; and with the knight against its other side its next lunge, straight away from the solid, is
 * told with its whole length.
 *
 * THE BREAKER'S CHARGE, STOPPED THE SAME WAY (the mapper's row O1827; Dec 7, 2026). Its end is asked as the
 * lunge's is (runLane, the body's radius less the arithmetic's own width), and it left the Ogre in the prop by
 * that width. MEASURED before the mend, on this file's second test: in the prop by 9.313e-10 L in 48 of 48
 * ways; and with the knight against its other side, so that it could not walk, its next Charge, straight away
 * from the prop, was rested for in 27 of the 48 (where the rounding fell so): while he stood there the Ogre
 * charged no more, and told its Smash and its Stomp only. HELD: it leans on the prop, in it by nothing, and
 * that next Charge is told with its whole lane.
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

/** The first fight of land 1 that is the Breaker's, the plain body or the stronger. */
function ogreFight(strong = false): { level: LevelId; fight: number } {
  for (const lv of levels.find((l) => l.number === 1)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong && x.giantOf === undefined);
    if (fight >= 0) return { level: `LA1.${lv.level}` as LevelId, fight };
  }
  throw new Error(`land 1 has no ${strong ? 'stronger' : 'plain'} Breaker`);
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
    const wide = cut('Strike', 'wide_L');
    expect(wide).toBeLessThan(long);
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
      // THE PARTS MOVED WITH THE RULE (the lead's ruling of Dec 7, 2026, 12:28 AM MT, the mapper's row O1885:
      // "A lunge whose lane a SOLID cuts to under its marks width is not laid"): they ran from half the lane
      // to the whole of it, and the first of them lay under the mark's width, which is no longer told
      // (giant-lunge-short-lane.test.ts holds that); they run from over the mark's width to under the whole.
      const room = wide + ((long - wide) * (k + 1)) / (WAYS + 2);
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

  it('the Breaker\'s Charge stopped by a prop: it leans on the prop, in it by nothing, and its next Charge, away from the prop at a knight against its other side, is told whole', () => {
    const where = ogreFight();
    const probe = bossFixture({ level: where.level });
    const front = probe.data.number('boss_leading_edge_L');
    const long = probe.data.number('breaker.charge.length_L');
    const body = probe.data.number('rider_body_radius_L');
    const r = probe.data.number('prop_medium_radius_L');
    let stopped = 0;
    for (let k = 0; k < WAYS; k++) {
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      expect(own(f).kind).toBe('breaker');
      const ring = f.state.boss!.ring!;
      const way = (k * 2 * Math.PI) / WAYS + k / WAYS;
      // The last tick of the entry: the loop's first place, the Charge, begins on the next.
      until(f, () => {
        rideTo(f, b.pos);
        return own(f).phase === 'entry' && own(f).until - f.state.clock.tick <= 1;
      }, 'the last tick of the entry');
      // The Ogre on the ring's middle; a Medium prop that leaves its Charge a part of the lane, a part of its
      // own for each way, never under the front that hurts (a lane under it is no run: charge-short-lane.test.ts);
      // the knight beyond the prop, on the same line, clear of it.
      const most = Math.min(long, ring.r - b.radius - 2 * r - 2 * body);
      expect(most).toBeGreaterThan(front);
      const room = front + ((most - front) * (k + 1)) / (WAYS + 2);
      place(f, ring);
      const prop = at(ring, way, room + b.radius + r);
      f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(prop.x, prop.y, r) }];
      rideTo(f, at(ring, way, room + b.radius + 2 * r + body + NEAR));
      tick(f);
      const what = `way ${k}`;
      expect(own(f).phase, what).toBe('tell');
      expect(own(f).attack, what).toBe('charge');
      expect(own(f).lane, `${what}: the prop cuts the lane`).toBeCloseTo(room);
      expect(own(f).lane, `${what}: the prop cuts the lane`).toBeLessThan(long - NEAR);
      stopped += 1;
      // The run ends on the prop: the Wall Stun (BALANCE-feel.md l.326).
      untilPhase(f, 'wallStun', 'charge');
      // It leans on the prop: at its whole radius it is in it by nothing, and off it by nothing.
      const gap = solidGap(f.state.field.solids[0]!.shape, b.pos.x, b.pos.y, b.radius);
      expect(gap, `${what}: in the prop by nothing`).toBeGreaterThanOrEqual(-HAIR_L);
      expect(gap, `${what}: on the prop`).toBeLessThanOrEqual(HAIR_L);
      // The knight against its other side, his body a hair over its own: it walks nowhere through the rest
      // of the loop, and its next Charge runs straight away from the prop.
      const back = Math.atan2(b.pos.y - prop.y, b.pos.x - prop.x);
      const knight = at(b.pos, back, b.radius + body - NEAR);
      const stood = { x: b.pos.x, y: b.pos.y };
      const loop = own(f).loop;
      until(f, () => {
        rideTo(f, knight);
        return own(f).loop > loop && own(f).phase !== 'opening';
      }, `${what}: the next loop's first place`);
      expect(Math.hypot(b.pos.x - stood.x, b.pos.y - stood.y), `${what}: it walked nowhere`).toBeLessThanOrEqual(HAIR_L);
      expect(own(f).step, what).toBe(0);
      expect(own(f).phase, `${what}: the next Charge is told`).toBe('tell');
      expect(own(f).attack, what).toBe('charge');
      // Its whole lane: the Charge's length, or to the ring's wall from its front where that is nearer (the
      // front is the body's hurt radius from its middle: index.ts, front; the run crosses the ring's middle).
      expect(own(f).lane, `${what}: with its whole lane`).toBeCloseTo(Math.min(long, ring.r + Math.hypot(b.pos.x - ring.x, b.pos.y - ring.y) - b.hurtRadius));
    }
    expect(stopped).toBe(WAYS);
  });

  it('the first run of a Twin Charge stopped by a prop: it leans on the prop, in it by nothing', () => {
    const where = ogreFight(true);
    const probe = bossFixture({ level: where.level });
    const front = probe.data.number('boss_leading_edge_L');
    const long = probe.data.number('breaker.charge.length_L');
    const body = probe.data.number('rider_body_radius_L');
    const r = probe.data.number('prop_medium_radius_L');
    for (let k = 0; k < WAYS; k++) {
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      const ring = f.state.boss!.ring!;
      const way = (k * 2 * Math.PI) / WAYS + k / WAYS;
      // The last tick of the rest before the Twin Charge, the loop's last place on the stronger body.
      until(f, () => {
        rideTo(f, b.pos);
        return own(f).phase === 'rest' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1;
      }, 'the last tick of the rest before the Twin Charge');
      const most = Math.min(long, ring.r - b.radius - 2 * r - 2 * body);
      const room = front + ((most - front) * (k + 1)) / (WAYS + 2);
      place(f, ring);
      const prop = at(ring, way, room + b.radius + r);
      f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(prop.x, prop.y, r) }];
      rideTo(f, at(ring, way, room + b.radius + 2 * r + body + NEAR));
      tick(f);
      const what = `way ${k}`;
      expect(own(f).phase, what).toBe('tell');
      expect(own(f).attack, what).toBe('twin');
      expect(own(f).run, what).toBe(0);
      expect(own(f).lane, `${what}: the prop cuts the lane`).toBeCloseTo(room);
      untilPhase(f, 'wallStun', 'twin');
      const gap = solidGap(f.state.field.solids[0]!.shape, b.pos.x, b.pos.y, b.radius);
      expect(gap, `${what}: in the prop by nothing`).toBeGreaterThanOrEqual(-HAIR_L);
      expect(gap, `${what}: on the prop`).toBeLessThanOrEqual(HAIR_L);
    }
  });

  it('the second run of a Twin Charge stopped by a prop: it leans on the prop, in it by nothing', () => {
    const where = ogreFight(true);
    const probe = bossFixture({ level: where.level });
    const front = probe.data.number('boss_leading_edge_L');
    const long = probe.data.number('breaker.charge.length_L');
    const body = probe.data.number('rider_body_radius_L');
    const r = probe.data.number('prop_medium_radius_L');
    for (let k = 0; k < WAYS; k++) {
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      const ring = f.state.boss!.ring!;
      const what = `way ${k}`;
      until(f, () => {
        rideTo(f, b.pos);
        return own(f).phase === 'rest' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1;
      }, 'the last tick of the rest before the Twin Charge');
      // The first run: from the ring's west, at a knight on its middle, a lane clear of the wall and of every solid.
      place(f, { x: ring.x - ring.r + b.radius + front, y: ring.y });
      const from = { ...b.pos };
      f.state.field.solids = [];
      rideTo(f, ring);
      rideTo(f, ring);
      tick(f);
      expect(own(f).phase, what).toBe('tell');
      expect(own(f).attack, what).toBe('twin');
      expect(own(f).toWall, `${what}: the first run stops short of the wall`).toBe(false);
      // Where the first run ends: its lane's length along its aim.
      const end = at(from, own(f).aim, own(f).lane);
      until(f, () => own(f).phase === 'strike' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the first run');
      // The second run's way: back over the ring, a turn of the test's own to each side of the way to its middle.
      const way = Math.atan2(ring.y - end.y, ring.x - end.x) + ((k + 1) / (WAYS + 1) - 1 / 2) * (Math.PI / 2);
      // How far the ring's wall is from where it stops, along that way.
      const px = end.x - ring.x;
      const py = end.y - ring.y;
      const along = px * Math.cos(way) + py * Math.sin(way);
      const wall = -along + Math.sqrt(along * along - (px * px + py * py) + ring.r * ring.r);
      // A Medium prop in that way, a lane of the front or more from its body; the knight beyond the prop.
      const most = Math.min(long, wall - b.radius - 2 * r - 2 * body - NEAR);
      expect(most, `${what}: room for a lane of the front`).toBeGreaterThan(front);
      const room = front + ((most - front) * (k + 1)) / (WAYS + 2);
      const prop = at(end, way, room + b.radius + r);
      f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(prop.x, prop.y, r) }];
      const knight = at(end, way, room + b.radius + 2 * r + body + NEAR);
      rideTo(f, knight);
      rideTo(f, knight);
      tick(f);
      expect(Math.hypot(b.pos.x - end.x, b.pos.y - end.y), `${what}: the first run ended where its lane ends`).toBeLessThanOrEqual(NEAR);
      expect(own(f).phase, what).toBe('tell');
      expect(own(f).run, `${what}: the second run is told`).toBe(1);
      expect(own(f).lane, `${what}: the prop cuts the second lane`).toBeCloseTo(room);
      untilPhase(f, 'wallStun', 'twin');
      expect(own(f).run, what).toBe(1);
      const gap = solidGap(f.state.field.solids[0]!.shape, b.pos.x, b.pos.y, b.radius);
      expect(gap, `${what}: in the prop by nothing`).toBeGreaterThanOrEqual(-HAIR_L);
      expect(gap, `${what}: on the prop`).toBeLessThanOrEqual(HAIR_L);
    }
  });

  it('a Charge that no solid stops ends where its lane ends: a prop its body passes clear of moves its end by nothing, to the bit', () => {
    const where = ogreFight();
    const end = (withProp: boolean): Vec => {
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      const ring = f.state.boss!.ring!;
      until(f, () => {
        rideTo(f, b.pos);
        return own(f).phase === 'entry' && own(f).until - f.state.clock.tick <= 1;
      }, 'the last tick of the entry');
      place(f, ring);
      // A Medium prop beside the lane, its edge a hair clear of the body's way all along the run.
      const r = f.data.number('prop_medium_radius_L');
      const beside = { x: ring.x + ring.r / 2, y: ring.y + b.radius + r + NEAR };
      f.state.field.solids = withProp ? [{ id: 1, class: 'medium', shape: solidCircle(beside.x, beside.y, r) }] : [];
      rideTo(f, { x: ring.x + ring.r / 2, y: ring.y });
      tick(f);
      expect(own(f).phase).toBe('tell');
      expect(own(f).attack).toBe('charge');
      untilPhase(f, 'strike', 'charge');
      until(f, () => own(f).phase !== 'strike', 'the run\'s end');
      if (withProp) expect(solidGap(f.state.field.solids[0]!.shape, b.pos.x, b.pos.y, b.radius)).toBeGreaterThan(0);
      return { x: b.pos.x, y: b.pos.y };
    };
    const open = end(false);
    const passed = end(true);
    expect(passed.x).toBe(open.x);
    expect(passed.y).toBe(open.y);
  });
});
