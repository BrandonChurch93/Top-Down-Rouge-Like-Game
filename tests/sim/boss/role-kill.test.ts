// A killing hit through the frame, on a body a role runs (the lead's mail of Dec 3, 2026, 6:56 PM MT, on
// index.ts's line "the kill never passed to the role"; kept as he asked at 7:43 PM). The frame hands a
// role's `hit` only a hit that lowered the body's health and left it alive (role.ts, `hit`); a hit that
// kills is the role's `died`, called by the frame's `die` before the fight's own things are cleared. Read
// here on the Warlord, whose `died` alone writes its standard off on that path: the standard, a part of the
// Warlord, fades with it.
//
// A BOSS'S DEATH IS SEEN WHOLE AND PAYS ONCE (the manager's BUILD-57, point 3 (d), work/manager/BUILD-57.md:
// "Where a tick would kill a boss that is out of sight (states 5 and 6), the kill is not lost and its death
// is not played where nobody sees it. How is its builder's"; the lead's word of Dec 4, 2026, 12:20 PM MT on
// how: "the role's died() sets the body where it is next seen; the frame reads the body's place only after
// it; the picture, the pile and the chest laid there"). The frame's half is held here, on every role of the
// data, a middle fight and a last one each: a `died` that moves the body is told first, and all that the
// death lays lies where it left the body. The roles of this file's frame are the game's own, each with a
// `died` that first sets the body on the place the test names (the mock of roles.ts below changes nothing
// else of them).
//
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { enemyById } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, Vec } from '../../../src/sim/contract/index';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { boss } from '../../../src/sim/boss/index';
import { TEST_WEAPON, bossBody, bossFixture, enter, events, hit, own, showerWorth, until } from './helpers';
import type { BossFixture } from './helpers';

/** Where the roles' `died` of this file sets the body before the role's own `died` runs; null: nowhere. */
const seenAt = vi.hoisted(() => ({ to: null as { x: number; y: number } | null, told: 0, roles: [] as string[] }));

