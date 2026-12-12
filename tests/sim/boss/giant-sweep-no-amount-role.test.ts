// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 15, the first of the second pass (the keeper's row
// O3041; the lead's br192 of Dec 11, 2026): one line of src/sim/boss/index.ts that a change stood on through
// the lists, held here by a scene that turns red with that change (MEASURED, see the record). Tests alone;
// no line of src.
//
// A HIT OF NO AMOUNT IS TOLD TO NO ROLE (src/sim/boss/index.ts, damage: "if (enemy.gone || enemy.hp <= 0 ||
// hit.amount <= 0) return { dealt: 0, killed: false };"; src/sim/boss/role.ts, `hit`: "A hit that lowered
// the health of a body of the fight (the boss's own, or a part's) and left the boss alive"). The sweep's
// change let a hit of exactly no amount go on (`hit.amount <= 0` to `<`). On a giant it changes nothing: the
// hit takes nothing, a hit of nothing is not said (emitHit), and a giant has no role; sweep 6's scene
// (giant-sweep-cry-marks.test.ts) stayed green for that. A LINE OF THE ROLES in what it changes (the first
// a player meets stands in the first land's second level): a role was handed, as a hit that lowered its
// body's health, one that lowered nothing, on each of the three ways a hit comes to a role (the boss's own
// body; a part with health of its own; a part that shares its boss's bar). A role that counts hits, or acts
// on a hit made from a place, would count or act on it. Whether the weapons ever send a hit of no amount
// was not read: the test holds the door's own word and the role's.
//
// The roles of this file's frame are the game's own, each with a `hit` that first writes down what it was
// handed, as tests/sim/boss/role-hit-word.test.ts has them (the mock of roles.ts below changes nothing
// else). The two parts are the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { addPart, isPart } from '../../../src/sim/boss/role';
import type { Enemy, EnemyHit, HitKind, LevelId } from '../../../src/sim/contract/index';
import { TEST_WEAPON, bossFixture, enter, own } from './helpers';
import type { BossFixture } from './helpers';

/** What the roles' `hit` of this file was handed, call by call; the names of the roles the frame holds. */
const told = vi.hoisted(() => ({ calls: [] as { body: number; dealt: number }[], roles: [] as string[] }));

vi.mock('../../../src/sim/boss/roles', async (original) => {
  const real = await original<typeof import('../../../src/sim/boss/roles')>();
  const rolesOn: typeof real.rolesOn = (frame) => {
    const roles = real.rolesOn(frame);
    told.roles = Object.keys(roles);
    for (const role of Object.values(roles)) {
      const was = role.hit;
      role.hit = (state, ctx, fight, body, dealt, hit) => {
        told.calls.push({ body: body.id, dealt });
        was?.call(role, state, ctx, fight, body, dealt, hit);
      };
    }
    return roles;
  };
  return { ...real, rolesOn };
});

/** The limit of a test of this file, in ms: the boss's fixture through an entry, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** Into how many hits a body's health is cut for the hit that takes something, so that it kills nobody: the test's own. */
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

/** One hit on a body through the frame: what came back, and the calls of a role's `hit` it made. */
function strike(f: BossFixture, body: Enemy, amount: number, kind?: HitKind): { out: { dealt: number; killed: boolean }; calls: { body: number; dealt: number }[] } {
  const hit: EnemyHit = kind === undefined
    ? { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false }
    : { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false, kind };
  const from = told.calls.length;
  const out = boss.damage(f.state, f.ctx, body, hit);
  return { out, calls: told.calls.slice(from) };
}

describe('a hit of no amount is told to no role (role.ts, `hit`; index.ts, damage; sweep 15 of O3041)', () => {
  const fights = roleFights();
  const WAYS = ['the boss\'s own body', 'a part with health of its own', 'a part that shares its boss\'s bar'] as const;

  it('the data holds a fight of every role the frame holds', () => {
    expect(told.roles.length).toBeGreaterThan(0);
    expect(fights.map((x) => x.role).sort()).toEqual([...told.roles].sort());
  });

  for (const row of fights) {
    for (const way of WAYS) {
      it(`${row.role}, ${row.level} fight ${row.fight}, ${way}: a hit of no amount, of any kind, deals nothing, says nothing, takes no health and is handed to no role; a hit of an amount is handed once`, () => {
        const f = bossFixture({ level: row.level });
        const body = enter(f, row.fight);
        expect(own(f).kind).toBe('role');
        const struck = way === WAYS[0] ? body : part(f, body, 'a test\'s part', way === WAYS[2]);
        const kinds: (HitKind | undefined)[] = ['status', 'direct', 'area', undefined];
        for (const kind of kinds) {
          const what = `${way}, a hit of no amount of the kind ${kind ?? 'unnamed'}`;
          const health = { body: body.hp, struck: struck.hp };
          const said = f.ctx.events.length;
          const { out, calls } = strike(f, struck, 0, kind);
          expect(out, what).toEqual({ dealt: 0, killed: false });
          expect(calls, what).toEqual([]);
          expect({ body: body.hp, struck: struck.hp }, what).toEqual(health);
          expect(f.ctx.events.length, what).toBe(said);
        }
        // The scene's own ground: a hit of an amount on the same body is handed to the role, once.
        const { out, calls } = strike(f, struck, body.maxHp / HITS_OF_A_BODY);
        expect(out.killed, way).toBe(false);
        expect(out.dealt, way).toBeGreaterThan(0);
        expect(calls, way).toEqual([{ body: struck.id, dealt: out.dealt }]);
      });
    }
  }
});
