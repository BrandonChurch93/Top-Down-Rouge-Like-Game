// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 11 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of src/sim/boss/index.ts, of those both bosses of the first land run, that a change
// stood on through the lists, held here by a scene that turns red with that change (MEASURED, see the
// record). Tests alone; no line of src.
//
// WHOSE NAME THE OPENING'S BONUS IS READ BY (game-plan/BALANCE.md l.1029; game-plan/ENEMIES-bosses.md l.142;
// src/sim/boss/index.ts, `damage`: an open giant takes `open_bonus_giant`, an open boss `open_bonus_boss`).
// The sweep's change turned the two about (`own.kind === 'giant'` to `!==`): the giant took the boss's
// bonus and the Ogre the giant's. Nothing saw it, because the two names hold one value in the data set as
// it stands, in every column: each scene of the lists reads its own name and finds the other's number equal.
// The day one of the two is tuned, the wrong body would take it. The scenes here read ONE of the two names
// twice as large as the data set holds it (the other as it is) and ask each open body for its own.
//
// No number of the game is typed: both bonuses are read by name, and the larger one is the data's own twice.
import { describe, expect, it, vi } from 'vitest';
import { bossFixture, enter, hit, hookMeasure, rideRound, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: the boss's fixture through one loop, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** A hit a test builds: any amount under the boss's health; no number of the game. */
const HIT = 10;

type BonusName = 'open_bonus_giant' | 'open_bonus_boss';

/** A fixture whose data reads one of the two bonuses twice as large as the data set holds it; all else as it is. */
function fixtureWithTwice(name: BonusName): BossFixture {
  const f = bossFixture();
  const real = f.ctx.data;
  (f.ctx as { data: typeof real }).data = { ...real, number: (asked) => (asked === name ? real.number(asked) + real.number(asked) : real.number(asked)) };
  return f;
}

/** What the open giant of level 1 takes more of a hit, as a share of it. */
function giantTakes(f: BossFixture): number {
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  untilPhase(f, 'opening');
  expect(f.state.boss!.open).toBe(true);
  return hit(f, HIT).dealt / HIT - 1;
}

/** What the open Ogre takes more of a hit, as a share of it. */
function ogreTakes(f: BossFixture): number {
  enter(f, 1);
  untilPhase(f, 'opening');
  expect(f.state.boss!.open).toBe(true);
  return hit(f, HIT).dealt / HIT - 1;
}

describe("the opening's bonus is read by the body's own name (BALANCE.md l.1029; ENEMIES-bosses.md l.142; sweep 11 of O3041)", () => {
  it('the data set as it stands holds both names over nothing (so twice of one is another number than the other)', () => {
    const f = bossFixture();
    expect(f.data.number('open_bonus_giant')).toBeGreaterThan(0);
    expect(f.data.number('open_bonus_boss')).toBeGreaterThan(0);
    expect(f.data.number('open_bonus_giant') + f.data.number('open_bonus_giant')).not.toBeCloseTo(f.data.number('open_bonus_boss'));
    expect(f.data.number('open_bonus_boss') + f.data.number('open_bonus_boss')).not.toBeCloseTo(f.data.number('open_bonus_giant'));
  });

  it('open_bonus_giant read twice as large: the open giant takes twice its bonus, the open Ogre his own as it is', () => {
    const giant = fixtureWithTwice('open_bonus_giant');
    const real = bossFixture().data;
    expect(giantTakes(giant)).toBeCloseTo(real.number('open_bonus_giant') + real.number('open_bonus_giant'));
    expect(ogreTakes(fixtureWithTwice('open_bonus_giant'))).toBeCloseTo(real.number('open_bonus_boss'));
  });

  it('open_bonus_boss read twice as large: the open Ogre takes twice his bonus, the open giant its own as it is', () => {
    const real = bossFixture().data;
    expect(ogreTakes(fixtureWithTwice('open_bonus_boss'))).toBeCloseTo(real.number('open_bonus_boss') + real.number('open_bonus_boss'));
    expect(giantTakes(fixtureWithTwice('open_bonus_boss'))).toBeCloseTo(real.number('open_bonus_giant'));
  });
});
