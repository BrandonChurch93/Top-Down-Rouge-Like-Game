// The watched bed of the Sand Ridges' tests (ridges-bed.ts): what it lets through and what it stops.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard } from '../../../src/sim/contract/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { RIDGE, RIDGE_CARRIERS, ridgeMeasures, ridges } from '../../../src/sim/enemies/ridges';
import { makeBed } from './ridges-bed';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA4';
const m = ridgeMeasures();

/** A bed with a ridge that stands live, its crest raised. */
function standing() {
  const bed = makeBed();
  bed.step();
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, LAND, RIDGE_CARRIERS[0]!), 'regular', { x: rider.x - bed.state.view.w * 4, y: rider.y });
  ridges.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at: { x: rider.x + m.across * 2, y: rider.y }, dir: { x: 1, y: 0 }, card: 'Cut-in, Pack Flanker', blocked: false });
  const h: Hazard = bed.state.hazards.find((x) => x.own['hand'] === RIDGE)!;
  expect(h).toBeDefined();
  bed.step(h.liveAt - bed.state.clock.tick);
  expect([h.phase, (bed.state.field.barriers ?? []).length]).toEqual(['live', 1]);
  return { bed, h };
}

describe('the Sand Ridges\' bed holds the watch of the solids to be (R74) after every tick', () => {
  it('a ridge that stands with its crest under it is stepped to its end with no fault', () => {
    const { bed, h } = standing();
    bed.step(h.endAt - bed.state.clock.tick);
    expect(bed.state.hazards.filter((x) => x.own['hand'] === RIDGE)).toEqual([]);
  });

  it('a ridge left live with its crest taken from under it is red at the next step', () => {
    const { bed, h } = standing();
    // Another hand takes the barrier off the field and leaves the hazard as it is: a wall that is drawn
    // and stops nobody.
    bed.state.field.barriers = [];
    expect(h.endAt - bed.state.clock.tick).toBeGreaterThan(1);
    expect(() => bed.step()).toThrow(/live solid to be/);
  });
});