vi.mock('../../../src/sim/boss/roles', async (original) => {
  const real = await original<typeof import('../../../src/sim/boss/roles')>();
  const rolesOn: typeof real.rolesOn = (frame) => {
    const roles = real.rolesOn(frame);
    seenAt.roles = Object.keys(roles);
    for (const role of Object.values(roles)) {
      const was = role.died;
      role.died = (state, ctx, fight, body) => {
        seenAt.told += 1;
        if (seenAt.to !== null) {
          body.pos.x = seenAt.to.x;
          body.pos.y = seenAt.to.y;
        }
        was?.call(role, state, ctx, fight, body);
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

/** The first Warlord of the data, in its ring. */
function warlord(): BossFixture {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.role === 'Warlord' && x.lord !== true);
      if (fight < 0) continue;
      const level: LevelId = `LA${land.number}.${lv.level}`;
      const f = bossFixture({ level });
      enter(f, fight);
      expect(own(f).kind).toBe('role');
      return f;
    }
  }
  throw new Error('the data holds no Warlord');
}

describe('a hit on a role\'s body through the frame (index.ts, damage and die)', () => {
  it('a hit that leaves the Warlord alive leaves its standard planted; the hit that kills it reaches the role\'s `died`, and the standard goes with it', () => {
    const f = warlord();
    until(f, () => warlordOwn(f.state.boss!).standard >= 0, 'the standard is planted');
    const body = bossBody(f);
    const id = warlordOwn(f.state.boss!).standard;
    const part = enemyById(f.state, id)!;
    expect(part.gone).toBe(false);
    // Half of what it has: it lives, and nothing of the standard moves.
    const first = hit(f, body.hp / 2);
    expect(first.killed).toBe(false);
    expect(body.gone).toBe(false);
    expect(warlordOwn(f.state.boss!).standard).toBe(id);
    expect(part.gone).toBe(false);
    // More than it has left: it dies on this call.
    const fight = f.state.boss!;
    const last = hit(f, body.maxHp);
    expect(last.killed).toBe(true);
    expect(body.hp).toBe(0);
    expect(fight.stage).toBe('dead');
    expect(warlordOwn(fight).standard).toBe(-1);
    expect(part.gone).toBe(true);
  });
});

/** The fights of the data that a built role of the kit runs and no lord: the first middle one and the first last one of each role. */
function roleFights(): { role: string; level: LevelId; fight: number; last: boolean }[] {
  const out: { role: string; level: LevelId; fight: number; last: boolean }[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      lv.fights.forEach((x, fight) => {
        if (x.role === undefined || x.lord === true || x.giantOf !== undefined || !seenAt.roles.includes(x.role)) return;
        const last = fight === lv.fights.length - 1;
        if (out.some((o) => o.role === x.role && o.last === last)) return;
        out.push({ role: x.role, level: `LA${land.number}.${lv.level}`, fight, last });
      });
    }
  }
  return out;
}

describe('a boss\'s death is seen whole and pays once (BUILD-57, 3 (d)): the frame reads the body\'s place only after the role\'s `died`', () => {
  const fights = roleFights();

  it('the data holds a middle fight and a last fight of a role', () => {
    expect(fights.some((x) => !x.last)).toBe(true);
    expect(fights.some((x) => x.last)).toBe(true);
  });

  for (const row of fights) {
    it(`${row.role}, ${row.level} fight ${row.fight} (${row.last ? 'the last' : 'a middle'} boss): the pile${row.last ? ' and the death told' : ', the chest and the kill'} lie where \`died\` left the body; paid once`, () => {
      const f = bossFixture({ level: row.level });
      enter(f, row.fight);
      expect(own(f).kind).toBe('role');
      const fight = f.state.boss!;
      const body = bossBody(f);
      const ring = fight.ring!;
      // A place of the ring that is not the body's: across the ring's middle from it, half way to the wall.
      const dx = ring.x - body.pos.x;
      const dy = ring.y - body.pos.y;
      const far = Math.hypot(dx, dy);
      const to: Vec = far > 0 ? { x: ring.x + (dx / far) * (ring.r / 2), y: ring.y + (dy / far) * (ring.r / 2) } : { x: ring.x + ring.r / 2, y: ring.y };
      const stood = { x: body.pos.x, y: body.pos.y };
      expect(Math.hypot(to.x - stood.x, to.y - stood.y)).toBeGreaterThan(body.radius);
      const told = seenAt.told;
      const paid = f.calls.xp.length;
      const piles = f.calls.placed.length;
      const chests = f.calls.chests.length;
      const kills = f.calls.killed.length;
      const deaths = f.state.stats.bossKillTicks.length;
      seenAt.to = to;
      let last: { dealt: number; killed: boolean };
      try {
        last = hit(f, body.maxHp);
      } finally {
        seenAt.to = null;
      }
      expect(last.killed).toBe(true);
      expect(seenAt.told).toBe(told + 1);
      // Paid once: the levels, the pile, the death's tick. The levels of the last boss are credited at once;
      // a middle boss's are laid as gems that fly and nothing is credited on this tick (row O2979).
      const levels = f.data.number(row.last ? 'last_boss_payout_levels' : 'boss_payout_levels') * f.xpNeed;
      expect(f.calls.xp.slice(paid)).toEqual(row.last ? [{ amount: levels, source: 'boss' }] : []);
      expect(showerWorth(f)).toBeCloseTo(row.last ? 0 : levels);
      expect(f.state.stats.bossKillTicks.length).toBe(deaths + 1);
      const all = f.calls.placed.length;
      const laid = f.calls.placed.slice(piles).filter((t) => t.kind === 'coin');
      expect(laid.length).toBe(1);
      expect(laid[0]!.pos).toEqual(to);
      if (row.last) {
        // The last boss: the frame tells the death itself, at the place.
        const dead = events(f, 'enemyKilled').filter((e) => e.type === 'enemyKilled' && e.id === body.id);
        expect(dead.length).toBe(1);
        expect(dead[0]!.type === 'enemyKilled' && dead[0]!.pos).toEqual(to);
        expect(f.calls.chests.length).toBe(chests);
      } else {
        // A middle boss: its chest drops at the place, and the enemies are handed the body standing there.
        expect(f.calls.chests.length).toBe(chests + 1);
        expect(f.calls.chests[chests]!.pos).toEqual(to);
        expect(f.calls.killed.length).toBe(kills + 1);
        expect(f.calls.killed[kills]!.id).toBe(body.id);
        expect(body.pos).toEqual(to);
      }
      // A second blow on the dead body pays nothing and tells no role.
      const again = boss.damage(f.state, f.ctx, body, { enemyId: body.id, amount: body.maxHp, weapon: TEST_WEAPON, crit: false });
      expect(again).toEqual({ dealt: 0, killed: false });
      expect(f.calls.xp.length).toBe(paid + (row.last ? 1 : 0));
      expect(f.calls.placed.length).toBe(all);
      expect(seenAt.told).toBe(told + 1);
    });

    // The weapons' builder's finding (the lead's mail of Dec 4, 2026, 2:39 PM MT, point (b)): the killing
    // hit's own `enemyHit` is read of the body too, and by the lead's word of 12:20 PM "the frame reads the
    // body's place only after" the role's `died`: the number of the blow that killed is not shown where
    // nobody sees it (BUILD-57, 3 (d)). A hit that leaves the body alive is said where it stands.
    it(`${row.role}, ${row.level} fight ${row.fight} (${row.last ? 'the last' : 'a middle'} boss): the killing hit is said once, where \`died\` left the body, before the death is told; a hit that leaves it alive, where it stands`, () => {
      const f = bossFixture({ level: row.level });
      enter(f, row.fight);
      const fight = f.state.boss!;
      const body = bossBody(f);
      const ring = fight.ring!;
      const dx = ring.x - body.pos.x;
      const dy = ring.y - body.pos.y;
      const far = Math.hypot(dx, dy);
      const to: Vec = far > 0 ? { x: ring.x + (dx / far) * (ring.r / 2), y: ring.y + (dy / far) * (ring.r / 2) } : { x: ring.x + ring.r / 2, y: ring.y };
      const stood = { x: body.pos.x, y: body.pos.y };
      const saidOf = (): SimEvent[] => events(f, 'enemyHit').filter((e) => e.type === 'enemyHit' && e.id === body.id);
      // A blow that leaves it alive: half of the health it has.
      const before = saidOf().length;
      const first = hit(f, body.hp / 2);
      expect(first.killed).toBe(false);
      const alive = saidOf().slice(before);
      expect(alive.length).toBe(1);
      expect(alive[0]!.type === 'enemyHit' && alive[0]!.pos).toEqual(stood);
      // The blow that kills: `died` sets the body on the place.
      const left = body.hp;
      seenAt.to = to;
      let last: { dealt: number; killed: boolean };
      try {
        last = hit(f, body.maxHp);
      } finally {
        seenAt.to = null;
      }
      expect(last.killed).toBe(true);
      const said = saidOf().slice(before + 1);
      expect(said.length).toBe(1);
      const e = said[0]!;
      expect(e.type === 'enemyHit' && e.pos).toEqual(to);
      expect(e.type === 'enemyHit' && e.amount).toBe(left);
      expect(last.dealt).toBe(left);
      // The hit is said before the death is: the last boss's by the frame, a middle one's by the enemies' kill.
      const at = f.ctx.events.indexOf(e);
      const fell = f.ctx.events.findIndex((x) => x.type === 'bossKilled' || (x.type === 'enemyKilled' && x.id === body.id));
      if (row.last) expect(fell).toBeGreaterThan(at);
      else expect(f.calls.killed.some((k) => k.id === body.id)).toBe(true);
    });
  }
});

