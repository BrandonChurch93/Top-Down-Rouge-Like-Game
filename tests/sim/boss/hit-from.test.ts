// R113'S OTHER SENDER (kit/REQUESTS.md, R113; src/sim/contract/events.ts, `enemyHit`: "`from` is the place a
// FOE'S blow came from, on a hit that says `source: 'enemy'` alone ... It is the request's own word
// (EnemyHit.from, modules.ts), copied by whoever lands the hit into a place of the event's own (never the
// request's object) ... Absent when the hit has no place of its own to come from, and on every hit whose
// source is not an enemy, whatever its request holds"; work/INTEGRATION.md, the row R113: "whoever lands the
// hit (the enemies, the boss) fills it"; the lead's mail of Dec 4, 2026, 2:39 PM MT, point (a)). The boss's
// frame lands every hit on a body of the boss's and says `enemyHit` for it (boss.damage): the place is held
// here on each way a hit is said by it. A lord's fight is the lords' own (lords/frame.ts) and is not read here.
//
// The fights are the data's: the first of each role the frame holds, the first giant's and the first the
// one whose role no builder of a role holds (the Breaker's). The two parts are the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { addPart, isPart } from '../../../src/sim/boss/role';
import type { Enemy, EnemyHit, LevelId, SimEvent, Vec } from '../../../src/sim/contract/index';
import { TEST_WEAPON, bossFixture, enter, own } from './helpers';
import type { BossFixture } from './helpers';

/** The names of the roles the frame holds (the mock of roles.ts below changes nothing of them). */
const held = vi.hoisted(() => ({ roles: [] as string[] }));

vi.mock('../../../src/sim/boss/roles', async (original) => {
  const real = await original<typeof import('../../../src/sim/boss/roles')>();
  const rolesOn: typeof real.rolesOn = (frame) => {
    const roles = real.rolesOn(frame);
    held.roles = Object.keys(roles);
    return roles;
  };
  return { ...real, rolesOn };
});

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of
 * the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** Into how many hits a body's health is cut here, so that none of them kills: the test's own, no number of the game. */
const HITS_OF_A_BODY = 16;

type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
type Row = { who: string; level: LevelId; fight: number; kind: 'role' | 'giant' | 'breaker' };

/** The first fight of the data of each role the frame holds, of a giant and of the Breaker: no lord's. */
function fights(): Row[] {
  const out: Row[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        if (x.lord === true) return;
        // The frame's own kit plays a giant and the role no builder of a role holds (the Breaker).
        const kind = x.giantOf !== undefined ? 'giant' : x.role === undefined ? null : held.roles.includes(x.role) ? 'role' : 'breaker';
        if (kind === null) return;
        const who = kind === 'giant' ? 'a giant' : x.role!;
        if (out.some((o) => o.who === who)) return;
        out.push({ who, level: `LA${land.number}.${lv.level}`, fight, kind });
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

/** One hit on a body through the frame, and the one `enemyHit` said for it. */
function strike(f: BossFixture, body: Enemy, hit: EnemyHit): { out: { dealt: number; killed: boolean }; said: Hit } {
  const before = f.ctx.events.length;
  const out = boss.damage(f.state, f.ctx, body, hit);
  const said = f.ctx.events.slice(before).filter((e): e is Hit => e.type === 'enemyHit' && e.id === body.id);
  expect(said.length).toBe(1);
  return { out, said: said[0]! };
}

/** A place beside a body that is neither the body's nor the rider's: a blast's middle, the test's own. */
function beside(body: Enemy): Vec {
  return { x: body.pos.x + body.radius + body.hurtRadius, y: body.pos.y - body.radius - body.hurtRadius };
}

describe('R113, the boss\'s frame: `enemyHit.from` is the place a foe\'s blow came from, a place of the event\'s own; absent on a hit with no place and on the knight\'s', () => {
  const rows = fights();
  const WAYS = ['the boss\'s own body', 'a part with health of its own', 'a part that shares its boss\'s bar'] as const;

  it('the data holds a fight of every role the frame holds, a giant\'s and the Breaker\'s', () => {
    expect(held.roles.length).toBeGreaterThan(0);
    expect(rows.filter((x) => x.kind === 'role').map((x) => x.who).sort()).toEqual([...held.roles].sort());
    expect(rows.some((x) => x.kind === 'giant')).toBe(true);
    expect(rows.some((x) => x.kind === 'breaker')).toBe(true);
  });

  for (const row of rows) {
    for (const way of WAYS) {
      it(`${row.who}, ${row.level} fight ${row.fight}, ${way}: a hit that leaves it alive`, () => {
        const f = bossFixture({ level: row.level });
        const body = enter(f, row.fight);
        expect(own(f).kind).toBe(row.kind);
        const struck = way === WAYS[0] ? body : part(f, body, 'a test\'s part', way === WAYS[2]);
        const amount = body.maxHp / HITS_OF_A_BODY;
        const blast = beside(struck);
        // A foe's blow from a place.
        const foes: EnemyHit = { enemyId: struck.id, amount, weapon: null, crit: false, source: 'enemy', from: blast };
        const a = strike(f, struck, foes);
        expect(a.out.dealt).toBeGreaterThan(0);
        expect(a.out.killed).toBe(false);
        expect(a.said.source).toBe('enemy');
        expect(a.said.from).toEqual(blast);
        // A place of the event's own: neither the request's object nor the event's `pos`.
        expect(a.said.from).not.toBe(foes.from);
        expect(a.said.from).not.toBe(a.said.pos);
        // A foe's blow with no place of its own.
        const b = strike(f, struck, { enemyId: struck.id, amount, weapon: null, crit: false, source: 'enemy' });
        expect(b.said.source).toBe('enemy');
        expect('from' in b.said).toBe(false);
        // The knight's hit, whatever its request holds.
        const c = strike(f, struck, { enemyId: struck.id, amount, weapon: TEST_WEAPON, crit: false, from: { ...f.state.rider.pos } });
        expect('source' in c.said).toBe(false);
        expect('from' in c.said).toBe(false);
      });
    }

    it(`${row.who}, ${row.level} fight ${row.fight}: the hit that kills the boss`, () => {
      const f = bossFixture({ level: row.level });
      const body = enter(f, row.fight);
      const blast = beside(body);
      const foes: EnemyHit = { enemyId: body.id, amount: body.maxHp, weapon: null, crit: false, source: 'enemy', from: blast };
      const a = strike(f, body, foes);
      expect(a.out.killed).toBe(true);
      expect(a.said.source).toBe('enemy');
      expect(a.said.from).toEqual(blast);
      expect(a.said.from).not.toBe(foes.from);
    });
  }
});
