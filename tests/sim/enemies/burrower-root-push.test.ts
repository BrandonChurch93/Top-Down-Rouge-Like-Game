// O347 (work/OWED.md, D's row): a root on a Burrower in its dig and under the soil, on the module's own bed
// (./driver.ts: the real enemies module, a stub for every other). BALANCE-build.md LR80: "A root stops travel
// and nothing else: a tell runs on"; the Erupt's card, ENEMIES-behaviours.md l.462 ("at most 1.20 s" of
// travel) and l.466: "Lock the seam to the trace's visible end and the last travel bearing ... If travel
// length was zero, use the bearing sampled at dig start". The weapons write a root as no speed
// (Enemy.slowMult 0, src/sim/weapons/frame.ts): before the mend a rooted body under the soil had no stride,
// and its bearing, its facing and its strip were not numbers. No number of the game is typed: every expected
// number is the card's own measure by its name, a setting of the data, or what the hand's own strip maker gives.
import { describe, expect, it } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { digging, stripOf, underground } from '../../../src/sim/enemies/burrower';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

const ERUPT = 'Erupt, Burrower';
const DOUBLE = 'Double Break, elite Burrower';
const LAND = 'LA2';
const BODY = 'Root Creeper';

type Form = 'regular' | 'elite';
const headingOf = (form: Form): string => (form === 'elite' ? DOUBLE : ERUPT);
/** The hand's bag on the body (src/sim/enemies/burrower.ts, Play): the phase, its end, the bearing, the travel's cap. */
interface Play { ph: number; until: number; bx: number; by: number; tx: number; ty: number; seenAt: number }
const playOf = (e: Enemy): Play => e.ai['burrower'] as unknown as Play;
/** Long enough for a body that stands where its card's "When" holds to begin: its arrival grace and the far delay. */
const waitOf = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s'));
const far = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/**
 * A Burrower with the rider standing still to its right, in the middle of its dig band. It walks in through
 * its arrival grace and digs on the first tick it may; the test asks that the place it dug at is one the
 * card may break out of (inside the card's range).
 */
function bedWith(form: Form): { bed: Bed; e: Enemy } {
  const bed = makeBed();
  const h = headingOf(form);
  const rider = bed.state.rider.pos;
  const d = (num(h, 'digFrom_L') + num(h, 'digTo_L')) / 2;
  return { bed, e: bed.put(bodyId(bed.data, LAND, BODY), form, { x: rider.x - d, y: rider.y }) };
}

/** Step until the dig has begun; false when it did not within the wait. */
function toDig(bed: Bed, e: Enemy): boolean {
  for (let i = 0; i < waitOf(bed) && !digging(e); i++) bed.step();
  return digging(e);
}

/** A root as the weapons write it (src/sim/weapons/frame.ts: SharedStatus.rootUntil, and no speed while it lasts). */
function root(bed: Bed, e: Enemy, ticks: number): void {
  sharedStatus(e).rootUntil = bed.state.clock.tick + ticks;
  e.slowMult = 0;
}

describe('O347, the Burrower: a root in the dig that holds under the soil (BALANCE-build.md LR80; ENEMIES-behaviours.md l.462, l.466)', () => {
  for (const form of ['regular', 'elite'] as const) {
    it(`${form}: the dig runs on, the body goes no way under the soil, and it breaks out at the travel's cap where it dug, on the bearing of the dig's start`, () => {
      const a = bedWith(form);
      const b = bedWith(form);
      const h = headingOf(form);
      expect(toDig(a.bed, a.e)).toBe(true);
      expect(toDig(b.bed, b.e)).toBe(true);
      const { bed, e } = a;
      const k = keysOf(e);
      const play = playOf(e);
      const dug = { ...e.pos };
      const dir = { x: play.bx, y: play.by };
      const digEnd = play.until;
      const cap = play.seenAt;
      // The bearing of the dig's start is toward the rider, and the place is one the card may break out of.
      expect(dir.x * (bed.state.rider.pos.x - dug.x) + dir.y * (bed.state.rider.pos.y - dug.y)).toBeGreaterThan(0);
      expect(far(dug, bed.state.rider.pos)).toBeLessThanOrEqual(num(h, 'range_L'));
      root(bed, e, cap - bed.state.clock.tick + bed.ctx.ticks(num(h, 'tell_s')));
      // "A tell runs on": so does the dig, to its own end.
      while (bed.state.clock.tick < digEnd) {
        bed.step();
        b.bed.step();
        expect(e.pos).toEqual(dug);
      }
      // Under the soil: untargetable, and no step while the root holds. The twin no root holds travels.
      let under = 0;
      while (bed.state.clock.tick < cap - 1) {
        bed.step();
        b.bed.step();
        expect(underground(e)).toBe(true);
        expect(e.targetable).toBe(false);
        expect(k.st).toBe('move');
        expect(e.pos).toEqual(dug);
        expect(playOf(e).bx).toBe(dir.x);
        expect(playOf(e).by).toBe(dir.y);
        under += 1;
      }
      expect(under).toBeGreaterThan(0);
      expect(far(b.e.pos, dug)).toBeGreaterThan(0);
      // The travel's cap: the warned break where it dug.
      bed.step();
      expect(bed.state.clock.tick).toBe(cap);
      expect(k.st).toBe('tell');
      expect(k.until).toBe(cap + bed.ctx.ticks(num(h, 'tell_s')));
      expect(e.pos).toEqual(dug);
      expect({ x: k.dx, y: k.dy }).toEqual(dir);
      const strips = hazardsOf(bed, e).filter((z) => z.phase !== 'spent');
      expect(strips.length).toBe(1);
      const shape = strips[0]!.shape as { kind: string; x: number; y: number; hx: number; hy: number; w: number };
      expect(shape.kind).toBe('box');
      for (const v of [shape.x, shape.y, shape.hx, shape.hy, shape.w]) expect(Number.isFinite(v)).toBe(true);
      expect(strips[0]!.shape).toEqual(stripOf(bed.state, bed.ctx, e, dug, dir, 0));
      expect(strips[0]!.phase).toBe('tell');
    }, RIDE_LIMIT_MS);
  }
});
