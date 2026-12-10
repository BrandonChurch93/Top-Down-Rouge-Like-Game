/**
 * A boss's part leaves the field with its boss, and the frame says so in the state on the kill's own tick
 * (src/sim/boss/index.ts, the kill and clearMade: "What the boss made leaves the field with it: its parts
 * fade with no kill and no reward"; ENEMIES-bosses.md l.111).
 *
 * WHY THIS FILE (the giants painter's finding of Dec 5, 2026, 11:02 PM MT, work/reports/giants_painter.md,
 * "FAULT TWO"; the lead's row of Dec 6, 12:21 AM MT, "a boss's part ... dies with its boss"): the scene keeps
 * a dead boss listed for his fall and not his part, so at the Warchief's death the standard is gone from one
 * picture to the next. The scene's cure reads what is held here and nothing else of the rules: on the tick
 * the boss is killed, each part of his that stood on the field has ONE record in state.departed, of that
 * tick, that says it is a part of the boss's (form 'part', owner 'boss'), where it stood, and that it was no
 * kill; the boss's own record is of the same tick; and the one enemyKilled of that tick is the boss's.
 * However the part stood: planted and a target, lying (toppled), or held up by its boss.
 *
 * The Warlord of land 1 and its standard are the roles' builder's (warlord.ts); they are ridden here only as
 * the one part a player meets first. No number of the game is typed.
 */
import { describe, expect, it } from 'vitest';
import { boss } from '../../../src/sim/boss/index';
import { isPart } from '../../../src/sim/boss/role';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { levels } from '../../../src/data/index';
import type { Departure, Enemy, EnemyHit, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { TEST_WEAPON, bossFixture, enter, events, hit, tick, until } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** A fight of the Warlord in its first land, the last of its level or not. */
function warlordFight(last: boolean): { level: LevelId; fight: number } {
  const land = fightOf('Warlord', false).land;
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const at = lv.fights.findIndex((x, i) => x.role === 'Warlord' && !x.strongerForm && (i === lv.fights.length - 1) === last);
    if (at >= 0) return { level: `LA${land}.${lv.level}`, fight: at };
  }
  throw new Error(`the data holds no Warlord fight that is ${last ? '' : 'not '}the last of its level`);
}

/** The parts of the fight's boss that stand on the field. */
const partsOf = (f: BossFixture): Enemy[] => f.state.enemies.filter((e) => !e.gone && isPart(f.state.boss!, e));

/** The Warlord in its fight with its standard planted and a target. */
function planted(last: boolean): { f: BossFixture; b: Enemy; part: Enemy } {
  const where = warlordFight(last);
  const f = bossFixture({ level: where.level });
  const b = enter(f, where.fight);
  until(f, () => partsOf(f).some((e) => e.targetable), 'the standard is planted and a target');
  const part = partsOf(f).find((e) => e.targetable)!;
  expect(part.id).toBe(warlordOwn(f.state.boss!).standard);
  return { f, b, part };
}

/** A weapon's hit on a body of the boss's, as the enemies module passes it on. */
function strike(f: BossFixture, on: Enemy, amount: number): { dealt: number; killed: boolean } {
  const h: EnemyHit = { enemyId: on.id, amount, weapon: TEST_WEAPON, crit: false };
  return boss.damage(f.state, f.ctx, on, h);
}

/**
 * The boss is killed on this tick: what the state and the events then say of him and of the part that stood.
 * `stood` is the part's place read before the kill; `how` names the case in a failure.
 */
