// A killing hit through the frame, on a body a role runs (the lead's mail of Dec 3, 2026, 6:56 PM MT, on
// index.ts's line "the kill never passed to the role"; kept as he asked at 7:43 PM). The frame hands a
// role's `hit` only a hit that lowered the body's health and left it alive (role.ts, `hit`); a hit that
// kills is the role's `died`, called by the frame's `die` before the fight's own things are cleared. Read
// here on the Warlord, whose `died` alone writes its standard off on that path: the standard, a part of the
// Warlord, fades with it.
//
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { enemyById } from '../../../src/sim/contract/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { bossBody, bossFixture, enter, hit, own, until } from './helpers';
import type { BossFixture } from './helpers';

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
