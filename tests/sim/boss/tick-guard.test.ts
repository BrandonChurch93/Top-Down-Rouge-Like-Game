// R117, A STATUS'S TICK ON A BOSS'S OWN BODY THAT IS NO TARGET (the manager's BUILD-57, point 3,
// work/manager/BUILD-57.md: "A TICK OF A BLEED OR A BURN PAYS ON A BODY WHEREVER THE PLAN DOES NOT CALL THAT
// BODY INVULNERABLE, UNHITTABLE OR GONE. A body the player cannot aim at is not by that a body that cannot be
// hurt"; the lead's ruling of Dec 4, 2026, 2:33 PM MT, point 2: "The boss's builder builds the guard in
// boss.damage, red first: a tick is turned away in state 2 (a body gone), state 4 (the Gold-Thief's dive,
// invulnerable while submerged) and state 8 (a boss's body leaving); it pays in ... state 5 (the Marksman's
// unseen leap) and state 6 (the Skylord out of the view)"). The enemies' one clause hands every status tick
// on a boss's body that is not a part on to boss.damage whatever `targetable` says; what the frame does
// with it is held here, on the frame alone (boss.damage called as the enemies would call it).
//
// HOW THE FRAME TELLS THEM (src/sim/boss/index.ts, `tickPays`). All of 4, 5 and 6 reach it as a body of the
// fight under way that is no target. It asks the role: the role's word `shut` is true while the plan calls
// its body invulnerable (boss-cards/LA4-scorched-wastes.md l.187, "invulnerable while submerged"); left out
// or false, the tick pays (5 and 6). A body that is gone is turned away as every hit on it is (2). A body
// that is no target and is not the own body of a fight under way (8: the fight is over, the body leaves;
// and a part outside the time its card makes it a target, BUILD-57 point 3 (c)) is turned away.
// A body that IS a target is not the guard's: every hit on it lands as it did.
//
// The roles of this file's frame are the game's own, each with a `shut` that says what the test names and a
// `hit` that first writes down that it was told (the mock of roles.ts below changes nothing else of them).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { addPart, isPart } from '../../../src/sim/boss/role';
import type { Enemy, EnemyHit, HitKind, LevelId } from '../../../src/sim/contract/index';
import { TEST_WEAPON, bossFixture, enter, events, own, until } from './helpers';
import type { BossFixture } from './helpers';

/** What the roles of this file say and were told: `shut` is their answer; `hits`, the ids of the bodies their `hit` was told of. */
const word = vi.hoisted(() => ({ shut: false, asked: 0, hits: [] as number[], roles: [] as string[] }));

vi.mock('../../../src/sim/boss/roles', async (original) => {
  const real = await original<typeof import('../../../src/sim/boss/roles')>();
  const rolesOn: typeof real.rolesOn = (frame) => {
    const roles = real.rolesOn(frame);
    word.roles = Object.keys(roles);
    for (const role of Object.values(roles)) {
      const was = role.hit;
      role.hit = (state, ctx, fight, body, dealt, hit) => {
        word.hits.push(body.id);
        was?.call(role, state, ctx, fight, body, dealt, hit);
      };
      (role as { shut?: () => boolean }).shut = () => {
        word.asked += 1;
        return word.shut;
      };
    }
    return roles;
  };
  return { ...real, rolesOn };
});

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** Into how many hits a body's health is cut here, so that none of them kills: the test's own, no number of the game. */
const HITS_OF_A_BODY = 16;

/** The first fight of the data of each role the frame holds: no lord's, no giant's. */
function roleFights(): { role: string; level: LevelId; fight: number }[] {
  const out: { role: string; level: LevelId; fight: number }[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        if (x.role === undefined || x.lord === true || x.giantOf !== undefined || !word.roles.includes(x.role)) return;
        if (out.some((o) => o.role === x.role)) return;
        out.push({ role: x.role, level: `LA${land.number}.${lv.level}`, fight });
      });
    }
  }
  return out;
}

