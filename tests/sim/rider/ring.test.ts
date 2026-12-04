// The ring's wall holds the rider (game-plan/ENEMIES-bosses.md l.84; the lead's ruling of 7:14 PM MT): while
// the ring is locked and the fight is on, his centre stays within boss_arena_radius_L less rider_body_radius_L
// of the ring's centre; straight into the wall he stands, at a slant he slides along it.
// Every expected number is read from the data or computed from it; none is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, hashState, makeFixture, stepSeconds } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const RING_R = settingNumber('boss_arena_radius_L');
/** The farthest his centre may be from the ring's centre. */
const MOST = RING_R - settingNumber('rider_body_radius_L');
const DIAGONAL = Math.round(STEER_GRID * Math.SQRT1_2);

const fixture = (): Fixture => makeFixture({ modules: { rider } });
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
/** A fight with its ring about the rider, as the boss module leaves it at the end of the warning. */
function ringAbout(f: Fixture, over: Partial<BossFight> = {}): BossFight {
  const { x, y } = f.state.rider.pos;
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick,
    ring: { x, y, r: RING_R, locked: true }, open: false, openUntil: 0, own: {}, ...over,
  };
  f.state.boss = fight;
  return fight;
}
const outOf = (f: Fixture, fight: BossFight): number => {
  const dx = f.state.rider.pos.x - fight.ring!.x;
  const dy = f.state.rider.pos.y - fight.ring!.y;
  return Math.sqrt(dx * dx + dy * dy);
};
/** The ticks to ride twice round the ring's wall at the mount's speed: long past the wall from any place in it. */
const longRide = (f: Fixture): number => Math.ceil((Math.PI * RING_R + Math.PI * RING_R + Math.PI * RING_R + Math.PI * RING_R) / (f.state.build.derived.mountSpeed * stepSeconds()));
/** The ticks at full speed from the ring's centre to past the wall. */
const toWall = (f: Fixture): number => Math.ceil(RING_R / (f.state.build.derived.mountSpeed * stepSeconds())) + f.ctx.ticks(settingNumber('rider_accel_s'));

