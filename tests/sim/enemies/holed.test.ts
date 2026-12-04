// A shape with a hole (contract 3, HoledShape, HazardShape; LA7-gloaming-glade.md l.53, l.54; the contract's
// table "The flip of Hazard.shape to HazardShape", Dec 4, 2026), as the enemies' own readers read it:
//  - shapeTouches (hand.ts) ASKS A PLACE: by the contract's own reading (touchesHoled), the whole shape
//    touched and the circle not wholly in the hole;
//  - siteFree and restSite (landrule.ts) read WHERE A SHAPE REACHES: whole, the hole filled (wholeOf).
// The numbers below are the test's own geometry in whole steps of a body's radius: no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { addHazard } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape, HoledShape } from '../../../src/sim/contract/index';
import { shapeTouches } from '../../../src/sim/enemies/hand';
import { restSite, siteFree, snagRadius } from '../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const r = snagRadius();
/** A disc of ten radii with a strip of three radii each way cut out of its middle, along x from end to end. */
function holed(x: number, y: number): HoledShape {
  return { kind: 'holed', of: { kind: 'circle', x, y, r: r * 10 }, hole: { kind: 'box', x, y, hx: r * 10, hy: 0, w: r * 3 } };
}
/** A boss's hazard that carries the holed shape (the cast stands until the contract's field takes it by name). */
function lay(bed: Bed, shape: HazardShape, effect: 'solid' | 'none'): Hazard {
  const tick = bed.state.clock.tick;
  const live = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
  return addHazard(bed.state, {
    ownerId: -1, owner: 'boss', attack: 'a holed shape of the test', class: NEUTRAL_CLASS, phase: 'tell',
    shape: shape as unknown as AnyShape, liveAt: tick + live, endAt: tick + live + live, once: false, raw: 0,
    effect, tellAt: tick, own: {},
  });
}

describe('shapeTouches asks a place of a shape with a hole by the contract\'s own reading', () => {
  const s = holed(0, 0);
  it('a circle on the whole shape and outside the hole touches it', () => {
    expect(shapeTouches(s, { x: 0, y: r * 6 }, r)).toBe(true);
  });
  it('a circle wholly in the hole does not; its rim on the hole\'s edge counts as inside', () => {
    expect(shapeTouches(s, { x: 0, y: 0 }, r)).toBe(false);
    expect(shapeTouches(s, { x: r * 4, y: -r }, r)).toBe(false);
    expect(shapeTouches(s, { x: 0, y: r * 2 }, r)).toBe(false);
  });
  it('a circle across the hole\'s edge touches it', () => {
    expect(shapeTouches(s, { x: 0, y: r * 3 }, r)).toBe(true);
    expect(shapeTouches(s, { x: 0, y: -r * 3 }, r)).toBe(true);
  });
  it('a circle off the whole shape does not, and the whole shape alone answers as before', () => {
    expect(shapeTouches(s, { x: 0, y: r * 12 }, r)).toBe(false);
    expect(shapeTouches(s.of, { x: 0, y: 0 }, r)).toBe(true);
    expect(shapeTouches(s.of, { x: 0, y: r * 12 }, r)).toBe(false);
  });
});

describe('siteFree and restSite read a shape with a hole whole, the hole filled', () => {
  it('a footprint wholly in the hole of a wall to be is not free; one off the whole shape is', () => {
    const bed = makeBed();
    const far = bed.state.view.w * 4;
    const at = { x: bed.state.rider.pos.x + far, y: bed.state.rider.pos.y };
    expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y, r })).toBe(true);
    lay(bed, holed(at.x, at.y), 'solid');
    expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y, r })).toBe(false);
    expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y + r * 6, r })).toBe(false);
    expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y + r * 12, r })).toBe(true);
  });

  it('a holed footprint asked for is read by its whole shape: a wall to be in its hole bars it', () => {
    const bed = makeBed();
    const far = bed.state.view.w * 4;
    const at = { x: bed.state.rider.pos.x + far, y: bed.state.rider.pos.y };
    expect(siteFree(bed.state, holed(at.x, at.y))).toBe(true);
    lay(bed, { kind: 'circle', x: at.x, y: at.y, r }, 'solid');
    expect(siteFree(bed.state, holed(at.x, at.y))).toBe(false);
  });

  it('the rest of a holed site keeps the whole shape, and bars a footprint in the hole while it rests', () => {
    const bed = makeBed();
    const far = bed.state.view.w * 4;
    const at = { x: bed.state.rider.pos.x + far, y: bed.state.rider.pos.y };
    const s = holed(at.x, at.y);
    const rest = restSite(bed.state, bed.ctx, { id: -1 }, 'a rule of the test', undefined, s, bed.state.clock.tick, -1);
    expect(rest.own['site']).toEqual(s.of);
    expect(rest.shape).toEqual({ kind: 'circle', x: at.x, y: at.y, r: 0 });
    expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y, r })).toBe(false);
  });
});
