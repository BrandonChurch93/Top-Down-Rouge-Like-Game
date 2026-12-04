// `WorldItem.keptUntil` (R94, the lead's ruling of Dec 4, 2026, 8:47 AM MT, on the scene's pick with its
// R91): the last tick the scene lists a kept shape. `endAt` on a kept shape is the last tick it was in the
// RULES' list (src/contracts/world.ts, kind shape), so the item had no word for the end of the time the
// scene lists it on, and a painter that fades a stain by its life had to know the scene's own lengths. The
// form alone is held here: the scene lays the tick on kept shapes alone, a painter reads it, and the lengths
// themselves are the scene's, held by its own tests.
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { stepHz } from '../../../src/sim/contract/ticks';
import { readLimit } from '../integration/limits';

readLimit();

/** One second of ticks, from the setting sim_step_hz: the ticks of this file are counted in it. */
const SECOND = stepHz();
/** A shape that is in the rules' list still: it carries neither `endAt` nor `keptUntil`. */
const inList = { kind: 'shape' } as WorldItem;
/** A kept shape: gone from the rules' list after `endAt`, listed on by the scene up to `keptUntil`. */
const kept: WorldItem = { ...inList, endAt: SECOND, keptUntil: SECOND + SECOND };
/** A kept shape the scene lists on its last tick alone: the two ticks are one. */
const brief: WorldItem = { ...inList, endAt: SECOND, keptUntil: SECOND };

/**
 * A painter's reading, as the contract's sentence says it: the share of the kept time that is spent at
 * `now`, 0 on a shape that is not kept, 1 where the kept time has no length.
 */
function keptShare(item: WorldItem, now: number): number {
  if (item.endAt === undefined || item.keptUntil === undefined) return 0;
  const whole = item.keptUntil - item.endAt;
  if (!(whole > 0)) return 1;
  return Math.min(1, Math.max(0, (now - item.endAt) / whole));
}

describe('WorldItem.keptUntil: the last tick the scene lists a kept shape', () => {
  it('is optional: a shape in the rules\' list says nothing, and reads as not kept', () => {
    expect('keptUntil' in inList).toBe(false);
    expect(inList.keptUntil).toBeUndefined();
    expect(keptShare(inList, SECOND)).toBe(0);
  });

  it('is a tick beside endAt on a kept shape, never before it', () => {
    const last: number | undefined = kept.keptUntil;
    expect(last).toBe(SECOND + SECOND);
    expect(kept.keptUntil! >= kept.endAt!).toBe(true);
    expect(brief.keptUntil! >= brief.endAt!).toBe(true);
    // @ts-expect-error it is a tick, a number, or it is absent
    const wrong: WorldItem = { ...inList, endAt: SECOND, keptUntil: 'later' };
    expect(typeof wrong.keptUntil).not.toBe('number');
  });

  it('gives a painter the share of the kept time that is spent: 0 at endAt, 1 at keptUntil, by even steps between', () => {
    expect(keptShare(kept, kept.endAt!)).toBe(0);
    expect(keptShare(kept, kept.keptUntil!)).toBe(1);
    const half = kept.endAt! + (kept.keptUntil! - kept.endAt!) / 2;
    expect(keptShare(kept, half)).toBe(1 / 2);
    expect(keptShare(kept, kept.keptUntil! + SECOND)).toBe(1);
  });

  it('a kept time of no length is spent whole on its one tick, and nothing is divided by it', () => {
    expect(keptShare(brief, brief.endAt!)).toBe(1);
    expect(Number.isFinite(keptShare(brief, brief.endAt!))).toBe(true);
  });
});
