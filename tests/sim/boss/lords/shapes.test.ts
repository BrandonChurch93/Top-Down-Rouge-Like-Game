// The lords' reading of a hazard's shape (CONTRACT 3, H1: a hazard's shape is any shape of the contract, the
// box among them; src/sim/contract/types.ts, BoxShape and AnyShape). No lord lays a box as what hurts today
// (the lead's rule of Dec 3, 2026, 5:27 PM MT); every reader of the lords takes one: inShape reads it by the
// contract's own words of it, ownShape hands it on, lay lays it, standProp lays a solid one as the capsule in
// it. The figures here are the test's own, places on a plane; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { shapeBox } from '../../../../src/sim/contract/index';
import type { AnyShape, Shape, Vec } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import { laid, lay, standProp } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { inShape, ownShape } from '../../../../src/sim/boss/lords/geometry';
import { enter, kit, lordFixture } from './helpers';
import type { LordFixture } from './helpers';
import { boxTouchesRider } from '../../../../src/sim/rider/geometry';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A hair of the test's arithmetic. */
const HAIR = 1e-6;

/** A box along a slant: from (1, 1) to (4, 5), a length of 5, a half width of 1. */
const FROM: Vec = { x: 1, y: 1 };
const TO: Vec = { x: 4, y: 5 };
const HALF_WIDTH = 1;
const box = shapeBox(FROM.x, FROM.y, TO.x, TO.y, HALF_WIDTH);
const LENGTH = Math.hypot(TO.x - FROM.x, TO.y - FROM.y);
/** The unit along its long side and the unit across it. */
const U: Vec = { x: (TO.x - FROM.x) / LENGTH, y: (TO.y - FROM.y) / LENGTH };
const N: Vec = { x: -U.y, y: U.x };
/** The place `along` from its first end and `across` off its middle line. */
const at = (along: number, across: number): Vec => ({ x: FROM.x + U.x * along + N.x * across, y: FROM.y + U.y * along + N.y * across });

