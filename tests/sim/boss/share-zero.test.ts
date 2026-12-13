// A share of 0 (the manager's BUILD-53, 7 (d), Dec 4, 2026, in the lead's words of 8:47 AM MT: "A share of 0
// is lawful (7 d): each place of yours that scales with a share takes a test at 0, or one line why 0 cannot
// reach it"). The places of the boss's own files that scale with a share, each with its test or its line:
//  - a body's speed share (Enemy.slowMult) in the walk: tests/sim/boss/rooted.test.ts.
//  - the same share in the ground a boss gives (index.ts, giveGround): toward the ring's middle,
//    tests/sim/boss/still-knight.test.ts ("a rooted one gives none"); away from the rider behind a solid's
//    cut, tests/sim/boss/giant-lunge-short-lane.test.ts ("so refused with its slow whole").
//  - the share of a strike's time a band has grown to (index.ts, the live tick of the Quake, the Bulwark Slam
//    and the Warcry): (tick - from + 1) over the strike's ticks, and the live tick is never before `from`, so
//    its top is 1 or more: 0 cannot reach it.
//  - `boss_scaling_share` in a boss's health (kit.ts, bossHealth): here.
//  - `giant_hp_share` in a giant's health (kit.ts, bossHealth; ruling O8): 0 IS NOT LAWFUL THERE (the manager's
//    BUILD-55, point 8 b, Dec 4, 2026, in the lead's words of 9:56 AM MT: "0 is not lawful there and THE
//    DATA'S CHECK REFUSES IT (the plan's value is 0.8, BALANCE.md l.960)"). The refusal is the data's check's
//    (pipeline/LAWFUL.tsv, its builder's); the keeper on this side is below: the carried share is above 0,
//    and no fight of the carried data brings a body in with a health under 1.
// Nothing is typed: the data is the fixture's own with the one setting at 0.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { bossHealth } from '../../../src/sim/boss/kit';
import type { LevelId, SimData } from '../../../src/sim/contract/index';
import { bossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT): it reads the
 * data's levels, not the real loop. No number of the game.
 */
const DATA_TEST_MS = 60_000;
vi.setConfig({ testTimeout: DATA_TEST_MS });

/** One point of health: the least a hit can leave or take whole (the lead's question of 9:56 AM MT, "health under 1"). No number of the data. */
const ONE_HEALTH = 1;

/** The data with one setting at 0: a share of 0. */
function at0(data: SimData, name: SettingName): SimData {
  return { ...data, number: (n: SettingName) => (n === name ? 0 : data.number(n)) };
}

describe('a share of 0 in a boss\'s health', () => {
  it('with boss_scaling_share at 0 a boss takes none of the level\'s and the land\'s growth: its health is whole, above 0, never above the data\'s own, and the same in every land and level for the same fight', () => {
    const data = bossFixture().data;
    const none = at0(data, 'boss_scaling_share');
    expect(data.number('boss_scaling_share')).toBeGreaterThan(0);
    const bySort = new Map<string, Set<number>>();
    let grew = 0;
    let count = 0;
    for (const land of levels) {
      for (const lv of land.levels) {
        const id: LevelId = `LA${land.number}.${lv.level}`;
        const level = data.level(id);
        level.fights.forEach((x, fight) => {
          if (x.row.lord === true) return;
          const own = bossHealth(data, id, fight);
          const flat = bossHealth(none, id, fight);
          count += 1;
          expect(Number.isFinite(flat), `${id} fight ${fight}`).toBe(true);
          expect(flat, `${id} fight ${fight}`).toBeGreaterThan(0);
          expect(flat, `${id} fight ${fight}`).toBeLessThanOrEqual(own);
          if (flat < own) grew += 1;
          // What else moves a boss's health: its slot, a stronger form, the last of a two-boss level, a giant.
          const sort = JSON.stringify([fight, x.row.strongerForm === true, x.last && level.fights.length, (x.row.giantOf ?? []).length > 0]);
          if (!bySort.has(sort)) bySort.set(sort, new Set());
          bySort.get(sort)!.add(flat);
        });
      }
    }
    expect(count).toBeGreaterThan(0);
    // The control: with the data's own share the growth is there, so the 0 took something away.
    expect(grew).toBeGreaterThan(0);
    for (const [sort, healths] of bySort) expect([...healths].length, `fights of the sort ${sort}`).toBe(1);
    console.log(`READING a share of 0: ${count} fights of bosses and giants, ${grew} of them grown by the data's own boss_scaling_share, ${bySort.size} sorts of fight, each of one health at 0`);
  });

  it('giant_hp_share is above 0 in the carried data, and no boss or giant of it enters with a health under 1 (BUILD-55, point 8 b)', () => {
    const data = bossFixture().data;
    expect(data.number('giant_hp_share')).toBeGreaterThan(0);
    let least = Infinity;
    let where = '';
    let giants = 0;
    for (const land of levels) {
      for (const lv of land.levels) {
        const id: LevelId = `LA${land.number}.${lv.level}`;
        data.level(id).fights.forEach((x, fight) => {
          if (x.row.lord === true) return;
          const hp = bossHealth(data, id, fight);
          if ((x.row.giantOf ?? []).length > 0) giants += 1;
          expect(Number.isFinite(hp), `${id} fight ${fight}`).toBe(true);
          expect(hp, `${id} fight ${fight}`).toBeGreaterThanOrEqual(ONE_HEALTH);
          if (hp < least) {
            least = hp;
            where = `${id} fight ${fight}`;
          }
        });
      }
    }
    expect(giants).toBeGreaterThan(0);
    console.log(`READING the least health a boss or a giant enters with in the carried data: ${least} (${where}); ${giants} fights of giants`);
  });
});
