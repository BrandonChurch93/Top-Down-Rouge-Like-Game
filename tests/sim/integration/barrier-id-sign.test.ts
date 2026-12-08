// ONE SIGN FOR A BARRIER'S ID, on the contract's stub field and on the real field (the lead's ruling of
// Dec 7, 2026, 1:43 PM MT: "the stub gives ids that fall from minus 1 as the field does ... ONE test of
// yours that holds the stub and the real field to one sign, so the two cannot part again").
// THE FAULT IT HOLDS OFF: the real field's ids fell from -1 (src/sim/field/barriers.ts, nextId) and the
// stub's rose from 1; five signatures of the boss held -1 for "no barrier" and read the sign, their tests
// rode the stub and were green, and on the real field each of them read "none" of a barrier that stood
// (seen on the real loop in LA3.8 and LA7.2). The contract's sentence: src/sim/contract/types.ts, Barrier
// (its `id`), and its reader isBarrierId (state.ts).
// No number is typed: the sizes and the time are settings of the plan, the count is the list of the words.
// This file is not about the view: its two beds are laid at a view of 1 by name (ZOOM_NONE).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { BARRIER_WHATS, ZOOM_NONE, buildModules, isBarrierId, makeFixture, solidCircle, stubModules } from '../../../src/sim/index';
import type { Fixture, Modules } from '../../../src/sim/index';
import { readLimit } from './limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
/** A length of time of the plan, for a barrier's `until`: any setting in seconds serves. */
const A_WHILE_S = settingNumber('victory_settle_s');

/** The two fields, by name: the contract's stub and the real one. */
const FIELDS: readonly { name: string; modules: () => Modules }[] = [
  { name: 'the stub field', modules: stubModules },
  { name: 'the real field', modules: buildModules },
];

function bed(modules: Modules): Fixture {
  return makeFixture({ modules, start: { fieldZoomStart: ZOOM_NONE } });
}

/** One barrier for each word of the list, laid side by side clear of the knight; the ids as the field gave them, in the order asked. */
function raised(f: Fixture): number[] {
  const until = f.state.clock.tick + f.ctx.ticks(A_WHILE_S);
  const at = f.state.rider.pos;
  return BARRIER_WHATS.map((what, k) => f.modules.field.raise!(f.state, f.ctx, {
    shape: solidCircle(at.x + (k + BARRIER_WHATS.length) * (BODY + BODY + BODY), at.y, BODY), until, owner: 'boss', what,
  }));
}

describe('a barrier\'s id has one sign, on the stub field and on the real one', () => {
  it('the same raises give the same ids on both, each a barrier\'s by the contract\'s reader, none twice', () => {
    const [stub, real] = FIELDS.map((field) => raised(bed(field.modules())));
    expect(stub!.length).toBe(BARRIER_WHATS.length);
    expect(stub).toEqual(real);
    for (const ids of [stub!, real!]) {
      expect(ids.filter((id) => !isBarrierId(id))).toEqual([]);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('no solid of a level has a barrier\'s id: the ids of the real field\'s solids are none of them', () => {
    const f = bed(buildModules());
    const solids = f.state.field.solids ?? [];
    expect(solids.length).toBeGreaterThan(solids.length - solids.length);
    expect(solids.filter((solid) => isBarrierId(solid.id)).map((solid) => solid.id)).toEqual([]);
  });
});
