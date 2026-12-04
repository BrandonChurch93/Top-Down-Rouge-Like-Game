// The knight and the solids of the Open Field (game-plan/BALANCE-feel.md l.326, l.330: "smooth circle-vs-shape
// tangent sliding ... preserves the full tangential velocity component so the mount glides past without
// snagging"; l.251: the hit grace "skips enemy bodies only, never terrain walls, solid props, or Sand
// Ridges"; l.326: the solids stay when a ring forms). Every expected number is read from the data or
// computed from it; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, solidGap, solidNormal, solidTouch, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, RiderHit, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { cellSide, solidsNear } from '../../../src/sim/field/solids';
import { SHOVE_GOES_ROUND, phasing, rider } from '../../../src/sim/rider/index';
import { body } from './helpers';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const FULL = settingNumber('knight_ride_speed_L_s');
const SOFT = settingNumber('enemy_sep_push_L_s');
const RING_R = settingNumber('boss_arena_radius_L');
const GAP = settingNumber('prop_min_gap_L');
const DT = stepSeconds();
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const CLASSES: readonly Solid['class'][] = ['small', 'medium', 'long'];
/** The eight ways of the compass, by whole steps: no angle is worked. */
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

/** The real rider on the real field: the solids are the field's. */
const fixture = (seed: number = BED_SEEDS[0]): Fixture => makeFixture({ seed, modules: { rider, field } });
const SIDE = cellSide(fixture().ctx);
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * SIDE * SIDE * SIDE * SIDE;

