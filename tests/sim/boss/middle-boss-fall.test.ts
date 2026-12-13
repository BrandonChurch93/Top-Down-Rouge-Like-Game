// ROW O3029, THE FALL OF A MIDDLE BOSS IS SEEN WHOLE: the boss's part, the word that says a middle boss's death plays.
//
// The lead's ruling of Dec 11, 2026, 1:06 AM MT (bb64; his working pick by rule 24): "No hand opens during
// the 67 steps of his death; a level earned in them, by the shower or by any other gem, opens its hand on the
// step the fall ends." "NOT TOUCHED: the last boss (F4), the lords, a Runner's escape."
// His bb66 of 1:24 AM MT, the same working pick: a chest touched inside the fall is queued too and opens on the
// tick the fall ends, before any queued hand. The count is the data's two times together, rounded as every
// length of the rules is (68 ticks today, the lead's "67" taken up by him in bb66); no test here types it.
// THE PLAN: game-plan/ENEMIES-bosses.md l.223: "A boss's death plays 0.12 s of hitstop (a tiny freeze) and a
// shockwave of dust, then the body falls and fades in 1.0 s" (the settings `boss_death_hitstop_s` and
// `boss_death_fall_s`). game-plan/GAME-PLAN-exact-rules.md B1 queues each earned hand and names no time.
//
// The opening of a hand is the loop's (src/sim/loop/sim.ts, openRewards); this file holds the word the boss
// gives it: `falling(state, ctx)`, true from the tick a middle boss is killed and for the ticks of the two
// settings together, false on the tick the fall ends and after.
// No number of the game is typed: every length is a setting read by its name.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { FALL_HOLDS_HANDS, boss, falling } from '../../../src/sim/boss/index';
import { buildModules } from '../../../src/sim/index';
import { bossFixture, enter, events, hit, tick, until } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** This file's own limit for a test, in milliseconds: each plays the boss's fixture to a fight, not the real loop. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The ticks a boss's death plays for: the hitstop and the fall, together (ENEMIES-bosses.md l.223). */
const fallTicks = (f: BossFixture): number => f.ctx.ticks(f.data.number('boss_death_hitstop_s') + f.data.number('boss_death_fall_s'));

/** The first level of the data in which a fight that is not its last follows a Runner's: the level, and the two fights' places. It stops by name where the data holds none. */
function afterARunner(): { level: LevelId; runner: number; next: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const runner = lv.fights.findIndex((x) => x.role === 'Runner');
      const next = runner < 0 ? -1 : lv.fights.findIndex((_x, k) => k > runner && k < lv.fights.length - 1);
      if (next >= 0) return { level: `LA${land.number}.${lv.level}`, runner, next };
    }
  }
  throw new Error('the data holds no level in which a fight that is not its last follows a Runner\'s');
}

/** From the tick of the kill: the word holds on every tick of the fall, and not on the tick it ends nor after. */
function holdsForTheFall(f: BossFixture): void {
  const killedAt = f.state.clock.tick;
  const ends = killedAt + fallTicks(f);
  expect(ends).toBeGreaterThan(killedAt);
  while (f.state.clock.tick < ends) {
    expect(falling(f.state, f.ctx), `tick ${f.state.clock.tick - killedAt} of the fall`).toBe(true);
    tick(f);
  }
  expect(f.state.clock.tick).toBe(ends);
  expect(falling(f.state, f.ctx), 'the tick the fall ends').toBe(false);
  tick(f);
  expect(falling(f.state, f.ctx), 'the tick after').toBe(false);
}

describe('the word that a middle boss\'s death plays (the lead\'s ruling of Dec 11, 2026; ENEMIES-bosses.md l.223)', () => {
  it('the switch is on', () => {
    expect(FALL_HOLDS_HANDS).toBe(true);
  });

  it('the module the loop asks holds the word as its door `falling` (src/sim/contract/modules.ts, BossModule.falling), and so does the registry of the real modules', () => {
    expect(boss.falling).toBe(falling);
    // The registry holds the boss module with the lords in it (src/sim/boss/lords/index.ts): its door asks this word.
    const f = bossFixture();
    const b = enter(f, 0);
    const real = buildModules().boss;
    expect(real.falling?.(f.state, f.ctx)).toBe(false);
    expect(hit(f, b.maxHp).killed).toBe(true);
    expect(real.falling?.(f.state, f.ctx)).toBe(true);
  });

  it('a giant: not in its warning nor in its fight; from the tick of the kill through the hitstop and the fall, and no longer', () => {
    const f = bossFixture();
    expect(f.data.level(f.state.meta.start.level).fights[0]!.last).toBe(false);
    expect(falling(f.state, f.ctx)).toBe(false);
    const b = enter(f, 0);
    expect(falling(f.state, f.ctx)).toBe(false);
    expect(hit(f, b.maxHp).killed).toBe(true);
    holdsForTheFall(f);
  });

  for (const strong of [false, true]) {
    it(`a caught Runner${strong ? ', stronger form' : ''}: the same, it is a middle boss killed`, () => {
      const where = fightOf('Runner', strong);
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      expect(hit(f, b.maxHp).killed).toBe(true);
      holdsForTheFall(f);
    });
  }

  it('a Runner that got away: no death plays, so the word does not hold on the tick it leaves nor after', () => {
    const where = fightOf('Runner', false);
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    until(f, () => f.state.boss === null, 'the Runner got away');
    expect(events(f, 'bossKilled')).toEqual([]);
    expect(f.state.fightsDone).toEqual([where.fight]);
    for (let k = 0; k <= fallTicks(f); k++) {
      expect(falling(f.state, f.ctx)).toBe(false);
      tick(f);
    }
  });

  it('the last boss of a level: the level is cleared on the tick of the kill, and the word does not hold (exact-rules F4)', () => {
    const f = bossFixture();
    const fights = f.data.level(f.state.meta.start.level).fights;
    const at = fights.findIndex((x) => x.last);
    expect(at).toBeGreaterThan(0);
    // The fights before it are over, as the level would have them.
    for (let k = 0; k < at; k++) f.state.fightsDone.push(k);
    const b = enter(f, at);
    expect(hit(f, b.maxHp).killed).toBe(true);
    expect(events(f, 'bossKilled')).toEqual([expect.objectContaining({ last: true })]);
    expect(falling(f.state, f.ctx)).toBe(false);
  });

  it('a middle boss killed after a Runner that got away: the word holds for its own fall', () => {
    const where = afterARunner();
    const f = bossFixture({ level: where.level });
    enter(f, where.runner);
    until(f, () => f.state.boss === null, 'the Runner got away');
    expect(events(f, 'bossKilled')).toEqual([]);
    const b = enter(f, where.next);
    expect(falling(f.state, f.ctx)).toBe(false);
    expect(hit(f, b.maxHp).killed).toBe(true);
    holdsForTheFall(f);
  });
});
