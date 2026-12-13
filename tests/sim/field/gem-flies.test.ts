// R235 of kit/REQUESTS.md (the lead's rf64 of Dec 11, 2026, 12:27 AM MT), THE FIELD'S FOLLOWER OF THE GEM
// WORD `flies`: A GEM LAID WITH THE WORD IS PULLED TO THE RIDER FROM THE TICK IT IS LAID, WHEREVER IT LIES,
// AND ITS EXPERIENCE IS CREDITED WHEN IT REACHES HIM; A GEM THAT DOES NOT SAY IT LIES AS BEFORE (the
// contract's GroundThing, `flies?: true` on a gem; the contract builder's 457e72c5, src/sim/contract/modules.ts).
//
// THE PLAN: game-plan/BALANCE.md l.369, a middle boss pays "1.5 x the experience the rider needs for his next
// level, paid as one shower of gems that all fly to him" (the keeper's row O2979, the bosses' builder's);
// game-plan/GAME-PLAN-exact-rules.md l.21 (B1): "Apply XP when collected."; game-plan/BALANCE-feel.md l.194,
// the pull's speed (10.0 L/s "accelerating to 16.0 L/s after 0.25 s of flight"); game-plan/BALANCE-build.md
// l.134: at the cap "merge new raw XP into the nearest large gem ... No XP is lost".
// THE FIRST FIVE CLAUSES WERE WRITTEN BY THE BOSSES' BUILDER (his mail of Dec 11, 2026, 12:31 AM MT, on my
// yes of 12:06 AM, before the lead's rf64 gave the row to me) and are taken as he wrote them; the four after
// them are mine: the knight down, the Clear, the run's end, a gem of no experience.
// PICK, held by the fourth clause (BALANCE-build.md l.134 says nothing of a share that flies and joins a gem at
// the cap): the gem joined flies, with all the experience it held before, from wherever it lies.
//
// No number of the game is typed: every size and time is a setting or a prose number of the plan, read by
// its name, and every count is the length of a list of this file.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import { field, gemTier, pullSpeed } from '../../../src/sim/field/index';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const TWO = 1 + 1;
const TOUCH = settingNumber('pickup_collect_radius_L');
const REACH = settingNumber('pickup_reach_L');
const XP = settingNumber('xp_fodder');
/** The ticks of the pull's ramp (BALANCE-feel.md l.194). */
const AFTER = ticksOf(proseNumber('pickup_pull_ramp_after_s'));
/** The most ticks a flight of this file may take: a limit of the test, the level's own length. */
const limit = (f: FieldFixture): number => f.ctx.ticks(f.data.number('level_length_s'));

/** A place past the rider's reach, inside the view, to a side of him: `side` 1 east, -1 west. */
function past(f: FieldFixture, side: number): { x: number; y: number } {
  const far = (f.state.view.w / TWO - TOUCH) / TWO;
  expect(far).toBeGreaterThan(f.state.build.derived.pickupRadius);
  return { x: f.state.rider.pos.x + side * far, y: f.state.rider.pos.y };
}

/** A place outside the view: as far again as the view is wide. */
function unseen(f: FieldFixture): { x: number; y: number } {
  return { x: f.state.rider.pos.x + f.state.view.w, y: f.state.rider.pos.y };
}

