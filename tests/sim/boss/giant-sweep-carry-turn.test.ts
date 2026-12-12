// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 12 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of src/sim/boss/index.ts that a change stood on through the lists, held here by a
// scene that turns red with that change (MEASURED, see the record). Tests alone; no line of src. In the Keep
// no rule of the land carries a body, so the line is run there by no ride: it is the later lands' (R89; a
// giant "carries" its land's rule, ENEMIES-bosses.md l.612, LR74).
//
// THE WAY A CARRIED GIANT IS TURNED (kit/REQUESTS.md R89; src/sim/contract/modules.ts,
// EnemiesModule.landRuleCarry: "true while a step that a rule began ... carries the body"; src/sim/boss/
// index.ts, `carried`: the body is turned the way the rule moved it, and a body the rule moved nowhere keeps
// its turn). The sweep's change turned the test of "it moved" about in its second part (`dx !== 0 || dy !== 0`
// to `... || dy === 0`): a body carried straight along y was turned no more, and a body the rule held in its
// place was turned to the way of no movement at all. It stood because the older scene (land-rule-ask.test.ts)
// carries the body along x alone and never holds it in its place while carried. The scenes here carry it
// along x both ways in turn, then hold it, then carry it off both axes and straight along y both ways, and
// hold it again. (The same turned about in its FIRST part, `dx === 0 || ...`, is caught by the older scene
// and by this one: MEASURED by hand, no change of the sweep.)
//
// ITS SPEED IS THE STEP'S (the same lines of `carried`: "its speed is the step's"; the contract's Enemy.vel,
// in L a second). Sweep 14's change took the height of the movement over the ticks of a second where it
// takes it times them (`boss.vel.y = dy * ctx.data.stepHz` to `/`). It stood for the same cause: the older
// scene carries along x alone, where that height is nothing either way. Every carried tick of the scenes
// here asks the speed in both parts: the movement by the second, and nothing where the rule held it.
//
// The door is a double of this file's own, as land-rule-ask.test.ts has one: the boss imports nothing of
// the enemies. No number of the game is typed: the stride and the turns are the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { Ctx, Enemy, State, Vec } from '../../../src/sim/contract/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { at, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: the boss's fixture through its first slot, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The double's stride in L a tick, and how many far ends away the rider stands out of every range: the test's own. */
const STRIDE = 1 / 64;
const OUT_OF_RANGE = 3;

/** The double of the door: while `by` is set the rule carries the body by it, a tick each asking. */
interface Door { by: Vec | null; asked: number }
function door(f: BossFixture): Door {
  const d: Door = { by: null, asked: 0 };
  Object.assign(f.ctx.modules.enemies, {
    landRuleCarry(_s: State, _c: Ctx, body: Enemy): boolean {
      d.asked += 1;
      if (d.by === null) return false;
      // The rule moves the body (a new place of its own, as the rules write it).
      body.pos = { x: body.pos.x + d.by.x, y: body.pos.y + d.by.y };
      return true;
    },
  });
  return d;
}

/** The giant of the fixture's level in its first slot, walking up, the rider out of every range. */
function inSlot(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  expect(own(f).kind).toBe('giant');
  const far = OUT_OF_RANGE * kitOf(f.data, f.state.meta.level.land).giant.hook.rangeL;
  until(f, () => {
    rideTo(f, at(bossBody(f).pos, 0, far));
    return own(f).phase === 'approach';
  }, 'the first slot, walking up');
  return f;
}

/** One carried tick by a movement; gives what the door was asked on it. Its speed on that tick is the movement by the second, in both parts. */
function carry(f: BossFixture, d: Door, by: Vec): number {
  const before = d.asked;
  d.by = by;
  tick(f);
  d.by = null;
  const vel = bossBody(f).vel;
  expect(vel.x, `the speed along x of a tick carried by (${by.x}, ${by.y})`).toBeCloseTo(by.x * f.data.stepHz);
  expect(vel.y, `the speed along y of a tick carried by (${by.x}, ${by.y})`).toBeCloseTo(by.y * f.data.stepHz);
  return d.asked - before;
}

describe('a carried giant is turned the way its land\'s rule moved it (R89; sweep 12 of O3041)', () => {
  it('carried straight along x one way and then the other it is turned each way in turn; held in its place by the rule it keeps its turn; carried off both axes it is turned that way; on every such tick its speed is the movement by the second', () => {
    const f = inSlot();
    const d = door(f);
    const toward = (way: number): number => Math.cos(own(f).face - way);
    // Along x, forward and back: the height of the movement is nothing to the last bit.
    for (const way of [0, Math.PI, 0, Math.PI]) {
      const before = { ...bossBody(f).pos };
      expect(carry(f, d, { x: Math.cos(way) > 0 ? STRIDE : -STRIDE, y: 0 }), `way ${way}`).toBe(1);
      expect(bossBody(f).pos.y, `way ${way}`).toBe(before.y);
      expect(bossBody(f).pos.x, `way ${way}`).not.toBe(before.x);
      expect(toward(way), `way ${way}`).toBeCloseTo(1);
      expect(bossBody(f).act!.dir.x, `way ${way}`).toBeCloseTo(Math.cos(way));
      expect(bossBody(f).act!.dir.y, `way ${way}`).toBeCloseTo(0);
    }
    // Held where it stands: the rule answers true and moves it nowhere; the turn it had stays.
    const faced = own(f).face;
    expect(Math.cos(faced - Math.PI)).toBeCloseTo(1);
    const stood = { ...bossBody(f).pos };
    expect(carry(f, d, { x: 0, y: 0 })).toBe(1);
    expect(bossBody(f).pos).toEqual(stood);
    expect(own(f).face).toBe(faced);
    // Off both axes, and straight along y.
    for (const way of [1 / 3, 2, 4 + 1 / 5, Math.PI / 2, -Math.PI / 2]) {
      const by = { x: Math.abs(Math.cos(way)) < STRIDE ? 0 : Math.cos(way) * STRIDE, y: Math.sin(way) * STRIDE };
      expect(carry(f, d, by), `way ${way}`).toBe(1);
      expect(toward(way), `way ${way}`).toBeCloseTo(1);
      expect(own(f).phase, `way ${way}`).toBe('approach');
    }
    // Held again after a turn off the axes: it stays.
    const off = own(f).face;
    expect(carry(f, d, { x: 0, y: 0 })).toBe(1);
    expect(own(f).face).toBe(off);
    // A second holds more ticks than one: the movement by the second is not the movement over the second's ticks.
    expect(STRIDE * f.data.stepHz).toBeGreaterThan(STRIDE / f.data.stepHz);
  });
});
