// A HELPER'S CHILD STANDS IN A GIANT'S CAP OF HELPERS (the keeper's row O966; the keeper's pick 1574 of
// Dec 12, 2026, 6:25 PM MT; kit/addenda/017-the-bodies-a-cap-counts.md).
//
// THE PLAN. Addendum 017, rule 3: "The helpers a boss or a lord calls are held by their own caps ... A
// helper cap that is not held as built is a fault and is mended red first". Its UNKNOWN: "Whether a boss's
// count of its helpers sees a helper's child" (game-plan/ENEMIES-behaviours.md l.699, a fight's helpers,
// "including anything those helpers spawn"; game-plan/ENEMIES-bosses.md l.107, `boss_helper_cap`: "a giant
// calls only by its card", card G1's cap).
//
// AS BUILT. The enemies' module bears the child of a helper as a helper (src/sim/enemies/index.ts,
// childForm), and a giant's call counts every living body of form 'helper' in the state (src/sim/boss/
// index.ts, callHelpers). So the answer is YES; no test held it. The lords' side holds theirs
// (tests/sim/boss/lords/helper-child.test.ts); the roles' eight fights hold their cap on the real loop
// (tests/sim/boss/helpers-lands-ride.test.ts).
//
// THE SCENES, on the boss's fixture. As the data stands no kind a giant calls bears a child (a giant is
// the giant of a Swarmer, a Pack Flanker, a Charger or a Heavy), so the child is put here by hand, as the
// enemies' module would bear it: a body of form 'helper' the giant did not call, inside its ring.
// No number of the game is typed: the cap is the plan's (card G1), read by name.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { bossFixture, enter, hookMeasure, own, planNumber, rideRound, tick, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const CAP = planNumber('giant.warcry.helper_cap');

/** The giant in the ring with the rider inside the Hook's range (giant.test.ts). */
function giantInRange(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  expect(own(f).kind).toBe('giant');
  return f;
}

const live = (f: BossFixture): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);

/** The kind a giant of the fixture calls: read off a call of a fixture of its own. */
const KIND = (() => {
  const f = giantInRange();
  untilPhase(f, 'strike', 'warcry');
  return f.calls.spawned[0]!.body;
})();

/** A child of a helper, as the enemies' module bears it: a helper the giant did not call, inside its ring. */
function child(f: BossFixture, n: number): Enemy {
  const ring = f.state.boss!.ring!;
  const side = n % 2 === 0 ? 1 : -1;
  const e = f.ctx.modules.enemies.spawn(f.state, f.ctx, {
    body: KIND, form: 'helper', pos: { x: ring.x + (side * ring.r) / 2, y: ring.y + ring.r / 2 }, hpMult: 1, hp: null, slot: -1,
  });
  // The fixture keeps what was asked of enemies.spawn: the child is no call of the giant's.
  f.calls.spawned.pop();
  return e;
}

describe('a helper\'s child stands in a giant\'s cap of helpers (addendum 017, rule 3; ENEMIES-behaviours.md l.699; card G1)', () => {
  it('the ground of the scenes: the cap leaves room for a child and a call, and a call on a clear field fills it', () => {
    expect(CAP).toBeGreaterThan(2);
    const f = giantInRange();
    untilPhase(f, 'strike', 'warcry');
    expect(f.calls.spawned.length).toBe(CAP);
    expect(live(f)).toHaveLength(CAP);
  });

  it('with a child on the field before the cry, the cry brings out the room that is left, and no more helpers stand than the cap', () => {
    for (const children of [1, 2]) {
      const f = giantInRange();
      untilPhase(f, 'tell', 'warcry');
      for (let n = 0; n < children; n++) child(f, n);
      untilPhase(f, 'strike', 'warcry');
      expect(f.calls.spawned.length, `${children} on the field`).toBe(CAP - children);
      expect(live(f), `${children} on the field`).toHaveLength(CAP);
      while (own(f).attack === 'warcry') {
        tick(f);
        expect(live(f).length).toBeLessThanOrEqual(CAP);
      }
    }
  });

  it('two called helpers killed and two children born in their places: the next cry has no room and calls none', () => {
    const f = giantInRange();
    untilPhase(f, 'strike', 'warcry');
    const called = live(f);
    expect(called).toHaveLength(CAP);
    called[0]!.gone = true;
    called[1]!.gone = true;
    child(f, 0);
    child(f, 1);
    untilPhase(f, 'opening');
    untilPhase(f, 'strike', 'warcry');
    while (own(f).attack === 'warcry') tick(f);
    expect(f.calls.spawned.length).toBe(CAP);
    expect(live(f)).toHaveLength(CAP);
  });

  it('a child that is gone leaves its place: the next cry fills it', () => {
    const f = giantInRange();
    untilPhase(f, 'strike', 'warcry');
    const called = live(f);
    called[0]!.gone = true;
    const lost = child(f, 0);
    expect(live(f)).toHaveLength(CAP);
    lost.gone = true;
    untilPhase(f, 'opening');
    untilPhase(f, 'strike', 'warcry');
    expect(f.calls.spawned.length).toBe(CAP + 1);
    expect(live(f)).toHaveLength(CAP);
  });
});
