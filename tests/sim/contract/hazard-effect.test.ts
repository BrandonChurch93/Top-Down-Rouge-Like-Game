// Contract 3B's fifth line: Hazard.effect takes the word 'solid' (types.ts; the README, "A hazard that will
// be a solid"). A hazard with any effect never hurts, and none but a slow patch slows: held here against the
// real rider's step, so the widening moves no rule. No number is typed: each is read from the data or the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HAZARD_EFFECTS, addHazard, makeFixture } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, HazardEffect } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { slowShare } from '../../../src/sim/rider/words';

/** A share of his health and of his speed that is no whole of it. */
const SHARE = settingNumber('revive_health');
/** His body's radius: a circle of it about his centre holds his centre and touches his body. */
const BODY = settingNumber('rider_body_radius_L');

/** A live hazard over the rider's centre, with a hit and a share written on it, of the effect given (or none). */
function over(effect?: HazardEffect): { f: Fixture; h: Hazard } {
  const f = makeFixture({ modules: { rider } });
  const at = f.state.rider.pos;
  const h = addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'effect', class: 'Hit', phase: 'live',
    shape: { kind: 'circle', x: at.x, y: at.y, r: BODY }, liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(SHARE),
    once: true, own: {},
  });
  h.raw = f.state.rider.maxHp * SHARE;
  h.share = SHARE;
  if (effect !== undefined) h.effect = effect;
  f.ctx.takeEvents();
  return { f, h };
}

/** The hits the rider's step tells of the hazard over him. */
function hits(effect?: HazardEffect): { told: number; lost: number } {
  const { f } = over(effect);
  const before = f.state.rider.hp;
  rider.takeHits(f.state, f.ctx);
  return { told: f.ctx.takeEvents().filter((e) => e.type === 'riderHit').length, lost: before - f.state.rider.hp };
}

describe('contract 3B: the words of a hazard\'s effect', () => {
  it('the list holds no word twice, and the solid-to-be is among them', () => {
    expect(new Set(HAZARD_EFFECTS).size).toBe(HAZARD_EFFECTS.length);
    expect(HAZARD_EFFECTS).toContain('solid');
  });

  it('the same hazard with no effect hurts the real rider; with any effect of the list it tells no hit and takes no health', () => {
    const bare = hits();
    expect(bare.told).toBeGreaterThan(0);
    expect(bare.lost).toBeGreaterThan(0);
    for (const effect of HAZARD_EFFECTS) expect([effect, hits(effect)]).toEqual([effect, { told: 0, lost: 0 }]);
  });

  it('only a slow patch slows: every other effect leaves the share of his speed as no hazard does', () => {
    const none = slowShare([], makeFixture().state.rider.pos);
    for (const effect of HAZARD_EFFECTS) {
      const { f, h } = over(effect);
      expect([effect, slowShare(f.state.hazards, f.state.rider.pos)]).toEqual([effect, effect === 'slow' ? h.share : none]);
    }
    expect(SHARE).toBeLessThan(none);
  });
});
