// THE HOLD OF A RING'S OPEN LANE SETS NO BODY FARTHER IN A STEP THAN THE SEPARATION'S CAP (the lead's ruling
// of Dec 10, 2026, as the enemies' builder gave it at 2:17 PM MT: "at the thaw a body inside the lane is not
// set to its side in one step: it leaves to the nearer side by its own travel, or by a shift no farther in a
// step than the cap of the separation"; and the lead's en42 of that day: "a body NOT held can also come into
// the lane at its middle ... if your measure shows that, it takes the same cure").
//
// The plan: game-plan/BALANCE.md l.326, the ring "with a 2 L gap always open"; BALANCE-feel.md l.248, the
// separation's push, enemy_sep_push_L_s, the one cap the plan names for a shift that is not a body's own
// travel.
//
// THE MEASURE THAT SHOWED IT (the enemies' builder's probe of Dec 10, 2026, on the director's bed with a ring
// due, three seeds, the knight still and ridden seven ways at knight_ride_speed_L_s): a body of the ring
// that was never held was set as far as 1.19 L in one step. The lane starts at the knight: a body that stands
// beside him, behind the lane's start, is deep in the lane on the step he rides back past it, and was set to
// its side whole.
//
// HELD HERE, on the enemies' bed, a view of 1 by name (the test is not about the view):
//  - a body never held that stands in the lane leaves to its nearer side no farther a step than the cap,
//    and is out in the steps that takes;
//  - a body the knight rides back past is not set to its side in the one step;
//  - a body just behind the lane's start that he steps back past by less than the cap is set back over the
//    start (the nearest edge), and not to its side;
//  - the lane stays open against a body's own walk: one that walks at the lane from beside it stands at its
//    side after every step (its walk of a step is shorter than the cap: asked of the data, not typed).
// No number of the game is typed: sizes, speeds and the cap are the data's by name.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const LAND = 'LA1';
const probe = makeBed(undefined, VIEW_OF_ONE);
/** The most the crowd shifts a body in one step (BALANCE-feel.md l.248). */
const CAP = settingNumber('enemy_sep_push_L_s') / probe.data.stepHz;
/** Half the width of a ring's open lane (BALANCE.md l.326, "with a 2 L gap always open"). */
const LANE = settingNumber('ev_ring_gap_L') / 2;
/** The land's Swarmer, a body that only pursues (as ./pack.test.ts reads it from the roster). */
const SWARMER: DataId = (() => {
  const land = probe.data.tables.rosters.find((l) => l.code === LAND)!;
  const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Swarmer')!;
  return bodyId(probe.data, LAND, body.name);
})();
const DEF = bodyDef(probe.data, SWARMER, 'regular');
const R = DEF.radius;
/** How far down the lane a body is laid, in half widths of the lane: the test's own, far enough that it is out of the lane before it is at the knight. */
const FAR = 4;

/** A body of a ring in pursuit: the words a ring's body carries (src/sim/enemies/index.ts, Ai: `gap`, the lane's bearing `gx`, `gy`); the lane runs from the knight along `x`. */
function ringBody(bed: Bed, dx: number, dy: number): { e: Enemy; need: number; off: () => number } {
  const knight = bed.state.rider;
  const e = bed.put(SWARMER, 'regular', { x: knight.pos.x + dx, y: knight.pos.y + dy });
  Object.assign(e.ai, { gap: 1, gx: 1, gy: 0 });
  return { e, need: LANE + e.radius, off: () => e.pos.y - bed.state.rider.pos.y };
}