describe('inShape reads a box as the contract writes it: a middle, a half length along, a half width across, square ends', () => {
  it('a place on its middle line, at its ends and at its sides lies in it; a hair past an end or a side does not', () => {
    expect(inShape(box, at(LENGTH / 2, 0))).toBe(true);
    expect(inShape(box, at(0, 0))).toBe(true);
    expect(inShape(box, at(LENGTH, 0))).toBe(true);
    for (const side of [1, -1]) {
      expect(inShape(box, at(LENGTH / 2, side * (HALF_WIDTH - HAIR)))).toBe(true);
      expect(inShape(box, at(LENGTH / 2, side * (HALF_WIDTH + HAIR)))).toBe(false);
    }
    expect(inShape(box, at(-HAIR, 0))).toBe(false);
    expect(inShape(box, at(LENGTH + HAIR, 0))).toBe(false);
  });

  it('its ends are square: the corner lies in it, where a capsule of the same line and width does not reach', () => {
    const corner = at(HAIR, HALF_WIDTH - HAIR);
    expect(inShape(box, corner)).toBe(true);
    const capsule: Shape = { kind: 'capsule', x0: FROM.x + U.x * HALF_WIDTH, y0: FROM.y + U.y * HALF_WIDTH, x1: TO.x - U.x * HALF_WIDTH, y1: TO.y - U.y * HALF_WIDTH, r: HALF_WIDTH };
    // The capsule that ends where the box ends: its round end leaves the corner out.
    expect(inShape(capsule, at(HAIR, 0))).toBe(true);
    expect(inShape(capsule, corner)).toBe(false);
  });

  it('grown, it is grown round: by the growth past a side and past an end, and by no more than the growth off a corner', () => {
    const grow = HALF_WIDTH / 2;
    expect(inShape(box, at(LENGTH / 2, HALF_WIDTH + grow - HAIR), grow)).toBe(true);
    expect(inShape(box, at(LENGTH / 2, HALF_WIDTH + grow + HAIR), grow)).toBe(false);
    expect(inShape(box, at(LENGTH + grow - HAIR, 0), grow)).toBe(true);
    expect(inShape(box, at(LENGTH + grow + HAIR, 0), grow)).toBe(false);
    // Off the corner on its diagonal: inside by the growth along the diagonal, outside where each of the two
    // is short of the growth but the two together are past it.
    const off = grow / Math.SQRT2;
    expect(inShape(box, at(LENGTH + off - HAIR, HALF_WIDTH + off - HAIR), grow)).toBe(true);
    expect(inShape(box, at(LENGTH + off + HAIR, HALF_WIDTH + off + HAIR), grow)).toBe(false);
  });

  it('a box of no length is its middle alone, with no width, as the rider\'s readers read it: a place half its width above or to the right of the middle is not in it', () => {
    const dot = shapeBox(FROM.x, FROM.y, FROM.x, FROM.y, HALF_WIDTH);
    expect([dot.hx, dot.hy, dot.w]).toEqual([0, 0, HALF_WIDTH]);
    expect(inShape(dot, { x: FROM.x, y: FROM.y })).toBe(true);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      expect(inShape(dot, { x: FROM.x + dx * HAIR, y: FROM.y + dy * HAIR }), `a hair off, ${dx} ${dy}`).toBe(false);
      expect(inShape(dot, { x: FROM.x + (dx * HALF_WIDTH) / 2, y: FROM.y + (dy * HALF_WIDTH) / 2 }), `half its width off, ${dx} ${dy}`).toBe(false);
      expect(inShape(dot, { x: FROM.x + dx * (HALF_WIDTH - HAIR), y: FROM.y + dy * (HALF_WIDTH - HAIR) }), `inside its width, ${dx} ${dy}`).toBe(false);
    }
  });

  it('a box of no length, grown: the grown round of its middle and no more; its width adds nothing', () => {
    const dot = shapeBox(FROM.x, FROM.y, FROM.x, FROM.y, HALF_WIDTH);
    const grow = HALF_WIDTH / 4;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [Math.SQRT1_2, Math.SQRT1_2]] as const) {
      expect(inShape(dot, { x: FROM.x + dx * (grow - HAIR), y: FROM.y + dy * (grow - HAIR) }, grow), `${dx} ${dy}`).toBe(true);
      expect(inShape(dot, { x: FROM.x + dx * (grow + HAIR), y: FROM.y + dy * (grow + HAIR) }, grow), `${dx} ${dy}`).toBe(false);
    }
  });

  it('every place of a lattice round a box, with a length and with none, is in it for inShape exactly where the rider\'s reader (boxTouchesRider) has a circle of that radius touch it', () => {
    const boxes = [box, shapeBox(FROM.x, FROM.y, FROM.x, FROM.y, HALF_WIDTH), shapeBox(FROM.x, FROM.y, FROM.x, FROM.y, 0), shapeBox(FROM.x, FROM.y, TO.x, FROM.y, 0)];
    // The lattice is set off the boxes' edges by a part of a step, so no place lies on an edge.
    const STEP = 0.37;
    let inside = 0;
    let outside = 0;
    for (const b of boxes) {
      for (const grow of [0, HALF_WIDTH / 4, HALF_WIDTH * 2]) {
        for (let i = -20; i <= 20; i++) {
          for (let j = -20; j <= 20; j++) {
            const p = { x: b.x + i * STEP + HAIR * 3, y: b.y + j * STEP + HAIR * 7 };
            const mine = inShape(b, p, grow);
            expect(mine, `box ${b.hx},${b.hy},${b.w} grown ${grow} at ${i},${j}`).toBe(boxTouchesRider(b.x, b.y, b.hx, b.hy, b.w, p, grow));
            if (mine) inside += 1; else outside += 1;
          }
        }
      }
    }
    // Both answers were seen: the lattice crosses the boxes.
    expect(inside).toBeGreaterThan(0);
    expect(outside).toBeGreaterThan(0);
  });
});

