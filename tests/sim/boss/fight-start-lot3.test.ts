/**
 * A sweep of the bosses' builder's own rules, lot 3: the field clearing, where the boss stands as it enters,
 * and the tick its body stands in the ring (src/sim/boss/index.ts: onScreen, clearField, entryPlace,
 * startFight). The lead's bb57 of Dec 10, 2026, 10:08 PM MT: one rule line changed at a time in a scratch
 * copy, a test written for each change that stood green.
 *
 * TEN CHANGES STOOD GREEN under the files of these rules, and each is red under a test of this file:
 *   1. clearField: a body that is the boss's own is cleared            (the boss's own are not the field's)
 *   2. clearField: a mark that is the boss's own is spent              (the same test)
 *   3. onScreen: up and down, the body's radius is not counted         (a body at the top or bottom edge)
 *   4. entryPlace: the walk round the wall goes the other way first    (the walk, place by place)
 *   5. entryPlace: the walk steps two bodies of wall                   (the same test)
 *   6. entryPlace: the walk stops a quarter turn from the marker       (the walk goes round the whole wall)
 *   7. entryPlace: with no place free it stands where the field said   (with none free, the marker's point)
 *   8. startFight: the body carries a coin                             (the body as it is born)
 *   9. startFight: its birth tick is nothing                           (the same test)
 *  10. startFight: its on-screen tick is nothing                       (the same test)
 * One more, the body facing out of the ring as it enters, was red under one test of another matter alone
 * (tests/sim/boss/giant-flanker.test.ts, the loop of the Cut-in); it is held here in its own words.
 *
 * WHAT THE PLAN AND THE PICKS SAY:
 *   - ENEMIES-bosses.md l.72: "Enemy shots and harmful ground marks still on screen vanish ... Only ordinary
 *     enemies die." The source's own line on the clearing: "The boss's own are not the field's (owner
 *     'boss')". No body or mark of a boss stands at a clearing today (a fight that is over spends its own),
 *     so the first test lays one by hand: it holds the reading, not a ride.
 *   - BALANCE-feel.md l.404, as tests/sim/boss/warning.test.ts reads it: a body whose box still reaches into
 *     the camera's rectangle is on screen. That file holds it across; here it is held up and down.
 *   - ENEMIES-bosses.md l.79: "The boss enters at the locked ring's wall on the side its edge marker showed".
 *     The PICK of entryPlace (l.79 names no rule for a solid at the wall there): the marker's point first,
 *     "then round the wall from it, a body's radius of wall at a step, to the one side and the other by
 *     turns ... With none round the whole wall it stands at the marker's point."
 *   - The body faces into the ring as it enters. The plan names no facing at the entry (ENEMIES-bosses.md
 *     l.220 paints one facing and mirrors it): the build's own, held here as it stands.
 *   - BALANCE.md l.224: "one ordinary enemy in 50 (`gold_carrier_share`) carries a coin"; a boss is no
 *     ordinary enemy, and its gold is its pile (l.399). The contract's Enemy.onScreenTick: "The tick it
 *     first came on screen".
 *
 * Every width is read by name from the data. The made places and the counts of the test are the test's.
 */
import { describe, expect, it, vi } from 'vitest';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../src/sim/contract/index';
import { NEAR, body, bossFixture, enter, events, own, tick, warn } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the
 * game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** A place of the test far off every ring: where the field's double sends a body it refuses. No place of the game. */
const AWAY_L = 1000;
/** How many places of the walk the test refuses one after another: a count of the test. */
const REFUSED = 6;
/** The two sides a marker can show: the knight's facing as the warning starts (tests/sim/boss/warning.test.ts). */
const SIDES = [1, -1] as const;

/** The fights of the fixture's level that are no lord's: a giant's and a Breaker's, each entered by startFight. */
const FIGHTS = ((): number[] => {
  const f = bossFixture();
  const rows = f.data.level(f.state.meta.start.level).fights;
  return rows.map((_, i) => i).filter((i) => !rows[i]!.last);
})();

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

interface Ask { pos: Vec; radius: number }

/** A fixture whose field answers freePlace: the place itself, or a place far off every ring where the test refuses it. */
function refusing(side: 1 | -1, refuse: (ask: Ask, k: number) => boolean): { f: BossFixture; asked: Ask[] } {
  const f = bossFixture();
  f.state.rider.facing = side;
  const asked: Ask[] = [];
  f.ctx.modules.field.freePlace = (_state, _ctx, pos, radius) => {
    const ask = { pos: { x: pos.x, y: pos.y }, radius };
    asked.push(ask);
    return refuse(ask, asked.length - 1) ? { x: pos.x + AWAY_L, y: pos.y + AWAY_L } : { x: pos.x, y: pos.y };
  };
  return { f, asked };
}

