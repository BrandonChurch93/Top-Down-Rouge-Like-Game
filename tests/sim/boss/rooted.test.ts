/**
 * A boss or a giant whose slow is whole (Enemy.slowMult 0; src/sim/contract/types.ts, "A root lasts until this
 * tick. The weapons write it, with slowMult 0 while it lasts") stands where it is
 * and nothing is divided by its stride (the lead's question of Dec 4, 2026, 7:36 AM MT, after the Burrower's
 * division by a stride of 0; his order of 8:13 AM MT: "a committed test of walk at slowMult 0 ... red first if
 * it can be made red, else as a keeper").
 *
 * A KEPT TEST, green as it was written: the frame's walk takes its stride as a product (src/sim/boss/index.ts,
 * walk: the pace times slowMult over the step rate) and divides by nothing of it. It holds that for the day
 * a walk comes to divide by its stride. The slow itself is the weapons' to write; the test writes it by hand.
 */
import { describe, expect, it, vi } from 'vitest';
import { bossFixture, enter, own, tick } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). The tests
 * play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** How long a ride of the test is, in seconds: some loops of a fight. The test's own, no number of the game. */
const SPAN_S = 30;

/** The phases in which the frame walks a body at the rider (index.ts, walk). */
const WALKS = ['approach', 'rest'];

/** A fight ridden with its body's slow set from the fight's start: the way it walked, tick by tick, in the phases it walks in. */
function ride(fight: number, slowMult: number): { kind: string; walked: number; ticks: number; finite: boolean } {
  const f = bossFixture();
  const b = enter(f, fight);
  let walked = 0;
  let ticks = 0;
  let finite = true;
  const span = f.ctx.ticks(SPAN_S);
  for (let i = 0; i < span; i++) {
    b.slowMult = slowMult;
    const before = { ...b.pos };
    const was = own(f).phase;
    tick(f);
    if (!Number.isFinite(b.pos.x) || !Number.isFinite(b.pos.y)) finite = false;
    if (!WALKS.includes(was) || !WALKS.includes(own(f).phase)) continue;
    ticks += 1;
    walked += Math.hypot(b.pos.x - before.x, b.pos.y - before.y);
  }
  return { kind: own(f).kind, walked, ticks, finite };
}

describe('a body whose slow is whole (slowMult 0)', () => {
  it('a giant and a Breaker stand through every tick they would walk in, and no place is ever not a number', () => {
    const kinds: string[] = [];
    const data = bossFixture().data;
    const level = data.level(bossFixture().state.meta.start.level);
    for (let fight = 0; fight < level.fights.length; fight++) {
      if (level.fights[fight]!.row.lord === true) continue;
      const free = ride(fight, 1);
      if (free.kind !== 'giant' && free.kind !== 'breaker') continue;
      const rooted = ride(fight, 0);
      // The control: unslowed, the same ride walks.
      expect(free.walked, `fight ${fight} (${free.kind}), unslowed: it walks`).toBeGreaterThan(0);
      expect(rooted.ticks, `fight ${fight} (${rooted.kind}): ticks it would walk in`).toBeGreaterThan(0);
      expect(rooted.walked, `fight ${fight} (${rooted.kind}): it stands`).toBe(0);
      expect(rooted.finite && free.finite, `fight ${fight} (${rooted.kind}): every place a number`).toBe(true);
      kinds.push(`${rooted.kind} (fight ${fight}): ${rooted.ticks} ticks of a walk, ${rooted.walked} L; unslowed ${free.ticks} ticks, ${free.walked.toFixed(2)} L`);
    }
    expect(kinds.some((k) => k.startsWith('giant'))).toBe(true);
    expect(kinds.some((k) => k.startsWith('breaker'))).toBe(true);
    console.log(`READING a whole slow over ${SPAN_S} s: ${kinds.join('; ')}`);
  });
});
