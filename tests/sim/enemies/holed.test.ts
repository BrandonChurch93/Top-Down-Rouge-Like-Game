// A shape with a hole (contract 3, HoledShape, HazardShape; LA7-gloaming-glade.md l.53, l.54; the contract's
// table "The flip of Hazard.shape to HazardShape", Dec 4, 2026), as the enemies' own readers read it:
//  - shapeTouches (hand.ts) ASKS A PLACE: by the contract's own reading (touchesHoled), the whole shape
//    touched and the circle not wholly in the hole;
//  - siteFree and restSite (landrule.ts) read WHERE A SHAPE REACHES: whole, the hole filled (wholeOf).
// The numbers below are the test's own geometry in whole steps of a body's radius: no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, isHoled, shapeBox, shapeHoled, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape, HoledShape, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { shapeTouches } from '../../../src/sim/enemies/hand';
import { restSite, siteFree, snagRadius } from '../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS, num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, hazardsOf, makeBed } from './driver';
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

// ROW O1850 (work/OWED.md: "each reader turned to test the hole, or named with its why"). The enemies'
// four readers that fill a hole are NAMED at their lines (landrule.ts: siteFree's footprint, siteFree's
// other shape, restSite; index.ts: landsAt); the three tests above hold the footprint, a wall to be and the
// rest. The tests below hold what was not held: the other shape as a mark in its tell and as a rule's
// effect, the boss's mark that is not read at all, and the place of a strike's beat.
// None of them is about the view: each bed is laid at a view of 1 by name.
describe('row O1850: siteFree against a shape with a hole that is the enemies\' own', () => {
  /** A hazard of the enemies' own that carries the holed shape: a mark of an attack, or a rule's effect. */
  const own = (bed: Bed, shape: HazardShape, phase: 'tell' | 'live', rule: string | undefined): Hazard => {
    const tick = bed.state.clock.tick;
    const live = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
    return addHazard(bed.state, {
      ownerId: -1, owner: 'enemies', attack: 'a holed shape of the test', class: NEUTRAL_CLASS, phase,
      shape, liveAt: tick + live, endAt: tick + live + live, once: false, raw: 0,
      tellAt: tick, own: rule === undefined ? {} : { rule },
    });
  };
  const place = (bed: Bed): Vec => ({ x: bed.state.rider.pos.x + bed.state.view.w * 4, y: bed.state.rider.pos.y });

  it('a footprint wholly in the hole of an attack\'s mark in its tell is not free: the hole is the floor the mark shows clear', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const at = place(bed);
    const inHole: HazardShape = { kind: 'circle', x: at.x, y: at.y, r };
    expect(siteFree(bed.state, inHole)).toBe(true);
    const mark = own(bed, holed(at.x, at.y), 'tell', undefined);
    // The footprint is wholly in the hole by the contract's own reading: the mark does not touch it there.
    expect(shapeTouches(mark.shape, at, r)).toBe(false);
    expect(siteFree(bed.state, inHole)).toBe(false);
    expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y + r * 6, r })).toBe(false);
    expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y + r * 12, r })).toBe(true);
  });

  it('a footprint wholly in the hole of a rule\'s effect that stands is not free, in its tell and live', () => {
    for (const phase of ['tell', 'live'] as const) {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const at = place(bed);
      own(bed, holed(at.x, at.y), phase, 'a rule of the test');
      expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y, r })).toBe(false);
      expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y + r * 12, r })).toBe(true);
    }
  });
});

describe('row O1850: the first hole on main, a boss\'s mark that hurts, is not read by siteFree', () => {
  it('a site is free in the hole and on the band of a boss\'s holed mark that is no solid, in its tell and live (the PICK of landrule.ts)', () => {
    for (const phase of ['tell', 'live'] as const) {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const at = { x: bed.state.rider.pos.x + bed.state.view.w * 4, y: bed.state.rider.pos.y };
      const tick = bed.state.clock.tick;
      const live = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
      // As the Quake's (src/sim/boss/index.ts, quakeMark): the boss's own, a class that hurts, no effect.
      const quake = addHazard(bed.state, {
        ownerId: -1, owner: 'boss', attack: 'a holed mark of the test', class: 'Heavy', phase,
        shape: holed(at.x, at.y), liveAt: tick + live, endAt: tick + live + live, once: false, raw: 0, tellAt: tick, own: {},
      });
      expect(isHoled(quake.shape)).toBe(true);
      expect(quake.effect).toBeUndefined();
      expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y, r })).toBe(true);
      expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y + r * 6, r })).toBe(true);
    }
  });
});

