// The soft shove off a Giant's, a Boss's or a Lord's body (game-plan/ENEMIES-bosses.md l.128: "Walking into
// a resting boss gives a soft shove, no damage"; BALANCE.md l.178, l.232; BALANCE-feel.md l.250: "solid-slide
// (tangent slide at full tangent speed, zero hard pin)"). The lead's pick of Dec 2, 2026, 9:45 PM MT for what
// the plan does not give: outside the hit grace, while his body circle overlaps such a body, he is moved out
// along the line from its centre to his own, each tick by the smaller of the overlap and the tick's share of
// a pace; the pace is the larger of enemy_sep_push_L_s and the body's own speed toward him on that tick.
// Every expected number is read from the data or computed from it; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, RiderHit } from '../../../src/sim/contract/index';
import { SHOVE_GOES_ROUND, phasing, rider } from '../../../src/sim/rider/index';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const SOFT = settingNumber('enemy_sep_push_L_s');
const FULL = settingNumber('knight_ride_speed_L_s');
const RING_R = settingNumber('boss_arena_radius_L');
const DT = stepSeconds();
/** A body as wide as a boss's ring is far across by a hand of cards: wide enough to stand deep in. */
const WIDE = RING_R / settingNumber('hand_size');
const REACH = WIDE + BODY;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * RING_R * RING_R;
const SOLID: { name: string; over: Partial<Enemy> }[] = [
  { name: 'a giant', over: { form: 'giant', hpClass: 'Boss', owner: 'enemies' } },
  { name: 'a boss', over: { form: 'boss', hpClass: 'Boss', owner: 'boss' } },
  { name: 'a lord', over: { form: 'boss', hpClass: 'Lord', owner: 'boss' } },
];
/** The eight ways of the compass, by whole steps: no angle is worked. */
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