/** One hit on a body through the frame, as the enemies hand it on; what it gave, what was said of it and whether the role was told. */
function strike(f: BossFixture, body: Enemy, amount: number, kind: HitKind): { out: { dealt: number; killed: boolean }; said: number; told: number } {
  const hit: EnemyHit = { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false, kind };
  const said = events(f, 'enemyHit').length;
  const told = word.hits.length;
  const out = boss.damage(f.state, f.ctx, body, hit);
  return { out, said: events(f, 'enemyHit').length - said, told: word.hits.length - told };
}

/** A role's fight under way, its body made no target as a role makes it (`targetable` alone), the role's word as named. */
function unseen(row: { level: LevelId; fight: number }, shut: boolean): { f: BossFixture; body: Enemy } {
  const f = bossFixture({ level: row.level });
  const body = enter(f, row.fight);
  expect(own(f).kind).toBe('role');
  body.targetable = false;
  word.shut = shut;
  return { f, body };
}

describe('R117: a status\'s tick on a boss\'s own body that is no target (index.ts, damage and tickPays)', () => {
  const fights = roleFights();

  it('the data holds a fight of every role the frame holds', () => {
    expect(word.roles.length).toBeGreaterThan(0);
    expect(fights.map((x) => x.role).sort()).toEqual([...word.roles].sort());
  });

  for (const row of fights) {
    const who = `${row.role}, ${row.level} fight ${row.fight}`;

    it(`${who}, states 5 and 6 (no target, the role's body not shut): a tick PAYS, is said once and told to the role; the tick that kills it kills it once`, () => {
      const { f, body } = unseen(row, false);
      const amount = body.maxHp / HITS_OF_A_BODY;
      const before = body.hp;
      const one = strike(f, body, amount, 'status');
      expect(one.out).toEqual({ dealt: amount, killed: false });
      expect(body.hp).toBe(before - amount);
      expect(one.said).toBe(1);
      expect(one.told).toBe(1);
      // The tick that takes all it has left: the death is the frame's own, once.
      const last = strike(f, body, body.maxHp, 'status');
      expect(last.out.killed).toBe(true);
      expect(body.hp).toBe(0);
      expect(events(f, 'bossKilled').length).toBe(1);
      // And nothing after it (state 2 begins: a body gone, or at 0).
      const after = strike(f, body, amount, 'status');
      expect(after.out).toEqual({ dealt: 0, killed: false });
      expect(after.said).toBe(0);
      expect(events(f, 'bossKilled').length).toBe(1);
    });

    it(`${who}, state 4 (no target, the role says its body is shut): a tick is TURNED AWAY: nothing dealt, nothing said, the role not told, the health as it was, however large the tick`, () => {
      const { f, body } = unseen(row, true);
      const before = body.hp;
      for (const amount of [body.maxHp / HITS_OF_A_BODY, body.maxHp + body.maxHp]) {
        const asked = word.asked;
        const one = strike(f, body, amount, 'status');
        expect(word.asked).toBeGreaterThan(asked);
        expect(one.out).toEqual({ dealt: 0, killed: false });
        expect(one.said).toBe(0);
        expect(one.told).toBe(0);
        expect(body.hp).toBe(before);
        expect(body.gone).toBe(false);
        expect(f.state.boss!.stage).toBe('fight');
        expect(events(f, 'bossKilled')).toEqual([]);
      }
      // It comes up: a target again, and the same tick pays.
      body.targetable = true;
      const up = strike(f, body, body.maxHp / HITS_OF_A_BODY, 'status');
      expect(up.out.dealt).toBeGreaterThan(0);
      expect(body.hp).toBeLessThan(before);
    });

    it(`${who}: a body that IS a target is not the guard's: a tick lands on it whatever the role's word, and the role is not asked`, () => {
      for (const shut of [false, true]) {
        const { f, body } = unseen(row, shut);
        body.targetable = true;
        const amount = body.maxHp / HITS_OF_A_BODY;
        const asked = word.asked;
        const one = strike(f, body, amount, 'status');
        expect(one.out).toEqual({ dealt: amount, killed: false });
        expect(one.said).toBe(1);
        expect(word.asked).toBe(asked);
      }
    });

    it(`${who}: the guard reads a tick alone: a weapon's own hit handed on to a body that is no target lands as it did, the role's word unasked (the enemies turn such a hit away before the frame)`, () => {
      for (const kind of ['direct', 'area'] as const) {
        const { f, body } = unseen(row, true);
        const amount = body.maxHp / HITS_OF_A_BODY;
        const asked = word.asked;
        const one = strike(f, body, amount, kind);
        expect(one.out, kind).toEqual({ dealt: amount, killed: false });
        expect(one.said, kind).toBe(1);
        expect(word.asked, kind).toBe(asked);
      }
    });

    it(`${who}: a part that is no target answers a tick nothing (BUILD-57, point 3 (c)), with health of its own or sharing its boss's bar`, () => {
      for (const shared of [false, true]) {
        const { f, body } = unseen(row, false);
        body.targetable = true;
        const side = shared ? -1 : 1;
        const part = addPart(f.state, f.ctx, body, 'a test\'s part', { x: body.pos.x + side * body.radius * [body, body, body].length, y: body.pos.y }, body.radius, body.maxHp);
        if (shared) part.ai['shared'] = true;
        expect(isPart(f.state.boss!, part)).toBe(true);
        expect(part.targetable).toBe(false);
        const before = [body.hp, part.hp];
        const one = strike(f, part, body.maxHp / HITS_OF_A_BODY, 'status');
        expect(one.out).toEqual({ dealt: 0, killed: false });
        expect(one.said).toBe(0);
        expect(one.told).toBe(0);
        expect([body.hp, part.hp]).toEqual(before);
        // Made a target by its card, it answers as it did.
        part.targetable = true;
        expect(strike(f, part, body.maxHp / HITS_OF_A_BODY, 'status').out.dealt).toBeGreaterThan(0);
      }
    });
  }

  it('state 2, a body gone: every tick is turned away, a middle boss killed and a last one', () => {
    let last = 0;
    let middle = 0;
    for (const row of fights) {
      const f = bossFixture({ level: row.level });
      const body = enter(f, row.fight);
      if (f.state.boss!.last) last += 1;
      else middle += 1;
      word.shut = false;
      expect(strike(f, body, body.maxHp, 'direct').out.killed).toBe(true);
      const kills = f.calls.killed.length;
      for (const kind of ['status', 'direct', 'area'] as const) {
        const one = strike(f, body, body.maxHp, kind);
        expect(one.out).toEqual({ dealt: 0, killed: false });
        expect(one.said).toBe(0);
      }
      expect(events(f, 'bossKilled').length).toBe(1);
      expect(f.calls.killed.length).toBe(kills);
    }
    expect(middle).toBeGreaterThan(0);
    console.log(`READING a body gone: ${fights.length} roles' fights, ${middle} of a middle boss, ${last} of a last one`);
  });

  it('state 8, a boss\'s body leaving: the Runner that got away is paid no tick, as the frame leaves it (gone) and while it fades yet (no target, of no fight)', () => {
    const row = fights.find((x) => x.role === 'Runner');
    expect(row).toBeDefined();
    const f = bossFixture({ level: row!.level });
    const body = enter(f, row!.fight);
    word.shut = false;
    until(f, () => f.state.boss === null, 'the Runner leaves');
    expect(events(f, 'bossEscaped').length).toBe(1);
    expect(body.targetable).toBe(false);
    expect(body.hp).toBeGreaterThan(0);
    const before = body.hp;
    // As the frame leaves it, and with the body not yet taken for gone by whoever holds it: the same answer.
    for (const gone of [body.gone, false]) {
      body.gone = gone;
      const one = strike(f, body, body.maxHp + body.maxHp, 'status');
      expect(one.out, `gone ${gone}`).toEqual({ dealt: 0, killed: false });
      expect(one.said, `gone ${gone}`).toBe(0);
      expect(body.hp, `gone ${gone}`).toBe(before);
    }
    expect(f.calls.killed).toEqual([]);
    expect(events(f, 'bossKilled')).toEqual([]);
    expect(events(f, 'enemyKilled')).toEqual([]);
  });
});
