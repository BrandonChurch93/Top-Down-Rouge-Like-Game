// A barrier raised with the word passUntilClear said and false (Contract 3, S1: src/sim/contract/types.ts,
// Barrier, "`passUntilClear`: a body or the knight that overlaps it at the raise passes it until he is once
// clear of it"; game-plan/ENEMIES-behaviours.md l.564, a ridge's "exact footprint is solid for mounted and
// ordinary grounded movement"): nobody is noted as passing it, though they overlap it all the same, at the
// raise and in step 15 after it. tests/sim/field/barriers.test.ts asks this of an ask with no word at all;
// found by the sweep of Dec 9, 2026: with a false word read as a true one every test was green. No expected
// number is typed: the sizes are settings and sums of them.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Barrier, SolidShape, Vec } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { freePlace } from '../../../src/sim/field/solids';
import { body } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const R = settingNumber('prop_small_radius_L');
const BODY = settingNumber('rider_body_radius_L');
/** A reach wide of every size of this file: the barrier, a body under it and the knight's way round it. */
const WIDE = (R + BODY) * TWO * TWO;
const never = Number.MAX_SAFE_INTEGER;
const circle = (at: Vec): SolidShape => ({ kind: 'circle', x: at.x, y: at.y, r: R });
const live = (f: FieldFixture): Barrier[] => f.state.field.barriers ?? [];

describe('a barrier raised with passUntilClear false (Contract 3, S1; ENEMIES-behaviours.md l.564)', () => {
  it('notes nobody as passing, at the raise and in step 15 after it, though a body and the knight lie in it; with the word true the same two are noted', () => {
    const f = fieldFixture();
    // A place of the open field with no solid of the level within WIDE of it.
    const at = freePlace(f.state, f.ctx, { x: f.state.view.w, y: 0 }, WIDE);
    body(f, at.x, at.y, { radius: BODY });
    f.state.rider.pos = { x: at.x - R, y: at.y };
    f.state.rider.prev = { ...f.state.rider.pos };
    const id = field.raise(f.state, f.ctx, { shape: circle(at), until: never, owner: 'enemies', passUntilClear: false });
    const b = (): Barrier => live(f).find((x) => x.id === id)!;
    expect(b().passUntilClear).toBe(false);
    expect('passing' in b()).toBe(false);
    tick(f);
    expect('passing' in b()).toBe(false);
    // The bed holds: with the word true the same two are noted.
    const other = field.raise(f.state, f.ctx, { shape: circle(at), until: never, owner: 'enemies', passUntilClear: true });
    expect(live(f).find((x) => x.id === other)!.passing).toHaveLength(TWO);
  });
});