describe('the hold of a ring\'s open lane sets no body farther in a step than the separation\'s cap (BALANCE.md l.326; BALANCE-feel.md l.248; the lead\'s rulings of Dec 10, 2026)', () => {
  it('a body never held that stands in the lane leaves to its nearer side no farther a step than the cap, and is out in the steps that takes', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const { e, need, off } = ringBody(bed, FAR * LANE, R / 2);
    const owed = need - off();
    expect(owed).toBeGreaterThan(CAP);
    let steps = 0;
    // The patience of the test: the steps the cap alone needs, and as many again for the body's own travel.
    const most = Math.ceil(owed / CAP) * 2;
    while (off() < need - ROUND && steps < most) {
      const was = off();
      bed.step();
      steps += 1;
      expect(off() - was, `step ${steps}`).toBeGreaterThan(0);
      expect(off() - was, `step ${steps}`).toBeLessThanOrEqual(CAP + ROUND);
    }
    expect(off()).toBeGreaterThan(need - ROUND);
    expect(steps).toBeGreaterThanOrEqual(Math.ceil((owed - ROUND) / CAP));
    expect(e.gone).toBe(false);
    expect('thaw' in e.ai).toBe(false);
  });

  it('a body the knight rides back past is not set to its side in the one step', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const knight = bed.state.rider;
    // Beside him and behind the lane's start by its own size, clear of his touch: the lane does not hold it.
    const { e, need, off } = ringBody(bed, 0 - R, LANE);
    // It cannot walk: what moves it is the lane's hold alone.
    e.slowMult = 0;
    const was = off();
    bed.step();
    expect(off()).toBe(was);
    // He rides back past it by twice its size: it stands in the lane now, ahead of him.
    knight.prev = { ...knight.pos };
    knight.pos = { x: knight.pos.x - R - R, y: knight.pos.y };
    expect(e.pos.x - knight.pos.x).toBeGreaterThan(0);
    expect(Math.abs(off())).toBeLessThan(need);
    expect(need - off()).toBeGreaterThan(CAP);
    bed.step();
    expect(off() - was).toBeGreaterThan(0);
    expect(off() - was).toBeLessThanOrEqual(CAP + ROUND);
  });

  it('a body just behind the lane\'s start, beside the knight, that he steps back past by less than the cap is set back over the start and not to its side', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const knight = bed.state.rider;
    // Behind the lane's start by half the cap, to the side of its middle by half the lane's half width.
    const { e, need, off } = ringBody(bed, 0 - CAP / 2, LANE / 2);
    e.slowMult = 0;
    const was = off();
    bed.step();
    expect(off()).toBe(was);
    // He steps back by the cap: the body is ahead of him now by half the cap, deep between the lane's sides.
    knight.prev = { ...knight.pos };
    knight.pos = { x: knight.pos.x - CAP, y: knight.pos.y };
    expect(e.pos.x - knight.pos.x).toBeGreaterThan(0);
    expect(need - Math.abs(off())).toBeGreaterThan(CAP);
    bed.step();
    // Out of the lane over its start: no farther ahead of him than the rounding, and no step to its side.
    expect(e.pos.x - knight.pos.x).toBeLessThanOrEqual(ROUND);
    expect(Math.abs(off() - was)).toBeLessThanOrEqual(ROUND);
  });

  it('the lane stays open against a body\'s own walk: one that walks at the lane from beside it stands at its side after every step', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const { e, need, off } = ringBody(bed, FAR * LANE, LANE + R + R);
    expect(off()).toBeGreaterThan(need);
    // The set-up bites: its walk of a step, measured on its first step (clear of the lane), is shorter than the
    // cap, so the cap holds it at the lane's side.
    const from = { ...e.pos };
    bed.step();
    const stride = hypot(e.pos.x - from.x, e.pos.y - from.y);
    expect(stride).toBeGreaterThan(0);
    expect(stride).toBeLessThan(CAP);
    expect(off()).toBeGreaterThan(need);
    // As long as it is ahead of him by more than its own size: a bound of the loop, the steps its walk needs to him.
    const most = Math.ceil((FAR * LANE) / stride);
    let steps = 0;
    let atSide = 0;
    while (e.pos.x - bed.state.rider.pos.x > R && steps < most) {
      bed.step();
      steps += 1;
      expect(off(), `step ${steps}`).toBeGreaterThan(need - ROUND);
      if (off() < need + ROUND) atSide += 1;
    }
    // It did come to the lane's side and was held there.
    expect(atSide).toBeGreaterThan(0);
  });
});
