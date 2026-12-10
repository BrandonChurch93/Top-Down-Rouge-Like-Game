// THE HELPERS A GIANT CALLS, TOLD TO THE LAND'S RULE AT THEIR BIRTH: the seam asked of the frame by the Land 8
// team (its mail of Dec 9, 2026, 4:10 PM MT, point 2; the keeper's row O2391; its failing test
// tests/lands/la8/helper-files-ride.test.ts at d2d8b606 on agent/land-8: "a seam told the helpers born of one
// call"), ordered by the lead (bb15, Dec 9, 2026, 4:26 PM MT: "the word at the birth of a giants called
// helpers (index.ts)").
//
// THE PLAN (game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, the Giant Marble Acolyte's Warcry Rally:
// "Called Acolytes: they carry the land rule as their regular does: the six arrive in files of up to three,
// 0.80 L apart; in a file they cannot attack"; l.220 "Its file counts in `LandRule.GeometricFormationCap`,
// as do the files of the Acolytes it calls"; ENEMIES-bosses.md l.612, LR74: the giants that carry their
// land's rule). A file's word is written in a body's bag at its birth by the side that sends the file
// (src/sim/enemies/formation.ts, FILE_KEY): for the waves the director; for a giant's call nothing told the
// land's rule who was born of it.
//
// WHAT THIS FILE HOLDS, of the FRAME (the seam, not a land's answer to it): where the enemies' module carries
// the method `landRuleCalled`, a giant's call tells it ONCE, on the tick the helpers are born, after the last
// of them is born: the giant's body and the helpers born of that call, in the order born, each a body of the
// state already. What the method writes in a helper's bag then stands in it. A call that bears no helper (the
// cap is full) tells nothing. With no such method the call is as it was.
// The method is the family of EnemiesModule.landRuleAim, landRuleStart, landRuleCarry and landRuleEnded
// (src/sim/contract/modules.ts, R89) and the contract's own, optional there: the frame calls it guarded
// (index.ts, callHelpers) and the test sets it by the contract's name and type.
//
// No number of the game is typed: the cap is the plan's (card G1), read by name.
import { describe, expect, it, vi } from 'vitest';
import type { Ctx, Enemy, Modules, State } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, hookMeasure, own, planNumber, rideRound, tick, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The method's name on the enemies' module (the contract's: EnemiesModule.landRuleCalled). */
const SEAM = 'landRuleCalled' satisfies keyof Modules['enemies'];
/** A key of the test's own in a helper's bag: what a land's rule would write there (its file's word). */
const WORD = 'testWord';

type Told = { tick: number; body: number; born: number[]; inState: boolean; forms: string[] };

/** The giant in the ring with the rider inside the Hook's range (entry-marks.test.ts), and the seam's calls kept. */
function giantWatched(): { f: BossFixture; told: Told[] } {
  const f = bossFixture();
  const told: Told[] = [];
  f.ctx.modules.enemies[SEAM] = (state: State, _ctx: Ctx, body: Enemy, born: readonly Enemy[]): void => {
    told.push({
      tick: state.clock.tick, body: body.id, born: born.map((e) => e.id),
      inState: born.every((e) => state.enemies.includes(e)), forms: born.map((e) => e.form),
    });
    for (const e of born) e.ai[WORD] = told.length;
  };
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  return { f, told };
}

describe('the helpers a giant calls are told to the land\'s rule at their birth (index.ts, callHelpers; LA8-dawnreach-terrace.md l.219)', () => {
  it('one telling a call, on the tick its helpers are born: the giant\'s body and every helper born of it, in the order born', () => {
    const { f, told } = giantWatched();
    expect(own(f).kind).toBe('giant');
    untilPhase(f, 'tell', 'warcry');
    expect(told).toEqual([]);
    untilPhase(f, 'strike', 'warcry');
    const cap = planNumber('giant.warcry.helper_cap');
    expect(f.calls.spawned.length).toBe(cap);
    const helpers = f.state.enemies.filter((e) => e.form === 'helper');
    expect(helpers.length).toBe(cap);
    expect(told.length).toBe(1);
    expect(told[0]!.tick).toBe(f.state.clock.tick);
    expect(told[0]!.body).toBe(bossBody(f).id);
    expect(told[0]!.born).toEqual(helpers.map((e) => e.id));
    expect(told[0]!.inState).toBe(true);
    expect(new Set(told[0]!.forms)).toEqual(new Set(['helper']));
    // What the method wrote in each helper's bag stands in it.
    for (const e of helpers) expect(e.ai[WORD]).toBe(1);
    // Through the rest of the call nothing more is told.
    while (own(f).attack === 'warcry') tick(f);
    expect(told.length).toBe(1);
  });

  it('a call that bears no helper, the cap full of the first call\'s, tells nothing', () => {
    const { f, told } = giantWatched();
    untilPhase(f, 'strike', 'warcry');
    expect(told.length).toBe(1);
    const cap = planNumber('giant.warcry.helper_cap');
    while (own(f).attack === 'warcry') tick(f);
    // The first call's helpers live on (the fixture's stub moves and ends none): the next call has no room.
    expect(f.state.enemies.filter((e) => e.form === 'helper' && !e.gone).length).toBe(cap);
    untilPhase(f, 'strike', 'warcry');
    while (own(f).attack === 'warcry') tick(f);
    expect(f.calls.spawned.length).toBe(cap);
    expect(told.length).toBe(1);
  });

  it('with no such method on the enemies\' module the call is as it was: the helpers are born and nothing is asked', () => {
    const f = bossFixture();
    expect(SEAM in f.ctx.modules.enemies).toBe(false);
    enter(f, 0);
    rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
    untilPhase(f, 'strike', 'warcry');
    expect(f.calls.spawned.length).toBe(planNumber('giant.warcry.helper_cap'));
  });
});