/** The entry of a fight with no solid and no field's answer: the marker's point, the ring, and the walk's measures. */
function plainEntry(side: 1 | -1, fight: number): { there: Vec; ring: Vec; most: number; radius: number; base: number; step: number; far: Vec } {
  const f = bossFixture();
  f.state.rider.facing = side;
  const b = enter(f, fight);
  const ring = f.state.boss!.ring!;
  const most = ring.r - b.radius;
  expect(own(f).side).toBe(side);
  // The ring lies round the knight, so every place of the wall is as far from him as the first: none is
  // refused for being too near him.
  expect(away(ring, f.state.rider.pos)).toBe(0);
  expect(most).toBeGreaterThanOrEqual(f.data.number('boss_entry_min_L'));
  return {
    there: { ...b.pos }, ring: { x: ring.x, y: ring.y }, most, radius: b.radius,
    base: side > 0 ? 0 : Math.PI, step: b.radius / most, far: { x: ring.x - side * most, y: ring.y },
  };
}

describe('the field clearing leaves what is the boss\'s own, and reads the screen up and down as it reads it across (ENEMIES-bosses.md l.72; BALANCE-feel.md l.404)', () => {
  /** A harmful live mark laid by hand, of a body that is no longer on the field. */
  function mark(f: BossFixture, at: Vec, owner: Hazard['owner']): Hazard {
    const now = f.state.clock.tick;
    const long = f.ctx.ticks(f.data.number('boss_warning_s')) * 2;
    return addHazard(f.state, {
      ownerId: -1, owner, attack: 'a mark of the test', class: 'Graze', phase: 'live',
      shape: { kind: 'circle', x: at.x, y: at.y, r: f.data.number('rider_hurt_radius_L') },
      liveAt: now, endAt: now + long * 2, once: false, own: {},
    });
  }

  it('a body and a harmful mark whose owner is the boss stand through the clearing; the enemies\' body and mark beside them are taken (laid by hand: the reading, not a ride)', () => {
    for (const fight of FIGHTS) {
      const f = bossFixture();
      const v = f.state.view;
      const theirs = body(f, { x: v.x + v.w / 4, y: v.y });
      const kept = body(f, { x: v.x - v.w / 4, y: v.y });
      kept.owner = 'boss';
      const theirMark = mark(f, { x: v.x, y: v.y + v.h / 4 }, 'enemies');
      const keptMark = mark(f, { x: v.x, y: v.y - v.h / 4 }, 'boss');
      warn(f, fight);
      let n = 0;
      while (!own(f).cleared) {
        tick(f);
        n += 1;
        expect(n).toBeLessThanOrEqual(f.ctx.ticks(f.data.number('boss_warning_s')));
      }
      expect(f.calls.removed).toEqual([{ id: theirs.id, how: 'clearedOnScreen' }]);
      expect(kept.gone).toBe(false);
      expect(theirMark.phase).toBe('spent');
      expect(keptMark.phase).toBe('live');
      expect(events(f, 'fieldCleared')).toMatchObject([{ left: f.calls.removed.length, removed: f.calls.removed.length }]);
    }
  });

  it('a body whose centre is past the top or the bottom edge and whose box still reaches in leaves its gems; one whose whole box is past it leaves silent', () => {
    const f = bossFixture();
    const v = f.state.view;
    const radius = f.data.number('enemy_fodder_body_radius_L');
    const want: { id: number; how: string }[] = [];
    for (const way of [1, -1]) {
      const onEdge = body(f, { x: v.x, y: v.y + way * (v.h / 2 + radius / 2) });
      const justOff = body(f, { x: v.x, y: v.y + way * (v.h / 2 + radius * 2) });
      want.push({ id: onEdge.id, how: 'clearedOnScreen' }, { id: justOff.id, how: 'silent' });
    }
    warn(f, FIGHTS[0]!);
    while (!own(f).cleared) tick(f);
    expect(f.calls.removed).toEqual(want);
  });
});

