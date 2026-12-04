// Host.rest (../../../src/sim/enemies/frame.ts): the site of a rule's effect that a hand laid itself rests
// as the land's own effects rest (ENEMIES-behaviours.md l.523, `LandRule.SiteRest`), where every rule's
// siteFree sees it. No number of the game is typed here: the rest is the data's, read by its name.
import { describe, expect, it } from 'vitest';
import { addHazard } from '../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { eliteAttackNumber } from '../../../src/data/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { SNAG_CARRIERS, SNAG_RULE, siteFree, snagRadius } from '../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import type { Bed } from './driver';

const ALPHA = 'Triple Briar Lunge, Alpha Dire Wolf';
const RULE = SNAG_RULE;

/** A body far from the rider, and a harmless patch of a hand's own laid beside it: `rule` names its rule, or none. */
function patch(bed: Bed, rule: string | undefined): { e: Enemy; h: Hazard } {
  const far = bed.state.view.w * 4;
  const e = bed.put(bodyId(bed.data, 'LA2', SNAG_CARRIERS[0]!), 'elite', { x: bed.state.rider.pos.x + far, y: bed.state.rider.pos.y });
  const tick = bed.state.clock.tick;
  const live = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
  const h = addHazard(bed.state, {
    ownerId: e.id, owner: 'enemies', attack: 'a patch of a hand', class: NEUTRAL_CLASS, phase: 'tell',
    shape: { kind: 'circle', x: e.pos.x, y: e.pos.y + far, r: snagRadius() }, liveAt: tick + live, endAt: tick + live + live, once: false, raw: 0,
    effect: 'none', tellAt: tick, own: { stays: true, harm: false, ...(rule === undefined ? {} : { rule }) },
  });
  return { e, h };
}
const restTicks = (bed: Bed): number => bed.ctx.ticks(eliteAttackNumber(ALPHA, 'snagSiteRest_s'));
const gone = (bed: Bed, h: Hazard): boolean => !bed.state.hazards.some((x) => x.id === h.id && x.phase !== 'spent');

describe('Host.rest: the site of a rule\'s effect a hand laid rests as the land\'s own do (l.523)', () => {
  it('the control: with no rest asked, the site is free on the tick after the effect is over', () => {
    const bed = makeBed();
    const { h } = patch(bed, RULE);
    const site = { ...h.shape };
    expect(siteFree(bed.state, site)).toBe(false);
    while (!gone(bed, h)) bed.step();
    expect(siteFree(bed.state, site)).toBe(true);
  });

  it('with the rest asked, the site hosts nothing until LandRule.SiteRest after the effect\'s end, and then does', () => {
    const bed = makeBed();
    const { e, h } = patch(bed, RULE);
    const site = { ...h.shape };
    const endAt = h.endAt;
    hostOf(bed.state, bed.ctx).rest!(e, h);
    while (!gone(bed, h)) bed.step();
    expect(siteFree(bed.state, site)).toBe(false);
    while (bed.state.clock.tick < endAt + restTicks(bed) - 1) {
      bed.step();
      expect(siteFree(bed.state, site)).toBe(false);
    }
    bed.step();
    expect(bed.state.clock.tick).toBe(endAt + restTicks(bed));
    expect(siteFree(bed.state, site)).toBe(true);
  });

  it('the rest shows nothing, hurts nothing, slows nothing and is no place of the land', () => {
    const bed = makeBed();
    const { e, h } = patch(bed, RULE);
    const before = bed.state.hazards.length;
    hostOf(bed.state, bed.ctx).rest!(e, h);
    const rest = bed.state.hazards.filter((x) => x.own['rest'] === true);
    expect(bed.state.hazards.length).toBe(before + 1);
    expect(rest.length).toBe(1);
    expect(rest[0]!.effect).toBe('none');
    expect(rest[0]!.raw).toBe(0);
    expect(rest[0]!.own['place']).toBeUndefined();
    expect(rest[0]!.own['rule']).toBe(RULE);
    expect(rest[0]!.own['of']).toBe(h.id);
  });

  it('an effect of no rule rests nothing: the hand\'s own patch is not the land\'s', () => {
    const bed = makeBed();
    const { e, h } = patch(bed, undefined);
    const before = bed.state.hazards.length;
    hostOf(bed.state, bed.ctx).rest!(e, h);
    expect(bed.state.hazards.length).toBe(before);
  });
});