describe('ownShape: a mark a lord laid himself is handed on as the shape it was laid as', () => {
  it('every shape a lord lays comes back as it is, the same object', () => {
    const shapes: Shape[] = [
      { kind: 'circle', x: FROM.x, y: FROM.y, r: HALF_WIDTH },
      { kind: 'ring', x: FROM.x, y: FROM.y, rInner: HALF_WIDTH, rOuter: LENGTH },
      { kind: 'capsule', x0: FROM.x, y0: FROM.y, x1: TO.x, y1: TO.y, r: HALF_WIDTH },
      { kind: 'sector', x: FROM.x, y: FROM.y, rInner: 0, rOuter: LENGTH, dir: 0, halfAngle: 1 },
    ];
    for (const s of shapes) expect(ownShape(s)).toBe(s);
  });

  it('a box is handed on as the box it is, the same object (the table of the readers of a box, work/INTEGRATION.md, Dec 3, 2026: "throws on a box")', () => {
    const any: AnyShape = box;
    expect(ownShape(any)).toBe(box);
  });
});

describe('a lord\'s frame takes a box (CONTRACT 3B: Hazard.shape is an AnyShape; the lead\'s order of Dec 3, 2026, 5:27 PM MT)', () => {
  function bed(): { f: LordFixture; c: CardCtx; card: LordCard } {
    const f = lordFixture({ land: 1 });
    const body = enter(f);
    const fight = f.state.boss!;
    const lord = lordOf(f.ctx, f.land);
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord };
    return { f, c, card: lord.cards[lord.section.fallback]! };
  }

  it('lay: a box is laid as the hazard\'s shape, the box itself, and the way out reads it', () => {
    const { f, c, card } = bed();
    const h = lay(c, card, box, f.state.clock.tick + 1, 1);
    expect(h.shape).toBe(box);
    expect(f.state.hazards).toContain(h);
    expect(laid(c)).toEqual([h]);
  });

  it('standProp: a solid prop that is a box is laid with the field as the capsule that lies in it (the contract\'s SolidShape holds no box), as wide as the box and past neither of its ends; the prop keeps the box', () => {
    const { f, c, card } = bed();
    const until = f.state.clock.tick + 2;
    for (const [shape, long] of [[box, LENGTH], [shapeBox(FROM.x, FROM.y, FROM.x + U.x * HALF_WIDTH, FROM.y + U.y * HALF_WIDTH, HALF_WIDTH), HALF_WIDTH]] as const) {
      const before = (f.state.field.barriers ?? []).length;
      standProp(c, { card: card.code, kind: 'test', shape, from: f.state.clock.tick, until, solid: true });
      const prop = lordOwn(f.state.boss!).props.at(-1)!;
      expect(prop.shape).toBe(shape);
      const barriers = f.state.field.barriers ?? [];
      expect(barriers).toHaveLength(before + 1);
      const b = barriers.at(-1)!;
      expect(prop.barrier).toBe(b.id);
      const solid = b.shape;
      if (solid.kind !== 'capsule') throw new Error(`the barrier is a ${solid.kind}`);
      // As wide as the box where the box is at least as long as wide; a shorter box's is as round as it is long.
      expect(solid.r).toBeCloseTo(Math.min(HALF_WIDTH, long / 2));
      // Its middle is the box's, its spine lies along the box, and its round ends meet the box's two ends.
      expect(solid.x).toBeCloseTo(shape.x);
      expect(solid.y).toBeCloseTo(shape.y);
      expect(solid.hx * U.y - solid.hy * U.x).toBeCloseTo(0);
      expect(Math.hypot(solid.hx, solid.hy) + solid.r).toBeCloseTo(long / 2);
    }
  });
});