describe('a gem laid with the word flies (the contract\'s GroundThing; BALANCE.md l.369)', () => {
  it('past his reach it is pulled from the tick it is laid and credited on arrival as a gem; a gem laid beside it with no word lies where it was laid', () => {
    const f = fieldFixture();
    expect(f.state.build.derived.pickupRadius).toBe(REACH);
    const east = past(f, 1);
    const west = past(f, -1);
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...east }, xp: XP, flies: true });
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...west }, xp: XP });
    expect(f.state.field.gems.length).toBe(TWO);
    const [flier, lier] = f.state.field.gems.map((g) => g.id);
    // The first tick: the flier has gone the first step of the pull, the other none.
    tick(f);
    const first = pullSpeed(f.ctx, 0) * stepSeconds();
    expect(f.state.field.gems.find((g) => g.id === flier)!.pos.x).toBeCloseTo(east.x - first);
    expect(f.state.field.gems.find((g) => g.id === lier)!.pos).toEqual(west);
    expect(f.xp).toEqual([]);
    let flown = 1;
    while (f.state.field.gems.some((g) => g.id === flier)) {
      expect(flown).toBeLessThan(limit(f));
      tick(f);
      flown += 1;
    }
    // Credited once, on arrival, raw, as a gem (exact-rules B1); the other lies there still.
    expect(f.xp).toEqual([{ amount: XP, source: 'gem' }]);
    expect(f.state.field.gems.map((g) => g.id)).toEqual([lier]);
    expect(f.state.field.gems[0]!.pos).toEqual(west);
  });

  it('it flies as a gem in his reach flies: laid at one place, the gem with the word and a gem his reach holds go the same way on every tick', () => {
    const worded = fieldFixture();
    const reached = fieldFixture();
    const at = past(worded, 1);
    reached.state.build.derived.pickupRadius = at.x - reached.state.rider.pos.x;
    field.place(worded.state, worded.ctx, { kind: 'gem', pos: { ...at }, xp: XP, flies: true });
    field.place(reached.state, reached.ctx, { kind: 'gem', pos: { ...at }, xp: XP });
    let flown = 0;
    while (reached.state.field.gems.length > 0) {
      expect(flown).toBeLessThan(limit(reached));
      tick(worded);
      tick(reached);
      flown += 1;
      expect(worded.state.field.gems.map((g) => g.pos)).toEqual(reached.state.field.gems.map((g) => g.pos));
      expect(worded.xp).toEqual(reached.xp);
    }
    expect(flown).toBeGreaterThan(TWO);
    expect(worded.xp).toEqual([{ amount: XP, source: 'gem' }]);
  });

  it('it flies from outside the view too (the Horn pulls what is seen; this word pulls the gem it is laid with, wherever it lies)', () => {
    const f = fieldFixture();
    const at = unseen(f);
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...at }, xp: XP, flies: true });
    let flown = 0;
    while (f.state.field.gems.length > 0) {
      expect(flown).toBeLessThan(limit(f));
      tick(f);
      flown += 1;
    }
    expect(f.xp).toEqual([{ amount: XP, source: 'gem' }]);
  });

  it('at the cap of gem_merge_over its experience joins a gem on the ground (BALANCE-build.md l.134), and that gem flies with the whole: none is lost and none lies behind', () => {
    const f = fieldFixture();
    const cap = f.data.number('gem_merge_over');
    const at = unseen(f);
    for (let i = 0; i < cap; i++) field.place(f.state, f.ctx, { kind: 'gem', pos: { x: at.x, y: at.y + i * TOUCH }, xp: XP });
    expect(f.state.field.gems.length).toBe(cap);
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...at }, xp: XP, flies: true });
    expect(f.state.field.gems.length).toBe(cap);
    const joined = f.state.field.gems.filter((g) => g.xp > XP);
    expect(joined.length).toBe(1);
    expect(joined[0]!.xp).toBe(XP + XP);
    let flown = 0;
    while (f.state.field.gems.some((g) => g.id === joined[0]!.id)) {
      expect(flown).toBeLessThan(limit(f));
      tick(f);
      flown += 1;
    }
    expect(f.xp).toEqual([{ amount: XP + XP, source: 'gem' }]);
    expect(f.state.field.gems.length).toBe(cap - 1);
  });

  it('a gem that flies already keeps the ticks it has flown when a share with the word joins it: its flight is not begun anew', () => {
    const worded = fieldFixture();
    const plain = fieldFixture();
    const cap = plain.data.number('gem_merge_over');
    const breaks = plain.data.numbers('gem_tier_breaks');
    // A large gem holds more than the last break (gemTier): twice it.
    const large = Math.max(...breaks) * TWO;
    expect(gemTier(plain.ctx, large)).toBe(breaks.length);
    expect(gemTier(plain.ctx, XP)).toBeLessThan(breaks.length);
    // In the view, a hair inside its east edge: far enough that the gem still flies when the ramp is over.
    const near = { x: plain.state.view.x + plain.state.view.w / TWO - TOUCH, y: plain.state.rider.pos.y };
    const far = unseen(plain);
    for (const f of [worded, plain]) {
      // The one large gem of the ground, in his reach, and the ground full to the cap with small ones out of view.
      f.state.build.derived.pickupRadius = near.x - f.state.rider.pos.x;
      field.place(f.state, f.ctx, { kind: 'gem', pos: { ...near }, xp: large });
      for (let i = 1; i < cap; i++) field.place(f.state, f.ctx, { kind: 'gem', pos: { x: far.x, y: far.y + i * TOUCH }, xp: XP });
      expect(f.state.field.gems.length).toBe(cap);
      // It flies the whole ramp: from here on its speed is the ramp's, a flight begun anew would have the first.
      tick(f, AFTER);
      expect(f.state.field.gems.length).toBe(cap);
      expect(f.xp).toEqual([]);
    }
    expect(pullSpeed(plain.ctx, AFTER)).toBeGreaterThan(pullSpeed(plain.ctx, 0));
    // A share joins the large gem in both beds: with the word in one, with none in the other.
    field.place(worded.state, worded.ctx, { kind: 'gem', pos: { ...near }, xp: XP, flies: true });
    field.place(plain.state, plain.ctx, { kind: 'gem', pos: { ...near }, xp: XP });
    let flown = 0;
    while (plain.state.field.gems.length === cap) {
      expect(flown).toBeLessThan(limit(plain));
      tick(worded);
      tick(plain);
      flown += 1;
      expect(worded.state.field.gems.map((g) => g.pos)).toEqual(plain.state.field.gems.map((g) => g.pos));
      expect(worded.xp).toEqual(plain.xp);
    }
    expect(flown).toBeGreaterThan(TWO);
    expect(plain.xp).toEqual([{ amount: large + XP, source: 'gem' }]);
  });

  it('while the knight is down nothing flies: the gem holds its place and the ticks it has flown, and flies on from there when he stands again', () => {
    const f = fieldFixture();
    const at = past(f, 1);
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...at }, xp: XP, flies: true });
    tick(f);
    const gem = f.state.field.gems[0]!;
    const stood = { ...gem.pos };
    expect(stood.x).toBeCloseTo(at.x - pullSpeed(f.ctx, 0) * stepSeconds());
    // Down: the test's own hand takes his health; the field's step 9 does nothing for a knight at no health.
    const hp = f.state.rider.hp;
    f.state.rider.hp = 0;
    tick(f, AFTER);
    expect(gem.pos).toEqual(stood);
    expect(f.xp).toEqual([]);
    // Up again: the next step is the one of a gem that has flown one tick, not the first step anew.
    f.state.rider.hp = hp;
    tick(f);
    expect(pullSpeed(f.ctx, 1)).toBeGreaterThan(pullSpeed(f.ctx, 0));
    expect(gem.pos.x).toBeCloseTo(stood.x - pullSpeed(f.ctx, 1) * stepSeconds());
  });

  it('at the Clear a gem still in flight is settled at once as every dropped gem is, and once (exact-rules F4)', () => {
    const f = fieldFixture();
    field.place(f.state, f.ctx, { kind: 'gem', pos: unseen(f), xp: XP, flies: true });
    tick(f);
    expect(f.xp).toEqual([]);
    field.beginClear(f.state, f.ctx);
    expect(f.state.run.phase).toBe('settling');
    expect(f.xp).toEqual([{ amount: XP, source: 'gem' }]);
    const settle = ticksOf(settingNumber('victory_settle_s'));
    for (let i = 0; i < settle; i++) {
      f.state.clock.tick += 1;
      field.collect(f.state, f.ctx);
      field.settle(f.state, f.ctx);
      expect(f.xp).toEqual([{ amount: XP, source: 'gem' }]);
    }
  });

  it.each(['death', 'endRun', 'restart', 'leave'] as const)('the run ended by %s before it lands: its experience is not credited, as no loose thing is pulled in (exact-rules G3)', (route) => {
    const f = fieldFixture();
    field.place(f.state, f.ctx, { kind: 'gem', pos: unseen(f), xp: XP, flies: true });
    tick(f);
    field.endRun(f.state, f.ctx, route);
    expect(f.xp).toEqual([]);
    tick(f, AFTER);
    expect(f.xp).toEqual([]);
  });

  it('a gem of no experience with the word lays nothing and pulls nothing', () => {
    const f = fieldFixture();
    field.place(f.state, f.ctx, { kind: 'gem', pos: past(f, 1), xp: 0, flies: true });
    expect(f.state.field.gems).toEqual([]);
    tick(f, AFTER);
    expect(f.state.field.gems).toEqual([]);
    expect(f.xp).toEqual([]);
  });
});
