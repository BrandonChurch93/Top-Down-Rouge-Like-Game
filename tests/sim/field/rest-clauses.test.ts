// The rest of the field, held clause by clause: what the sweep of Dec 10, 2026 (the parts of
// src/sim/field no sweep had ridden: the caps' counts, breakProp, hitProp, agesOf, cleanUp, init, the maps'
// shapes, the long prop, the bridge's cell, the kept solids, the barriers' step) found held by no test.
//  - game-plan/BALANCE-build.md l.122: Roast Haunch, "`food_field_cap` = 3 ..."; l.123 to l.125: the
//    tactical items' limits, "reserved+loose", each its own kind's.
//  - l.132: "A drop at cap loses only the new unearned tactical reservation; it does not remove a live floor
//    item or reroll into another reward. Food due while its limit is full skips that scheduled opportunity."
// Found: with every loose pickup counted against the food's limit, whatever its kind, every test was green.
// No number of the game is typed: every count is a setting's.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { PickupKind } from '../../../src/sim/contract/index';
import { PICKUP, field } from '../../../src/sim/field/index';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const FOOD_CAP = settingNumber('food_field_cap');
/** The tactical items and their limits (BALANCE-build.md l.123 to l.125). */
const TACTICAL: readonly (readonly [PickupKind, number])[] = [
  [PICKUP.horn, settingNumber('horn_field_cap')],
  [PICKUP.keg, settingNumber('keg_field_cap')],
  [PICKUP.phial, settingNumber('phial_field_cap')],
];
/** A place past the window, a step of one length farther for each thing laid: none is in his reach. */
const farPlace = (f: FieldFixture, i: number) => ({ x: f.state.view.base.w + i, y: f.state.view.base.h });
const loose = (f: FieldFixture, kind: PickupKind): number => f.state.field.pickups.filter((p) => p.kind === kind).length;

describe('the food\'s limit counts food alone (BALANCE-build.md l.122, l.132)', () => {
  it('with every tactical item at its own limit loose on the ground, as many things as the food\'s limit or more, food is laid up to its own limit and no further', () => {
    const f = fieldFixture();
    let laid = 0;
    for (const [kind, cap] of TACTICAL) {
      for (let i = 0; i < cap; i++) field.place(f.state, f.ctx, { kind: 'pickup', pos: farPlace(f, laid++), pickup: kind, amount: 0 });
      expect(loose(f, kind), `the ${kind}s loose`).toBe(cap);
    }
    // The bed: the ground holds as many loose things that are no food as the food's limit, or more.
    expect(f.state.field.pickups.length).toBeGreaterThanOrEqual(FOOD_CAP);
    const heal = settingNumber('food_heal');
    for (let i = 0; i < FOOD_CAP; i++) {
      field.place(f.state, f.ctx, { kind: 'pickup', pos: farPlace(f, laid++), pickup: PICKUP.food, amount: heal });
      expect(loose(f, PICKUP.food), 'food laid under its own limit').toBe(i + 1);
    }
    // At its own limit the next is not laid (l.132), and nothing that lay there is taken off for it.
    const before = f.state.field.pickups.length;
    field.place(f.state, f.ctx, { kind: 'pickup', pos: farPlace(f, laid++), pickup: PICKUP.food, amount: heal });
    expect(loose(f, PICKUP.food)).toBe(FOOD_CAP);
    expect(f.state.field.pickups.length).toBe(before);
    for (const [kind, cap] of TACTICAL) expect(loose(f, kind), `the ${kind}s stay`).toBe(cap);
  });
});
