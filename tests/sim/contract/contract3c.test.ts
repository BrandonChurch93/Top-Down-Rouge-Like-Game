// CONTRACT 3C (Dec 3, 2026): the shape with a hole, laid beside AnyShape, and the one rule of what touches
// it. The README, "CONTRACT 3C: a shape with a hole". Nothing reads it yet: `Hazard.shape` is flipped to
// HazardShape in a later cut, when every reader that is not the contract's takes the type.
// No number is typed: every length is a setting of the plan or a sum of settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  addHazard, bodyInBox, hashState, isHoled, makeFixture, shapeBox, shapeHoled, touchesHoled, wholeOf,
} from '../../../src/sim/contract/index';
import type { AnyShape, BoxShape, Hazard, HazardShape, HoledShape } from '../../../src/sim/contract/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';

/** The rider's hurt circle (the body the hit rule tests), and the width of the one hole of the plan. */
const HURT = settingNumber('rider_hurt_radius_L');
const LEE = settingNumber('boggart.lee_width_L');
/** A length clear of his body, and a small one for "a little way in". */
const GAP = settingNumber('prop_min_gap_L');

/** A band round (0, 0) from LEE to four LEE, and a strip of half width LEE that starts inside the band (two LEE out) and runs along +x past its far edge. */
const INNER = LEE;
const OUTER = LEE + LEE + LEE + LEE;
const MID = LEE + LEE;
const BAND: AnyShape = { kind: 'ring', x: 0, y: 0, rInner: INNER, rOuter: OUTER };
const STRIP: BoxShape = shapeBox(MID, 0, OUTER + LEE + LEE, 0, LEE);
const HOLED: HoledShape = shapeHoled(BAND, STRIP);

/** A real reader's own test of an AnyShape: the rider's, at a place where he stands still. */
const riderTouches = (x: number, y: number) => (whole: AnyShape): boolean => shapeTouchesRider(whole, { x, y }, { x, y }, HURT);
/** The rule, with that reader's test. */
const hit = (shape: HoledShape, x: number, y: number): boolean => touchesHoled(shape, x, y, HURT, riderTouches(x, y));

describe('contract 3C: the type makes a reader look', () => {
  it('a holed shape is no AnyShape, every AnyShape is a HazardShape, and Hazard.shape is not flipped yet', () => {
    const notAny: [HoledShape] extends [AnyShape] ? true : false = false;
    const wider: [AnyShape] extends [HazardShape] ? true : false = true;
    const notYet: [HazardShape] extends [Hazard['shape']] ? true : false = false;
    expect([notAny, wider, notYet]).toEqual([false, true, false]);
  });

  it('a reader written for an AnyShape is not handed a HazardShape: tsc refuses the line', () => {
    const reader = (shape: AnyShape): string => shape.kind;
    const laid: HazardShape = HOLED;
    // @ts-expect-error A HazardShape may be holed; the reader must test the hole or say that it fills it.
    expect(reader(laid)).toBe('holed');
    // The two ways that compile, each by name.
    expect(reader(wholeOf(laid))).toBe(BAND.kind);
    expect(isHoled(laid) ? reader(laid.of) + reader(laid.hole) : reader(laid)).toBe(BAND.kind + STRIP.kind);
  });

  it('a reader may turn before the flip: both ways compile and answer the same on an AnyShape, as Hazard.shape is today', () => {
    const f = makeFixture();
    const h = addHazard(f.state, {
      ownerId: -1, owner: 'boss', attack: 'band', class: 'Hit', phase: 'live', shape: BAND,
      liveAt: f.state.clock.tick, endAt: f.state.clock.tick, once: false, own: {},
    });
    const own = riderTouches(0, MID);
    // The line an owner writes for the hit, on today's field: it compiles, and with no hole it is its own test.
    const tested = isHoled(h.shape) ? touchesHoled(h.shape, 0, MID, HURT, own) : own(h.shape);
    expect(tested).toBe(own(BAND));
    expect(own(wholeOf(h.shape))).toBe(own(BAND));
    expect(wholeOf(h.shape)).toBe(h.shape);
  });

  it('is plain data: made by shapeHoled, it goes through JSON whole, and wholeOf leaves an AnyShape as it is', () => {
    expect(HOLED).toEqual({ kind: 'holed', of: BAND, hole: STRIP });
    expect(JSON.parse(JSON.stringify(HOLED))).toEqual(HOLED);
    expect(wholeOf(HOLED)).toBe(BAND);
    expect(wholeOf(STRIP)).toBe(STRIP);
    expect(isHoled(BAND)).toBe(false);
    // The state's hash takes a holed shape where a bag of the state holds one (a module's own, until the flip).
    const f = makeFixture();
    const h = addHazard(f.state, {
      ownerId: -1, owner: 'boss', attack: 'holed', class: 'Hit', phase: 'tell', shape: BAND,
      liveAt: f.state.clock.tick, endAt: f.state.clock.tick, once: false, own: {},
    });
    const before = hashState(f.state);
    h.own['holed'] = JSON.parse(JSON.stringify(HOLED));
    expect(hashState(f.state)).not.toBe(before);
  });
});

