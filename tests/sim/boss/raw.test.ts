// What a boss's strike carries before armour (index.ts, rawOf; Hazard.raw): the class's number times the
// level's and the land's damage steps, times the land's own factor on a boss's strikes.
// The plan: game-plan/BALANCE.md l.254 "lands 4 to 8 carry one extra factor each ... Lands 1 to 3 are 1 in
// every row"; l.260 `boss_hit_land_mult`, "Strikes of middle and last bosses, levels 1 to 9"; l.263
// `lord_hit_land_mult`, "Strikes of the lord and of the lord level's two middle bosses (land 1: 1.08, LR58)".
// Every fight of this module in every level of the data is entered: the frame's word to a role (FRAME.raw) is
// asked for each class, and the fight is ridden, the rider standing, to its first mark that hurts, if it lays
// one (a Runner that is not chased and some Warlords lay none on a rider who stands: counted, not judged).
// No number of the game is typed here: the factors are read through the data's view of the plan's table.
import { describe, expect, it, vi } from 'vitest';
import { landMult, levels } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { FRAME } from '../../../src/sim/boss/index';
import type { DamageClass, Hazard, LevelId } from '../../../src/sim/contract/index';
import { bossFixture, enter, tick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. Its long tests ride whole
 * fights tick by tick, so none stands on vitest's own limit (the lead's rule of Dec 4, 1:22 AM MT).
 */
const LONG_TEST_MS = 60_000;
vi.setConfig({ testTimeout: LONG_TEST_MS });

/** The fights of the data that are no lord's, each with whether its level is a lord's. */
const FIGHTS = levels.flatMap((land) => land.levels.flatMap((lv) => lv.fights
  .map((fight, at) => ({ fight, at }))
  .filter((x) => x.fight.lord !== true)
  .map((x) => ({
    land: land.number,
    level: `LA${land.number}.${lv.level}` as LevelId,
    fight: x.at,
    who: x.fight.who,
    lordLevel: lv.fights.some((y) => y.lord === true),
  }))));

const CLASSES: DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

/** The first mark of the boss's that hurts, from the fight's start; null where it lays none on a rider who stands. */
function firstStrike(f: BossFixture): Hazard | null {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    const h = f.state.hazards.find((x) => x.owner === 'boss' && x.effect === undefined && x.raw !== undefined);
    if (h) return h;
    tick(f);
  }
  return null;
}

/** The class's number times the two steps of the fixture's level (BALANCE.md l.83 to l.93, section 5). */
function stepped(f: BossFixture, cls: DamageClass): number {
  const n = f.data.number;
  const { land, level } = f.state.meta.level;
  return n(cls.toLowerCase() as SettingName) * (1 + n('level_dmg_step') * (level - 1)) * (1 + n('land_dmg_step') * (land - 1));
}

/** Two numbers that differ by no more than the float's own grain. */
const same = (a: number, b: number): boolean => Math.abs(a - b) <= Math.abs(b) * Number.EPSILON * CLASSES.length;

describe("a boss's strike before armour", () => {
  it('the data holds fights on levels with no lord and on the lord levels, in every land', () => {
    for (const land of levels) {
      expect(FIGHTS.some((x) => x.land === land.number && !x.lordLevel), `land ${land.number}: a level with no lord`).toBe(true);
      expect(FIGHTS.some((x) => x.land === land.number && x.lordLevel), `land ${land.number}: the lord's level`).toBe(true);
    }
  });

  for (const land of levels) {
    it(`land ${land.number}: in every fight each class, and the first strike laid, carries its class times the steps times the land's factor of its row`, () => {
      const faults: string[] = [];
      let fights = 0;
      let struck = 0;
      for (const x of FIGHTS.filter((y) => y.land === land.number)) {
        const f = bossFixture({ level: x.level });
        enter(f, x.fight);
        const factor = landMult(x.lordLevel ? 'lord_hit_land_mult' : 'boss_hit_land_mult', x.land);
        fights += 1;
        for (const cls of CLASSES) {
          const got = FRAME.raw(f.state, f.ctx, cls);
          const want = stepped(f, cls) * factor;
          if (!same(got, want)) faults.push(`${x.level} ${x.who}: ${cls} ${got}, the plan's ${want}`);
        }
        const h = firstStrike(f);
        if (h === null) continue;
        struck += 1;
        const want = stepped(f, h.class) * factor;
        if (!same(h.raw!, want)) faults.push(`${x.level} ${x.who}: ${h.attack} ${h.class} raw ${h.raw}, the plan's ${want}`);
      }
      expect(fights).toBeGreaterThan(0);
      // More than half of a land's fights lay a mark on a rider who stands: the loop saw real strikes.
      expect(struck + struck).toBeGreaterThan(fights);
      expect(faults, faults.join('\n')).toEqual([]);
    });
  }

  it('the factor is the plan\'s: none on levels 1 to 9 of lands 1 to 3, one above nothing on every lord level of the table and on levels 1 to 9 from land 4', () => {
    const none = landMult('boss_hit_land_mult', levels[0]!.number);
    // "Lands 1 to 3 are 1 in every row": the first land's factor on levels 1 to 9 changes nothing.
    expect(stepOf(none)).toBe(stepOf(none * none));
    const first = FIGHTS.find((x) => x.lordLevel)!;
    // Land 1's lord level is the row's own exception (LR58): its middle bosses strike harder than the steps alone.
    expect(landMult('lord_hit_land_mult', first.land)).toBeGreaterThan(none);
    for (const land of levels) {
      const plain = landMult('boss_hit_land_mult', land.number);
      if (plain === none) continue;
      expect(plain, `land ${land.number}`).toBeGreaterThan(none);
      expect(landMult('lord_hit_land_mult', land.number), `land ${land.number}, the lord's level`).toBeGreaterThan(none);
    }
    // The red control of the loop above: a strike that left the factor out is told from one that carries it.
    const hard = FIGHTS.find((x) => landMult(x.lordLevel ? 'lord_hit_land_mult' : 'boss_hit_land_mult', x.land) !== none)!;
    const f = bossFixture({ level: hard.level });
    enter(f, hard.fight);
    for (const cls of CLASSES) expect(FRAME.raw(f.state, f.ctx, cls), cls).toBeGreaterThan(stepped(f, cls));
  });
});

/** A factor as the number it is. */
function stepOf(x: number): number {
  return x + 0;
}
