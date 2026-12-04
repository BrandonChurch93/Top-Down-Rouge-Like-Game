// The ring event's plan on a level with walls (src/sim/director/ring.ts): where the gap goes when the drawn
// bearing is no legal one. The manager's ruling BUILD-40, point 1 (Dec 4, 2026, 12:10 AM MT) names what the
// gap never does; the order of the bearings tried is the director's PICK (ring.ts, planRing).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { bodyRadius } from '../../../src/sim/director/index';
import { planRing } from '../../../src/sim/director/ring';
import type { RingAsk } from '../../../src/sim/director/ring';
import { makeBed } from './driver';

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const data = makeBed().sim.data;
const GAP = settingNumber('ev_ring_gap_L');
const SIZE = (data.tables.settings['ev_ring_size'].value as { from: number; to: number }).from;
const R = bodyRadius(data, 'Fodder', 'event');
const REACH = settingNumber('bridge_width_L');
/** A slot of the first rank, as an angle. */
const SLOT = (Math.PI + Math.PI - GAP / REACH) / SIZE;

/** A ring on open floor whose gap's lane is legal only where `legal` says so, by the lane's bearing in slots from the drawn one. */
function ask(legal: (slots: number) => boolean): RingAsk {
  const centre: Vec = { x: 0, y: 0 };
  return {
    centre, reach: REACH, size: SIZE, r: R, gapL: GAP, drawn: 0,
    free: () => true,
    floor: () => true,
    clear: (_from, to) => legal(Math.round(Math.atan2(to.y, to.x) / SLOT)),
  };
}

describe('the ring at walls: where the gap goes', () => {
  it('the drawn bearing where it is legal, and the ring is the whole count in one rank', () => {
    const plan = planRing(ask(() => true));
    expect(plan.gap).toBe(0);
    expect(plan.whole).toBe(true);
    expect(plan.uncut).toBe(true);
    expect(plan.ranks).toBe(1);
    expect(plan.places.length).toBe(SIZE);
  });

  it('the nearest legal bearing, a slot at a time: clockwise as the player sees it before the other way', () => {
    // Legal one slot to either side: the clockwise one (the greater angle, y down) is taken.
    expect(planRing(ask((n) => n !== 0)).gap).toBeCloseTo(SLOT);
    // Legal one slot the other way and two slots clockwise: the nearer.
    expect(planRing(ask((n) => n === -1 || n === 1 + 1)).gap).toBeCloseTo(0 - SLOT);
    // Legal two slots clockwise and three the other way: the nearer.
    expect(planRing(ask((n) => n === 1 + 1 || n === -(1 + 1 + 1))).gap).toBeCloseTo(SLOT + SLOT);
    expect(Math.abs(planRing(ask((n) => n === 1 + 1 || n === -(1 + 1 + 1))).gap - (SLOT + SLOT))).toBeLessThan(ROUND);
  });

  it('with no legal bearing the plan is not whole, and its gap is the drawn one', () => {
    const plan = planRing(ask(() => false));
    expect(plan.whole).toBe(false);
    expect(plan.gap).toBe(0);
  });
});
