// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 7 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): two lines of the frame's word of an opening (src/sim/boss/index.ts) that a change stood on
// through the lists, each held here by a scene that turns red with that change (MEASURED, see the record).
// Tests alone; no line of src.
//
// 1. THE TICK AN OPENING ENDED STAYS WHILE THE BOSS IS SHUT (src/sim/contract/types.ts, BossFight.open and
//    openUntil: "True while the boss is open ..., and the tick the opening ends"; index.ts, setOpen and
//    shuts: a close writes the tick it closed on). A recovery that was not open is no end of an opening. The
//    sweep's change closed the boss at the end of EVERY recovery not followed by the loop's opening
//    (`fight.open && !opensNext(own)` to `||`): no event was sent and `open` stayed false, but `openUntil`
//    moved to the end of a recovery in which nothing had opened. The scene: the Giant of the fixture's
//    level through two of its loop's openings, a rider who stands still; on every tick it stands shut
//    `openUntil` is what it was when it shut (before the first opening: what the fight began with), and the
//    ride met recoveries that were not open.
//
// 2. A BODY THAT OPENS BESIDE ONE THAT STANDS OPEN JOINS THE LIST (types.ts, BossFight.openIds: "the bodies
//    of the fight that stand open in their own stagger, by Enemy id, in id order"; index.ts, tellOpen). The
//    sweep's change wrote the list anew only where a body of it had another id at its place (`||` to `&&`
//    before the list's own compare), so a list that grew at its end by a body of a later id stayed the
//    shorter one: the scene flagged one open body of two. A giant has one body; the scene lays second
//    bodies of the test's own beside a Bombardier, as tests/sim/boss/open-ids.test.ts does: the earlier
//    opens, then the later; then with both open the earlier closes and opens again.
//
// No number of the game is typed: the counts are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { addPart, isPart } from '../../../src/sim/boss/role';
import type { BossFight, Enemy } from '../../../src/sim/contract/index';
import { bossFixture, enter, own, tick } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** The limit of a test of this file, in ms: a fixture of the real loop through some loops on a loaded machine; no number of the game. */
const SCENES_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: SCENES_LIMIT_MS });

/** How many openings of the loop the Giant's ride goes through: the test's own. */
const OPENINGS = 2;
/** The frame's two words on a part (index.ts, SHARED_WORD and OPEN_WORD). */
const SHARED = 'shared';
const OPEN = 'open';

describe('the tick an opening ended, while the boss stands shut (types.ts, BossFight.openUntil; the sweep of row O3041)', () => {
  it(`through ${OPENINGS} openings of the Giant's loop: on every tick it stands shut openUntil is what it was when it shut, and a recovery that was not open moves it not`, () => {
    const f = bossFixture();
    enter(f, 0);
    const fight = f.state.boss!;
    // Long enough for many loops: a limit of the test, no number of the game.
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    const seen = { openings: 0, shutRecoveries: 0, shutTicks: 0 };
    let kept = fight.openUntil;
    let was = fight.open;
    let inRecovery = false;
    for (let i = 0; i < limit && (seen.openings < OPENINGS || fight.open); i++) {
      tick(f);
      if (fight.open) {
        if (!was) seen.openings += 1;
      } else {
        // The tick it shut on: the close's own tick is written, and kept from here.
        if (was) {
          expect(fight.openUntil, `tick ${f.state.clock.tick}: the close`).toBe(f.state.clock.tick);
          kept = fight.openUntil;
        }
        expect(fight.openUntil, `tick ${f.state.clock.tick}: shut, phase ${own(f).phase} ${own(f).attack}`).toBe(kept);
        seen.shutTicks += 1;
        // A recovery it stood shut in, counted once as it ends.
        const now = own(f).phase === 'recovery';
        if (inRecovery && !now) seen.shutRecoveries += 1;
        inRecovery = now;
      }
      if (fight.open) inRecovery = false;
      was = fight.open;
    }
    // The ride met what it asks of.
    expect(seen.openings).toBe(OPENINGS);
    expect(seen.shutRecoveries).toBeGreaterThan(0);
    expect(seen.shutTicks).toBeGreaterThan(0);
  });
});

/** A Bombardier in its ring with second bodies of the test's own beside it, each sharing the bar (the place and the size are the boss's own body's). */
function beside(parts: number): { f: BossFixture; fight: BossFight; seconds: Enemy[] } {
  const where = fightOf('Bombardier', false);
  const f = bossFixture({ level: where.level });
  const first = enter(f, where.fight);
  const seconds: Enemy[] = [];
  for (let k = 1; k <= parts; k++) {
    const second = addPart(f.state, f.ctx, first, `twin${k}`, { x: first.pos.x + first.radius * (k + 1), y: first.pos.y }, first.radius, first.maxHp);
    second.ai[SHARED] = true;
    second.targetable = true;
    expect(isPart(f.state.boss!, second)).toBe(true);
    seconds.push(second);
  }
  return { f, fight: f.state.boss!, seconds };
}

describe('BossFight.openIds as bodies open one after another (types.ts; index.ts, tellOpen; the sweep of row O3041)', () => {
  it('a body of a later id that opens beside one that stands open joins the list at its end; the earlier closing and opening again is named again, in id order', () => {
    const { f, fight, seconds } = beside(2);
    const [a, b] = [seconds[0]!, seconds[1]!];
    expect(a.id).toBeLessThan(b.id);
    a.ai[OPEN] = true;
    tick(f);
    expect(fight.openIds).toEqual([a.id]);
    b.ai[OPEN] = true;
    tick(f);
    expect(fight.openIds).toEqual([a.id, b.id]);
    a.ai[OPEN] = false;
    tick(f);
    expect(fight.openIds).toEqual([b.id]);
    a.ai[OPEN] = true;
    tick(f);
    expect(fight.openIds).toEqual([a.id, b.id]);
  });
});
