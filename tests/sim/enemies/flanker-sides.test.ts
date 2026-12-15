// A PACK'S SIDES ALTERNATE BY THE ORDER OF ITS OWN ARRIVALS (row O2253; the lead's ruling en44 of Dec 10, 2026,
// 3:24 PM MT: "a packs sides alternate by the order of its own arrivals (l.125), not by the parity of the id").
//
// game-plan/ENEMIES-behaviours.md l.125, the Pack Flanker: "Approach that point from a `flanker_side_offset_L`
// 0.85 L on the side assigned at spawn, alternating members by arrival order."
//
// THE FAULT: the side was the parity of the body's id, and the ids are given to every body of the field in
// one row. A pack that arrives among other bodies (a Swarmer between each two Flankers, as a wave's mix
// sends them) took ids all odd or all even: the whole pack on ONE side of his line, no cut-off from the other.
//
// HELD HERE, on the enemies' bed, a view of 1 by name (the test is not about the view), by the bodies' own
// word of their side (`ai.side`, the word the driver's toItsSide and the Flanker's tests read):
//  1. a pack that arrives with another body between each two of its members alternates all the same;
//  2. so it does with two others between each two, and with none;
//  3. a pack of another form (the elite) arriving among the regulars does not turn the regulars' order, and
//     takes its own;
//  4. a member that leaves the field does not make the pack lopsided: the next takes the side other than that
//     of the member that arrived last before it and still lives.
// Every body is the data's; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { VIEW_OF_ONE, bodiesOf, makeBed } from './driver';
import type { Bed } from './driver';

const LAND = 'LA1';
const HOUND = 'Gargoyle Hound';
/** A test of this file steps no loop: it reads a spawn. Its own limit, in milliseconds. */
const LIMIT_MS = 60_000;
/** The members of the pack a test sets down: a count of this test's own, no number of the game. */
const PACK = 6;

const sideOf = (e: Enemy): number => e.ai['side'] as number;

/** A place of its own for the n-th body set down, off the rider by the body's widths: bodies never share one. */
function placeOf(bed: Bed, n: number, radius: number): { x: number; y: number } {
  const rider = bed.state.rider.pos;
  const step = radius + radius + radius;
  return { x: rider.x + step * (n + 2), y: rider.y + step * ((n % 3) - 1) };
}

/** A body of the first Ride that is no Pack Flanker: the other body of the mix. */
function otherOf(bed: Bed): { body: Enemy['body']; form: 'regular' } {
  const other = bodiesOf(bed).find((b) => b.form === 'regular' && b.body !== bodyId(bed.data, LAND, HOUND));
  expect(other, 'a regular of the level that is no Flanker').toBeDefined();
  return { body: other!.body, form: 'regular' };
}

/** A pack of `PACK` Flankers of a form, `between` other bodies set down before each member; the members in arrival order. */
function packOf(bed: Bed, form: 'regular' | 'elite', between: number, from = 0): Enemy[] {
  const hound = bodyId(bed.data, LAND, HOUND);
  const other = otherOf(bed);
  const pack: Enemy[] = [];
  let n = from;
  for (let i = 0; i < PACK; i++) {
    for (let k = 0; k < between; k++) {
      const o = bed.put(other.body, other.form, placeOf(bed, n, 1));
      n += 1;
      expect(o.role).not.toBe('Pack Flanker');
    }
    const e = bed.put(hound, form, placeOf(bed, n, 1));
    n += 1;
    expect(e.role).toBe('Pack Flanker');
    pack.push(e);
  }
  return pack;
}

/** True where each member's side is the other than that of the member before it. */
const alternates = (pack: Enemy[]): boolean => pack.every((e, i) => Math.abs(sideOf(e)) === 1 && (i === 0 || sideOf(e) === -sideOf(pack[i - 1]!)));

describe('O2253: a pack\'s sides alternate by the order of its own arrivals (ENEMIES-behaviours.md l.125)', () => {
  for (const between of [0, 1, 2]) {
    it(`a pack of regulars with ${between} other bod${between === 1 ? 'y' : 'ies'} arriving before each member: each member takes the side other than the member before it`, () => {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const pack = packOf(bed, 'regular', between);
      expect(pack.map(sideOf), 'the sides in arrival order').toEqual(pack.map((_, i) => (i % 2 === 0 ? sideOf(pack[0]!) : -sideOf(pack[0]!))));
      expect(alternates(pack)).toBe(true);
    }, LIMIT_MS);
  }

  it('an elite of the pack\'s body arriving among the regulars does not turn their order', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const hound = bodyId(bed.data, LAND, HOUND);
    const first = bed.put(hound, 'regular', placeOf(bed, 0, 1));
    const elite = bed.put(hound, 'elite', placeOf(bed, 1, 1));
    const second = bed.put(hound, 'regular', placeOf(bed, 2, 1));
    const third = bed.put(hound, 'regular', placeOf(bed, 3, 1));
    expect(Math.abs(sideOf(elite))).toBe(1);
    expect([sideOf(first), sideOf(second), sideOf(third)]).toEqual([sideOf(first), -sideOf(first), sideOf(first)]);
  }, LIMIT_MS);

  it('a member that left the field: the next takes the side other than that of the living member that arrived last before it', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const hound = bodyId(bed.data, LAND, HOUND);
    const pack = packOf(bed, 'regular', 1);
    // The last to arrive leaves; the pack stands one short on its side.
    const gone = pack[pack.length - 1]!;
    enemies.remove(bed.state, bed.ctx, gone.id, 'silent');
    const living = pack.filter((e) => !e.gone);
    expect(living).toHaveLength(PACK - 1);
    const next = bed.put(hound, 'regular', placeOf(bed, PACK + PACK, 1));
    expect(sideOf(next)).toBe(-sideOf(living[living.length - 1]!));
    // The pack is whole and even again: as many on one side as on the other.
    const now = [...living, next];
    expect(now.reduce((n, e) => n + sideOf(e), 0)).toBe(0);
  }, LIMIT_MS);
});
