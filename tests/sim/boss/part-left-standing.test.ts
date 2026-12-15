/**
 * A part its role left standing leaves the field with its boss all the same: the frame itself fades it on
 * the kill's tick (src/sim/boss/index.ts, clearMade: "its parts fade with no kill and no reward (the role
 * fades its own in `died`; one it left standing is faded here)"; ENEMIES-bosses.md l.161, "When a boss dies,
 * everything it made is cleared at once").
 *
 * WHY THIS FILE (the boss builder's record J 221, the control p2 of Dec 13, 2026, 3:08 AM MT): the file
 * part-death.test.ts rides the Warlord's standard, and the Warlord's own `died` fades that standard before
 * the frame comes to it (warlord.ts, `died`; role.ts, fadePart). With the frame's own fade taken out that
 * file stayed green, six of six: it never asks the frame's fade. Here the part is one NO role knows. The
 * test lays it beside the standard through the roles' own addPart, under a name of the test's, so no `died`
 * fades it and only the frame's fade takes it off the field.
 *
 * What is asked, on the tick the boss is killed, of the part no role knows: it is off the field; it was
 * handed to enemies.remove ONCE, as faded, and never to enemies.kill; it has ONE record in state.departed,
 * of that tick, whole (a part of the boss's, where it stood, no kill); and no enemyKilled names it. The
 * Warlord's own standard beside it goes as before.
 *
 * The Warlord of land 1 and its standard are the roles' builder's (warlord.ts), and addPart is his
 * (role.ts); they are ridden here, and nothing of them is changed. No number of the game is typed: the
 * part's radius and health are the standard's own, read from it.
 */
import { describe, expect, it, vi } from 'vitest';
import { addPart, isPart } from '../../../src/sim/boss/role';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { levels } from '../../../src/data/index';
import type { Departure, Enemy, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { bossFixture, enter, hit, until } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own. The
 * fight is ridden through the frame itself (src/sim/boss/index.ts), so the file takes the limit of a test
 * that rides the real loop. No number of the game.
 */
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The name the test's own part carries: a word of the test, known to no role. */
const LEFT = 'left standing by the test';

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

/**
 * The Warlord in its fight with its standard planted, and beside it a part no role knows: of the standard's
 * own radius and health, at the standard's place and a target as it is, laid through the roles' addPart.
 */
function withALeftPart(last: boolean): { f: BossFixture; b: Enemy; standard: Enemy; left: Enemy } {
  const where = warlordFight(last);
  const f = bossFixture({ level: where.level });
  const b = enter(f, where.fight);
  until(f, () => partsOf(f).some((e) => e.targetable), 'the standard is planted and a target');
  const standard = partsOf(f).find((e) => e.targetable)!;
  expect(standard.id).toBe(warlordOwn(f.state.boss!).standard);
  const left = addPart(f.state, f.ctx, b, LEFT, { x: standard.pos.x, y: standard.pos.y }, standard.radius, standard.maxHp);
  // A target, as the planted standard is: the frame's fade makes it none.
  left.targetable = standard.targetable;
  return { f, b, standard, left };
}

describe('a part its role left standing is faded by the frame on the kill\'s tick', () => {
  for (const last of [false, true]) {
    const which = last ? 'the level\'s last boss' : 'a middle boss';

    it(`${which}: the part no role knows is off the field, removed once as faded, with one record and no kill`, () => {
      const { f, b, standard, left } = withALeftPart(last);
      // It is a part of this fight's boss, it stands, and the Warlord's own note names the standard, not it.
      expect(isPart(f.state.boss!, left)).toBe(true);
      expect(left.gone).toBe(false);
      expect(left.targetable).toBe(true);
      expect(left.id).not.toBe(standard.id);
      expect(warlordOwn(f.state.boss!).standard).toBe(standard.id);
      expect(partsOf(f).map((e) => e.id).sort()).toEqual([standard.id, left.id].sort());

      const tickNow = f.state.clock.tick;
      const stood = { x: left.pos.x, y: left.pos.y };
      const before = f.ctx.events.length;
      const seen = f.state.departed.length;
      const removedBefore = f.calls.removed.length;
      expect(hit(f, b.hp).killed).toBe(true);
      const said: SimEvent[] = f.ctx.events.slice(before);
      const gone: Departure[] = f.state.departed.slice(seen);
      const removed = f.calls.removed.slice(removedBefore);

      // The part no role knows is off the field: handed to enemies.remove once, as faded, on this tick.
      expect(left.gone, 'the part no role knows is off the field').toBe(true);
      expect(left.targetable, 'the part no role knows is no target').toBe(false);
      expect(removed.filter((r) => r.id === left.id), 'handed to enemies.remove once, as faded').toEqual([{ id: left.id, how: 'faded' }]);
      // ONE record of it, of the kill's tick, whole: a part of the boss's, where it stood, no kill.
      expect(gone.filter((d) => d.enemyId === left.id), 'its one record').toEqual([
        { enemyId: left.id, body: left.body, form: 'part', owner: 'boss', tick: tickNow, credit: false, helper: false, weapon: null, pos: stood },
      ]);
      // It is no kill: never handed to enemies.kill, and no enemyKilled names it.
      expect(f.calls.killed.some((k) => k.id === left.id), 'never handed to enemies.kill').toBe(false);
      expect(said.some((e) => e.type === 'enemyKilled' && e.id === left.id), 'no enemyKilled names it').toBe(false);

      // The standard beside it goes as before: off the field, removed once as faded, one record.
      expect(standard.gone, 'the standard is off the field').toBe(true);
      expect(removed.filter((r) => r.id === standard.id), 'the standard: removed once, as faded').toEqual([{ id: standard.id, how: 'faded' }]);
      expect(gone.filter((d) => d.enemyId === standard.id), 'the standard: one record').toHaveLength(1);
      // The fight is over: a middle boss's is gone from the state, the last boss's holds the clock.
      if (last) expect(f.state.clock.held).toBe('cleared');
      else expect(f.state.boss).toBeNull();
    });
  }
});
