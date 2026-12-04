// `WorldItem.hole` (R81, the scene's need; the lead's ruling of Dec 4, 2026, 3:17 AM MT; the mapper's row
// O1002): the hole of a hazard's shape (src/sim/contract/types.ts, HoledShape: `of` the whole, `hole` a box
// cut out of it; game-plan/boss-cards/LA7-gloaming-glade.md l.53, l.54) on the hazard's item, said the way
// src/contracts/world.ts already says a hazard's box (the doc of `mark`): one habit and no second way. The
// word alone is held here; the scene fills it and holds its fill, its stand-in and the marks' painter read
// it. No number of the game is typed: the lengths are a setting's.
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { atan2, cos, hypot, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { bodyInBox, shapeBox, shapeHoled } from '../../../src/sim/contract/index';
import type { BoxShape } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The word as a painter is handed it. */
type Hole = NonNullable<WorldItem['hole']>;

/** A length of the plan. */
const U = settingNumber('rider_body_radius_L');

/** The rules' box said as the doc of `hole` says it, sentence by sentence. */
function said(box: BoxShape): Hole {
  const half = hypot(box.hx, box.hy);
  if (half === 0) return { x: box.x, y: box.y, x2: box.x, y2: box.y, size: 0, size2: 0, angle: 0 };
  const inner = Math.max(0, half - box.w);
  const ux = box.hx / half;
  const uy = box.hy / half;
  return { x: box.x - ux * inner, y: box.y - uy * inner, x2: box.x + ux * inner, y2: box.y + uy * inner, size: box.w, size2: half, angle: atan2(box.hy, box.hx) };
}

/** A place read back from the word alone: how far it lies along the hole's length and across it, from its middle. */
function inWord(h: Hole, x: number, y: number): boolean {
  const dx = x - (h.x + h.x2) / 2;
  const dy = y - (h.y + h.y2) / 2;
  const along = dx * cos(h.angle) + dy * sin(h.angle);
  const across = dy * cos(h.angle) - dx * sin(h.angle);
  return Math.abs(along) <= h.size2 && Math.abs(across) <= h.size;
}

/** Boxes of the rules: long, turned, laid from its far end, a square, shorter than it is wide. */
function boxes(): BoxShape[] {
  return [
    shapeBox(U, U, U * 9, U, U),
    shapeBox(-U, U * 2, U * 5, U * 7, U * 2),
    shapeBox(U * 5, U * 7, -U, U * 2, U * 2),
    shapeBox(0, 0, U * 2, 0, U),
    shapeBox(0, U, 0, U * 2, U * 3),
  ];
}

describe('WorldItem.hole: the hole of a hazard\'s shape, said as a hazard\'s box is said', () => {
  it('takes the seven numbers of a hazard\'s box, each under the item\'s own name (held by tsc)', () => {
    const names = Object.keys({ x: true, y: true, x2: true, y2: true, size: true, size2: true, angle: true } satisfies Record<keyof Hole, true>);
    // One habit: every name of the hole is a name the item itself says a box by, and a number there too.
    const item: Pick<WorldItem, keyof Hole> = said(boxes()[0]!);
    const hole: Hole = item;
    expect(Object.keys(hole).sort()).toEqual(names.sort());
  });

  it('is absent on a mark that is whole, and on an item it is not said for', () => {
    const whole: Pick<WorldItem, 'hole'> = {};
    const unsaid: Pick<WorldItem, 'hole'> = { hole: undefined };
    expect('hole' in whole).toBe(false);
    expect(unsaid.hole).toBeUndefined();
  });

  it('says the rules\' box: the rectangle read back from the word holds a place where the rules\' hole holds it', () => {
    for (const box of boxes()) {
      const holed = shapeHoled({ kind: 'circle', x: box.x, y: box.y, r: U * 20 }, box);
      const h = said(holed.hole);
      const half = hypot(box.hx, box.hy);
      expect(h.size).toBe(box.w);
      expect(h.size2).toBe(half);
      // The capsule lies in the box end to end: each end as far inside a flat end as the box is half wide,
      // and one place, the middle, where the box is not longer than it is wide.
      expect(hypot(h.x2 - h.x, h.y2 - h.y)).toBeCloseTo(Math.max(0, half - box.w) * 2);
      expect((h.x + h.x2) / 2).toBeCloseTo(box.x);
      expect((h.y + h.y2) / 2).toBeCloseTo(box.y);
      // Places along, across and past the box, by shares of its two halves: inside, on no edge, outside.
      const ux = box.hx / half;
      const uy = box.hy / half;
      for (const a of [-3, -1, 0, 1, 3]) {
        for (const c of [-3, -1, 0, 1, 3]) {
          const x = box.x + ux * half * a / 2 - uy * box.w * c / 2;
          const y = box.y + uy * half * a / 2 + ux * box.w * c / 2;
          expect(inWord(h, x, y), `${a} ${c}`).toBe(bodyInBox(holed.hole, x, y, 0));
        }
      }
    }
  });

  it('says a hole with no length as the middle alone, no half width, no half length: it holds no body', () => {
    const box = shapeBox(U, U, U, U, U);
    const h = said(box);
    expect([h.x, h.y, h.x2, h.y2]).toEqual([box.x, box.y, box.x, box.y]);
    expect(h.size + h.size2 + h.angle).toBe(0);
    expect(bodyInBox(box, box.x, box.y, U)).toBe(false);
  });

  it('is read and not written: a painter moves no number of it (held by tsc)', () => {
    const write = (h: Hole): void => {
      // @ts-expect-error the word is the scene's own object, used again at the next picture.
      h.size = 0;
    };
    expect(write).toBeTypeOf('function');
  });
});
