// A RUNNER'S TWO GATES STAND IN THE RING FROM THE LOCK ON (the lead's row of Dec 5, 2026, 1:19 PM MT, from
// the floors builder's stills of LA1.6: "the ring holds NO gate through the whole rise of the wall ... and
// TWO at +60, so the wall rises closed and the two gates pop in whole ... the gates stand in ring.gates from
// the lock on").
//
// The plan: ENEMIES-bosses.md l.540 "two gates on opposite sides, at the top and the bottom of the ring
// (LR277), drawn as barred gaps in the wall". The wall that rises is that wall: its gaps are its own from its
// first tick. As it was built the role said the gates in its `move` alone, and the loop is not played while
// the body enters (src/sim/boss/index.ts, startFight), so `ring.gates` was absent through the whole entry.
//
// The boss's own module is played here, from the warning through the lock and the entry, on the first
// Runner's fight of every land: no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { bossFixture, events, tick, until, warn } from './helpers';
import { levels } from '../../../src/data/index';
import { runnerGates, runnerOwn } from '../../../src/sim/boss/runner';
import type { LevelId } from '../../../src/sim/contract/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of
 * the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The first Runner's fight of each land: its level and its place in it. */
const RUNNERS: { name: string; level: LevelId; fight: number }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.lord !== true && x.role === 'Runner');
    if (fight < 0) continue;
    const level = `LA${land.number}.${lv.level}` as LevelId;
    RUNNERS.push({ name: level, level, fight });
    break;
  }
}

describe('a Runner\'s two gates stand in the ring from the lock on (ENEMIES-bosses.md l.540)', () => {
  it('the data holds a Runner\'s fight', () => {
    expect(RUNNERS.length).toBeGreaterThan(0);
  });

  it.each(RUNNERS)('$name: on the tick the ring locks it holds its two gates, both barred, and on every tick of the entry after it', ({ level, fight }) => {
    const f = bossFixture({ level });
    warn(f, fight);
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    const ring = f.state.boss!.ring!;
    // The tick of the lock.
    expect(ring.locked).toBe(true);
    expect(events(f, 'ringLocked').length).toBe(1);
    expect(ring.gates, 'on the tick of the lock').toEqual(runnerGates());
    expect(ring.gates!.map((g) => g.open)).toEqual([false, false]);
    // Through the whole entry: until the role's loop has left its start.
    let entry = 0;
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    while (runnerOwn(f.state.boss!).phase === 'start') {
      expect(entry, 'the entry ends').toBeLessThan(limit);
      tick(f);
      entry += 1;
      expect(f.state.boss!.ring!.gates, `${entry} ticks after the lock`).toEqual(runnerGates());
    }
    // The entry was played: the wall's rise is not one tick.
    expect(entry).toBeGreaterThan(1);
  });
});