describe('the ring\'s wall', () => {
  it('holds a rider steered straight out: he stands on the wall, tick after tick', () => {
    const f = fixture();
    const fight = ringAbout(f);
    const { x: cx, y: cy } = fight.ring!;
    steer(f, STEER_GRID, 0);
    tick(f, toWall(f));
    expect(f.state.rider.pos).toEqual({ x: cx + MOST, y: cy });
    for (let i = 0; i < longRide(f); i++) {
      tick(f);
      expect(f.state.rider.pos).toEqual({ x: cx + MOST, y: cy });
      expect(f.state.rider.prev).toEqual({ x: cx + MOST, y: cy });
      // Straight into the wall no part of his motion is along it: the horse stands against it.
      expect(f.state.rider.vel).toEqual({ x: 0, y: 0 });
    }
  });

  it('holds him on every side, and lets him ride back in at once', () => {
    for (const [x, y] of [[STEER_GRID, 0], [-STEER_GRID, 0], [0, STEER_GRID], [0, -STEER_GRID], [DIAGONAL, DIAGONAL], [-DIAGONAL, -DIAGONAL]] as const) {
      const f = fixture();
      const fight = ringAbout(f);
      steer(f, x, y);
      tick(f, toWall(f) + longRide(f));
      expect(outOf(f, fight)).toBeCloseTo(MOST);
      expect(outOf(f, fight)).toBeLessThan(RING_R);
      // Turned about he leaves the wall on the first tick, at the speed he steers.
      steer(f, -x, -y);
      tick(f);
      expect(outOf(f, fight)).toBeLessThan(MOST);
      const speed = Math.sqrt(f.state.rider.vel.x * f.state.rider.vel.x + f.state.rider.vel.y * f.state.rider.vel.y);
      expect(speed).toBeGreaterThan(0);
    }
  });

  it('lets him slide when he is steered at a slant: he goes round the centre and no farther from it', () => {
    const f = fixture();
    const fight = ringAbout(f);
    const { x: cx, y: cy } = fight.ring!;
    steer(f, STEER_GRID, 0);
    tick(f, toWall(f));
    expect(f.state.rider.pos).toEqual({ x: cx + MOST, y: cy });
    // On the wall's right side, steered up and to the right: the wall takes the part to the right.
    steer(f, DIAGONAL, DIAGONAL);
    let slides = 0;
    for (let i = 0; i < longRide(f); i++) {
      const before = { x: f.state.rider.pos.x - cx, y: f.state.rider.pos.y - cy };
      tick(f);
      const after = { x: f.state.rider.pos.x - cx, y: f.state.rider.pos.y - cy };
      const out = outOf(f, fight);
      expect(out).toBeCloseTo(MOST);
      expect(out).toBeLessThan(RING_R);
      // His motion left over is along the wall: no part of it points out of the ring.
      const { vel } = f.state.rider;
      expect((vel.x * after.x + vel.y * after.y) / out).toBeCloseTo(0);
      // The turn about the centre (the cross product of his place before and after) never goes back.
      const turn = before.x * after.y - before.y * after.x;
      expect(turn).toBeGreaterThanOrEqual(0);
      if (turn > 0) slides += 1;
    }
    expect(slides).toBeGreaterThan(0);
    // He has gone round toward the place his steering points at, and is above where he met the wall.
    expect(f.state.rider.pos.y).toBeGreaterThan(cy);
    expect(f.state.rider.pos.x).toBeLessThan(cx + MOST);
  });

  it('keeps the whole of his motion along the wall on the tick he slides', () => {
    const f = fixture();
    const fight = ringAbout(f);
    steer(f, STEER_GRID, 0);
    tick(f, toWall(f));
    steer(f, 0, STEER_GRID);
    // Steered along the wall at its right side, his whole speed is along it on the first tick.
    const twin = fixture();
    steer(twin, STEER_GRID, 0);
    tick(twin, toWall(twin));
    steer(twin, 0, STEER_GRID);
    tick(f);
    tick(twin);
    const out = outOf(f, fight);
    const nx = (f.state.rider.pos.x - fight.ring!.x) / out;
    const ny = (f.state.rider.pos.y - fight.ring!.y) / out;
    const free = twin.state.rider.vel;
    // What is left is the free rider's motion less its part out of the ring, taken at the place he is held.
    const outward = free.x * nx + free.y * ny;
    expect(f.state.rider.vel.x).toBeCloseTo(free.x - outward * nx);
    expect(f.state.rider.vel.y).toBeCloseTo(free.y - outward * ny);
    expect(f.state.rider.vel.y).toBeGreaterThan(0);
  });

  it('changes nothing with no ring, with a ring not locked, after the kill, or while he is inside it', () => {
    const ride = (set: (f: Fixture) => void, ticks: (f: Fixture) => number): string => {
      const f = fixture();
      set(f);
      steer(f, DIAGONAL, -DIAGONAL);
      tick(f, ticks(f));
      const { pos, prev, vel, facing } = f.state.rider;
      // The rider alone: where the rectangle stands in a ring fight is the camera's (tests/sim/rider/camera.test.ts).
      return JSON.stringify({ pos, prev, vel, facing });
    };
    const far = (f: Fixture): number => toWall(f) + longRide(f);
    const free = ride(() => undefined, far);
    expect(ride((f) => { ringAbout(f, { ring: null }); }, far)).toBe(free);
    expect(ride((f) => { ringAbout(f, { stage: 'warning', ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: RING_R, locked: false } }); }, far)).toBe(free);
    expect(ride((f) => { ringAbout(f, { stage: 'dead' }); }, far)).toBe(free);
    // Held, the same ride ends elsewhere: the wall is what differs.
    expect(ride((f) => { ringAbout(f); }, far)).not.toBe(free);
    // Inside the ring the wall is not felt: the ticks that at full speed do not reach it.
    const inside = (f: Fixture): number => Math.floor(MOST / (f.state.build.derived.mountSpeed * stepSeconds()));
    expect(ride((f) => { ringAbout(f); }, inside)).toBe(ride(() => undefined, inside));
  });

  it('is the same on a replay: two rides of the same inputs end in one state', () => {
    const ride = (): string => {
      const f = fixture();
      ringAbout(f);
      steer(f, STEER_GRID, 0);
      tick(f, toWall(f));
      steer(f, DIAGONAL, DIAGONAL);
      tick(f, longRide(f));
      steer(f, -DIAGONAL, DIAGONAL);
      tick(f, longRide(f));
      return hashState(f.state);
    };
    expect(ride()).toBe(ride());
  });
});
