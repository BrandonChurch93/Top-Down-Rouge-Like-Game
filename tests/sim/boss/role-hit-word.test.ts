// THE SIXTH WORD OF A ROLE'S `hit` (the manager's BUILD-57, point 4, work/manager/BUILD-57.md: "A TICK IS
// DAMAGE AND NEVER A HIT. Where a card counts hits, or asks for a hit made from a place, a status tick is
// none"; the roles' builder's ask of Dec 4, 2026, 12:58 PM MT and the lead's word of 1:01 PM: "the sixth word
// at your three calls of role.hit ... red first, on a head that holds J2's role.ts"). role.ts: `hit(state,
// ctx, fight, body, dealt, hit?)`, "the hit as boss.damage was handed it, where the frame hands it"; a role
// reads there whether the hit is a weapon's own or a tick of a status (`isTick`). The frame's half is held
// here: on each of the three ways a hit comes to a role through boss.damage (the boss's own body; a part with
// health of its own; a part that shares its boss's bar), the role is handed the very hit, so that a tick
// reads as a tick and a weapon's own hit as none. What a role does with it is its builder's
// (tests/sim/boss/tick-no-hit.test.ts).
//
// The roles of this file's frame are the game's own, each with a `hit` that first writes down what it was
// handed (the mock of roles.ts below changes nothing else of them). The two parts are the test's own, laid
// beside the body with the body's own size and health. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { addPart, isPart, isTick } from '../../../src/sim/boss/role';
import type { Enemy, EnemyHit, HitKind, LevelId } from '../../../src/sim/contract/index';
import { TEST_WEAPON, bossFixture, enter, own } from './helpers';
import type { BossFixture } from './helpers';

/** What the roles' `hit` of this file was handed, call by call; the names of the roles the frame holds. */
const told = vi.hoisted(() => ({ calls: [] as { body: number; dealt: number; hit: unknown }[], roles: [] as string[] }));

vi.mock('../../../src/sim/boss/roles', async (original) => {
  const real = await original<typeof import('../../../src/sim/boss/roles')>();
  const rolesOn: typeof real.rolesOn = (frame) => {
    const roles = real.rolesOn(frame);
    told.roles = Object.keys(roles);
    for (const role of Object.values(roles)) {
      const was = role.hit;
      role.hit = (state, ctx, fight, body, dealt, hit) => {
        told.calls.push({ body: body.id, dealt, hit });
        was?.call(role, state, ctx, fight, body, dealt, hit);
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
        if (x.role === undefined || x.lord === true || x.giantOf !== undefined || !told.roles.includes(x.role)) return;
        if (out.some((o) => o.role === x.role)) return;
        out.push({ role: x.role, level: `LA${land.number}.${lv.level}`, fight });
      });
    }
  }
  return out;
}

/** A part of the test's own beside the boss's body, with the body's own size and health; `shared`: it shares the boss's bar (index.ts, damage). */
function part(f: BossFixture, body: Enemy, name: string, shared: boolean): Enemy {
  const side = shared ? -1 : 1;
  const p = addPart(f.state, f.ctx, body, name, { x: body.pos.x + side * body.radius * [body, body, body].length, y: body.pos.y }, body.radius, body.maxHp);
  if (shared) p.ai['shared'] = true;
  p.targetable = true;
  expect(isPart(f.state.boss!, p)).toBe(true);
  return p;
}

/** One hit on a body through the frame; what the role was handed for it (the call the hit made, the last of them). */
function strike(f: BossFixture, body: Enemy, amount: number, kind?: HitKind): { hit: EnemyHit; out: { dealt: number; killed: boolean }; calls: { body: number; dealt: number; hit: unknown }[] } {
  const hit: EnemyHit = kind === undefined
    ? { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false }
    : { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false, kind };
  const from = told.calls.length;
  const out = boss.damage(f.state, f.ctx, body, hit);
  return { hit, out, calls: told.calls.slice(from) };
}

describe('the sixth word of a role\'s `hit` (BUILD-57, point 4): the frame hands the role the very hit boss.damage was handed', () => {
  const fights = roleFights();
  const WAYS = ['the boss\'s own body', 'a part with health of its own', 'a part that shares its boss\'s bar'] as const;

  it('the data holds a fight of every role the frame holds', () => {
    expect(told.roles.length).toBeGreaterThan(0);
    expect(fights.map((x) => x.role).sort()).toEqual([...told.roles].sort());
  });

  for (const row of fights) {
    for (const way of WAYS) {
      it(`${row.role}, ${row.level} fight ${row.fight}, ${way}: a tick of a status is handed as a tick, a weapon's own hit as none, each the hit itself`, () => {
        const f = bossFixture({ level: row.level });
        const body = enter(f, row.fight);
        expect(own(f).kind).toBe('role');
        const struck = way === WAYS[0] ? body : part(f, body, 'a test\'s part', way === WAYS[2]);
        const amount = body.maxHp / HITS_OF_A_BODY;
        // A tick, a weapon's own hit that names its kind, an area's, and a hit that names none (a hit made
        // before the contract's second revision): each lowers the health, leaves the boss alive and is
        // handed to the role once, whole.
        const kinds: (HitKind | undefined)[] = ['status', 'direct', 'area', undefined];
        for (const kind of kinds) {
          const { hit, out, calls } = strike(f, struck, amount, kind);
          const what = `${way}, a hit of the kind ${kind ?? 'unnamed'}`;
          expect(out.killed, what).toBe(false);
          expect(out.dealt, what).toBeGreaterThan(0);
          expect(calls.length, what).toBe(1);
          expect(calls[0]!.body, what).toBe(struck.id);
          expect(calls[0]!.dealt, what).toBe(out.dealt);
          // THE SIXTH WORD: the hit itself.
          expect(calls[0]!.hit, what).toBe(hit);
          expect(isTick(calls[0]!.hit as EnemyHit | undefined), what).toBe(kind === 'status');
        }
      });
    }
  }
});