describe('with its place at the wall refused, the boss walks round the wall from its marker\'s point (the PICK of entryPlace on ENEMIES-bosses.md l.79)', () => {
  /** The place of the walk after so many refusals: the marker's point, then one step to the one side, one to the other, two to the one, and on. */
  const stepsOf = (n: number): number => (n === 0 ? 0 : n % 2 === 1 ? (n + 1) / 2 : -n / 2);

  it('place by place: the marker\'s point, then a body\'s radius of wall to the one side, then to the other, then two to the one side, and on; each asked with the body\'s own radius', () => {
    for (const side of SIDES) {
      for (const fight of FIGHTS) {
        const p = plainEntry(side, fight);
        // The walk of the test stays on the marker's half of the wall.
        expect(stepsOf(REFUSED - 1) * p.step).toBeLessThan(Math.PI / 2);
        for (let n = 0; n <= REFUSED; n++) {
          const { f, asked } = refusing(side, (_ask, k) => k < n);
          const b = enter(f, fight);
          const a = p.base + stepsOf(n) * p.step;
          const want = { x: p.ring.x + Math.cos(a) * p.most, y: p.ring.y + Math.sin(a) * p.most };
          expect(away(b.pos, want), `side ${side}, fight ${fight}, ${n} places refused`).toBeLessThan(NEAR);
          expect(asked.length).toBe(n + 1);
          expect(asked.every((x) => x.radius === b.radius)).toBe(true);
          // A step is a body's radius of wall: the place after one refusal lies that far along the wall.
          if (n === 1) expect(Math.abs(away(b.pos, p.there) - 2 * p.most * Math.sin(p.step / 2))).toBeLessThan(NEAR);
          if (n === 0) expect(b.pos).toEqual(p.there);
        }
      }
    }
  });

  it('the walk goes round the whole wall: with every place refused but the last by the wall\'s far point, the boss stands there, a body\'s radius or less from that point', () => {
    for (const side of SIDES) {
      for (const fight of FIGHTS) {
        const p = plainEntry(side, fight);
        const { f, asked } = refusing(side, (ask) => away(ask.pos, p.far) > p.radius);
        const b = enter(f, fight);
        expect(away(b.pos, p.far)).toBeLessThanOrEqual(p.radius);
        expect((b.pos.x - p.ring.x) * side).toBeLessThan(0);
        expect(asked.length).toBeGreaterThan(REFUSED);
      }
    }
  });

  it('with none free round the whole wall it stands at its marker\'s point, not where the field sent it', () => {
    for (const side of SIDES) {
      for (const fight of FIGHTS) {
        const p = plainEntry(side, fight);
        const { f, asked } = refusing(side, () => true);
        const b = enter(f, fight);
        expect(b.pos).toEqual(p.there);
        expect(b.prev).toEqual(p.there);
        // The whole wall was asked: a place by the far point among them.
        expect(asked.some((x) => away(x.pos, p.far) <= p.radius)).toBe(true);
      }
    }
  });
});

describe('the tick the boss\'s body stands in the ring (ENEMIES-bosses.md l.79; BALANCE.md l.224; the contract\'s Enemy)', () => {
  it('it faces into the ring, away from the wall it entered by, on that tick and through its whole entry', () => {
    for (const side of SIDES) {
      for (const fight of FIGHTS) {
        const f = bossFixture();
        f.state.rider.facing = side;
        const b = enter(f, fight);
        expect(Math.sign(b.pos.x - f.state.boss!.ring!.x)).toBe(side);
        let n = 0;
        while (own(f).phase === 'entry') {
          expect(b.act, `side ${side}, fight ${fight}, tick ${n} of the entry`).toBeDefined();
          expect(away(b.act!.dir, { x: -side, y: 0 })).toBeLessThan(NEAR);
          tick(f);
          n += 1;
        }
        expect(n).toBeGreaterThan(1);
      }
    }
  });

  it('it carries no coin, and its birth tick and its on-screen tick are the tick the ring locked', () => {
    for (const fight of FIGHTS) {
      const f = bossFixture();
      const b = enter(f, fight);
      const now = f.state.clock.tick;
      expect(events(f, 'ringLocked')).toMatchObject([{ fight, tick: now }]);
      expect(events(f, 'enemySpawned')).toMatchObject([{ id: b.id, tick: now }]);
      // The warning is not the level's first tick: a tick of nothing would be told apart.
      expect(now).toBeGreaterThan(0);
      expect(b.carriesGold).toBe(false);
      expect(b.spawnTick).toBe(now);
      expect(b.onScreenTick).toBe(now);
    }
  });
});
