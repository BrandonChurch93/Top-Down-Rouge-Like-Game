// The lead's order of Dec 4, 2026, 4:08 PM MT: "standOf answers none for a part (form part), whatever its
// class word, as it already does for a boss's parts; no slowing and no slide by a part." The plan,
// game-plan/ENEMIES-elites.md l.540: the Chime Caller's planted Chime-Staff is "a stationary, targetable,
// non-solid breakable support prop (`Light` health class per `BALANCE.md`, zero contact damage, never blocks
// riding ...)". A boss's part carries no class word (src/sim/boss/role.ts, addPart); an elite's part may carry
// one (its own, Light, or its holder's, Elite): the word is its health's, never its stand against the mount.
// Every expected number is computed from the settings.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, Fixture } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { standOf } from '../../../src/sim/rider/stand';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const FULL = settingNumber('knight_ride_speed_L_s');
const BODY = settingNumber('rider_body_radius_L');
const CROWD = settingNumber('rider_small_crowd_mult');
const SLIDE = settingNumber('rider_heavy_block_mult');

/** Every class word the mount's stand reads (src/sim/rider/stand.ts), and the word of no class. */
const WORDS = ['', 'Fodder', 'Light', 'Medium', 'Heavy', 'Elite', 'Boss', 'Lord'] as const;
/** The two words of the order: the staff's own (ENEMIES-elites.md l.540) and its holder's. */
const LIGHT = 'Light';
const ELITE = 'Elite';

/** A rider at full speed, steering along x, with nothing near him yet. */
function riding(): Fixture {
  const f = makeFixture({ modules: { rider } });
  rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: 0 });
  for (let i = 0; i < ticksOf(settingNumber('rider_accel_s')); i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
  return f;
}
function tick(f: Fixture): { speed: number; x: number; y: number } {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
  const v = f.state.rider.vel;
  return { speed: Math.hypot(v.x, v.y), x: v.x, y: v.y };
}
/** A body of his own size dead ahead of him, half over him: the place where a Heavy is slid round. */
function ahead(f: Fixture, over: Partial<Enemy>): Enemy {
  return body(f, f.state.rider.pos.x + BODY, f.state.rider.pos.y, { radius: BODY, contact: false, ...over });
}
/** An elite's part: the enemies' own, held by a body far from him (types.ts, EnemyForm 'part', 3A3). */
function staff(f: Fixture, hpClass: string): Enemy {
  const holder = body(f, f.state.rider.pos.x - f.state.view.w, f.state.rider.pos.y, { form: 'elite', hpClass: ELITE });
  return ahead(f, { form: 'part', hpClass, owner: 'enemies', parent: holder.id });
}

describe('a part against the mount (standOf)', () => {
  it('a part with the class word Light and one with Elite are no body to the mount', () => {
    const f = riding();
    expect(standOf(f.state, staff(f, LIGHT))).toBe('none');
    expect(standOf(f.state, staff(f, ELITE))).toBe('none');
  });

  it('whatever its class word and whoever owns it, a part is none', () => {
    const f = riding();
    for (const owner of ['enemies', 'boss'] as const) {
      for (const hpClass of WORDS) {
        expect(standOf(f.state, ahead(f, { form: 'part', hpClass, owner })), `${owner} ${hpClass}`).toBe('none');
      }
    }
  });

  it('a body with those words stands as it stood: Light small, Elite heavy, by word or by form', () => {
    const f = riding();
    expect(standOf(f.state, ahead(f, { form: 'regular', hpClass: LIGHT }))).toBe('small');
    expect(standOf(f.state, ahead(f, { form: 'regular', hpClass: ELITE }))).toBe('heavy');
    expect(standOf(f.state, ahead(f, { form: 'elite', hpClass: ELITE }))).toBe('heavy');
    expect(standOf(f.state, ahead(f, { form: 'namedElite', hpClass: ELITE }))).toBe('heavy');
    expect(standOf(f.state, ahead(f, { form: 'child', hpClass: LIGHT }))).toBe('small');
  });
});

describe('riding over a part', () => {
  it('no slowing by a part with the word Light: he keeps his full speed and his heading', () => {
    const f = riding();
    staff(f, LIGHT);
    expect(tick(f)).toEqual({ speed: FULL, x: FULL, y: 0 });
  });

  it('no slide round a part with the word Elite: he keeps his full speed and his heading', () => {
    const f = riding();
    staff(f, ELITE);
    expect(tick(f)).toEqual({ speed: FULL, x: FULL, y: 0 });
  });

  it('no part of any word takes any of his step, tick after tick, until he is through it', () => {
    for (const hpClass of WORDS) {
      const f = riding();
      const part = staff(f, hpClass);
      const from = f.state.rider.pos.x;
      let ticks = 0;
      while (f.state.rider.pos.x < part.pos.x + BODY + BODY) {
        expect(tick(f), hpClass).toEqual({ speed: FULL, x: FULL, y: 0 });
        ticks += 1;
      }
      expect(f.state.rider.pos.x - from).toBeCloseTo((FULL * ticks) / ticksOf(1), 9);
      expect(f.state.rider.pos.y).toBe(0);
    }
  });

  // The control: the same circle at the same place is a body by its form alone. Were the bed's circle not
  // over him, or the stand not read from the form, the cases above would pass for nothing.
  it('control: the same circle with the form of a body slows him (Light) and is slid round (Elite)', () => {
    const light = riding();
    ahead(light, { form: 'regular', hpClass: LIGHT });
    const slowed = tick(light);
    expect(slowed.speed).toBeCloseTo(FULL * CROWD, 12);
    expect(slowed.speed).toBeLessThan(FULL);

    const elite = riding();
    ahead(elite, { form: 'regular', hpClass: ELITE });
    const slid = tick(elite);
    expect(slid.speed).toBeCloseTo(FULL * SLIDE, 12);
    expect(slid.x).toBeCloseTo(0, 12); // no part of it toward the body
    expect(slid.speed).toBeLessThan(FULL);
  });
});