function fixture(): Fixture {
  return makeFixture({ modules: { rider } });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
/** The body's own step, after the rider's as the loop has it: it walks by its velocity. */
function walk(e: Enemy): void {
  e.prev = { x: e.pos.x, y: e.pos.y };
  e.pos.x += e.vel.x * DT;
  e.pos.y += e.vel.y * DT;
}
function apart(f: Fixture, e: Enemy): number {
  const dx = f.state.rider.pos.x - e.pos.x;
  const dy = f.state.rider.pos.y - e.pos.y;
  return Math.sqrt(dx * dx + dy * dy);
}
/** A solid body whose centre is `deep` inside the reach from him, on the side (sx, sy) of him. */
function over(f: Fixture, deep: number, sx: number, sy: number, more: Partial<Enemy> = SOLID[0]!.over): Enemy {
  const len = Math.sqrt(sx * sx + sy * sy);
  const d = REACH - deep;
  return body(f, f.state.rider.pos.x + (sx / len) * d, f.state.rider.pos.y + (sy / len) * d, { radius: WIDE, contact: false, ...more });
}
/** A hit that lands: half of the health he has, so that he lives. */
function strike(f: Fixture): void {
  const hit: RiderHit = { class: 'Hit', raw: f.state.rider.hp / (1 + 1), attack: 'test-attack', from: -1, contact: false };
  expect(rider.hurt(f.state, f.ctx, hit).landed).toBe(true);
}

describe('the soft shove off a solid body', () => {
  it('the soft pace is the plan\'s, slower than the mount, and a tick of it is less than the bodies of these tests', () => {
    expect(SOFT).toBeGreaterThan(0);
    expect(SOFT).toBeLessThan(FULL);
    expect(SOFT * DT).toBeLessThan(BODY);
  });

  for (const kind of SOLID) {
    it(`standing inside ${kind.name} at rest he is moved out along the line from its centre to his own, each tick by a tick of enemy_sep_push_L_s and at the last by what is left; no health is lost and his velocity stays nothing`, () => {
      for (const [sx, sy] of WAYS) {
        const f = fixture();
        const deep = BODY + BODY;
        const e = over(f, deep, sx, sy, kind.over);
        const hp = f.state.rider.hp;
        const line = { x: (f.state.rider.pos.x - e.pos.x) / apart(f, e), y: (f.state.rider.pos.y - e.pos.y) / apart(f, e) };
        const ticks = Math.ceil(deep / (SOFT * DT) - SMALL);
        let was = apart(f, e);
        for (let i = 1; i <= ticks; i++) {
          tick(f);
          const now = apart(f, e);
          expect(now - was).toBeCloseTo(Math.min(SOFT * DT, REACH - was), 12);
          // Along the line, and by no other way.
          expect((f.state.rider.pos.x - e.pos.x) / now).toBeCloseTo(line.x, 12);
          expect((f.state.rider.pos.y - e.pos.y) / now).toBeCloseTo(line.y, 12);
          expect(f.state.rider.vel).toEqual({ x: 0, y: 0 });
          was = now;
        }
        expect(was).toBeGreaterThanOrEqual(REACH - SMALL);
        expect(was).toBeLessThanOrEqual(REACH + SMALL);
        // Out of it he is moved no more.
        const stood = { ...f.state.rider.pos };
        tick(f, ticks);
        expect(f.state.rider.pos).toEqual(stood);
        expect(f.state.rider.hp).toBe(hp);
        expect(f.state.rider.safetyUntil).toBe(0);
        expect(e.pos).toEqual(e.prev);
      }
    });
  }

  it('a Heavy, an Elite and a small body shove no one: standing inside one he is not moved', () => {
    for (const more of [{ hpClass: 'Heavy' }, { hpClass: 'Elite', form: 'elite' as const }, { hpClass: 'Fodder' }, { hpClass: 'Medium' }]) {
      const f = fixture();
      over(f, BODY, 1, 0, { form: 'regular', owner: 'enemies', ...more });
      const stood = { ...f.state.rider.pos };
      tick(f, ticksOf(settingNumber('safety_after_hit_s')));
      expect(f.state.rider.pos).toEqual(stood);
    }
  });

  it('where the centres are one the way out is his facing, right and left', () => {
    for (const facing of [1, -1] as const) {
      const f = fixture();
      const e = over(f, REACH, 1, 0);
      expect(apart(f, e)).toBe(0);
      f.state.rider.facing = facing;
      tick(f);
      expect(f.state.rider.pos.x - e.pos.x).toBeCloseTo(facing * SOFT * DT, 12);
      expect(f.state.rider.pos.y).toBe(e.pos.y);
    }
  });

  it('an overlap that began in the hit grace ends: in the grace he rides into the body unmoved by it, and from the grace\'s end he is shoved out at the soft pace', () => {
    const f = fixture();
    const e = over(f, 0, 1, 0);
    strike(f);
    steer(f, 1, 0);
    let ticks = 0;
    while (phasing(f.state)) {
      const before = f.state.rider.pos.x;
      tick(f);
      ticks += 1;
      // He phases: his step is his velocity's, whole, toward the body's centre.
      if (phasing(f.state)) expect(f.state.rider.pos.x - before).toBeCloseTo(f.state.rider.vel.x * DT, 12);
      if (ticks > ticksOf(settingNumber('safety_after_hit_s')) + 1) break;
    }
    expect(ticks).toBe(ticksOf(settingNumber('safety_after_hit_s')));
    steer(f, 0, 0);
    tick(f, ticksOf(settingNumber('rider_stop_s')));
    const deep = REACH - apart(f, e);
    expect(deep).toBeGreaterThan(SOFT * DT);
    tick(f, Math.ceil(deep / (SOFT * DT)));
    expect(apart(f, e)).toBeGreaterThanOrEqual(REACH - SMALL);
  });

  it('in the hit grace no body moves him: standing inside a giant he stands', () => {
    const f = fixture();
    over(f, BODY, 0, 1);
    strike(f);
    const stood = { ...f.state.rider.pos };
    while (f.state.clock.tick + 1 < f.state.rider.safetyUntil) {
      tick(f);
      expect(f.state.rider.pos).toEqual(stood);
    }
    tick(f, 1 + 1);
    expect(f.state.rider.pos).not.toEqual(stood);
  });

  for (const pace of [{ name: 'slower than the soft pace', speed: SOFT / (1 + 1) }, { name: 'faster than the soft pace', speed: SOFT + SOFT }, { name: 'faster than his mount', speed: FULL + SOFT }]) {
    it(`a body that walks onto him, ${pace.name}: it carries him at its front and never stands over him; he is moved by its step and no further, and no health is lost`, () => {
      const f = fixture();
      const e = over(f, 0, -1, 0);
      e.vel = { x: pace.speed, y: 0 };
      const hp = f.state.rider.hp;
      for (let i = 0; i < ticksOf(settingNumber('safety_after_hit_s')); i++) {
        walk(e);
        // After its step it stands over him by its step; after his, he is at its front again.
        expect(REACH - apart(f, e)).toBeCloseTo(pace.speed * DT, 9);
        const before = f.state.rider.pos.x;
        tick(f);
        expect(apart(f, e)).toBeGreaterThanOrEqual(REACH - SMALL);
        expect(f.state.rider.pos.x - before).toBeCloseTo(pace.speed * DT, 9);
        expect(f.state.rider.vel).toEqual({ x: 0, y: 0 });
      }
      expect(f.state.rider.hp).toBe(hp);
    });
  }

  for (const kind of SOLID) {
    it(`steering straight at the centre of ${kind.name} from clear ground, outside the hit grace, gets him no deeper: he comes to its edge, is never over it, and stands there for as long as he steers in`, () => {
      const f = fixture();
      // Clear of it by his own body's radius, the body dead ahead.
      const e = over(f, -BODY, 1, 0, kind.over);
      expect(phasing(f.state)).toBe(false);
      steer(f, 1, 0);
      // Long enough to be up to speed and to ride through the whole body, were it not solid.
      const long = ticksOf(settingNumber('rider_accel_s')) + Math.ceil((BODY + REACH + REACH) / (FULL * DT));
      let was = apart(f, e);
      for (let i = 0; i < long; i++) {
        tick(f);
        const now = apart(f, e);
        expect(now).toBeGreaterThanOrEqual(REACH - SMALL);
        expect(now).toBeLessThanOrEqual(was + SMALL);
        expect(f.state.rider.pos.y).toBe(0);
        was = now;
      }
      expect(apart(f, e)).toBeCloseTo(REACH, 9);
      expect(f.state.rider.vel.x).toBeCloseTo(0, 9);
      expect(phasing(f.state)).toBe(false);
    });
  }

  it('he can always steer out, no pin: deep inside a giant, whichever way he steers he is never nearer its centre than the tick before, the part of his speed along its flank is whole, and he is out by the time the soft pace alone would take', () => {
    for (const [sx, sy] of WAYS) {
      const f = fixture();
      const deep = BODY + BODY;
      const e = over(f, deep, 1, 0);
      steer(f, sx, sy);
      const most = Math.ceil(deep / (SOFT * DT));
      let was = apart(f, e);
      let ticks = 0;
      while (apart(f, e) < REACH - SMALL && ticks <= most) {
        const before = { ...f.state.rider.pos };
        const ux = (before.x - e.pos.x) / was;
        const uy = (before.y - e.pos.y) / was;
        tick(f);
        ticks += 1;
        const now = apart(f, e);
        expect(now).toBeGreaterThanOrEqual(was + Math.min(SOFT * DT, REACH - was) - SMALL);
        // His own step is his velocity's, whole; the shove adds only along the line from the body's centre
        // to where that step took him, and outward.
        const v = f.state.rider.vel;
        const own = { x: before.x + v.x * DT, y: before.y + v.y * DT };
        const far = Math.sqrt((own.x - e.pos.x) * (own.x - e.pos.x) + (own.y - e.pos.y) * (own.y - e.pos.y));
        const lx = (own.x - e.pos.x) / far;
        const ly = (own.y - e.pos.y) / far;
        const shoveX = f.state.rider.pos.x - own.x;
        const shoveY = f.state.rider.pos.y - own.y;
        expect(shoveX * -ly + shoveY * lx).toBeCloseTo(0, 12);
        expect(shoveX * lx + shoveY * ly).toBeCloseTo(Math.max(0, Math.min(SOFT * DT, REACH - far)), 12);
        // Riding in, the part of his speed toward the body is taken and the part along its flank is whole;
        // riding along it or away, nothing of his speed is taken.
        const asked = Math.sqrt(sx * sx + sy * sy);
        const speed = f.state.build.derived.mountSpeed * Math.min(1, ticks / ticksOf(settingNumber('rider_accel_s')));
        const want = { x: (sx / asked) * speed, y: (sy / asked) * speed };
        const inward = Math.max(0, -(want.x * ux + want.y * uy));
        expect(v.x).toBeCloseTo(want.x + inward * ux, 9);
        expect(v.y).toBeCloseTo(want.y + inward * uy, 9);
        was = now;
      }
      expect(apart(f, e)).toBeGreaterThanOrEqual(REACH - SMALL);
      expect(ticks).toBeLessThanOrEqual(most);
    }
  });

  describe('against the ring\'s wall', () => {
    const MOST = RING_R - BODY;
    /** A locked ring round the field's middle, the fight on, and he at its wall on the +x side. */
    function atWall(f: Fixture, up = 0): void {
      const fight: BossFight = {
        fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: 0,
        ring: { x: 0, y: 0, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
      };
      f.state.boss = fight;
      const len = Math.sqrt(MOST * MOST - up * up);
      f.state.rider.pos = { x: len, y: up };
      f.state.rider.prev = { x: len, y: up };
    }
    const out = (f: Fixture): number => Math.sqrt(f.state.rider.pos.x * f.state.rider.pos.x + f.state.rider.pos.y * f.state.rider.pos.y);

    it('a boss that walks onto him off the line to the wall: he is never through the wall, he slides along it, and the boss does not come to stand over him deeper than its own step', () => {
      const f = fixture();
      atWall(f);
      // The boss a little under him (y grows down: a larger y), walking at the wall.
      const e = body(f, f.state.rider.pos.x - REACH, BODY, { radius: WIDE, contact: false, ...SOLID[1]!.over });
      e.vel = { x: SOFT, y: 0 };
      let slid = 0;
      for (let i = 0; i < ticksOf(settingNumber('safety_after_hit_s')); i++) {
        walk(e);
        const before = f.state.rider.pos.y;
        tick(f);
        expect(out(f)).toBeLessThanOrEqual(MOST + SMALL);
        // Along the wall, away from the boss's side.
        expect(f.state.rider.pos.y).toBeLessThanOrEqual(before);
        slid += before - f.state.rider.pos.y;
      }
      expect(slid).toBeGreaterThan(0);
    });

    it(`a boss that walks onto him dead on the line to the wall: he is not through it, and ${SHOVE_GOES_ROUND ? 'goes round the boss along it (tests/sim/rider/shove-round.test.ts)' : 'stands at the wall'}; and steering along the wall he rides out at the whole of his speed along it`, () => {
      const f = fixture();
      atWall(f);
      const e = body(f, f.state.rider.pos.x - REACH, 0, { radius: WIDE, contact: false, ...SOLID[1]!.over });
      e.vel = { x: SOFT, y: 0 };
      for (let i = 0; i < ticksOf(settingNumber('rider_accel_s')); i++) {
        walk(e);
        tick(f);
        expect(out(f)).toBeLessThanOrEqual(MOST + SMALL);
        // The switch off: the wall takes the whole of the shove back, and he stands. On: that part goes
        // along the wall (the turn of a knight dead in line with no steer is up it, the lesser y).
        if (!SHOVE_GOES_ROUND) expect(f.state.rider.pos.y).toBeCloseTo(0, 12);
      }
      if (SHOVE_GOES_ROUND) expect(f.state.rider.pos.y).toBeLessThan(0);
      e.vel = { x: 0, y: 0 };
      steer(f, 0, -1);
      tick(f, ticksOf(settingNumber('rider_accel_s')));
      const before = { ...f.state.rider.pos };
      tick(f);
      const moved = Math.sqrt((f.state.rider.pos.x - before.x) * (f.state.rider.pos.x - before.x) + (f.state.rider.pos.y - before.y) * (f.state.rider.pos.y - before.y));
      expect(f.state.rider.pos.y).toBeLessThan(before.y);
      expect(out(f)).toBeLessThanOrEqual(MOST + SMALL);
      // No pin: he moves, by no less than half of his full step (the wall and the flank each take a part).
      expect(moved).toBeGreaterThan(FULL * DT / (1 + 1));
    });
  });
});