describe('contract 3C: a round body wholly inside a box', () => {
  it('is inside in the middle, and outside with any part of it over a long edge or an end', () => {
    const box = STRIP;
    const end = MID;
    expect(bodyInBox(box, box.x, box.y, HURT)).toBe(true);
    // A little way inside each edge, and the same way outside it.
    expect(bodyInBox(box, box.x, box.w - HURT - GAP, HURT)).toBe(true);
    expect(bodyInBox(box, box.x, 0 - (box.w - HURT - GAP), HURT)).toBe(true);
    expect(bodyInBox(box, box.x, box.w - HURT + GAP, HURT)).toBe(false);
    expect(bodyInBox(box, box.x, 0 - (box.w - HURT + GAP), HURT)).toBe(false);
    expect(bodyInBox(box, end + HURT + GAP, 0, HURT)).toBe(true);
    expect(bodyInBox(box, end + HURT - GAP, 0, HURT)).toBe(false);
    // The same centre is inside as a point and outside as a body: the radius is the reader's own.
    expect(bodyInBox(box, box.x, box.w - GAP, 0)).toBe(true);
    expect(bodyInBox(box, box.x, box.w - GAP, HURT + GAP)).toBe(false);
  });

  it('works no angle: a box turned a quarter and one laid backwards hold the same bodies', () => {
    const along = shapeBox(0, 0, LEE + LEE, 0, LEE);
    const turned = shapeBox(0, 0, 0, LEE + LEE, LEE);
    const backwards = shapeBox(LEE + LEE, 0, 0, 0, LEE);
    for (const [x, y] of [[LEE, 0], [LEE, LEE - HURT - GAP], [LEE, LEE], [HURT - GAP, 0], [HURT + GAP, 0]] as const) {
      expect(bodyInBox(turned, 0 - y, x, HURT)).toBe(bodyInBox(along, x, y, HURT));
      expect(bodyInBox(backwards, x, y, HURT)).toBe(bodyInBox(along, x, y, HURT));
    }
  });

  it('a box of no length holds no body (the PICK of bodyInBox)', () => {
    const none: BoxShape = shapeBox(0, 0, 0, 0, LEE);
    expect(bodyInBox(none, 0, 0, HURT)).toBe(false);
    expect(bodyInBox(none, 0, 0, 0)).toBe(false);
  });
});

describe('contract 3C: the rule of what touches a shape with a hole', () => {
  /** A place inside the band on the strip's middle line (three LEE out); the same distance out on the far side, where no strip is. */
  const inStrip = { x: MID + LEE, y: 0 };
  const noStrip = { x: 0 - (MID + LEE), y: 0 };

  it('the band hurts on both sides of the strip and spares a body wholly inside it', () => {
    expect(hit(HOLED, inStrip.x, inStrip.y)).toBe(false);
    expect(hit(HOLED, noStrip.x, noStrip.y)).toBe(true);
    // Beside the strip, in the band, clear of the hole.
    expect(hit(HOLED, 0, MID)).toBe(true);
    // A little way inside the strip's long edge he is spared; with any part of him over it he is hit.
    expect(hit(HOLED, inStrip.x, LEE - HURT - GAP)).toBe(false);
    expect(hit(HOLED, inStrip.x, LEE - HURT + GAP)).toBe(true);
    expect(hit(HOLED, inStrip.x, LEE)).toBe(true);
    // Across the strip's near end, where the band lies before it: hit.
    expect(hit(HOLED, MID, 0)).toBe(true);
  });

  it('red control: with the hole laid elsewhere the same body at the same place is hit, and the whole shape alone hits it', () => {
    const elsewhere = shapeHoled(BAND, shapeBox(0 - MID, 0, 0 - (OUTER + LEE + LEE), 0, LEE));
    expect(hit(elsewhere, inStrip.x, inStrip.y)).toBe(true);
    expect(hit(elsewhere, noStrip.x, noStrip.y)).toBe(false);
    expect(riderTouches(inStrip.x, inStrip.y)(wholeOf(HOLED))).toBe(true);
  });

  it('a hole adds no hurt: off the whole shape nothing is touched, in the hole or out of it', () => {
    const past = OUTER + HURT + GAP;
    expect(bodyInBox(STRIP, past, 0, HURT)).toBe(true);
    expect(hit(HOLED, past, 0)).toBe(false);
    expect(hit(HOLED, 0, 0)).toBe(false);
    expect(hit(HOLED, 0, past)).toBe(false);
  });

  it('never spares a body the true cut would hit: on a grid of places, a spared body has no point on the band outside the strip', () => {
    const onBand = (x: number, y: number): boolean => shapeTouchesRider(BAND, { x, y }, { x, y }, 0);
    const inHole = (x: number, y: number): boolean => bodyInBox(STRIP, x, y, 0);
    const d = HURT * Math.SQRT1_2;
    const points = [[0, 0], [HURT, 0], [0 - HURT, 0], [0, HURT], [0, 0 - HURT], [d, d], [d, 0 - d], [0 - d, d], [0 - d, 0 - d]] as const;
    const reach = OUTER + LEE;
    let spared = 0;
    let hurt = 0;
    for (let x = 0 - reach; x <= reach; x += HURT) {
      for (let y = 0 - reach; y <= reach; y += HURT) {
        if (hit(HOLED, x, y)) { hurt += 1; continue; }
        spared += 1;
        for (const [px, py] of points) expect(onBand(x + px, y + py) && !inHole(x + px, y + py)).toBe(false);
      }
    }
    expect(spared).toBeGreaterThan(0);
    expect(hurt).toBeGreaterThan(0);
  });
});
