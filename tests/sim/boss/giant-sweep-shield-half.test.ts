// THE SWEEP OF CHANGES OVER THE BOSS MODULE, SWEEP 12 (the keeper's row O3041; the lead's br192 of Dec 11,
// 2026): one line of src/sim/boss/index.ts that a change stood on through the lists, held here by a scene
// that turns red with that change (MEASURED, see the record). Tests alone; no line of src. The line is no
// line of the first land's bosses: the Bulwark Slam is the Giant Heavy's, and the Keep has none
// (game-plan/ENEMIES-bosses.md l.1210).
//
// THE HALF BEHIND THE SHIELD, FOR A GIANT THAT STANDS AWAY FROM THE FIELD'S MIDDLE (ENEMIES-bosses.md l.662,
// card G4: the recovery of the Bulwark Slam is "Open from behind only: hits from the half behind the giant
// take `open_bonus_giant`; hits from the front" land plain; src/sim/boss/index.ts, `onShield`: the half is
// measured from the giant's own place along the aim the tell locked). The sweep's change ADDED the giant's
// height on the field where the line takes it off (`from.y - boss.pos.y` to `+`), and it stood: the older
// scene (giant-heavy.test.ts, "its recovery is open from behind only") stands the giant on the field's
// middle, where its height is nothing, and aims the slam along x, where the height is not read at all. The
// scenes here stand it off both axes and aim the slam off both: hits from places before and behind it, by
// its own place and its own locked aim.
//
// No number of the game is typed: the ranges and the bonus are read by name; the turns are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCardNumber, levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import type { EnemyHit, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, TEST_WEAPON, at, bossBody, bossFixture, enter, own, radians, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: the boss's fixture through part of a loop, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const SHOVE = 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';
/** A distance at which the Shove's When and the Bulwark Slam's both hold (as tests/sim/boss/giant-heavy.test.ts has it). */
function bothRange(): number {
  const d = enemyCardNumber(SHOVE, 'When', 'within_L') - NEAR;
  expect(d).toBeLessThan(kitCardNumber('G4', 'When', 'within_L'));
  return d;
}

/** The first giant made of the Heavy the data holds, in its ring. */
function heavy(): BossFixture {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === 'Heavy');
      if (fight < 0) continue;
      const f = bossFixture({ level: `LA${land.number}.${lv.level}` as LevelId });
      enter(f, fight);
      expect(own(f).giant).toBe('Heavy');
      return f;
    }
  }
  throw new Error('no giant made of the Heavy');
}

/** The place of the Bulwark Slam in the giant's loop, counted from nothing (ENEMIES-bosses.md l.614: the third attack). */
const SLAM_PLACE = 2;

/** The Bulwark Slam told from a place of the test's at a rider at a place of the test's, and run into its recovery. */
function slamFrom(f: BossFixture, giantAt: Vec, riderAt: Vec): void {
  until(f, () => {
    const o = own(f);
    // Between two attacks the rider stands on the giant: it walks nowhere and no card but the place's begins.
    if (o.phase === 'approach') rideTo(f, { ...bossBody(f).pos });
    return o.phase === 'rest' && o.step === SLAM_PLACE - 1 && o.until - f.state.clock.tick <= 1;
  }, 'the last tick before the place of the Bulwark Slam');
  const b = bossBody(f);
  b.pos = { ...giantAt };
  b.prev = { ...giantAt };
  rideTo(f, riderAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('bulwark');
  expect(bossBody(f).pos).toEqual(giantAt);
  untilPhase(f, 'recovery', 'bulwark');
  tick(f);
  expect(f.state.boss!.open).toBe(true);
}

/** The share of the giant's health a hit of the test takes: far under the whole. The test's own. */
const SMALL = 1 / 100;

/** Where the giant stands and the way the slam is aimed, in radians: none on an axis. The test's own. */
const SCENES: readonly { stands: number; aims: number }[] = [
  { stands: 1 / 3, aims: 2 },
  { stands: 2 + 1 / 2, aims: 4 + 1 / 5 },
  { stands: 4, aims: 1 },
];

describe("the half behind the Giant Heavy's shield is read from the giant's own place (ENEMIES-bosses.md l.662; sweep 12 of O3041)", () => {
  it.each(SCENES)('the giant at a turn of $stands from the ring\'s middle, the slam aimed at a turn of $aims: a hit from before it lands plain, a hit from behind it takes open_bonus_giant', ({ stands, aims }) => {
    const f = heavy();
    const ring = f.state.boss!.ring!;
    const giantAt = at(ring, stands, bothRange());
    expect(Math.abs(giantAt.x)).toBeGreaterThan(NEAR);
    expect(Math.abs(giantAt.y)).toBeGreaterThan(NEAR);
    slamFrom(f, giantAt, at(giantAt, aims, bothRange()));
    const b = bossBody(f);
    const aim = own(f).aim;
    // The shield faced the rider as the tell locked.
    expect(Math.cos(aim - aims)).toBeCloseTo(1);
    const bonus = f.data.number('open_bonus_giant');
    expect(bonus).toBeGreaterThan(0);
    const amount = b.hp * SMALL;
    const dealt = (from: Vec): number => boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount, weapon: TEST_WEAPON, crit: false, kind: 'direct', from } as EnemyHit).dealt;
    const turn = radians(1);
    const quarter = Math.PI / 2;
    // Near the giant and farther off than it stands from the field's middle: the hit's place, not the field's, is read.
    for (const far of [b.radius / 2, bothRange(), bothRange() * 2]) {
      for (const a of [0, quarter - turn, -(quarter - turn)]) expect(dealt(at(b.pos, aim + a, far)), `before it, ${a} off the aim, ${far} away`).toBeCloseTo(amount);
      for (const a of [Math.PI, quarter + turn, -(quarter + turn)]) expect(dealt(at(b.pos, aim + a, far)), `behind it, ${a} off the aim, ${far} away`).toBeCloseTo(amount * (1 + bonus));
    }
  });
});
