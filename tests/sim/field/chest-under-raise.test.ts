// A chest under a raised barrier (the lead's ruling and order of Dec 8, 2026, 9:43 PM MT; the fault found by
// the contract builder): at a raise the field moves each chest NOT YET OPENED that lies under the barrier to
// the nearest free place, as it moves the pickups. Before it a chest under a new barrier was left there, and
// the knight could not come within his touch of it while the barrier stood.
// The ruling's grounds: game-plan/BALANCE-feel.md l.193 (chests among the direct floor pickups);
// GAME-PLAN-systems.md l.281 (a chest opens when touched; left on the ground it waits);
// src/sim/chests/index.ts, drop (no chest lies in a solid where the knight cannot touch it);
// src/sim/field/index.ts, the ring's wall (it moves the chests not yet opened).
// No expected number is typed: the sizes are settings and sums of them, the chest's radius is the chests' own
// (CHEST_PLACE_RADIUS), and each place asked for is the field's own freePlace of where the chest lay.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { solidGap } from '../../../src/sim/contract/index';
import type { BarrierAsk, GroundChest, SolidShape, Vec } from '../../../src/sim/contract/index';
import { CHEST_PLACE_RADIUS } from '../../../src/sim/chests/index';
import { field } from '../../../src/sim/field/index';
import { freePlace, wayClear } from '../../../src/sim/field/solids';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const R = settingNumber('prop_small_radius_L');
const BODY = settingNumber('rider_body_radius_L');
const TOUCH = settingNumber('pickup_collect_radius_L');
/** A reach wide of every size of this file: the barrier, a chest under it and the knight's stand beside it. */
const WIDE = (R + BODY) * TWO * TWO;
const SMALL = Number.EPSILON * WIDE * WIDE * WIDE * WIDE;

/** A place of the open field with no solid of the level within WIDE of it: what is laid there meets the barrier alone. */
function clearPlace(f: FieldFixture): Vec {
  return freePlace(f.state, f.ctx, { x: f.state.view.w, y: 0 }, WIDE);
}
/** A ridge: a capsule along x, twice as long as it is wide. */
const ridge = (at: Vec): SolidShape => ({ kind: 'capsule', x: at.x, y: at.y, hx: R * TWO, hy: 0, r: R });
const never = Number.MAX_SAFE_INTEGER;
const ask = (shape: SolidShape): BarrierAsk => ({ shape, until: never, owner: 'enemies' });
const far = (a: Vec, b: Vec) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** A chest laid by hand where the test says, as one that fell there before the barrier rose. */
function chestAt(f: FieldFixture, pos: Vec, opened = false): GroundChest {
  const chest: GroundChest = { id: f.state.field.chests.length, pos: { ...pos }, source: 'elite', baseGold: f.ctx.data.numbers('chest_gold')[0]!, opened, touched: false };
  f.state.field.chests.push(chest);
  return chest;
}
/** The places under the ridge a chest is laid on: its middle, off its middle, and near its round end. */
const underIt = (at: Vec): Vec[] => [{ x: at.x, y: at.y }, { x: at.x + R, y: at.y + R / TWO }, { x: at.x - R * TWO - R / TWO, y: at.y - R / TWO }];

describe('a chest under a raised barrier (the lead\'s ruling of Dec 8, 2026, 9:43 PM MT)', () => {
  it('(1) a chest not yet opened that lies under the raise is moved clear of it, to the field\'s nearest free place for a thing of the chests\' own radius', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const shape = ridge(at);
    const was = underIt(at);
    const chests = was.map((p) => chestAt(f, p));
    // The premise: each lies under the barrier that will stand there.
    for (const p of was) expect(solidGap(shape, p.x, p.y, CHEST_PLACE_RADIUS)).toBeLessThan(0);
    field.raise(f.state, f.ctx, ask(shape));
    const way = wayClear(f.ctx);
    chests.forEach((c, i) => {
      expect(c.pos).not.toEqual(was[i]);
      // The field's own nearest free place, the new barrier counted (freePlace is pure).
      expect(c.pos).toEqual(freePlace(f.state, f.ctx, was[i]!, CHEST_PLACE_RADIUS));
      expect(solidGap(shape, c.pos.x, c.pos.y, CHEST_PLACE_RADIUS)).toBeGreaterThanOrEqual(way - SMALL);
    });
    // Nothing else of a chest is touched: the list, its order and what each holds.
    expect(f.state.field.chests).toEqual(chests);
    expect(chests.map((c) => [c.id, c.opened, c.touched])).toEqual(chests.map((_, i) => [i, false, false]));
  });

  it('(2) a chest already opened that lies under the raise is not moved', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const shape = ridge(at);
    const was = underIt(at);
    const chests = was.map((p) => chestAt(f, p, true));
    field.raise(f.state, f.ctx, ask(shape));
    expect(chests.map((c) => c.pos)).toEqual(was);
  });

  it('(3) a chest beside the barrier, clear of it, is not moved, opened or not', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const shape = ridge(at);
    const beside: Vec[] = [{ x: at.x, y: at.y + R + R }, { x: at.x - R * TWO - R - R, y: at.y }];
    for (const p of beside) expect(solidGap(shape, p.x, p.y, CHEST_PLACE_RADIUS)).toBeGreaterThan(0);
    const chests = [...beside.map((p) => chestAt(f, p)), ...beside.map((p) => chestAt(f, p, true))];
    field.raise(f.state, f.ctx, ask(shape));
    expect(chests.map((c) => c.pos)).toEqual([...beside, ...beside]);
  });

  it('(4) the chest can be opened while the barrier stands: the knight on his own nearest free place by it is within his touch, and the field notes the touch', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const shape = ridge(at);
    const chest = chestAt(f, at);
    field.raise(f.state, f.ctx, ask(shape));
    // The premise, the fault as the player met it: where the chest lay, the knight's nearest free stand is
    // farther off than his touch.
    expect(far(freePlace(f.state, f.ctx, at, BODY), at)).toBeGreaterThan(TOUCH);
    const stand = freePlace(f.state, f.ctx, chest.pos, BODY);
    expect(solidGap(shape, stand.x, stand.y, BODY)).toBeGreaterThanOrEqual(wayClear(f.ctx) - SMALL);
    expect(far(stand, chest.pos)).toBeLessThanOrEqual(TOUCH);
    f.state.rider.pos = { ...stand };
    tick(f);
    expect(chest.touched).toBe(true);
    expect(f.state.field.touchedChests).toEqual([chest.id]);
  });

  it('(5) a chest the knight has touched and that is not yet opened is moved as any chest not yet opened, and stays noted', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const shape = ridge(at);
    const chest = chestAt(f, at);
    chest.touched = true;
    f.state.field.touchedChests.push(chest.id);
    field.raise(f.state, f.ctx, ask(shape));
    expect(chest.pos).toEqual(freePlace(f.state, f.ctx, at, CHEST_PLACE_RADIUS));
    expect(chest.pos).not.toEqual(at);
    expect([chest.touched, f.state.field.touchedChests]).toEqual([true, [chest.id]]);
  });
});