function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
/** Put him at a place, at rest. */
function stand(f: Fixture, x: number, y: number): void {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
}
/** A solid of a class: the nearest the start within a few cells. */
function oneOf(f: Fixture, cls: Solid['class']): SolidShape {
  const far = (s: Solid): number => s.shape.x * s.shape.x + s.shape.y * s.shape.y;
  return solidsNear(f.state, f.ctx, { x: 0, y: 0 }, SIDE * WAYS.length).filter((s) => s.class === cls).sort((a, b) => far(a) - far(b))[0]!.shape;
}
/** How far the shape reaches from its centre at the most. */
function reach(s: SolidShape): number {
  return s.kind === 'circle' ? s.r : Math.sqrt(s.hx * s.hx + s.hy * s.hy) + s.r;
}
/** Where his body at a place that lies in the shape is put back to, and the way out there; null when it does not lie in it. */
function inside(s: SolidShape, x: number, y: number): { x: number; y: number; nx: number; ny: number } | null {
  return solidGap(s, x, y, BODY) < 0 ? solidTouch(s, x, y, BODY) : null;
}
/** The clear ground between his body and every solid about him; under zero he is in one. */
function clearOf(f: Fixture): number {
  const p = f.state.rider.pos;
  return Math.min(Infinity, ...solidsNear(f.state, f.ctx, p, SIDE).map((s) => solidGap(s.shape, p.x, p.y, BODY)));
}
/** A hit that lands: half of the health he has, so that he lives. */
function strike(f: Fixture): void {
  const hit: RiderHit = { class: 'Hit', raw: f.state.rider.hp / (1 + 1), attack: 'test-attack', from: -1, contact: false };
  expect(rider.hurt(f.state, f.ctx, hit).landed).toBe(true);
}
/** A fight with a locked ring about a place. */
function ringAt(f: Fixture, x: number, y: number): BossFight {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick,
    ring: { x, y, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  return fight;
}
function outOf(f: Fixture, fight: BossFight): number {
  const dx = f.state.rider.pos.x - fight.ring!.x;
  const dy = f.state.rider.pos.y - fight.ring!.y;
  return Math.sqrt(dx * dx + dy * dy);
}
/** The ticks to ride a way at full speed, and to come up to speed first. */
const ticksFor = (way: number): number => ACCEL + Math.ceil(way / (FULL * DT));

describe('the knight and the solids of the field', () => {
  it('a field without the call (a stub) and with no list has no solid: he rides through the place where one stands', () => {
    const real = fixture();
    const s = oneOf(real, 'medium');
    const stub = makeFixture({ seed: BED_SEEDS[0], modules: { rider } });
    stand(stub, s.x - s.r - BODY - BODY, s.y);
    steer(stub, 1, 0);
    tick(stub, ticksFor(BODY + s.r));
    expect(solidGap(s, stub.state.rider.pos.x, stub.state.rider.pos.y, BODY)).toBeLessThan(-BODY);
  });

  it('a field without the call (a stub) whose list holds a cleared solid: it stops him no more (kit/addenda/009-a-lords-ring.md, rule 2)', () => {
    const real = fixture();
    const solid = solidsNear(real.state, real.ctx, { x: 0, y: 0 }, SIDE * WAYS.length).find((x) => x.class === 'medium')!;
    const s = solid.shape;
    const stub = makeFixture({ seed: BED_SEEDS[0], modules: { rider } });
    // The list keeps a cleared solid for its picture, with the tick it was cleared.
    stub.state.field.solids = [{ ...solid, clearedAt: stub.state.clock.tick } as Solid];
    stand(stub, s.x - s.r - BODY - BODY, s.y);
    steer(stub, 1, 0);
    tick(stub, ticksFor(BODY + s.r));
    expect(solidGap(s, stub.state.rider.pos.x, stub.state.rider.pos.y, BODY)).toBeLessThan(-BODY);
  });

  it('a field without the call (a stub) whose state holds a list: he is stopped by the list as it stands (the contract\'s solidsOf)', () => {
    const real = fixture();
    const solid = solidsNear(real.state, real.ctx, { x: 0, y: 0 }, SIDE * WAYS.length).find((x) => x.class === 'medium')!;
    const s = solid.shape;
    const stub = makeFixture({ seed: BED_SEEDS[0], modules: { rider } });
    stub.state.field.solids = [solid];
    stand(stub, s.x - s.r - BODY - BODY, s.y);
    steer(stub, 1, 0);
    for (let i = 0; i < ticksFor(BODY + s.r); i++) {
      tick(stub);
      expect(solidGap(s, stub.state.rider.pos.x, stub.state.rider.pos.y, BODY)).toBeGreaterThanOrEqual(-SMALL);
    }
    expect(solidGap(s, stub.state.rider.pos.x, stub.state.rider.pos.y, BODY)).toBeCloseTo(0, 9);
  });

  for (const cls of CLASSES) {
    it(`a ${cls} solid stops him from every side: riding at its middle he comes to its edge, is never in it, and the part of his speed into it is taken, tick by tick`, () => {
      for (const [wx, wy] of WAYS) {
        const f = fixture();
        const s = oneOf(f, cls);
        const len = Math.sqrt(wx * wx + wy * wy);
        const from = reach(s) + BODY + BODY;
        stand(f, s.x - (wx / len) * from, s.y - (wy / len) * from);
        expect(clearOf(f)).toBeGreaterThan(0);
        steer(f, wx, wy);
        let touched = 0;
        for (let i = 0; i < ticksFor(from + from); i++) {
          const before = { ...f.state.rider.pos };
          tick(f);
          const speed = f.state.build.derived.mountSpeed * Math.min(1, (i + 1) / ACCEL);
          const want = { x: (wx / len) * speed, y: (wy / len) * speed };
          const own = { x: before.x + want.x * DT, y: before.y + want.y * DT };
          const t = inside(s, own.x, own.y);
          const v = f.state.rider.vel;
          const p = f.state.rider.pos;
          expect(solidGap(s, p.x, p.y, BODY)).toBeGreaterThanOrEqual(-SMALL);
          if (t === null) {
            // Clear of it his step is his own, bit for bit.
            expect(p).toEqual(own);
            expect(v).toEqual(want);
            continue;
          }
          touched += 1;
          // Put straight out of it, and no further: he stands on its edge.
          expect(p.x).toBeCloseTo(t.x, 12);
          expect(p.y).toBeCloseTo(t.y, 12);
          expect(solidGap(s, p.x, p.y, BODY)).toBeCloseTo(0, 9);
          // The part of his speed into it is taken; the part along its edge is whole.
          const into = Math.min(0, want.x * t.nx + want.y * t.ny);
          expect(v.x).toBeCloseTo(want.x - into * t.nx, 9);
          expect(v.y).toBeCloseTo(want.y - into * t.ny, 9);
          expect(v.x * -t.ny + v.y * t.nx).toBeCloseTo(want.x * -t.ny + want.y * t.nx, 9);
        }
        expect(touched).toBeGreaterThan(0);
      }
    });

    it(`he glides past a ${cls} solid: riding at it off its middle he is turned along its edge with his speed along it whole, and comes out on its far side`, () => {
      for (const [wx, wy] of WAYS) {
        for (const off of [1, -1]) {
          const f = fixture();
          const s = oneOf(f, cls);
          const len = Math.sqrt(wx * wx + wy * wy);
          const ux = wx / len;
          const uy = wy / len;
          const from = reach(s) + BODY + BODY;
          // Off the middle line by half his body, to one side.
          stand(f, s.x - ux * from - uy * off * (BODY / (1 + 1)), s.y - uy * from + ux * off * (BODY / (1 + 1)));
          steer(f, wx, wy);
          const along = (): number => (f.state.rider.pos.x - s.x) * ux + (f.state.rider.pos.y - s.y) * uy;
          let ticks = 0;
          let slid = 0;
          // The way round is no longer than the way through and half round the shape and his body.
          const most = ticksFor(from + from + Math.PI * (reach(s) + BODY)) + ticksFor(from + from);
          while (along() < from && ticks < most) {
            const before = { ...f.state.rider.pos };
            tick(f);
            ticks += 1;
            const p = f.state.rider.pos;
            expect(solidGap(s, p.x, p.y, BODY)).toBeGreaterThanOrEqual(-SMALL);
            const speed = f.state.build.derived.mountSpeed * Math.min(1, ticks / ACCEL);
            const t = inside(s, before.x + ux * speed * DT, before.y + uy * speed * DT);
            if (t === null) continue;
            slid += 1;
            const v = f.state.rider.vel;
            // Along the edge his speed is the whole of what he asked along it; into it, none.
            expect(v.x * -t.ny + v.y * t.nx).toBeCloseTo(speed * (ux * -t.ny + uy * t.nx), 9);
            expect(v.x * t.nx + v.y * t.ny).toBeGreaterThanOrEqual(-SMALL);
          }
          expect(slid).toBeGreaterThan(0);
          expect(along()).toBeGreaterThanOrEqual(from);
          expect(ticks).toBeLessThan(most);
        }
      }
    });

    it(`the hit grace frees him of no ${cls} solid: struck and riding at it he is stopped as before, while a body is ridden through`, () => {
      const f = fixture();
      const s = oneOf(f, cls);
      const from = reach(s) + BODY + FULL * DT;
      stand(f, s.x - from, s.y);
      // A giant between him and the solid: in the grace it neither slows nor shoves him.
      const giant = body(f, s.x - reach(s) - BODY, s.y, { form: 'giant', hpClass: 'Boss', radius: BODY, contact: false });
      strike(f);
      expect(phasing(f.state)).toBe(true);
      steer(f, 1, 0);
      let inBody = 0;
      let onSolid = 0;
      const grace = ticksOf(settingNumber('safety_after_hit_s'));
      for (let i = 0; i < grace - 1; i++) {
        tick(f);
        expect(phasing(f.state)).toBe(true);
        const p = f.state.rider.pos;
        expect(solidGap(s, p.x, p.y, BODY)).toBeGreaterThanOrEqual(-SMALL);
        if (Math.abs(p.x - giant.pos.x) < BODY) inBody += 1;
        if (solidGap(s, p.x, p.y, BODY) <= SMALL) onSolid += 1;
      }
      // He rode into the giant's body, which the grace lets him through, and stands against the solid.
      expect(inBody).toBeGreaterThan(0);
      expect(onSolid).toBeGreaterThan(0);
    });

    it(`a ${cls} solid stays when a ring forms: inside a locked ring it stops him as in the field`, () => {
      const f = fixture();
      const s = oneOf(f, cls);
      const from = reach(s) + BODY + BODY;
      stand(f, s.x, s.y - from);
      const fight = ringAt(f, s.x, s.y - from);
      steer(f, 0, 1);
      for (let i = 0; i < ticksFor(from + from); i++) {
        tick(f);
        expect(solidGap(s, f.state.rider.pos.x, f.state.rider.pos.y, BODY)).toBeGreaterThanOrEqual(-SMALL);
        expect(outOf(f, fight)).toBeLessThanOrEqual(RING_R - BODY + SMALL);
      }
      expect(solidGap(s, f.state.rider.pos.x, f.state.rider.pos.y, BODY)).toBeCloseTo(0, 9);
      // He has not reached the wall: the solid, not the ring, is what holds him.
      expect(outOf(f, fight)).toBeLessThan(RING_R - BODY - BODY);
    });

    it(`in the corner between a ${cls} solid and the ring's wall he is in neither, he stands, and he rides out at once: no pin`, () => {
      for (const side of [1, -1]) {
        const f = fixture();
        const s = oneOf(f, cls);
        // The wall passes the solid's far point by his body's radius: less than his body is wide.
        const fight = ringAt(f, s.x - (RING_R - BODY - reach(s)), s.y);
        const ring = fight.ring!;
        const most = RING_R - BODY;
        // On the wall, to one side of the solid by its reach, his body and the least gap of two solids.
        const beside = reach(s) + BODY + GAP;
        stand(f, ring.x + Math.sqrt(most * most - beside * beside), ring.y - side * beside);
        expect(clearOf(f)).toBeGreaterThan(0);
        // Out into the wall and along it toward the solid.
        steer(f, 1, side);
        const long = ticksFor(beside + beside + beside);
        let stood = 0;
        for (let i = 0; i < long; i++) {
          const before = { ...f.state.rider.pos };
          tick(f);
          expect(clearOf(f)).toBeGreaterThanOrEqual(-SMALL);
          expect(outOf(f, fight)).toBeLessThanOrEqual(most + SMALL);
          if (f.state.rider.pos.x === before.x && f.state.rider.pos.y === before.y) {
            stood += 1;
            expect(f.state.rider.vel).toEqual({ x: 0, y: 0 });
          }
        }
        // He came to the corner and stands in it, at the wall and at the solid, not past the solid.
        expect(stood).toBeGreaterThan(ACCEL);
        expect(clearOf(f)).toBeLessThan(FULL * DT + FULL * DT);
        expect(most - outOf(f, fight)).toBeLessThan(FULL * DT + FULL * DT);
        expect((f.state.rider.pos.y - s.y) * side).toBeLessThan(0);
        // Back the way he came: he moves on the first tick and is clear of both from then on.
        steer(f, -1, -side);
        const corner: Vec = { ...f.state.rider.pos };
        tick(f);
        expect(f.state.rider.pos).not.toEqual(corner);
        tick(f, ACCEL);
        expect(clearOf(f)).toBeGreaterThan(0);
        expect(outOf(f, fight)).toBeLessThan(most);
        const moved = Math.sqrt((f.state.rider.pos.x - corner.x) * (f.state.rider.pos.x - corner.x) + (f.state.rider.pos.y - corner.y) * (f.state.rider.pos.y - corner.y));
        // No slower than a mount that came up to speed over those ticks.
        expect(moved).toBeGreaterThanOrEqual((FULL * DT * (ACCEL + 1)) / (1 + 1) - SMALL);
      }
    });

    it(`a body that shoves him against a ${cls} solid does not put him in it, and he steers out from between them: no pin`, () => {
      const f = fixture();
      const s = oneOf(f, cls);
      const from = reach(s) + BODY;
      stand(f, s.x - from - BODY, s.y);
      // A boss walks onto him from behind, toward the solid, faster than the soft pace.
      const wide = BODY + BODY;
      const boss = body(f, s.x - from - BODY - BODY - wide, s.y, { form: 'boss', hpClass: 'Boss', owner: 'boss', radius: wide, contact: false });
      boss.vel = { x: SOFT + SOFT, y: 0 };
      // Until it stands over him by its own radius: its middle is still behind him.
      const walk = Math.ceil((BODY + wide) / (boss.vel.x * DT));
      for (let i = 0; i < walk; i++) {
        boss.prev = { ...boss.pos };
        boss.pos.x += boss.vel.x * DT;
        tick(f);
        expect(clearOf(f)).toBeGreaterThanOrEqual(-SMALL);
      }
      // The body came on over him: he is held by the solid, not carried into it. With the switch off he
      // stands on its edge; with it on the part of the shove the solid stopped has taken him along the
      // edge, round the body (tests/sim/rider/shove-round.test.ts), no farther than the shove's own way.
      expect(clearOf(f)).toBeLessThanOrEqual(SHOVE_GOES_ROUND ? walk * boss.vel.x * DT : SMALL);
      expect(Math.abs(f.state.rider.pos.x - boss.pos.x)).toBeLessThan(wide + BODY);
      boss.vel = { x: 0, y: 0 };
      // Steering out from between them, by the way of the compass nearest to it, he is out of both.
      const at = { ...f.state.rider.pos };
      const out = solidNormal(s, at.x, at.y);
      const off = { nx: out.x, ny: out.y };
      const apart = Math.sqrt((at.x - boss.pos.x) * (at.x - boss.pos.x) + (at.y - boss.pos.y) * (at.y - boss.pos.y));
      // Square to the line from the one's way out to the other's: on the side of both ways out together
      // (dead between the two, where they are one against the other, either side).
      const line = { x: off.nx - (at.x - boss.pos.x) / apart, y: off.ny - (at.y - boss.pos.y) / apart };
      const both = { x: off.nx + (at.x - boss.pos.x) / apart, y: off.ny + (at.y - boss.pos.y) / apart };
      const turn = -line.y * both.x + line.x * both.y < 0 ? -1 : 1;
      const away = { x: -line.y * turn, y: line.x * turn };
      const [wx, wy] = [...WAYS].sort((a, b) => (b[0] * away.x + b[1] * away.y) / Math.sqrt(b[0] * b[0] + b[1] * b[1]) - (a[0] * away.x + a[1] * away.y) / Math.sqrt(a[0] * a[0] + a[1] * a[1]))[0]!;
      steer(f, wx, wy);
      let ticks = 0;
      const most = ticksFor(reach(s) + reach(s) + wide + wide + BODY + BODY);
      const over = (): boolean => {
        const dx = f.state.rider.pos.x - boss.pos.x;
        const dy = f.state.rider.pos.y - boss.pos.y;
        return dx * dx + dy * dy < (wide + BODY) * (wide + BODY);
      };
      while ((over() || clearOf(f) <= SMALL) && ticks < most) {
        tick(f);
        ticks += 1;
        expect(clearOf(f)).toBeGreaterThanOrEqual(-SMALL);
      }
      expect(ticks).toBeLessThan(most);
      expect(f.state.rider.pos).not.toEqual(at);
    });
  }

  it('a long ride over the field, on every way of the compass and two seeds: he is never in a solid, and he is never stopped for good', () => {
    for (const seed of BED_SEEDS) {
      for (const [wx, wy] of WAYS) {
        const f = fixture(seed);
        steer(f, wx, wy);
        const len = Math.sqrt(wx * wx + wy * wy);
        // Far enough to cross a few cells on any way.
        const way = SIDE * WAYS.length;
        const ticks = ticksFor(way);
        let met = 0;
        for (let i = 0; i < ticks; i++) {
          tick(f);
          const gap = clearOf(f);
          expect(gap).toBeGreaterThanOrEqual(-SMALL);
          if (gap <= SMALL) met += 1;
        }
        const p = f.state.rider.pos;
        const made = (p.x * wx + p.y * wy) / len;
        // A solid dead ahead on its middle line can hold him (a circle met at its very middle); else he
        // is past: here it is enough that he made most of the way, on every way and seed.
        expect(made).toBeGreaterThan(way / (1 + 1));
        expect(met).toBeLessThan(ticks);
      }
    }
  });
});