describe('row O1850: the place of a strike\'s beat is the whole shape\'s middle', () => {
  type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
  const DIVE = 'Dive, Flier';
  /** The first strike's beat of a body's attack and the hazard it names as it stood on that tick. */
  const firstStrike = (bed: Bed, each: (bed: Bed) => void): { beat: Beat; shape: HazardShape } | undefined => {
    // A Rookery Gargoyle's Dive: its landing's circle is laid in the tell and stands, the same shape, at the
    // strike, and its beat is the module's own (index.ts, sendBeat, landsAt).
    const e = bed.put(bodyId(bed.data, 'LA1', 'Rookery Gargoyle'), 'regular', { x: bed.state.rider.pos.x + num(DIVE, 'range_L'), y: bed.state.rider.pos.y });
    // The bound of the ride: the Dive's whole card, twice over.
    const card = bed.ctx.ticks(num(DIVE, 'tell_s')) + bed.ctx.ticks(num(DIVE, 'strike_s')) + bed.ctx.ticks(num(DIVE, 'recovery_s'));
    const cut = card + card;
    let found: { beat: Beat; shape: HazardShape } | undefined;
    let read = bed.events.length;
    bed.step(bed.ctx.ticks(settingNumber('arrival_grace_s')) + cut, () => {
      for (const ev of bed.events.slice(read)) {
        if (found === undefined && ev.type === 'attackBeat' && ev.id === e.id && ev.beat === 'strike') {
          const h = hazardsOf(bed, e).find((x) => x.id === ev.hazard);
          if (h) found = { beat: ev, shape: h.shape };
        }
      }
      read = bed.events.length;
      if (found === undefined) each(bed);
    });
    return found;
  };
  /**
   * A hole of no width from a circle's middle to its rim: it takes no body in, so no hit of the ride moves
   * with it, and its own middle is not the circle's, so a reader that took the hole for the shape is seen.
   */
  const pierce = (bed: Bed): void => {
    for (const h of bed.state.hazards) {
      if (h.owner !== 'enemies' || h.phase !== 'tell' || h.shape.kind !== 'circle') continue;
      const s = h.shape;
      h.shape = shapeHoled(s, shapeBox(s.x, s.y, s.x + s.r, s.y, 0));
    }
  };

  it('a landing laid in the tell and given a hole before its strike: the strike\'s beat lands where the whole landing\'s does', () => {
    const plain = firstStrike(makeBed(undefined, VIEW_OF_ONE), () => undefined);
    const cut = firstStrike(makeBed(undefined, VIEW_OF_ONE), pierce);
    expect(plain).toBeDefined();
    expect(cut).toBeDefined();
    expect(isHoled(plain!.shape)).toBe(false);
    expect(isHoled(cut!.shape)).toBe(true);
    expect(wholeOf(cut!.shape)).toEqual(plain!.shape);
    expect(cut!.beat.pos).toEqual(plain!.beat.pos);
    const hole = isHoled(cut!.shape) ? cut!.shape.hole : undefined;
    expect(hole).toBeDefined();
    expect({ x: hole!.x, y: hole!.y }).not.toEqual(cut!.beat.pos);
    expect(cut!.beat.hazard).toBe(plain!.beat.hazard);
  });
});

// ROW O4143 (the sweep of O3676, this file; floor reader 9 and the keeper, Dec 14, 2026). The head of this
// file promises of siteFree a shape with a hole read WHOLE, the hole filled; the tests above put a footprint
// in the hole or off the whole shape, or a wall in the hole. None stood ON THE BAND, the part of the whole
// shape that is not the hole, for a rule's effect that carries a hole (l.127, l.128) or for a footprint that
// carries one (l.75): a reader that took the hole alone for the shape passed every line above. It falls here.
describe('row O4143: siteFree reads the band of a shape with a hole, not the hole alone', () => {
  it.each(['tell', 'live'] as const)('a footprint on the band of a rule\'s effect with a hole is not free (the effect in its %s)', (phase) => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const at = { x: bed.state.rider.pos.x + bed.state.view.w * 4, y: bed.state.rider.pos.y };
    const tick = bed.state.clock.tick;
    const live = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
    addHazard(bed.state, {
      ownerId: -1, owner: 'enemies', attack: 'a holed shape of the test', class: NEUTRAL_CLASS, phase,
      shape: holed(at.x, at.y), liveAt: tick + live, endAt: tick + live + live, once: false, raw: 0,
      tellAt: tick, own: { rule: 'a rule of the test' },
    });
    // Six radii to the side of the middle: clear of the strip, inside the disc.
    expect(siteFree(bed.state, { kind: 'circle', x: at.x, y: at.y + r * 6, r })).toBe(false);
  });

  it('a footprint with a hole is not free where a wall to be stands on its band', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const at = { x: bed.state.rider.pos.x + bed.state.view.w * 4, y: bed.state.rider.pos.y };
    lay(bed, { kind: 'circle', x: at.x, y: at.y + r * 6, r }, 'solid');
    expect(siteFree(bed.state, holed(at.x, at.y))).toBe(false);
  });
});