function killAndRead(f: BossFixture, b: Enemy, part: Enemy, last: boolean, how: string): void {
  const tickNow = f.state.clock.tick;
  const stood = { x: part.pos.x, y: part.pos.y };
  const body = part.body;
  const before = f.ctx.events.length;
  const seen = f.state.departed.length;
  expect(part.gone, how).toBe(false);
  expect(hit(f, b.hp).killed, how).toBe(true);
  const said: SimEvent[] = f.ctx.events.slice(before);
  const left: Departure[] = f.state.departed.slice(seen);
  // The part is off the field, and the fight is over: a middle boss's is gone from the state, the last
  // boss's stands with the clock held for the level's end (the frame's kill).
  expect(part.gone, how).toBe(true);
  if (last) expect(f.state.clock.held, how).toBe('cleared');
  else expect(f.state.boss, how).toBeNull();
  // ONE record of the part, of the kill's tick, whole: a part of the boss's, where it stood, no kill.
  expect(left.filter((d) => d.enemyId === part.id), how).toEqual([
    { enemyId: part.id, body, form: 'part', owner: 'boss', tick: tickNow, credit: false, helper: false, weapon: null, pos: stood },
  ]);
  // The place is a copy: what moves the row later moves no record.
  expect(left.find((d) => d.enemyId === part.id)!.pos, how).not.toBe(part.pos);
  // The boss's own record is of the same tick, a kill.
  const own = left.filter((d) => d.enemyId === b.id);
  expect(own, how).toHaveLength(1);
  expect(own[0], how).toMatchObject({ enemyId: b.id, tick: tickNow, credit: true, weapon: TEST_WEAPON });
  // The one death of that tick is the boss's, and a part is no kill: the last boss's is said by the frame
  // itself (enemyKilled), a middle boss's is handed to enemies.kill, which says it (the fixture counts the
  // call); the part is handed to enemies.remove as faded, never to enemies.kill.
  if (last) expect(said.filter((e) => e.type === 'enemyKilled').map((e) => (e as Extract<SimEvent, { type: 'enemyKilled' }>).id), how).toEqual([b.id]);
  else expect(f.calls.killed, how).toEqual([{ id: b.id, weapon: TEST_WEAPON }]);
  expect(said.some((e) => e.type === 'enemyKilled' && e.id === part.id), how).toBe(false);
  expect(f.calls.killed.some((k) => k.id === part.id), how).toBe(false);
  expect(f.calls.removed.filter((r) => r.id === part.id), how).toEqual([{ id: part.id, how: 'faded' }]);
  const killed = said.filter((e) => e.type === 'bossKilled');
  expect(killed, how).toHaveLength(1);
  expect((killed[0] as Extract<SimEvent, { type: 'bossKilled' }>).tick, how).toBe(tickNow);
  // The record of the part is in the state BEFORE the tick ends: a reader of this tick's state has both.
  expect(f.state.departed.some((d) => d.enemyId === part.id && d.tick === tickNow), how).toBe(true);
  expect(events(f, 'bossKilled'), how).toHaveLength(1);
}

describe('a boss\'s part leaves with its boss, and the state says so on the kill\'s tick', () => {
  for (const last of [false, true]) {
    const which = last ? 'the level\'s last boss' : 'a middle boss';

    it(`${which}, the standard planted and a target`, () => {
      const { f, b, part } = planted(last);
      expect(warlordOwn(f.state.boss!).planted).toBe(true);
      expect(warlordOwn(f.state.boss!).toppled).toBe(false);
      killAndRead(f, b, part, last, `${which}, planted`);
    });

    it(`${which}, the standard lying (toppled by the rider's hits)`, () => {
      const { f, b, part } = planted(last);
      // More than its bar holds: it topples on that tick and is never removed by its health.
      strike(f, part, part.maxHp + part.hp);
      expect(warlordOwn(f.state.boss!).toppled).toBe(true);
      expect(part.gone).toBe(false);
      tick(f);
      expect(warlordOwn(f.state.boss!).toppled).toBe(true);
      killAndRead(f, b, part, last, `${which}, lying`);
    });

    it(`${which}, the standard held up by its boss (not planted)`, () => {
      const { f, b, part } = planted(last);
      until(f, () => !warlordOwn(f.state.boss!).planted && !part.gone, 'the Warlord holds the standard up');
      expect(part.targetable).toBe(false);
      killAndRead(f, b, part, last, `${which}, held up`);
    });
  }
});
